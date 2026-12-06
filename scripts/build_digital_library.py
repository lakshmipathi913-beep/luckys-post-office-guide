#!/usr/bin/env python3
"""
Build NDLI-inspired Digital Book Repository (src/data/digitalLibrary/) from all
uploaded DOCX exports & PLI/RPLI PDFs — zero user-facing "chunks" splitting!

Produces:
- src/data/digitalLibrary/catalog.js     : Dublin Core / NDLI metadata + ToC per book
- src/data/digitalLibrary/books/<id>.js  : Complete page-by-page Digital Book modules
- src/data/digitalLibrary/bookLoader.js  : Lazy full-book loader loadDigitalBook(docId)
"""

from __future__ import annotations

import csv
import io
import json
import os
import re
import shutil
import sys
import time
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPTS_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPTS_DIR not in sys.path:
    sys.path.insert(0, SCRIPTS_DIR)

from ingest_rag import (  # noqa: E402
    DEFAULT_ZIP_PATH,
    OCR_STUB_RE,
    PDFS_DIR,
    extract_pages_from_docx_bytes,
    extract_pages_from_pdf_file,
    format_ranges,
)
from process_pdf_chunk import (  # noqa: E402
    clean_text_dtp,
    classify_review_status,
    detect_heading_and_printed_page,
    looks_garbled_ocr,
)

DIGITAL_ROOT = os.path.join(ROOT, "src", "data", "digitalLibrary")
BOOKS_DIR = os.path.join(DIGITAL_ROOT, "books")
MANIFEST_JSON = os.path.join(PDFS_DIR, "manifest.json")

NDLI_PROFILE = {
    "posb-cbs-manual-2026-part-1": {
        "creator": "Department of Posts (F.S. Division)",
        "itemType": "Official Manual",
        "language": "English",
        "learningLevel": "PA / SA Counter Staff",
        "abstract": "Core Post Office Savings Bank (CBS) Finacle manual covering Chapters 1–22 and Rules 1–179 across SB, TD, RD, MIS, SCSS, PPF, SSA, NSC, KVP, MSSC, e-KYC, and Deceased Claims.",
    },
    "posb-cbs-manual-2026-part-2": {
        "creator": "Department of Posts (F.S. Division)",
        "itemType": "Official Manual",
        "language": "English",
        "learningLevel": "PA / SA Counter Staff",
        "abstract": "Operational Appendices I–XXIX to POSB (CBS) Manual-2026 covering KYC/AML, CTS Cheque Clearing, ECS Outward, SCWF, TDS CPRC, HACINT, and NEFT/RTGS.",
    },
    "ptc-vadodara-ip-material-2026": {
        "creator": "Postal Training Centre (PTC), Vadodara",
        "itemType": "Training Compendium",
        "language": "English",
        "learningLevel": "Inspector Posts (IP-LDCE)",
        "abstract": "38-Chapter Inspector of Posts Induction Reading Material corrected up to 30.06.2026 covering PO Act 2023, PO Regulations 2024, APT 2.0, GFR/GeM, RTI, PIDPI, and BNS/BNSS/BSA 2023.",
    },
    "ptc-mysuru-ready-reckoner-2026": {
        "creator": "Postal Training Centre (PTC), Mysuru",
        "itemType": "Training Compendium",
        "language": "English",
        "learningLevel": "All Departmental Staff",
        "abstract": "Consolidated Ready Reckoner (Chapters I–XVII & Annexures) corrected up to 17.08.2026 covering mails, parcels, IT Modernization, POSB, and PLI/RPLI rules.",
    },
    "post-office-regulations-2024-gazette": {
        "creator": "Ministry of Communications (Department of Posts)",
        "itemType": "Statutory Gazette / Regulations",
        "language": "Hindi & English (Diglot)",
        "learningLevel": "All Departmental Staff",
        "abstract": "Official Gazette notification S.O. 5440(E) dated 16.12.2024 enacting The Post Office Regulations, 2024 under the Post Office Act, 2023.",
    },
    "scanned-manual-260p-ocr-pending": {
        "creator": "Department of Posts / Postal Reference",
        "itemType": "OCR Review Volume",
        "language": "English (Scanned Image PDF)",
        "learningLevel": "All Departmental Staff",
        "abstract": "Compilation of Post Office Act, Rules & Regulations — Edition 2025 (260 scanned pages; requires local OCR before readable full-text is available).",
    },
}


def enrich_ndli_meta(doc_entry: dict, text_pages: int, ocr_pages: int, ocr_ranges: str, toc: list[dict]) -> dict:
    doc_id = doc_entry["docId"]
    title = doc_entry["documentTitle"]
    prof = NDLI_PROFILE.get(doc_id, {})

    creator = prof.get("creator")
    if not creator:
        if "pli" in doc_id or "rpli" in doc_id:
            creator = "Directorate of Postal Life Insurance (PLI)"
        elif "sb-" in doc_id or "posb" in doc_id:
            creator = "Department of Posts (F.S. Division)"
        else:
            creator = "Department of Posts (India Post)"

    item_type = prof.get("itemType")
    if not item_type:
        if "sb-order" in doc_id or "circular" in doc_id:
            item_type = "SB Orders Compendium"
        elif "pli-table" in doc_id or "rpli-table" in doc_id or "annexure" in doc_id or "brochure" in doc_id:
            item_type = "Rate Table / Charter"
        elif "manual" in doc_id:
            item_type = "Official Manual"
        else:
            item_type = "Departmental Reference"

    language = prof.get("language") or ("Hindi & English (Diglot)" if "diglot" in title.lower() else "English")
    learning_level = prof.get("learningLevel") or (
        "PA / SA Counter Staff" if ("sb-" in doc_id or "posb" in doc_id) else "All Departmental Staff"
    )
    abstract = prof.get("abstract") or (
        f"{title} ({doc_entry.get('versionOrDate', 'Official Reference')}) — digital full-text copy from uploaded source {doc_entry['filename']}."
    )

    return {
        "docId": doc_id,
        "ndliHandle": f"ndli/india-post/{doc_id}",
        "title": title,
        "titleTe": doc_entry.get("documentTitleTe", ""),
        "filename": doc_entry["filename"],
        "creator": creator,
        "publisher": "India Post · www.indiapost.gov.in",
        "subject": doc_entry.get("subject", "India Post Reference"),
        "itemType": item_type,
        "language": language,
        "learningLevel": learning_level,
        "editionOrDate": doc_entry.get("versionOrDate", "See source"),
        "abstract": abstract,
        "totalPages": doc_entry["pageCount"],
        "readablePages": text_pages,
        "ocrPages": ocr_pages,
        "ocrRanges": ocr_ranges,
        "rightsAccess": "Open Study Reference (Independent Training Aid)",
        "officialUrl": doc_entry.get("officialUrl", "https://www.indiapost.gov.in/documents/guidelines"),
        "sizeMB": doc_entry.get("sizeMB", 0),
        "tocCount": len(toc),
        "status": "ocr_required" if (ocr_pages == doc_entry["pageCount"] and doc_entry["pageCount"] > 0) else "available",
        "toc": toc[:60],
    }


def main() -> None:
    manifest = json.load(open(MANIFEST_JSON, encoding="utf-8"))
    docx_zip = zipfile.ZipFile(DEFAULT_ZIP_PATH, "r") if os.path.isfile(DEFAULT_ZIP_PATH) else None
    docx_by_pdf: dict[str, str] = {}
    if docx_zip:
        for r in csv.DictReader(io.StringIO(docx_zip.read("conversion-manifest.csv").decode("utf-8-sig"))):
            docx_by_pdf[r["source_pdf"]] = r["output_docx"]

    if os.path.isdir(BOOKS_DIR):
        shutil.rmtree(BOOKS_DIR)
    os.makedirs(BOOKS_DIR, exist_ok=True)

    catalog_books = []
    loader_entries = []

    targets = [f for f in manifest["files"] if f["docId"] != "pyq-2019-to-2025-pa-sa"]

    for idx, doc_entry in enumerate(targets, start=1):
        fn = doc_entry["filename"]
        doc_id = doc_entry["docId"]
        if docx_zip and fn in docx_by_pdf:
            raw_pages = extract_pages_from_docx_bytes(docx_zip.read(docx_by_pdf[fn]))
        else:
            raw_pages = extract_pages_from_pdf_file(os.path.join(PDFS_DIR, fn))

        doc_entry["pageCount"] = len(raw_pages)
        pages_out = []
        ocr_nums = []
        text_count = 0
        current_chapter = doc_entry["documentTitle"]

        toc_map: dict[str, dict] = {}
        toc_order: list[str] = []

        for p_num, raw in enumerate(raw_pages, start=1):
            stub_m = OCR_STUB_RE.match(raw.strip())
            garbled = looks_garbled_ocr(raw)
            is_ocr = bool(stub_m) or (len(raw.strip()) < 25) or garbled

            if is_ocr:
                ocr_nums.append(p_num)
                chap = current_chapter
                heading = f"Page {p_num} (OCR Review Required)"
                printed = f"PDF p.{p_num}"
                clean_txt = (
                    f"[Original PDF Page {p_num}: No selectable text layer present in the source scan. "
                    "Marked 'OCR review required' rather than reconstructing missing text.]"
                )
                r_status = "OCR review required"
                r_note = "Scanned image page without selectable text."
            else:
                text_count += 1
                clean_txt = clean_text_dtp(raw)
                chap, heading, printed = detect_heading_and_printed_page(raw, current_chapter)
                current_chapter = chap
                r_status, r_note = classify_review_status(doc_entry, clean_txt, False, False)

            pages_out.append(
                {
                    "page": p_num,
                    "printedPage": printed,
                    "chapter": chap,
                    "heading": heading,
                    "text": clean_txt,
                    "isOcr": is_ocr,
                    "reviewStatus": r_status,
                    "reviewNote": r_note,
                }
            )

            if chap not in toc_map:
                toc_map[chap] = {
                    "order": len(toc_order) + 1,
                    "title": chap,
                    "startPage": p_num,
                    "endPage": p_num,
                    "reviewStatus": r_status,
                }
                toc_order.append(chap)
            else:
                toc_map[chap]["endPage"] = p_num

        toc_list = [toc_map[k] for k in toc_order]
        ocr_ranges = format_ranges(ocr_nums)
        meta = enrich_ndli_meta(doc_entry, text_count, len(ocr_nums), ocr_ranges, toc_list)

        book_payload = {
            "meta": meta,
            "toc": toc_list,
            "pages": pages_out,
        }
        book_path = os.path.join(BOOKS_DIR, f"{doc_id}.js")
        with open(book_path, "w", encoding="utf-8") as bf:
            bf.write(
                f"export default {json.dumps(book_payload, ensure_ascii=False, separators=(',', ':'))};\n"
            )

        catalog_books.append(meta)
        loader_entries.append((doc_id, f"./books/{doc_id}.js"))
        print(f"[{idx}/{len(targets)}] Book {doc_id}: {len(raw_pages)} pp. ({text_count} text, {len(ocr_nums)} ocr), {len(toc_list)} ToC sections")

    if docx_zip:
        docx_zip.close()

    # Write catalog.js
    facets = {
        "subjects": sorted({b["subject"] for b in catalog_books}),
        "itemTypes": sorted({b["itemType"] for b in catalog_books}),
        "creators": sorted({b["creator"] for b in catalog_books}),
        "languages": sorted({b["language"] for b in catalog_books}),
        "learningLevels": sorted({b["learningLevel"] for b in catalog_books}),
    }
    catalog_obj = {
        "schemaStandard": "NDLI-Dublin-Core-Profile-v1",
        "referencePortal": "https://www.ndl.gov.in/",
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "totalBooks": len(catalog_books),
        "totalPages": sum(b["totalPages"] for b in catalog_books),
        "totalReadablePages": sum(b["readablePages"] for b in catalog_books),
        "totalOcrPages": sum(b["ocrPages"] for b in catalog_books),
        "facets": facets,
        "books": catalog_books,
    }
    with open(os.path.join(DIGITAL_ROOT, "catalog.js"), "w", encoding="utf-8") as cf:
        cf.write("// NDLI-inspired Digital Library Catalog (Dublin Core & Educational Metadata).\n\n")
        cf.write(f"export const DIGITAL_CATALOG = {json.dumps(catalog_obj, ensure_ascii=False, indent=2)};\n")

    # Write bookLoader.js
    loader_lines = [
        "// Dynamic single-book loader for full-text digital reading and in-book search.",
        "export async function loadDigitalBook(docId) {",
        "  switch (docId) {",
    ]
    for did, rel in loader_entries:
        loader_lines.append(f"    case '{did}':")
        loader_lines.append(f"      return (await import('{rel}')).default;")
    loader_lines.extend(["    default:", "      return null;", "  }", "}"])
    with open(os.path.join(DIGITAL_ROOT, "bookLoader.js"), "w", encoding="utf-8") as lf:
        lf.write("\n".join(loader_lines) + "\n")

    print(
        f"\nDigital Library built: {len(catalog_books)} books, {catalog_obj['totalPages']} pages "
        f"({catalog_obj['totalReadablePages']} readable, {catalog_obj['totalOcrPages']} OCR-flagged)."
    )


if __name__ == "__main__":
    main()
