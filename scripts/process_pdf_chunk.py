#!/usr/bin/env python3
"""
Step 2: Incremental Single-PDF Chunk Processor with Pause/Resume & Local SQLite + JSON Persistence.

Rules enforced:
- Processes ONLY ONE PDF at a time (by --doc or next pending/paused file).
- Reads page-by-page only within the active chunk (5–10 pages, default 8, capped at --max-chars).
- Keeps only a short document outline (outline.json) + current chunk in memory.
- Saves structured study sections immediately per chunk to:
    1) SQLite DB: src/data/studyLibrary/study_library.sqlite
    2) Per-chunk JSON: src/data/studyLibrary/chunks/<docId>/chunk_XXXX.json
    3) Manifest state: pdfs/manifest.json & src/data/studyLibrary/manifest.js
- Supports pause/resume without repeating completed chunks (--max-chunks, --resume, --pause).
- Marks unreadable/scanned pages as "OCR review required" (never guesses missing text/numbers).
- Flags conflicts ("Subject-matter review required") and older/amendable rules ("Check latest official order").
- Generates a compact chapter index (chunks/<docId>/chapters.json + indexes.js) once all chunks of the PDF complete.
"""

import argparse
import json
import logging
import os
import re
import shutil
import sqlite3
import subprocess
import sys
import time
import warnings
from pypdf import PdfReader

logging.disable(logging.CRITICAL)
warnings.filterwarnings("ignore")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDFS_DIR = os.path.join(ROOT, "pdfs")
OUT_DIR = os.path.join(ROOT, "src", "data", "studyLibrary")
CHUNKS_ROOT = os.path.join(OUT_DIR, "chunks")
DB_PATH = os.path.join(OUT_DIR, "study_library.sqlite")
MANIFEST_JSON = os.path.join(PDFS_DIR, "manifest.json")
MANIFEST_JS = os.path.join(OUT_DIR, "manifest.js")
INDEXES_JS = os.path.join(OUT_DIR, "indexes.js")
CHUNK_LOADER_JS = os.path.join(OUT_DIR, "chunkLoader.js")

os.makedirs(CHUNKS_ROOT, exist_ok=True)


def init_db(conn: sqlite3.Connection):
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS documents (
            doc_id TEXT PRIMARY KEY,
            filename TEXT NOT NULL,
            document_title TEXT NOT NULL,
            version_or_date TEXT,
            page_count INTEGER,
            status TEXT,
            next_page INTEGER,
            chunks_completed INTEGER,
            total_chunks INTEGER,
            official_url TEXT,
            updated_at TEXT
        );
        CREATE TABLE IF NOT EXISTS chunks (
            chunk_id TEXT PRIMARY KEY,
            doc_id TEXT NOT NULL,
            chunk_index INTEGER NOT NULL,
            start_page INTEGER NOT NULL,
            end_page INTEGER NOT NULL,
            char_count INTEGER NOT NULL,
            status TEXT NOT NULL,
            review_status TEXT NOT NULL,
            ocr_pages_json TEXT,
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS sections (
            id TEXT PRIMARY KEY,
            doc_id TEXT NOT NULL,
            chunk_id TEXT NOT NULL,
            chunk_index INTEGER NOT NULL,
            document_title TEXT NOT NULL,
            version_or_date TEXT,
            pdf_filename TEXT NOT NULL,
            pdf_page TEXT NOT NULL,
            printed_page TEXT,
            chapter TEXT,
            section_title TEXT NOT NULL,
            section_title_te TEXT,
            source_text TEXT NOT NULL,
            study_explanation TEXT NOT NULL,
            study_explanation_te TEXT,
            review_status TEXT NOT NULL,
            review_note TEXT,
            official_url TEXT,
            key_terms_json TEXT
        );
        CREATE TABLE IF NOT EXISTS chapter_index (
            id TEXT PRIMARY KEY,
            doc_id TEXT NOT NULL,
            chapter_order INTEGER NOT NULL,
            chapter_title TEXT NOT NULL,
            pdf_pages TEXT NOT NULL,
            printed_pages TEXT,
            section_count INTEGER NOT NULL,
            review_status TEXT NOT NULL,
            summary_json TEXT NOT NULL
        );
        """
    )
    conn.commit()


def load_manifest():
    if not os.path.isfile(MANIFEST_JSON):
        raise FileNotFoundError(f"Manifest not found at {MANIFEST_JSON}. Run scripts/pdf_manifest.py first.")
    with open(MANIFEST_JSON, "r", encoding="utf-8") as f:
        return json.load(f)


def save_manifest(manifest):
    counts = {"pending": 0, "in_progress": 0, "paused": 0, "completed": 0, "ocr_required": 0, "error": 0}
    for entry in manifest["files"]:
        st = entry.get("processingStatus", "pending")
        counts[st] = counts.get(st, 0) + 1
    manifest["statusCounts"] = counts
    manifest["generatedAt"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())

    with open(MANIFEST_JSON, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)
    with open(MANIFEST_JS, "w", encoding="utf-8") as f:
        f.write("// Auto-generated compact manifest from ./pdfs/ (header/page-count scan only).\n")
        f.write("// Tracks per-file and per-page-range incremental extraction state.\n\n")
        f.write(f"export const PDF_MANIFEST = {json.dumps(manifest, indent=2, ensure_ascii=False)};\n")


def load_outline(doc_id: str, doc_entry: dict) -> dict:
    doc_dir = os.path.join(CHUNKS_ROOT, doc_id)
    os.makedirs(doc_dir, exist_ok=True)
    outline_path = os.path.join(doc_dir, "outline.json")
    if os.path.isfile(outline_path):
        with open(outline_path, "r", encoding="utf-8") as f:
            return json.load(f)
    return {
        "docId": doc_id,
        "filename": doc_entry["filename"],
        "documentTitle": doc_entry["documentTitle"],
        "versionOrDate": doc_entry.get("versionOrDate", ""),
        "activeChapter": "Front Matter / Opening Sections",
        "chaptersSeen": [],
        "totalSectionsSaved": 0,
    }


def save_outline(doc_id: str, outline: dict):
    doc_dir = os.path.join(CHUNKS_ROOT, doc_id)
    os.makedirs(doc_dir, exist_ok=True)
    with open(os.path.join(doc_dir, "outline.json"), "w", encoding="utf-8") as f:
        json.dump(outline, f, indent=2, ensure_ascii=False)


def clean_text_dtp(raw: str) -> str:
    if not raw:
        return ""
    text = raw.replace("\r\n", "\n").replace("\r", "\n")
    lines = [re.sub(r"[ \t]+", " ", ln).strip() for ln in text.split("\n")]
    out = []
    buf = []
    break_pat = re.compile(
        r"^(\([ivxIVXa-z0-9]{1,4}\)|[0-9]{1,3}[\.\)]|[•●\-–]|CHAPTER\b|Chapter\b|Rule\s+[0-9]+|APPENDIX\b|Appendix\b|SB\s*Order\b|Note\s*[0-9]*:|Table\b|SCHEDULE\b|Sl\.?\s*No|Sr\.?\s*No)",
        re.I,
    )

    def flush():
        if buf:
            joined = re.sub(r"\s+([,.;:)])", r"\1", " ".join(buf))
            out.append(joined)
            buf.clear()

    for ln in lines:
        if not ln:
            flush()
            continue
        if break_pat.match(ln) or (ln.isupper() and len(ln) > 5):
            flush()
            buf.append(ln)
            if ln.endswith((".", ":", ";")):
                flush()
        else:
            if buf and buf[-1].endswith("-"):
                buf[-1] = buf[-1][:-1] + ln
            else:
                buf.append(ln)
    flush()
    return "\n\n".join(out).strip()


def looks_garbled_ocr(text: str) -> bool:
    """Detect corrupted legacy KrutiDev/broken-glyph OCR output so we never guess."""
    if not text or len(text) < 40:
        return False
    # High density of bizarre mixed punctuation/tilde/symbols typical of failed Devanagari OCR
    weird = len(re.findall(r"[~`|\\^{}\[\]§¶¤¦]", text))
    # Broken isolated 1-2 char clusters ratio
    tokens = text.split()
    if len(tokens) > 25:
        short_tokens = sum(1 for t in tokens if len(t) <= 2 and not re.match(r"^[0-9ivxIVXa-zA-Z\.\(\)]+$", t))
        if weird / max(1, len(text)) > 0.03 or short_tokens / len(tokens) > 0.45:
            return True
    return False


def try_ocr_page(pdf_path: str, page_num_1based: int):
    """Attempt single-page OCR only if external pdftoppm + tesseract are installed."""
    tess = shutil.which("tesseract")
    pdftoppm = shutil.which("pdftoppm")
    if not (tess and pdftoppm):
        return None, "Local OCR binary (tesseract/pdftoppm) not installed"
    tmp_prefix = os.path.join(CHUNKS_ROOT, "_ocr_tmp")
    try:
        subprocess.run(
            [pdftoppm, "-png", "-f", str(page_num_1based), "-l", str(page_num_1based), "-singlefile", pdf_path, tmp_prefix],
            check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=30
        )
        img_path = tmp_prefix + ".png"
        if not os.path.isfile(img_path):
            return None, "OCR render failed"
        res = subprocess.run([tess, img_path, "stdout"], check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=30)
        os.remove(img_path)
        return res.stdout.decode("utf-8", errors="replace").strip(), None
    except Exception as e:
        return None, f"OCR attempt skipped ({str(e)[:60]})"


def detect_heading_and_printed_page(raw_page: str, current_chapter: str):
    lines = [re.sub(r"\s+", " ", ln).strip() for ln in raw_page.splitlines() if ln.strip()]
    chapter = current_chapter
    printed = ""
    section_title = ""

    # Printed page detection ("Page 12 of 239", standalone small integer header/footer)
    if lines:
        m_p = re.search(r"\bPage\s+([0-9]+(?:\s+of\s+[0-9]+)?)\b", " ".join(lines[:3] + lines[-2:]), re.I)
        if m_p:
            printed = f"Page {m_p.group(1)}"
        elif re.match(r"^[0-9]{1,4}$", lines[0]):
            printed = f"Printed p. {lines[0]}"
        elif re.match(r"^[0-9]{1,4}$", lines[-1]):
            printed = f"Printed p. {lines[-1]}"

    # Chapter / Appendix / SB Order detection
    for ln in lines[:10]:
        if re.match(r"^(CHAPTER|Chapter)\s+[0-9IVX]+.*", ln):
            chapter = ln[:110]
            break
        if re.match(r"^(APPENDIX|Appendix)\s+[IVX]+.*", ln):
            chapter = ln[:110]
            break
        if re.match(r"^SB\s*Order\s*(No\.?)?\s*[0-9]+\s*/\s*20[0-9]{2}", ln, re.I):
            chapter = ln[:110]
            break
        if re.match(r"^SCHEDULE\s+[IVX]+", ln, re.I):
            chapter = ln[:110]
            break

    # Section title extraction from prominent lines
    for ln in lines[:12]:
        if ln == printed.replace("Printed p. ", "") or re.match(r"^Page\s+[0-9]+", ln, re.I):
            continue
        if len(ln) >= 6 and (
            re.match(r"^[0-9]+(\.[0-9]+)+\s+.+", ln)
            or re.match(r"^Rule\s+[0-9]+", ln, re.I)
            or (ln.isupper() and len(ln) <= 95)
            or re.match(r"^[0-9]{1,3}\.\s+[A-Z]", ln)
        ):
            section_title = ln[:120]
            break
    if not section_title and lines:
        for ln in lines[:5]:
            if len(ln) > 8 and not re.match(r"^[0-9]{1,4}$", ln):
                section_title = ln[:110]
                break

    return chapter, section_title or chapter, printed


def classify_review_status(doc_entry: dict, cleaned_text: str, page_is_ocr: bool, garbled: bool):
    if page_is_ocr or garbled:
        return (
            "OCR review required",
            "Source PDF page lacks clean extractable text (scanned image or legacy font encoding). Never guessed.",
        )

    lower = cleaned_text.lower()
    doc_id = doc_entry["docId"]

    # Explicit conflict checks grounded in cross-PDF differences
    if "form 60" in lower or "form-60" in lower or "15g" in lower or "15h" in lower:
        if "manual-2026" in doc_entry["documentTitle"].lower() or "2026" in doc_entry.get("versionOrDate", ""):
            return (
                "Subject-matter review required",
                "Mentions Form 60/15G/15H; compare against SB Order 02/2026 (27.04.2026) & Income-tax Rules 2026 Forms 97/98/121.",
            )
    if "fifteen lakh" in lower and "30" in lower and "senior citizen" in lower:
        return (
            "Subject-matter review required",
            "Source page contains both 30 lakhs and an unedited 'fifteen lakh' reference; verify against statutory SCSS limit (₹30,00,000).",
        )
    if "form no. 97" in lower or "form no. 121" in lower or "sb order no. 02" in lower:
        return (
            "Subject-matter review required",
            "Income-tax Rules 2026 Forms 97/98/121 modify Form 60/61/15G/15H wording in earlier manuals; both must be reviewed side-by-side.",
        )
    if any(k in doc_id for k in ["legacy", "2007", "2023", "2024", "vol-5", "vol-7", "vol-6", "pyq"]):
        return (
            "Check latest official order",
            "Historical / pre-2026 document or circular; verify latest applicability against Post Office Act 2023, PO Regulations 2024 & POSB Manual-2026.",
        )
    if "rate of interest" in lower or "interest rate" in lower or "mssc" in lower or "mahila samman" in lower:
        return (
            "Check latest official order",
            "Contains scheme interest rates or sunset provisions (e.g. MSSC stopped 31.03.2025) — verify current order on indiapost.gov.in.",
        )
    if any(w in lower for w in ["bonus", "gst", "rpli", "pli policy"]):
        return (
            "Check latest official order",
            "Verify annual PLI/RPLI bonus rates, GST exemptions (0% w.e.f. 22.09.2025), and 2026 RPLI eligibility updates on indiapost.gov.in.",
        )
    return ("Verified from PDF", "")


def build_grounded_explanation(section_title: str, source_text: str, review_status: str, doc_title: str, page_str: str):
    """Build strictly source-grounded simple study summary without inventing any facts."""
    if review_status == "OCR review required":
        en = f"OCR review required for {doc_title} (PDF p. {page_str}). Readable text could not be extracted safely from this page image; inspect via View Original PDF."
        te = f"{doc_title} (PDF పేజీ {page_str}) లోని చిత్రం నుండి టెక్స్ట్ చదవడం సాధ్యం కాలేదు. ఊహించి రాయకుండా 'OCR review required' గా గుర్తించాము — అసలు PDF చూడండి."
        return en, te

    # Summarize strictly from extracted first sentences (no invented facts!)
    compact = re.sub(r"\s+", " ", source_text).strip()
    sents = re.split(r"(?<=[\.\?\!])\s+", compact)
    lead = " ".join(sents[:2]).strip()
    if len(lead) > 360:
        lead = lead[:357].rsplit(" ", 1)[0] + "..."

    en = f"Extracted from {doc_title} (PDF p. {page_str}) under '{section_title}'. Core source statement: {lead}"
    te = f"{doc_title} (PDF పేజీ {page_str}) — '{section_title}' విభాగం నుండి అసలు పాఠ్యాన్ని యథాతథంగా సేకరించాము. కీలక నియమాలను కింది Source Text లో చదువుకోవచ్చు."
    return en, te


def extract_key_terms_from_text(text: str):
    codes = sorted(set(re.findall(r"\b(?:SB-\d+[A-Za-z0-9\(\)]*|Form-\d+|Form No\.\s*\d+|Rule\s+\d+[A-Za-z]?|[HC][A-Z]{3,7})\b", text)))
    return codes[:6]


def process_one_chunk(conn: sqlite3.Connection, doc_entry: dict, outline: dict, reader: PdfReader, chunk_index: int, start_page: int, chunk_pages: int, max_chars: int):
    doc_id = doc_entry["docId"]
    total_pages = doc_entry["pageCount"]
    pdf_path = os.path.join(PDFS_DIR, doc_entry["filename"])

    end_limit = min(total_pages, start_page + chunk_pages - 1)
    pages_data = []
    cumulative_chars = 0
    actual_end = start_page
    ocr_pages = []
    current_chapter = outline.get("activeChapter", "Opening Section")

    for p in range(start_page, end_limit + 1):
        raw = (reader.pages[p - 1].extract_text() or "").strip()
        page_ocr_flag = False
        garbled_flag = False

        if len(raw) < 30:
            ocr_txt, ocr_err = try_ocr_page(pdf_path, p)
            if ocr_txt and len(ocr_txt) >= 30 and not looks_garbled_ocr(ocr_txt):
                raw = ocr_txt
                page_ocr_flag = True  # Uncertain OCR until human verifies
                ocr_pages.append(p)
            else:
                page_ocr_flag = True
                ocr_pages.append(p)
                raw = ""
        elif looks_garbled_ocr(raw):
            garbled_flag = True
            ocr_pages.append(p)

        cleaned = clean_text_dtp(raw) if raw and not garbled_flag else ""
        if p > start_page and cumulative_chars + len(cleaned) > max_chars and cumulative_chars > 2000:
            break

        actual_end = p
        cumulative_chars += len(cleaned)

        if cleaned:
            chap, sec_title, printed = detect_heading_and_printed_page(raw, current_chapter)
            current_chapter = chap
        else:
            chap = current_chapter
            sec_title = f"PDF Page {p} (OCR Review Required)"
            printed = f"PDF p. {p}"

        pages_data.append({
            "pdfPage": p,
            "printedPage": printed or f"PDF p. {p}",
            "chapter": chap,
            "sectionTitle": sec_title,
            "sourceText": cleaned if cleaned else f"OCR review required — source PDF page {p} has no clean extractable text (scanned image or legacy encoding). Do not reconstruct by guessing.",
            "ocrFlag": page_ocr_flag,
            "garbledFlag": garbled_flag,
        })

    # Group adjacent pages in this chunk that share the same chapter or keep concise ~2-page sections
    sections = []
    buf_pages = []

    def flush_section():
        if not buf_pages:
            return
        p_first = buf_pages[0]["pdfPage"]
        p_last = buf_pages[-1]["pdfPage"]
        p_str = str(p_first) if p_first == p_last else f"{p_first}–{p_last}"
        pr_str = buf_pages[0]["printedPage"] if p_first == p_last else f"{buf_pages[0]['printedPage']} to {buf_pages[-1]['printedPage']}"
        combined_src = "\n\n".join(
            [f"[PDF p.{x['pdfPage']}]\n{x['sourceText']}" for x in buf_pages]
        )
        if len(combined_src) > 10000:
            combined_src = combined_src[:9900].rsplit("\n", 1)[0] + "\n[...view full page in Original PDF]"
        any_ocr = any(x["ocrFlag"] for x in buf_pages)
        any_garbled = any(x["garbledFlag"] for x in buf_pages)
        r_status, r_note = classify_review_status(doc_entry, combined_src, any_ocr, any_garbled)
        exp_en, exp_te = build_grounded_explanation(
            buf_pages[0]["sectionTitle"], combined_src, r_status, doc_entry["documentTitle"], p_str
        )
        sid = f"{doc_id}--c{chunk_index:04d}-p{p_first:04d}"
        key_terms = extract_key_terms_from_text(combined_src)
        sections.append({
            "id": sid,
            "docId": doc_id,
            "documentTitle": doc_entry["documentTitle"],
            "versionOrDate": doc_entry.get("versionOrDate", ""),
            "pdfFilename": doc_entry["filename"],
            "pdfPage": p_str,
            "pdfPageStart": p_first,
            "printedPage": pr_str,
            "chapter": buf_pages[0]["chapter"],
            "sectionTitle": buf_pages[0]["sectionTitle"],
            "sectionTitleTe": "",
            "sourceText": combined_src,
            "studyExplanation": exp_en,
            "studyExplanationTe": exp_te,
            "reviewStatus": r_status,
            "reviewNote": r_note,
            "officialUrl": doc_entry.get("officialUrl", "https://www.indiapost.gov.in"),
            "keyTerms": key_terms,
        })
        buf_pages.clear()

    for pd in pages_data:
        if buf_pages and (
            pd["chapter"] != buf_pages[0]["chapter"]
            or pd["ocrFlag"] != buf_pages[0]["ocrFlag"]
            or pd["garbledFlag"] != buf_pages[0]["garbledFlag"]
            or len(buf_pages) >= 2
        ):
            flush_section()
        buf_pages.append(pd)
    flush_section()

    chunk_id = f"{doc_id}--chunk-{chunk_index:04d}"
    chunk_review = "OCR review required" if len(ocr_pages) == (actual_end - start_page + 1) else (
        "Subject-matter review required"
        if any(s["reviewStatus"] == "Subject-matter review required" for s in sections)
        else (
            "OCR review required"
            if any(s["reviewStatus"] == "OCR review required" for s in sections)
            else ("Check latest official order" if any(s["reviewStatus"] == "Check latest official order" for s in sections) else "Verified from PDF")
        )
    )
    now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())

    chunk_payload = {
        "chunkId": chunk_id,
        "docId": doc_id,
        "chunkIndex": chunk_index,
        "startPage": start_page,
        "endPage": actual_end,
        "charCount": cumulative_chars,
        "reviewStatus": chunk_review,
        "ocrPages": ocr_pages,
        "savedAt": now,
        "sections": sections,
    }

    # Immediate persistence 1: Per-chunk JSON + lazy ES module
    doc_chunk_dir = os.path.join(CHUNKS_ROOT, doc_id)
    os.makedirs(doc_chunk_dir, exist_ok=True)
    chunk_file = os.path.join(doc_chunk_dir, f"chunk_{chunk_index:04d}.json")
    with open(chunk_file, "w", encoding="utf-8") as f:
        json.dump(chunk_payload, f, indent=2, ensure_ascii=False)
    chunk_js = os.path.join(doc_chunk_dir, f"chunk_{chunk_index:04d}.js")
    with open(chunk_js, "w", encoding="utf-8") as f:
        f.write(f"// Extracted chunk {chunk_index} for {doc_id} (PDF pp.{start_page}-{actual_end})\n")
        f.write(f"export default {json.dumps(chunk_payload, indent=2, ensure_ascii=False)};\n")
    sync_chunk_loader_js()

    # Immediate persistence 2: Local SQLite DB
    conn.execute(
        """INSERT OR REPLACE INTO chunks
           (chunk_id, doc_id, chunk_index, start_page, end_page, char_count, status, review_status, ocr_pages_json, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (chunk_id, doc_id, chunk_index, start_page, actual_end, cumulative_chars, "completed", chunk_review, json.dumps(ocr_pages), now),
    )
    for s in sections:
        conn.execute(
            """INSERT OR REPLACE INTO sections
               (id, doc_id, chunk_id, chunk_index, document_title, version_or_date, pdf_filename, pdf_page, printed_page, chapter, section_title, section_title_te, source_text, study_explanation, study_explanation_te, review_status, review_note, official_url, key_terms_json)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                s["id"], doc_id, chunk_id, chunk_index, s["documentTitle"], s["versionOrDate"], s["pdfFilename"],
                s["pdfPage"], s["printedPage"], s["chapter"], s["sectionTitle"], s["sectionTitleTe"],
                s["sourceText"], s["studyExplanation"], s["studyExplanationTe"], s["reviewStatus"],
                s["reviewNote"], s["officialUrl"], json.dumps(s["keyTerms"]),
            ),
        )
    conn.commit()

    # Update short document outline (no raw prior text kept!)
    outline["activeChapter"] = current_chapter
    for s in sections:
        if s["chapter"] not in outline["chaptersSeen"]:
            outline["chaptersSeen"].append(s["chapter"])
    outline["totalSectionsSaved"] = outline.get("totalSectionsSaved", 0) + len(sections)
    save_outline(doc_id, outline)

    return chunk_payload


def finalize_chapter_index(conn: sqlite3.Connection, doc_entry: dict):
    """Build compact chapter index strictly from saved section metadata once a PDF finishes all chunks."""
    doc_id = doc_entry["docId"]
    rows = conn.execute(
        """SELECT id, chunk_index, chapter, pdf_page, pdf_filename, printed_page, section_title, review_status, key_terms_json
           FROM sections WHERE doc_id = ? ORDER BY chunk_index, id""",
        (doc_id,),
    ).fetchall()

    grouped = {}
    order = []
    for sid, cidx, chap, pdf_page, pdf_fn, printed_page, sec_title, r_status, kt_json in rows:
        key = chap or "General"
        if key not in grouped:
            grouped[key] = {
                "chapterTitle": key,
                "pages": [],
                "printed": [],
                "sectionCount": 0,
                "statuses": set(),
                "keyTerms": [],
                "chunkIndexes": set(),
                "sectionsMeta": [],
            }
            order.append(key)
        g = grouped[key]
        g["pages"].append(pdf_page)
        if printed_page:
            g["printed"].append(printed_page)
        g["sectionCount"] += 1
        g["statuses"].add(r_status)
        g["chunkIndexes"].add(cidx)
        for t in json.loads(kt_json or "[]"):
            if t not in g["keyTerms"]:
                g["keyTerms"].append(t)
        g["sectionsMeta"].append({
            "id": sid,
            "chunkIndex": cidx,
            "sectionTitle": sec_title,
            "pdfPage": pdf_page,
            "reviewStatus": r_status,
        })

    chapters_out = []
    conn.execute("DELETE FROM chapter_index WHERE doc_id = ?", (doc_id,))
    for idx, key in enumerate(order, start=1):
        g = grouped[key]
        if "Subject-matter review required" in g["statuses"]:
            chap_status = "Subject-matter review required"
        elif "OCR review required" in g["statuses"]:
            chap_status = "OCR review required"
        elif "Check latest official order" in g["statuses"]:
            chap_status = "Check latest official order"
        else:
            chap_status = "Verified from PDF"

        first_p = g["pages"][0].split("–")[0]
        last_p = g["pages"][-1].split("–")[-1]
        pdf_span = first_p if first_p == last_p else f"{first_p}–{last_p}"
        cid = f"{doc_id}--ch-{idx:03d}"
        entry = {
            "id": cid,
            "chapterOrder": idx,
            "chapterTitle": g["chapterTitle"],
            "pdfPages": pdf_span,
            "printedPages": g["printed"][0] if g["printed"] else "",
            "sectionCount": g["sectionCount"],
            "reviewStatus": chap_status,
            "chunkIndexes": sorted(g["chunkIndexes"]),
            "keyTerms": g["keyTerms"][:10],
            "sectionsMeta": g["sectionsMeta"],
        }
        chapters_out.append(entry)
        conn.execute(
            """INSERT INTO chapter_index
               (id, doc_id, chapter_order, chapter_title, pdf_pages, printed_pages, section_count, review_status, summary_json)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (cid, doc_id, idx, entry["chapterTitle"], pdf_span, entry["printedPages"], entry["sectionCount"], chap_status, json.dumps(entry, ensure_ascii=False)),
        )
    conn.commit()

    idx_obj = {
        "docId": doc_id,
        "filename": doc_entry["filename"],
        "documentTitle": doc_entry["documentTitle"],
        "versionOrDate": doc_entry.get("versionOrDate", ""),
        "subject": doc_entry.get("subject", ""),
        "pageCount": doc_entry["pageCount"],
        "officialUrl": doc_entry.get("officialUrl", ""),
        "chapters": chapters_out,
    }
    idx_path = os.path.join(CHUNKS_ROOT, doc_id, "chapters.json")
    with open(idx_path, "w", encoding="utf-8") as f:
        json.dump(idx_obj, f, indent=2, ensure_ascii=False)

    # Also update lightweight JS index registry for completed/partially processed docs
    sync_indexes_js()
    return f"chunks/{doc_id}/chapters.json", chapters_out


def sync_chunk_loader_js():
    cases = []
    for dname in sorted(os.listdir(CHUNKS_ROOT)):
        ddir = os.path.join(CHUNKS_ROOT, dname)
        if not os.path.isdir(ddir):
            continue
        for fn in sorted(os.listdir(ddir)):
            m = re.match(r"^chunk_(\d{4})\.js$", fn)
            if m:
                cidx = int(m.group(1))
                key = f"{dname}::{cidx}"
                cases.append((key, f"./chunks/{dname}/{fn}"))
    with open(CHUNK_LOADER_JS, "w", encoding="utf-8") as f:
        f.write("// Auto-generated lazy per-chunk loader for processed PDF chunks.\n")
        f.write("// Loads ONLY the requested chunk into memory.\n\n")
        f.write("export async function loadStudyChunk(docId, chunkIndex) {\n")
        f.write("  const key = `${docId}::${chunkIndex}`;\n")
        f.write("  switch (key) {\n")
        for key, rel in cases:
            f.write(f"    case '{key}':\n      return (await import('{rel}')).default;\n")
        f.write("    default:\n      return null;\n  }\n}\n")


def sync_indexes_js():
    all_indexes = {}
    for dname in sorted(os.listdir(CHUNKS_ROOT)):
        ddir = os.path.join(CHUNKS_ROOT, dname)
        if not os.path.isdir(ddir):
            continue
        cpath = os.path.join(ddir, "chapters.json")
        if os.path.isfile(cpath):
            with open(cpath, "r", encoding="utf-8") as f:
                all_indexes[dname] = json.load(f)
    with open(INDEXES_JS, "w", encoding="utf-8") as f:
        f.write("// Compact Chapter Indexes generated for completed PDFs (and active outlines).\n")
        f.write("// Individual chunk files under ./chunks/<docId>/chunk_XXXX.js are loaded lazily on demand.\n\n")
        f.write(f"export const COMPLETED_CHAPTER_INDEXES = {json.dumps(all_indexes, indent=2, ensure_ascii=False)};\n")


def select_target_doc(manifest: dict, doc_arg: str):
    if doc_arg:
        for f in manifest["files"]:
            if f["docId"] == doc_arg or f["filename"].lower() == doc_arg.lower():
                return f
        raise ValueError(f"Document '{doc_arg}' not found in manifest.")
    # Prefer resuming an in_progress or paused doc first, then pending
    for st in ("in_progress", "paused", "pending"):
        for f in manifest["files"]:
            if f["processingStatus"] == st:
                return f
    return None


def main():
    parser = argparse.ArgumentParser(description="Incremental Single-PDF Chunk Extractor")
    parser.add_argument("--doc", help="Target docId or exact PDF filename")
    parser.add_argument("--chunk-pages", type=int, default=8, help="Pages per chunk (5-10 recommended)")
    parser.add_argument("--max-chars", type=int, default=32000, help="Max extracted characters per chunk (~8k-10k tokens)")
    parser.add_argument("--max-chunks", type=int, default=0, help="Process at most N chunks in this run then pause cleanly (0 = finish this single PDF)")
    parser.add_argument("--pause", action="store_true", help="Mark target doc paused without processing new chunks")
    parser.add_argument("--reset", action="store_true", help="Reset saved chunks & cursor for target doc before processing")
    parser.add_argument("--status", action="store_true", help="Print compact manifest status and exit")
    args = parser.parse_args()

    manifest = load_manifest()
    if args.status:
        print(f"Manifest: {manifest['totalFiles']} files | {manifest['totalPages']} pages | {manifest['statusCounts']}")
        for f in manifest["files"]:
            if f["processingStatus"] != "pending":
                print(f"  [{f['processingStatus']}] {f['docId']} ({f['filename']}) -> nextPage={f['nextPage']}/{f['pageCount']}, chunks={f['chunksCompleted']}")
        return

    doc_entry = select_target_doc(manifest, args.doc)
    if not doc_entry:
        print("All manifest files are already completed or no matching file found.")
        return

    doc_id = doc_entry["docId"]
    conn = sqlite3.connect(DB_PATH)
    init_db(conn)

    if args.pause:
        if doc_entry["processingStatus"] not in ("completed", "ocr_required"):
            doc_entry["processingStatus"] = "paused"
            doc_entry["lastUpdatedAt"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
            conn.execute("UPDATE documents SET status = ?, updated_at = ? WHERE doc_id = ?", ("paused", doc_entry["lastUpdatedAt"], doc_id))
            conn.commit()
            save_manifest(manifest)
        print(f"Paused '{doc_id}' at nextPage={doc_entry['nextPage']}/{doc_entry['pageCount']}")
        conn.close()
        return

    if args.reset:
        doc_entry["processingStatus"] = "pending"
        doc_entry["nextPage"] = 1
        doc_entry["chunksCompleted"] = 0
        doc_entry["completedPageRanges"] = []
        doc_entry["chapterIndexReady"] = False
        doc_entry["chapterIndexFile"] = None
        doc_entry["reviewFlags"] = []
        conn.execute("DELETE FROM chunks WHERE doc_id = ?", (doc_id,))
        conn.execute("DELETE FROM sections WHERE doc_id = ?", (doc_id,))
        conn.execute("DELETE FROM chapter_index WHERE doc_id = ?", (doc_id,))
        conn.commit()
        doc_chunk_dir = os.path.join(CHUNKS_ROOT, doc_id)
        if os.path.isdir(doc_chunk_dir):
            shutil.rmtree(doc_chunk_dir)
        save_manifest(manifest)

    if doc_entry["processingStatus"] == "completed":
        print(f"'{doc_id}' is already completed ({doc_entry['chunksCompleted']} chunks). Use --reset to reprocess.")
        return

    pdf_path = os.path.join(PDFS_DIR, doc_entry["filename"])
    reader = PdfReader(pdf_path, strict=False)
    outline = load_outline(doc_id, doc_entry)
    chunk_pages = max(1, min(10, args.chunk_pages))

    doc_entry["chunkSize"] = chunk_pages
    doc_entry["processingStatus"] = "in_progress"
    save_manifest(manifest)

    processed_this_run = 0
    try:
        while doc_entry["nextPage"] <= doc_entry["pageCount"]:
            if args.max_chunks > 0 and processed_this_run >= args.max_chunks:
                doc_entry["processingStatus"] = "paused"
                conn.execute("UPDATE documents SET status = ?, updated_at = ? WHERE doc_id = ?", ("paused", time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), doc_id))
                conn.commit()
                save_manifest(manifest)
                print(
                    f"Paused cleanly after {processed_this_run} chunk(s): {doc_id} "
                    f"(resume at page {doc_entry['nextPage']}/{doc_entry['pageCount']})",
                    flush=True,
                )
                return

            chunk_idx = doc_entry["chunksCompleted"] + 1
            start_p = doc_entry["nextPage"]
            chunk_res = process_one_chunk(conn, doc_entry, outline, reader, chunk_idx, start_p, chunk_pages, args.max_chars)

            doc_entry["chunksCompleted"] = chunk_idx
            doc_entry["completedPageRanges"].append({
                "chunkIndex": chunk_idx,
                "startPage": chunk_res["startPage"],
                "endPage": chunk_res["endPage"],
                "reviewStatus": chunk_res["reviewStatus"],
                "sectionCount": len(chunk_res["sections"]),
                "savedAt": chunk_res["savedAt"],
            })
            if chunk_res["reviewStatus"] not in doc_entry["reviewFlags"]:
                doc_entry["reviewFlags"].append(chunk_res["reviewStatus"])
            doc_entry["nextPage"] = chunk_res["endPage"] + 1
            doc_entry["lastUpdatedAt"] = chunk_res["savedAt"]
            doc_entry["totalChunks"] = max(doc_entry.get("totalChunks", 0), chunk_idx)

            conn.execute(
                """INSERT OR REPLACE INTO documents
                   (doc_id, filename, document_title, version_or_date, page_count, status, next_page, chunks_completed, total_chunks, official_url, updated_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    doc_id, doc_entry["filename"], doc_entry["documentTitle"], doc_entry["versionOrDate"],
                    doc_entry["pageCount"], doc_entry["processingStatus"], doc_entry["nextPage"],
                    doc_entry["chunksCompleted"], doc_entry["totalChunks"], doc_entry["officialUrl"],
                    doc_entry["lastUpdatedAt"],
                ),
            )
            conn.commit()
            save_manifest(manifest)
            processed_this_run += 1
            print(
                f"  Saved chunk {chunk_idx} [{doc_id}] pp.{chunk_res['startPage']}–{chunk_res['endPage']} "
                f"({chunk_res['charCount']} chars, {len(chunk_res['sections'])} sections, status={chunk_res['reviewStatus']})",
                flush=True,
            )

        # All chunks of this single PDF completed -> build short chapter index
        idx_rel, chapters = finalize_chapter_index(conn, doc_entry)
        all_ocr = all(r["reviewStatus"] == "OCR review required" for r in doc_entry["completedPageRanges"])
        doc_entry["processingStatus"] = "ocr_required" if all_ocr else "completed"
        doc_entry["chapterIndexReady"] = True
        doc_entry["chapterIndexFile"] = idx_rel
        conn.execute(
            "UPDATE documents SET status = ?, updated_at = ? WHERE doc_id = ?",
            (doc_entry["processingStatus"], time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), doc_id),
        )
        conn.commit()
        save_manifest(manifest)
        print(
            f"Completed PDF '{doc_id}': {doc_entry['chunksCompleted']} chunks -> {len(chapters)} chapters indexed at {idx_rel}",
            flush=True,
        )
    except Exception as e:
        doc_entry["processingStatus"] = "paused"
        doc_entry["errorMessage"] = f"Paused on error at p.{doc_entry['nextPage']}: {str(e)[:120]}"
        save_manifest(manifest)
        raise
    finally:
        conn.close()


if __name__ == "__main__":
    main()
