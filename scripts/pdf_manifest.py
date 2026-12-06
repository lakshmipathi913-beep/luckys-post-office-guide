#!/usr/bin/env python3
"""
Step 1: Compact Manifest Scanner for ./pdfs/

Scans ./pdfs/ for PDF files and records ONLY:
- docId (stable slug)
- filename, fileSizeBytes, sizeMB
- pageCount
- documentTitle, subject, versionOrDate, officialUrl
- processingStatus: pending | in_progress | paused | completed | ocr_required | error
- per-file cursor & page-range chunk tracking (nextPage, chunkSize, chunksCompleted, chunks[])

IMPORTANT: Does NOT extract full PDF text during this scan.
"""

import json
import logging
import os
import re
import time
import warnings
from pypdf import PdfReader

logging.disable(logging.CRITICAL)
warnings.filterwarnings("ignore")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDFS_DIR = os.path.join(ROOT, "pdfs")
OUT_LIB_DIR = os.path.join(ROOT, "src", "data", "studyLibrary")
MANIFEST_JSON = os.path.join(PDFS_DIR, "manifest.json")
MANIFEST_JS = os.path.join(OUT_LIB_DIR, "manifest.js")
os.makedirs(PDFS_DIR, exist_ok=True)
os.makedirs(OUT_LIB_DIR, exist_ok=True)

DEFAULT_CHUNK_PAGES = 8

# Known document metadata mapped by filename (no full text is read here).
KNOWN_DOCS = {
    "POSB_CBS_Manual_2026_Part_1.pdf": {
        "docId": "posb-cbs-manual-2026-part-1",
        "documentTitle": "POSB (CBS) Manual-2026 — Part I (Chapters 1–22, Rules 1–179)",
        "documentTitleTe": "POSB (CBS) మాన్యువల్-2026 — పార్ట్ I (అధ్యాయాలు 1–22)",
        "subject": "Savings Schemes & POSB",
        "versionOrDate": "3rd Edition · Corrected up to 31.03.2026",
        "officialUrl": "https://www.indiapost.gov.in/documents/guidelines",
    },
    "POSB_CBS_Manual_2026_Part_2.pdf": {
        "docId": "posb-cbs-manual-2026-part-2",
        "documentTitle": "POSB (CBS) Manual-2026 — Part II (Appendices I–XXIX)",
        "documentTitleTe": "POSB (CBS) మాన్యువల్-2026 — పార్ట్ II (అనుబంధాలు I–XXIX)",
        "subject": "Savings Schemes & POSB",
        "versionOrDate": "3rd Edition · Corrected up to 31.03.2026",
        "officialUrl": "https://www.indiapost.gov.in/documents/guidelines",
    },
    "Final IP Material  Corrected upto 30.06.2026.pdf": {
        "docId": "ptc-vadodara-ip-material-2026",
        "documentTitle": "PTC Vadodara Inspector of Posts Reading Material (38 Chapters)",
        "documentTitleTe": "PTC వడోదర IP ఇండక్షన్ మెటీరియల్ (38 అధ్యాయాలు)",
        "subject": "Departmental Reference & Exams",
        "versionOrDate": "Corrected up to 30.06.2026",
        "officialUrl": "https://www.indiapost.gov.in/documents/guidelines",
    },
    "DOC-20260904-WA0094.pdf": {
        "docId": "ptc-mysuru-ready-reckoner-2026",
        "documentTitle": "Ready Reckoner — PTC Mysuru (Chapters I–XVII & Annexures)",
        "documentTitleTe": "PTC మైసూరు రెడీ రెకనర్ (అధ్యాయాలు I–XVII)",
        "subject": "Comprehensive Postal, POSB & PLI/RPLI",
        "versionOrDate": "Corrected up to 17.08.2026",
        "officialUrl": "https://www.indiapost.gov.in/documents/guidelines",
    },
    "PLI RPLI Brochure.pdf": {
        "docId": "pli-rpli-brochure",
        "documentTitle": "PLI & RPLI Official Brochure & Citizen Charter",
        "documentTitleTe": "PLI & RPLI అధికారిక బ్రోచర్ మరియు సిటిజన్ చార్టర్",
        "subject": "PLI & RPLI Insurance",
        "versionOrDate": "Directorate of PLI",
        "officialUrl": "https://www.indiapost.gov.in/insurance-services/pli",
    },
    "endowment pli.pdf": {
        "docId": "pli-table-2-endowment-santosh",
        "documentTitle": "PLI Table-II: Endowment Assurance (Santosh) Premium Table",
        "subject": "PLI & RPLI Insurance",
        "versionOrDate": "w.e.f. 04.08.2003",
        "officialUrl": "https://www.indiapost.gov.in/insurance-services/pli",
    },
    "pli wla.pdf": {
        "docId": "pli-table-1-wla-suraksha",
        "documentTitle": "PLI Table-I: Whole Life Assurance (Suraksha) Premium Table",
        "subject": "PLI & RPLI Insurance",
        "versionOrDate": "w.e.f. 04.08.2003",
        "officialUrl": "https://www.indiapost.gov.in/insurance-services/pli",
    },
    "pli cwla.pdf": {
        "docId": "pli-table-3-cwla-suvidha",
        "documentTitle": "PLI Table-III: Convertible WLA (Suvidha) Premium Table",
        "subject": "PLI & RPLI Insurance",
        "versionOrDate": "Official Rate Table",
        "officialUrl": "https://www.indiapost.gov.in/insurance-services/pli",
    },
    "pli aea.pdf": {
        "docId": "pli-table-4-aea-sumangal",
        "documentTitle": "PLI Table-IV: Anticipated EA (Sumangal) Premium Table",
        "subject": "PLI & RPLI Insurance",
        "versionOrDate": "Official Rate Table",
        "officialUrl": "https://www.indiapost.gov.in/insurance-services/pli",
    },
    "pli ys.pdf": {
        "docId": "pli-table-5-yugal-suraksha",
        "documentTitle": "PLI Table-V: Joint Life (Yugal Suraksha) Premium Table",
        "subject": "PLI & RPLI Insurance",
        "versionOrDate": "Official Rate Table",
        "officialUrl": "https://www.indiapost.gov.in/insurance-services/pli",
    },
    "extended premium tables of pli ea.pdf": {
        "docId": "pli-annexure-b-extended-ea",
        "documentTitle": "PLI Annexure-B: Extended Premium Tables (EA)",
        "subject": "PLI & RPLI Insurance",
        "versionOrDate": "Extended Schedule",
        "officialUrl": "https://www.indiapost.gov.in/insurance-services/pli",
    },
    "rpli ea.pdf": {
        "docId": "rpli-table-9-gram-santosh",
        "documentTitle": "RPLI Table-IX: Gram Santosh (EA) Premium Table",
        "subject": "PLI & RPLI Insurance",
        "versionOrDate": "Official Rate Table",
        "officialUrl": "https://www.indiapost.gov.in/insurance-services/pli",
    },
    "rpli cwla.pdf": {
        "docId": "rpli-table-8-gram-suvidha",
        "documentTitle": "RPLI Table-VIII: Gram Suvidha (CWLA) Premium Table",
        "subject": "PLI & RPLI Insurance",
        "versionOrDate": "Official Rate Table",
        "officialUrl": "https://www.indiapost.gov.in/insurance-services/pli",
    },
    "rpli aea.pdf": {
        "docId": "rpli-table-10-gram-sumangal",
        "documentTitle": "RPLI Table-X: Gram Sumangal (AEA) Premium Table",
        "subject": "PLI & RPLI Insurance",
        "versionOrDate": "Official Rate Table",
        "officialUrl": "https://www.indiapost.gov.in/insurance-services/pli",
    },
    "rpli grama priya.pdf": {
        "docId": "rpli-table-11-gram-priya",
        "documentTitle": "RPLI Table-XI: Gram Priya (10-Year Plan) Premium Table",
        "subject": "PLI & RPLI Insurance",
        "versionOrDate": "Official Rate Table",
        "officialUrl": "https://www.indiapost.gov.in/insurance-services/pli",
    },
    "rpli children policy.pdf": {
        "docId": "rpli-annexure-e-children-policy",
        "documentTitle": "RPLI Annexure-E: Children Policy Extended Premium Table",
        "subject": "PLI & RPLI Insurance",
        "versionOrDate": "Extended Schedule",
        "officialUrl": "https://www.indiapost.gov.in/insurance-services/pli",
    },
    "extended premium tables rpli ea.pdf": {
        "docId": "rpli-annexure-c-extended-ea",
        "documentTitle": "RPLI Annexure-C: Extended Premium Tables (RPLI EA)",
        "subject": "PLI & RPLI Insurance",
        "versionOrDate": "Extended Schedule",
        "officialUrl": "https://www.indiapost.gov.in/insurance-services/pli",
    },
    "1005niv2kphm3kbh500ged0iqrq0a9zg0sj623n3nv09ufa048ke000nm08vgw.pdf": {
        "docId": "sb-orders-2026-and-it-rules",
        "documentTitle": "SB Orders 2026 Compendium (01/2026–10/2026) & Income-tax Rules 2026",
        "subject": "Savings Schemes & POSB",
        "versionOrDate": "2026 Series (30.03.2026–Jul 2026)",
        "officialUrl": "https://www.indiapost.gov.in/documents/ordersandnotices",
    },
    "1038lxd0pcef3hiqh09w0g04p3a08g7f0sjrb3ohmz3agif34e810002i01fcx.pdf": {
        "docId": "sb-circular-ekyc-2025",
        "documentTitle": "Paperless e-KYC & Aadhaar Biometric POSB Process Circular",
        "subject": "Savings Schemes & POSB",
        "versionOrDate": "Dated 01.01.2025",
        "officialUrl": "https://www.indiapost.gov.in/documents/ordersandnotices",
    },
    "1000g9h0thxe0irrt3cuae37nye34eaj0s5ef0d45n04oqo0639r3foet08gef.pdf": {
        "docId": "sb-orders-2024",
        "documentTitle": "SB Orders 2024 Compendium (01/2024+)",
        "subject": "Savings Schemes & POSB",
        "versionOrDate": "2024 Series",
        "officialUrl": "https://www.indiapost.gov.in/documents/ordersandnotices",
    },
    "1034u812vyol3ixax368ej0abfa3bf4q0sj5t0cpqj3d9ue08v7s0e2v80fwg6.pdf": {
        "docId": "sb-orders-2023",
        "documentTitle": "SB Orders 2023 Compendium (01/2023+)",
        "subject": "Savings Schemes & POSB",
        "versionOrDate": "2023 Series",
        "officialUrl": "https://www.indiapost.gov.in/documents/ordersandnotices",
    },
    "1009uty2ozfa3h2553e7o004p3a071ts0sjtc0ip8r0007l3a0w001gxt3d9mu.pdf": {
        "docId": "sb-orders-2007-legacy",
        "documentTitle": "SB Orders 2007 Compendium (Historical)",
        "subject": "Savings Schemes & POSB (Legacy)",
        "versionOrDate": "2007 Series",
        "officialUrl": "https://www.indiapost.gov.in/documents/ordersandnotices",
    },
    "1034u392nj7v3oj6h0483q063nq04orf0sj6235tfv01fls390y73kav701vm8.pdf": {
        "docId": "posb-manual-vol-1-legacy",
        "documentTitle": "POSB Manual Volume-I (Legacy Pre-2026)",
        "subject": "Savings Schemes & POSB (Legacy)",
        "versionOrDate": "Pre-2026 Archive",
        "officialUrl": "https://www.indiapost.gov.in/documents/guidelines",
    },
    "1037n842ml3p3mmu138lqb0hc7a37nka0s5j835uff38mkl072vv01vr500gsg.pdf": {
        "docId": "posb-manual-vol-2-legacy",
        "documentTitle": "POSB Manual Volume-II: Savings Certificates (Legacy Pre-2026)",
        "subject": "Savings Schemes & POSB (Legacy)",
        "versionOrDate": "Pre-2026 Archive",
        "officialUrl": "https://www.indiapost.gov.in/documents/guidelines",
    },
    "103buqb2xdl60fj1535t1u3da860fhmo0s5ja34uob3e8gb09u6i0ipds0fwb5.pdf": {
        "docId": "post-office-regulations-2024-gazette",
        "documentTitle": "The Post Office Regulations, 2024 (Gazette S.O. 5440(E))",
        "subject": "Acts, Rules & Mail Regulations",
        "versionOrDate": "16.12.2024 (Hindi pp.1–104 · EN pp.105–205)",
        "officialUrl": "https://www.indiapost.gov.in/documents/actsandpolicies",
    },
    "1009umo0pbh23lq1l3kav63eosm34dn30sjr83pgej01vde34dfk3g28h0732q.pdf": {
        "docId": "postal-manual-vol-5",
        "documentTitle": "Postal Manual Volume V (PO & RMS General Regulations)",
        "subject": "Departmental Reference & Exams",
        "versionOrDate": "5th Edition",
        "officialUrl": "https://www.indiapost.gov.in/documents/guidelines",
    },
    "103e8sh0nw4101h5l01gqz08wsm00fsw0sj8534tor3bv9t0a9zg0joeo0fx8j.pdf": {
        "docId": "postal-manual-vol-6-part-3",
        "documentTitle": "Postal Manual Volume VI Part-III (Provisional — 120 Rules)",
        "subject": "Departmental Reference & Exams",
        "versionOrDate": "Dated 18.05.2021",
        "officialUrl": "https://www.indiapost.gov.in/documents/guidelines",
    },
    "10000np2vyhe01g613ifyu063nq02ue30sjtd0fxhn3afk701eu10bpsq3agoz.pdf": {
        "docId": "postal-manual-vol-7",
        "documentTitle": "Postal Manual Volume VII (Railway Mail Service)",
        "subject": "Departmental Reference & Exams",
        "versionOrDate": "9th Edition",
        "officialUrl": "https://www.indiapost.gov.in/documents/guidelines",
    },
    "10368e80patn0fj8905o913da863da190s5e83g28b3agxy02tst0lil6063io.pdf": {
        "docId": "postal-manual-vol-4-rules-1-98",
        "documentTitle": "Postal Manual Volume IV (Rules 1–98 Diglot Upload)",
        "subject": "Acts, Rules & Mail Regulations",
        "versionOrDate": "05.07.2019",
        "officialUrl": "https://www.indiapost.gov.in/documents/guidelines",
    },
    "10039ed0wrnu0gv1504npg08wsm34t8p0s5c63igcr3ju4h01vfd3ig3n38ndh.pdf": {
        "docId": "scanned-manual-260p-ocr-pending",
        "documentTitle": "Compilation of Post Office Act, Rules & Regulations — Edition 2025 (OCR Required)",
        "subject": "OCR Review Required",
        "versionOrDate": "Edition 2025 · 260 Scanned pp.",
        "officialUrl": "https://www.indiapost.gov.in/documents/actsandpolicies",
    },
    "2019 to 2025 pyq.pdf": {
        "docId": "pyq-2019-to-2025-pa-sa",
        "documentTitle": "PA / SA Previous Year Question Papers (2019–2025)",
        "subject": "Departmental Exams & PYQs",
        "versionOrDate": "2019–2025 Compendium",
        "officialUrl": "https://www.indiapost.gov.in/documents/recruitmentrules",
    },
}


def make_slug(fn: str) -> str:
    base = os.path.splitext(fn)[0].lower()
    return re.sub(r"[^a-z0-9]+", "-", base).strip("-")[:48]


def sync_manifest(chunk_size: int = DEFAULT_CHUNK_PAGES):
    existing_by_file = {}
    if os.path.isfile(MANIFEST_JSON):
        try:
            with open(MANIFEST_JSON, "r", encoding="utf-8") as f:
                old = json.load(f)
                for entry in old.get("files", []):
                    existing_by_file[entry["filename"]] = entry
        except Exception:
            pass

    files_out = []
    for fn in sorted(os.listdir(PDFS_DIR)):
        if not fn.lower().endswith(".pdf"):
            continue
        full = os.path.join(PDFS_DIR, fn)
        size_bytes = os.stat(full).st_size
        size_mb = round(size_bytes / (1024 * 1024), 2)

        page_count = 0
        meta_title = ""
        encrypted = False
        scan_error = None
        try:
            reader = PdfReader(full, strict=False)
            encrypted = bool(reader.is_encrypted)
            if encrypted:
                try:
                    reader.decrypt("")
                except Exception:
                    scan_error = "Encrypted PDF"
            if not scan_error:
                # Only count page objects; zero page text extraction performed here.
                page_count = len(reader.pages)
                meta = reader.metadata or {}
                raw_t = str(meta.get("/Title") or "").strip()
                if raw_t and raw_t.lower() not in {"untitled", "none"}:
                    meta_title = raw_t[:120]
        except Exception as e:
            scan_error = str(e)[:120]

        known = KNOWN_DOCS.get(fn, {})
        prev = existing_by_file.get(fn, {})

        eff_chunk_size = prev.get("chunkSize") or chunk_size
        est_chunks = (page_count + eff_chunk_size - 1) // eff_chunk_size if page_count > 0 else 0

        entry = {
            "docId": prev.get("docId") or known.get("docId") or make_slug(fn),
            "filename": fn,
            "fileSizeBytes": size_bytes,
            "sizeMB": size_mb,
            "pageCount": page_count,
            "documentTitle": known.get("documentTitle") or meta_title or fn,
            "documentTitleTe": known.get("documentTitleTe") or "",
            "subject": known.get("subject") or "India Post Reference",
            "versionOrDate": known.get("versionOrDate") or "See source PDF",
            "officialUrl": known.get("officialUrl") or "https://www.indiapost.gov.in/documents/guidelines",
            "processingStatus": "error" if scan_error else prev.get("processingStatus", "pending"),
            "errorMessage": scan_error,
            "chunkSize": eff_chunk_size,
            "totalChunks": est_chunks,
            "nextPage": prev.get("nextPage", 1),
            "chunksCompleted": prev.get("chunksCompleted", 0),
            "completedPageRanges": prev.get("completedPageRanges", []),
            "chapterIndexReady": prev.get("chapterIndexReady", False),
            "chapterIndexFile": prev.get("chapterIndexFile", None),
            "reviewFlags": prev.get("reviewFlags", []),
            "lastUpdatedAt": prev.get("lastUpdatedAt") or time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        }
        files_out.append(entry)

    manifest = {
        "schemaVersion": 1,
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "pdfsDir": "pdfs/",
        "defaultChunkPages": chunk_size,
        "totalFiles": len(files_out),
        "totalPages": sum(x["pageCount"] for x in files_out),
        "statusCounts": {
            "pending": sum(1 for x in files_out if x["processingStatus"] == "pending"),
            "in_progress": sum(1 for x in files_out if x["processingStatus"] == "in_progress"),
            "paused": sum(1 for x in files_out if x["processingStatus"] == "paused"),
            "completed": sum(1 for x in files_out if x["processingStatus"] == "completed"),
            "ocr_required": sum(1 for x in files_out if x["processingStatus"] == "ocr_required"),
            "error": sum(1 for x in files_out if x["processingStatus"] == "error"),
        },
        "files": files_out,
    }

    with open(MANIFEST_JSON, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)

    with open(MANIFEST_JS, "w", encoding="utf-8") as f:
        f.write("// Auto-generated compact manifest from ./pdfs/ (header/page-count scan only).\n")
        f.write("// Tracks per-file and per-page-range incremental extraction state.\n\n")
        f.write(f"export const PDF_MANIFEST = {json.dumps(manifest, indent=2, ensure_ascii=False)};\n")

    print(
        f"Manifest updated: {manifest['totalFiles']} PDFs, {manifest['totalPages']} total pages | "
        f"Counts: {manifest['statusCounts']}",
        flush=True,
    )
    return manifest


if __name__ == "__main__":
    sync_manifest()
