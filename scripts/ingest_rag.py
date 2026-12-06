#!/usr/bin/env python3
"""
Resumable Ingestion Pipeline for Lucky's Post Office Guide:
1. Reads clean page-ordered DOCX exports from India-Post-Word-Exports-and-Antigravity-Prompt.zip
   (plus remaining PLI/RPLI PDFs from ./pdfs/ via pypdf).
2. Populates BOTH:
   - Study Library chunks (lazy JS modules under src/data/studyLibrary/chunks/<docId>/)
     so every uploaded source book is readable offline/on GitHub Pages inside the app.
   - RAG retrieval chunks (~700-1,000 tokens with overlap) stored in SQLite FTS5
     (src/data/studyLibrary/study_library.sqlite -> rag_jobs, rag_chunks, rag_chunks_fts)
     AND compact lazy client search shards (src/data/ragLibrary/) for offline/PWA retrieval.
3. Enforces resumable per-file & per-page-range tracking (--sample-first, --doc, --all, --status).
   Marks unreadable/scanned pages strictly as 'ocr_review_required' without guessing.
"""

from __future__ import annotations

import argparse
import csv
import io
import json
import logging
import os
import re
import shutil
import sqlite3
import sys
import time
import warnings
import xml.etree.ElementTree as ET
import zipfile
from pypdf import PdfReader

logging.disable(logging.CRITICAL)
warnings.filterwarnings("ignore")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPTS_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPTS_DIR not in sys.path:
    sys.path.insert(0, SCRIPTS_DIR)

from process_pdf_chunk import (  # noqa: E402
    CHUNKS_ROOT,
    DB_PATH,
    INDEXES_JS,
    MANIFEST_JS,
    MANIFEST_JSON,
    PDFS_DIR,
    clean_text_dtp,
    classify_review_status,
    detect_heading_and_printed_page,
    extract_key_terms_from_text,
    finalize_chapter_index,
    init_db,
    looks_garbled_ocr,
    save_outline,
    sync_indexes_js,
    sync_chunk_loader_js,
)

DEFAULT_ZIP_PATH = (
    r"C:\Users\DELL\.gemini\antigravity\brain\3017cc43-9e31-46ab-b3dd-f63819bc3550"
    r"\.user_uploaded\media_1796597802940_6f407bfb.zip"
)
RAG_LIB_DIR = os.path.join(ROOT, "src", "data", "ragLibrary")
RAG_SHARDS_DIR = os.path.join(RAG_LIB_DIR, "shards")
W_NS = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"

STUDY_CHUNK_PAGES = 12
RAG_TARGET_WORDS = 620   # ~820 tokens (BPE ~1.33 tokens/word)
RAG_MAX_WORDS = 740      # ~985 tokens
RAG_OVERLAP_WORDS = 85   # ~110 tokens overlap
OCR_STUB_RE = re.compile(r"^\[PDF page\s+(\d+):\s*no selectable text found; OCR is required", re.I)

SHARD_GROUPS = {
    "posb-2026": {"posb-cbs-manual-2026-part-1", "posb-cbs-manual-2026-part-2"},
    "sb-orders-legacy": {
        "sb-orders-2026-and-it-rules",
        "sb-circular-ekyc-2025",
        "sb-orders-2024",
        "sb-orders-2023",
        "sb-orders-2007-legacy",
        "posb-manual-vol-1-legacy",
        "posb-manual-vol-2-legacy",
    },
    "acts-manuals": {
        "post-office-regulations-2024-gazette",
        "postal-manual-vol-4-rules-1-98",
        "postal-manual-vol-5",
        "postal-manual-vol-6-part-3",
        "postal-manual-vol-7",
        "scanned-manual-260p-ocr-pending",
    },
    "ip-reckoner": {
        "ptc-vadodara-ip-material-2026",
        "ptc-mysuru-ready-reckoner-2026",
    },
}


def shard_for_doc(doc_id: str) -> str:
    for shard_id, ids in SHARD_GROUPS.items():
        if doc_id in ids:
            return shard_id
    return "pli-rpli"


def init_rag_tables(conn: sqlite3.Connection) -> None:
    init_db(conn)
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS rag_jobs (
            doc_id TEXT PRIMARY KEY,
            filename TEXT NOT NULL,
            document_title TEXT NOT NULL,
            part_or_volume TEXT,
            version_or_date TEXT,
            source_type TEXT NOT NULL,
            status TEXT NOT NULL,
            next_page INTEGER NOT NULL,
            total_pages INTEGER NOT NULL,
            text_pages INTEGER NOT NULL,
            ocr_pages INTEGER NOT NULL,
            ocr_ranges TEXT,
            chunks_indexed INTEGER NOT NULL,
            official_url TEXT,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS rag_chunks (
            chunk_id TEXT PRIMARY KEY,
            doc_id TEXT NOT NULL,
            filename TEXT NOT NULL,
            document_title TEXT NOT NULL,
            part_or_volume TEXT,
            version_or_date TEXT,
            pdf_page_start INTEGER NOT NULL,
            pdf_page_end INTEGER NOT NULL,
            printed_page TEXT,
            heading TEXT,
            extraction_method TEXT NOT NULL,
            review_status TEXT NOT NULL,
            token_count INTEGER NOT NULL,
            chunk_index_in_doc INTEGER NOT NULL,
            study_chunk_index INTEGER NOT NULL,
            official_url TEXT,
            text TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_rag_chunks_doc ON rag_chunks(doc_id, chunk_index_in_doc);

        CREATE VIRTUAL TABLE IF NOT EXISTS rag_chunks_fts USING fts5(
            heading,
            document_title,
            text,
            doc_id UNINDEXED,
            content='rag_chunks',
            content_rowid='rowid',
            tokenize='porter unicode61'
        );
        """
    )
    conn.commit()


def format_ranges(nums: list[int]) -> str:
    if not nums:
        return ""
    s = sorted(set(nums))
    ranges = []
    a = b = s[0]
    for n in s[1:]:
        if n == b + 1:
            b = n
        else:
            ranges.append(str(a) if a == b else f"{a}-{b}")
            a = b = n
    ranges.append(str(a) if a == b else f"{a}-{b}")
    return ", ".join(ranges)


def extract_pages_from_docx_bytes(raw_docx: bytes) -> list[str]:
    with zipfile.ZipFile(io.BytesIO(raw_docx)) as dz:
        root = ET.fromstring(dz.read("word/document.xml"))
    pages: list[list[str]] = [[]]
    for p in root.iter(W_NS + "p"):
        txt = "".join(t.text or "" for t in p.iter() if t.tag.endswith("}t")).strip()
        has_br = any(br.attrib.get(W_NS + "type") == "page" for br in p.iter(W_NS + "br"))
        if txt:
            pages[-1].append(txt)
        if has_br:
            pages.append([])
    if pages and not pages[-1]:
        pages.pop()
    return ["\n".join(lines).strip() for lines in pages]


def extract_pages_from_pdf_file(pdf_path: str) -> list[str]:
    reader = PdfReader(pdf_path, strict=False)
    if reader.is_encrypted:
        try:
            reader.decrypt("")
        except Exception:
            pass
    out = []
    for i in range(len(reader.pages)):
        try:
            out.append((reader.pages[i].extract_text() or "").strip())
        except Exception:
            out.append("")
    return out


def infer_part_or_volume(title: str) -> str:
    for pat in [
        r"(Part\s*[IVX]+(?:\s*\([^)]+\))?)",
        r"(Volume[\s\-]*[IVX]+(?:\s+Part[\s\-]*[IVX]+)?)",
        r"(Table[\s\-]*[IVX]+)",
        r"(Annexure[\s\-]*[A-Z])",
        r"(Edition\s+\d{4})",
    ]:
        m = re.search(pat, title, re.I)
        if m:
            return m.group(1)
    return "Complete Document"


def build_rag_chunks_for_doc(doc_entry: dict, page_records: list[dict]) -> list[dict]:
    """Chunk extracted text pages into ~700-1000 token overlapping retrieval chunks."""
    doc_id = doc_entry["docId"]
    title = doc_entry["documentTitle"]
    part_vol = infer_part_or_volume(title)
    version = doc_entry.get("versionOrDate", "")
    url = doc_entry.get("officialUrl", "https://www.indiapost.gov.in")
    filename = doc_entry["filename"]

    chunks: list[dict] = []
    buf_words: list[str] = []
    buf_pages: list[int] = []
    buf_printed: list[str] = []
    buf_headings: list[str] = []
    buf_statuses: set[str] = set()
    buf_study_chunks: list[int] = []
    c_idx = 0

    def flush(overlap: bool = True) -> None:
        nonlocal buf_words, buf_pages, buf_printed, buf_headings, buf_statuses, buf_study_chunks, c_idx
        if not buf_words:
            return
        c_idx += 1
        text = " ".join(buf_words).strip()
        tok_est = int(round(len(buf_words) * 1.33))
        p_start = min(buf_pages)
        p_end = max(buf_pages)
        printed = buf_printed[0] if buf_printed else ""
        heading = buf_headings[-1] if buf_headings else title
        if "ocr_review_required" in buf_statuses:
            r_status = "ocr_review_required"
        elif "Subject-matter review required" in buf_statuses:
            r_status = "Subject-matter review required"
        elif "Check latest official order" in buf_statuses:
            r_status = "Check latest official order"
        else:
            r_status = "Verified from source"

        chunks.append(
            {
                "chunk_id": f"{doc_id}--rag-{c_idx:04d}",
                "doc_id": doc_id,
                "filename": filename,
                "document_title": title,
                "part_or_volume": part_vol,
                "version_or_date": version,
                "pdf_page_start": p_start,
                "pdf_page_end": p_end,
                "printed_page": printed,
                "heading": heading[:140],
                "extraction_method": page_records[p_start - 1]["method"],
                "review_status": r_status,
                "token_count": tok_est,
                "chunk_index_in_doc": c_idx,
                "study_chunk_index": buf_study_chunks[0] if buf_study_chunks else 1,
                "official_url": url,
                "text": text,
            }
        )

        if overlap and len(buf_words) > RAG_OVERLAP_WORDS:
            buf_words = buf_words[-RAG_OVERLAP_WORDS:]
            buf_pages = [p_end]
            buf_printed = [buf_printed[-1]] if buf_printed else []
            buf_headings = [heading]
            buf_statuses = set()
            buf_study_chunks = [buf_study_chunks[-1]] if buf_study_chunks else []
        else:
            buf_words = []
            buf_pages = []
            buf_printed = []
            buf_headings = []
            buf_statuses = set()
            buf_study_chunks = []

    for rec in page_records:
        if rec["is_ocr"]:
            # Flush any buffered verified chunk before recording/skipping OCR gap
            flush(overlap=False)
            continue
        p_words = rec["clean_text"].split()
        if not p_words:
            continue
        idx = 0
        while idx < len(p_words):
            room = RAG_MAX_WORDS - len(buf_words)
            take = p_words[idx : idx + max(120, room)]
            buf_words.extend(take)
            buf_pages.append(rec["page_num"])
            if rec["printed"]:
                buf_printed.append(rec["printed"])
            if rec["heading"]:
                buf_headings.append(rec["heading"])
            buf_statuses.add(rec["review_status"])
            buf_study_chunks.append(rec["study_chunk_index"])
            idx += len(take)
            if len(buf_words) >= RAG_TARGET_WORDS:
                flush(overlap=True)
    flush(overlap=False)
    return chunks


def rebuild_study_library_doc(
    conn: sqlite3.Connection,
    doc_entry: dict,
    raw_pages: list[str],
    source_method: str,
    chunk_pages: int = STUDY_CHUNK_PAGES,
) -> tuple[list[dict], list[int], list[int]]:
    """Populate Study Library lazy JS chunks + SQLite tables cleanly for 1 document."""
    doc_id = doc_entry["docId"]
    total_pages = len(raw_pages)
    doc_chunk_dir = os.path.join(CHUNKS_ROOT, doc_id)
    if os.path.isdir(doc_chunk_dir):
        shutil.rmtree(doc_chunk_dir)
    os.makedirs(doc_chunk_dir, exist_ok=True)

    # Clear prior DB rows for this doc cleanly before re-writing
    conn.execute("DELETE FROM sections WHERE doc_id = ?", (doc_id,))
    conn.execute("DELETE FROM chunks WHERE doc_id = ?", (doc_id,))
    conn.execute("DELETE FROM chapter_index WHERE doc_id = ?", (doc_id,))

    now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    conn.execute(
        """INSERT OR REPLACE INTO documents
           (doc_id, filename, document_title, version_or_date, page_count, status, next_page, chunks_completed, total_chunks, official_url, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            doc_id,
            doc_entry["filename"],
            doc_entry["documentTitle"],
            doc_entry.get("versionOrDate", ""),
            total_pages,
            "in_progress",
            1,
            0,
            0,
            doc_entry.get("officialUrl", "https://www.indiapost.gov.in"),
            now,
        ),
    )

    page_records: list[dict] = []
    ocr_pages: list[int] = []
    text_pages: list[int] = []
    current_chapter = doc_entry["documentTitle"]

    for p_idx, raw in enumerate(raw_pages, start=1):
        study_chunk_idx = (p_idx - 1) // chunk_pages + 1
        stub_m = OCR_STUB_RE.match(raw.strip())
        garbled = looks_garbled_ocr(raw)
        is_ocr = bool(stub_m) or (len(raw.strip()) < 25) or garbled

        if is_ocr:
            ocr_pages.append(p_idx)
            cleaned = (
                f"[PDF page {p_idx}: OCR review required — no selectable text layer in source PDF.]"
            )
            chap, sec_title, printed = current_chapter, f"PDF Page {p_idx} (OCR Review Required)", ""
            r_status, r_note = (
                "OCR review required",
                "Source PDF page lacks selectable text layer; never guessed.",
            )
            method = "ocr_review_required"
        else:
            text_pages.append(p_idx)
            cleaned = clean_text_dtp(raw)
            chap, sec_title, printed = detect_heading_and_printed_page(raw, current_chapter)
            current_chapter = chap
            r_status, r_note = classify_review_status(doc_entry, cleaned, False, False)
            method = source_method

        page_records.append(
            {
                "page_num": p_idx,
                "raw": raw,
                "clean_text": cleaned,
                "chapter": chap,
                "heading": sec_title,
                "printed": printed,
                "review_status": r_status,
                "review_note": r_note,
                "is_ocr": is_ocr,
                "study_chunk_index": study_chunk_idx,
                "method": method,
            }
        )

    # Write Study Library lazy JS chunks (chunk_pages pages per chunk)
    est_chunks = (total_pages + chunk_pages - 1) // chunk_pages if total_pages > 0 else 0
    outline = {
        "docId": doc_id,
        "documentTitle": doc_entry["documentTitle"],
        "activeChapter": current_chapter,
        "chaptersSeen": [],
        "totalSectionsSaved": 0,
    }
    completed_ranges = []
    all_flags = set()

    for c_idx in range(1, est_chunks + 1):
        p_start = (c_idx - 1) * chunk_pages + 1
        p_end = min(total_pages, c_idx * chunk_pages)
        slice_recs = page_records[p_start - 1 : p_end]
        sections = []
        buf: list[dict] = []

        def flush_sec() -> None:
            if not buf:
                return
            sec_num = len(sections) + 1
            first = buf[0]
            last = buf[-1]
            p_span = (
                str(first["page_num"])
                if first["page_num"] == last["page_num"]
                else f"{first['page_num']}–{last['page_num']}"
            )
            printed_vals = [b["printed"] for b in buf if b["printed"]]
            printed_span = printed_vals[0] if printed_vals else ""

            combined_source = "\n\n".join(
                (f"[PDF p.{b['page_num']}] " if len(buf) > 1 else "") + b["clean_text"]
                for b in buf
            )
            if first["is_ocr"]:
                study_exp = (
                    f"OCR review required for PDF page(s) {p_span}. The source PDF contains a scanned image "
                    "on these pages; missing figures/wording are NOT guessed."
                )
            else:
                paras = [p.strip() for p in first["clean_text"].split("\n\n") if len(p.strip()) > 25]
                preview = " ".join(paras[:2])[:420]
                if len(preview) == 420:
                    preview = preview.rsplit(" ", 1)[0] + "..."
                study_exp = (
                    f"From '{first['chapter']}' (PDF p.{p_span}"
                    + (f", {printed_span}" if printed_span else "")
                    + f"): {preview}"
                )

            key_terms = extract_key_terms_from_text(combined_source)
            sec_obj = {
                "id": f"{doc_id}--c{c_idx:04d}-s{sec_num:03d}",
                "docId": doc_id,
                "documentTitle": doc_entry["documentTitle"],
                "versionOrDate": doc_entry.get("versionOrDate", ""),
                "pdfFilename": doc_entry["filename"],
                "pdfPage": p_span,
                "pdfPageStart": first["page_num"],
                "printedPage": printed_span,
                "chapter": first["chapter"],
                "sectionTitle": first["heading"],
                "sectionTitleTe": "",
                "sourceText": combined_source,
                "studyExplanation": study_exp,
                "studyExplanationTe": "",
                "reviewStatus": first["review_status"],
                "reviewNote": first["review_note"],
                "officialUrl": doc_entry.get("officialUrl", "https://www.indiapost.gov.in"),
                "keyTerms": key_terms,
            }
            sections.append(sec_obj)
            all_flags.add(first["review_status"])
            buf.clear()

        for rec in slice_recs:
            if buf and (
                rec["chapter"] != buf[0]["chapter"]
                or rec["is_ocr"] != buf[0]["is_ocr"]
                or len(buf) >= 3
            ):
                flush_sec()
            buf.append(rec)
        flush_sec()

        chunk_ocr = [r["page_num"] for r in slice_recs if r["is_ocr"]]
        char_cnt = sum(len(r["clean_text"]) for r in slice_recs)
        chunk_id = f"{doc_id}--chunk-{c_idx:04d}"
        c_review = (
            "OCR review required"
            if len(chunk_ocr) == len(slice_recs)
            else (
                "Subject-matter review required"
                if any(s["reviewStatus"] == "Subject-matter review required" for s in sections)
                else (
                    "OCR review required"
                    if chunk_ocr
                    else (
                        "Check latest official order"
                        if any(s["reviewStatus"] == "Check latest official order" for s in sections)
                        else "Verified from PDF"
                    )
                )
            )
        )
        payload = {
            "chunkId": chunk_id,
            "docId": doc_id,
            "chunkIndex": c_idx,
            "startPage": p_start,
            "endPage": p_end,
            "charCount": char_cnt,
            "reviewStatus": c_review,
            "ocrPages": chunk_ocr,
            "savedAt": now,
            "sections": sections,
        }
        chunk_js = os.path.join(doc_chunk_dir, f"chunk_{c_idx:04d}.js")
        with open(chunk_js, "w", encoding="utf-8") as f:
            f.write(
                f"export default {json.dumps(payload, ensure_ascii=False, separators=(',', ':'))};\n"
            )

        conn.execute(
            """INSERT OR REPLACE INTO chunks
               (chunk_id, doc_id, chunk_index, start_page, end_page, char_count, status, review_status, ocr_pages_json, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (chunk_id, doc_id, c_idx, p_start, p_end, char_cnt, "completed", c_review, json.dumps(chunk_ocr), now),
        )
        for s in sections:
            conn.execute(
                """INSERT OR REPLACE INTO sections
                   (id, doc_id, chunk_id, chunk_index, document_title, version_or_date, pdf_filename, pdf_page, printed_page, chapter, section_title, section_title_te, source_text, study_explanation, study_explanation_te, review_status, review_note, official_url, key_terms_json)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    s["id"], doc_id, chunk_id, c_idx, s["documentTitle"], s["versionOrDate"],
                    s["pdfFilename"], s["pdfPage"], s["printedPage"], s["chapter"],
                    s["sectionTitle"], s["sectionTitleTe"], s["sourceText"], s["studyExplanation"],
                    s["studyExplanationTe"], s["reviewStatus"], s["reviewNote"], s["officialUrl"],
                    json.dumps(s["keyTerms"]),
                ),
            )
            if s["chapter"] not in outline["chaptersSeen"]:
                outline["chaptersSeen"].append(s["chapter"])
            outline["totalSectionsSaved"] += 1

        completed_ranges.append(
            {
                "chunkIndex": c_idx,
                "startPage": p_start,
                "endPage": p_end,
                "sectionCount": len(sections),
                "reviewStatus": c_review,
            }
        )

    save_outline(doc_id, outline)
    finalize_chapter_index(conn, doc_entry)

    is_all_ocr = len(ocr_pages) == total_pages and total_pages > 0
    doc_entry["chunkSize"] = chunk_pages
    doc_entry["totalChunks"] = est_chunks
    doc_entry["nextPage"] = total_pages + 1
    doc_entry["chunksCompleted"] = est_chunks
    doc_entry["completedPageRanges"] = completed_ranges
    doc_entry["chapterIndexReady"] = True
    doc_entry["chapterIndexFile"] = f"src/data/studyLibrary/chunks/{doc_id}/chapters.json"
    doc_entry["processingStatus"] = "ocr_required" if is_all_ocr else "completed"
    doc_entry["reviewFlags"] = sorted(all_flags)
    doc_entry["textPages"] = len(text_pages)
    doc_entry["ocrPages"] = len(ocr_pages)
    doc_entry["ocrPageRanges"] = format_ranges(ocr_pages)
    doc_entry["lastUpdatedAt"] = now

    conn.execute(
        """INSERT OR REPLACE INTO documents
           (doc_id, filename, document_title, version_or_date, page_count, status, next_page, chunks_completed, total_chunks, official_url, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            doc_id,
            doc_entry["filename"],
            doc_entry["documentTitle"],
            doc_entry.get("versionOrDate", ""),
            total_pages,
            doc_entry["processingStatus"],
            total_pages + 1,
            est_chunks,
            est_chunks,
            doc_entry.get("officialUrl", "https://www.indiapost.gov.in"),
            now,
        ),
    )
    conn.commit()
    return page_records, text_pages, ocr_pages


def rebuild_fts_and_client_shards(conn: sqlite3.Connection, manifest: dict) -> dict:
    """Rebuild FTS5 index across all rag_chunks and export compact JS shards for offline/PWA RAG."""
    conn.execute("DROP TABLE IF EXISTS rag_chunks_fts")
    conn.execute(
        """CREATE VIRTUAL TABLE rag_chunks_fts USING fts5(
            heading,
            document_title,
            text,
            doc_id UNINDEXED,
            content='rag_chunks',
            content_rowid='rowid',
            tokenize='porter unicode61'
        )"""
    )
    conn.execute("INSERT INTO rag_chunks_fts(rag_chunks_fts) VALUES('rebuild')")
    conn.commit()

    os.makedirs(RAG_SHARDS_DIR, exist_ok=True)
    for old_f in os.listdir(RAG_SHARDS_DIR):
        if old_f.endswith(".js"):
            os.remove(os.path.join(RAG_SHARDS_DIR, old_f))

    docs_meta = {}
    job_rows = conn.execute(
        """SELECT doc_id, filename, document_title, part_or_volume, version_or_date, source_type,
                  status, total_pages, text_pages, ocr_pages, ocr_ranges, chunks_indexed, official_url, updated_at
           FROM rag_jobs ORDER BY doc_id"""
    ).fetchall()
    for row in job_rows:
        (doc_id, fn, title, pv, ver, stype, st, tp, txtp, ocrp, ocrr, ccnt, url, uat) = row
        docs_meta[doc_id] = {
            "docId": doc_id,
            "filename": fn,
            "documentTitle": title,
            "partOrVolume": pv,
            "versionOrDate": ver,
            "sourceType": stype,
            "status": st,
            "totalPages": tp,
            "textPages": txtp,
            "ocrPages": ocrp,
            "ocrRanges": ocrr,
            "chunksIndexed": ccnt,
            "officialUrl": url,
            "updatedAt": uat,
            "shardId": shard_for_doc(doc_id),
        }

    shards: dict[str, list] = {}
    rows = conn.execute(
        """SELECT chunk_id, doc_id, pdf_page_start, pdf_page_end, printed_page, heading,
                  extraction_method, review_status, study_chunk_index, text
           FROM rag_chunks ORDER BY doc_id, chunk_index_in_doc"""
    ).fetchall()
    for r in rows:
        cid, doc_id, p1, p2, pr, hdg, meth, rst, st_idx, txt = r
        sid = shard_for_doc(doc_id)
        shards.setdefault(sid, []).append([cid, doc_id, p1, p2, pr or "", hdg or "", meth, rst, st_idx, txt])

    shard_counts = {}
    for sid, arr in sorted(shards.items()):
        shard_path = os.path.join(RAG_SHARDS_DIR, f"shard_{sid}.js")
        with open(shard_path, "w", encoding="utf-8") as f:
            f.write(
                f"export default {json.dumps(arr, ensure_ascii=False, separators=(',', ':'))};\n"
            )
        shard_counts[sid] = len(arr)

    loader_lines = [
        "// Auto-generated offline lexical search shard loader for Ask the Manuals.",
        "export async function loadRagShard(shardId) {",
        "  switch (shardId) {",
    ]
    for sid in sorted(shard_counts.keys()):
        loader_lines.append(f"    case '{sid}':")
        loader_lines.append(f"      return (await import('./shards/shard_{sid}.js')).default;")
    loader_lines.extend(["    default:", "      return [];", "  }", "}"])
    with open(os.path.join(RAG_LIB_DIR, "shardLoader.js"), "w", encoding="utf-8") as f:
        f.write("\n".join(loader_lines) + "\n")

    meta_payload = {
        "schemaVersion": 1,
        "lastIndexedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "totalRagChunks": len(rows),
        "totalDocsIndexed": len(docs_meta),
        "shardIds": sorted(shard_counts.keys()),
        "shardCounts": shard_counts,
        "documents": docs_meta,
    }
    with open(os.path.join(RAG_LIB_DIR, "ragMeta.js"), "w", encoding="utf-8") as f:
        f.write("// Auto-generated RAG ingestion inventory & shard metadata.\n")
        f.write(
            f"export const RAG_META = {json.dumps(meta_payload, ensure_ascii=False, indent=2)};\n"
        )
    return meta_payload


def save_manifest_files(manifest: dict) -> None:
    files = manifest["files"]
    manifest["generatedAt"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    manifest["statusCounts"] = {
        k: sum(1 for x in files if x["processingStatus"] == k)
        for k in ["pending", "in_progress", "paused", "completed", "ocr_required", "error"]
    }
    with open(MANIFEST_JSON, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)
    with open(MANIFEST_JS, "w", encoding="utf-8") as f:
        f.write("// Auto-generated compact manifest from ./pdfs/.\n\n")
        f.write(f"export const PDF_MANIFEST = {json.dumps(manifest, indent=2, ensure_ascii=False)};\n")


def ingest_document(
    conn: sqlite3.Connection,
    doc_entry: dict,
    docx_zip: zipfile.ZipFile | None,
    docx_by_pdf: dict[str, str],
) -> tuple[int, int, int]:
    fn = doc_entry["filename"]
    doc_id = doc_entry["docId"]
    raw_pages: list[str]
    source_method = "pypdf_text"

    if docx_zip and fn in docx_by_pdf:
        docx_name = docx_by_pdf[fn]
        raw_pages = extract_pages_from_docx_bytes(docx_zip.read(docx_name))
        source_method = "docx_text"
    else:
        pdf_path = os.path.join(PDFS_DIR, fn)
        raw_pages = extract_pages_from_pdf_file(pdf_path)

    page_records, text_pages, ocr_pages = rebuild_study_library_doc(
        conn, doc_entry, raw_pages, source_method=source_method, chunk_pages=STUDY_CHUNK_PAGES
    )
    rag_chunks = build_rag_chunks_for_doc(doc_entry, page_records)

    conn.execute("DELETE FROM rag_chunks WHERE doc_id = ?", (doc_id,))
    for ch in rag_chunks:
        conn.execute(
            """INSERT OR REPLACE INTO rag_chunks
               (chunk_id, doc_id, filename, document_title, part_or_volume, version_or_date,
                pdf_page_start, pdf_page_end, printed_page, heading, extraction_method,
                review_status, token_count, chunk_index_in_doc, study_chunk_index, official_url, text)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                ch["chunk_id"], ch["doc_id"], ch["filename"], ch["document_title"],
                ch["part_or_volume"], ch["version_or_date"], ch["pdf_page_start"],
                ch["pdf_page_end"], ch["printed_page"], ch["heading"],
                ch["extraction_method"], ch["review_status"], ch["token_count"],
                ch["chunk_index_in_doc"], ch["study_chunk_index"], ch["official_url"],
                ch["text"],
            ),
        )

    now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    ocr_ranges = format_ranges(ocr_pages)
    status = "ocr_required" if len(ocr_pages) == len(raw_pages) else "indexed"
    conn.execute(
        """INSERT OR REPLACE INTO rag_jobs
           (doc_id, filename, document_title, part_or_volume, version_or_date, source_type,
            status, next_page, total_pages, text_pages, ocr_pages, ocr_ranges,
            chunks_indexed, official_url, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            doc_id,
            fn,
            doc_entry["documentTitle"],
            infer_part_or_volume(doc_entry["documentTitle"]),
            doc_entry.get("versionOrDate", ""),
            source_method,
            status,
            len(raw_pages) + 1,
            len(raw_pages),
            len(text_pages),
            len(ocr_pages),
            ocr_ranges,
            len(rag_chunks),
            doc_entry.get("officialUrl", "https://www.indiapost.gov.in"),
            now,
        ),
    )
    conn.commit()
    return len(text_pages), len(ocr_pages), len(rag_chunks)


def main() -> None:
    parser = argparse.ArgumentParser(description="Resumable Study Library + FTS5 RAG Ingestion")
    parser.add_argument("--zip", default=DEFAULT_ZIP_PATH, help="Path to Word exports zip")
    parser.add_argument("--sample-first", action="store_true", help="Ingest only sb-circular-ekyc-2025 (53 pp.)")
    parser.add_argument("--doc", help="Ingest a single docId")
    parser.add_argument("--all", action="store_true", help="Ingest all DOCX exports + PLI/RPLI PDFs")
    parser.add_argument("--resume", action="store_true", help="Resume only documents not yet indexed in rag_jobs")
    parser.add_argument("--status", action="store_true", help="Print RAG & Study Library indexing status")
    args = parser.parse_args()

    manifest = json.load(open(MANIFEST_JSON, encoding="utf-8"))
    conn = sqlite3.connect(DB_PATH)
    init_rag_tables(conn)

    if args.status:
        rows = conn.execute(
            "SELECT doc_id, source_type, status, total_pages, text_pages, ocr_pages, chunks_indexed FROM rag_jobs ORDER BY doc_id"
        ).fetchall()
        print(f"RAG indexed docs: {len(rows)}")
        for r in rows:
            print(f"  {r[0]:38s} | {r[1]:9s} | {r[2]:12s} | pp={r[3]:4d} (text={r[4]:4d}, ocr={r[5]:3d}) | chunks={r[6]:4d}")
        conn.close()
        return

    docx_zip = zipfile.ZipFile(args.zip, "r") if args.zip and os.path.isfile(args.zip) else None
    docx_by_pdf: dict[str, str] = {}
    if docx_zip:
        c_rows = csv.DictReader(io.StringIO(docx_zip.read("conversion-manifest.csv").decode("utf-8-sig")))
        for r in c_rows:
            docx_by_pdf[r["source_pdf"]] = r["output_docx"]

    already_done = {
        row[0]
        for row in conn.execute("SELECT doc_id FROM rag_jobs WHERE status IN ('indexed', 'ocr_required')")
    }

    targets: list[dict] = []
    if args.sample_first:
        targets = [f for f in manifest["files"] if f["docId"] == "sb-circular-ekyc-2025"]
    elif args.doc:
        targets = [f for f in manifest["files"] if f["docId"] == args.doc]
    elif args.all or args.resume:
        for f in manifest["files"]:
            # Skip the 1004p PYQ PDF (already parsed cleanly into EXAM_PYQ_BANK / 9,470 MCQs)
            if f["docId"] == "pyq-2019-to-2025-pa-sa":
                continue
            if args.resume and f["docId"] in already_done:
                continue
            targets.append(f)

    if not targets:
        print("Nothing to process. Use --sample-first, --doc <docId>, --all, --resume, or --status.")
        conn.close()
        return

    for idx, doc_entry in enumerate(targets, start=1):
        print(f"[{idx}/{len(targets)}] Ingesting {doc_entry['docId']} ({doc_entry['pageCount']} pp.)...", flush=True)
        txt_p, ocr_p, r_cnt = ingest_document(conn, doc_entry, docx_zip, docx_by_pdf)
        print(f"    -> done: text={txt_p} pp, ocr_needed={ocr_p} pp, rag_chunks={r_cnt}", flush=True)

    sync_chunk_loader_js()
    sync_indexes_js()
    save_manifest_files(manifest)
    meta = rebuild_fts_and_client_shards(conn, manifest)

    # Compact SQLite file
    conn.execute("VACUUM")
    conn.close()
    if docx_zip:
        docx_zip.close()

    print(
        f"\nIndexing summary: docs={meta['totalDocsIndexed']}, rag_chunks={meta['totalRagChunks']}, "
        f"shards={meta['shardCounts']}"
    )


if __name__ == "__main__":
    main()
