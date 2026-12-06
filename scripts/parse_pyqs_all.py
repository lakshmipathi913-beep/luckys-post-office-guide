#!/usr/bin/env python3
"""
Parse verified text-based PA/SA (LGO) PYQs from the 4 uploaded 2019-2024 DOCX parts
and write a compact, hydrated ES module: src/data/pyqPack2019_2024.js.

Strict accuracy rules:
- Only keep questions with complete text, 4 distinct non-empty options (A-D),
  and an explicit valid single-letter key (A/B/C/D) in the source ANSWER table.
- Drop figure/diagram/image-dependent questions and corrupted multiline equations.
- Flag pre-2025 rule-sensitive questions so learners check PO Act 2023 / PO Regs 2024
  / current POSB & PLI circulars on www.indiapost.gov.in.
"""

from __future__ import annotations

import json
import os
import re
import zipfile
import xml.etree.ElementTree as ET
from collections import Counter

DOCX_DIR = r"C:\Users\DELL\.gemini\antigravity\brain\3017cc43-9e31-46ab-b3dd-f63819bc3550\.user_uploaded"
DOCX_FILES = [
    "media_1796577047287_c417424f.docx",
    "media_1796577047287_1c627dac.docx",
    "media_1796577047287_a0ede83c.docx",
    "media_1796577047287_c3cc7982.docx",
]

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_JS = os.path.join(ROOT, "src", "data", "pyqPack2019_2024.js")
STATS_JSON = os.path.join(ROOT, "scripts", "pyq_parse_report.json")

# Safe Symbol-font PUA translations (single-line math operators)
PUA_SAFE_MAP = {
    "\uf028": "(",
    "\uf029": ")",
    "\uf02a": "*",
    "\uf02b": "+",
    "\uf02d": "-",
    "\uf03d": "=",
    "\uf05b": "[",
    "\uf05d": "]",
    "\uf07b": "{",
    "\uf07d": "}",
    "\uf0b4": "×",
    "\uf0b8": "÷",
    "\uf0b1": "±",
    "\uf0a3": "≤",
    "\uf0b3": "≥",
    "\uf0b9": "≠",
    "\uf0b0": "°",
    "\uf025": "%",
}

NOISE_PATTERNS = [
    re.compile(r"^POSTAL GDS/PM/MTS TO PA/SA EXAM PREVIOUS PAPERS\s*\d*$", re.I),
    re.compile(r"^www\.vvacademy\.com", re.I),
    re.compile(r"^LGO/PA/SA/POSTMAN/MTS COACHING", re.I),
    re.compile(r"^FREE MATERIAL\s*:", re.I),
    re.compile(r"^Online Exams\s*:", re.I),
    re.compile(r"^Website\s*:", re.I),
    re.compile(r"^V\s*V\s*ACADEMY", re.I),
]

FIGURE_PATTERNS = re.compile(
    r"(?:"
    r"given\s+figure|following\s+figure|figure\s+given\s+below|given\s+below\s+figure|adjacent\s+figure|below\s+figure|"
    r"pictures\s+are\s+given|missing\s+picture|following\s+picture|given\s+picture|given\s+diagram|from\s+the\s+diagram|given\s+chart|"
    r"problem\s+figure|answer\s+figure|question\s+figure|embedded\s+figure|"
    r"mirror[\s\-]+image|water[\s\-]+image|"
    r"transparent\s+sheet|sheet\s+of\s+paper\s+is\s+folded|paper\s+folding|"
    r"cubical\s+block|dice\s+(?:are|is)\s+shown|dots\s+lie\s+opposite|"
    r"how\s+many\s+(?:triangles|squares|rectangles|circles|cubes|straight\s+lines|parallelograms)|"
    r"count\s+the\s+number\s+of\s+(?:triangles|squares|circles|cubes|rectangles)|"
    r"venn\s+diagram\s+that\s+best|given\s+venn\s+diagram|represents\s+all\s+such.*from\s+the\s+diagram|"
    r"represented\s+by\s+(?:the\s+)?(?:circle|triangle|square|rectangle)|"
    r"complete\s+the\s+(?:figure|pattern|matrix)\s+given|"
    r"look\s+at\s+the\s+figure|study\s+the\s+following\s+figure|from\s+the\s+given\s+answer\s+figures"
    r")",
    re.I,
)

SECTION_2024_HEADERS = {
    "ARITHMETIC (2024 QUESTIONS)": "Arithmetic",
    "GENERAL KNOWLEDGE": "GK & Ethics",
    "IT MODERNIZATION PREVIOUS QUESTIONS-2024": "IT Modernization",
    "PO GUIDE I PREVIOUS YEAR QUESTIONS-2024": "PO Guide I & II",
    "PO GUIDE II PREVIOUS YEAR QUESTIONS-2024": "PO Guide I & II",
    "PRODUCTS AND SERVICES PREVIOUS YEAR QUESTIONS -2024": "Products & POSB/PLI",
    "REASONING PREVIOUS QUESTIONS 2024": "Reasoning",
    "VOLUME-VI AND SB ORDERS": "Manual V/VI/VII & SB Orders",
    "VOLUME-VII": "Manual V/VI/VII & SB Orders",
}

CIRCLE_CLEAN = {
    "ANDHRA PRADESH": "Andhra Pradesh",
    "ASSAM": "Assam",
    "BIHAR": "Bihar",
    "CHATTISGARH": "Chhattisgarh",
    "CHHATTISGARH": "Chhattisgarh",
    "DELHI": "Delhi",
    "GUJARATH": "Gujarat",
    "GUJARAT": "Gujarat",
    "HARYANA": "Haryana",
    "HIMACHAL PRADESH": "Himachal Pradesh",
    "JAMMU & KASHMIR": "Jammu & Kashmir",
    "JAMMU KASHMIR": "Jammu & Kashmir",
    "JHARKAND": "Jharkhand",
    "JHARKHAND": "Jharkhand",
    "KARNATAKA": "Karnataka",
    "KERALA": "Kerala",
    "MADHYA PRADESH": "Madhya Pradesh",
    "MAHARSHTRA": "Maharashtra",
    "MAHARASHTRA": "Maharashtra",
    "NORTH EASTERN": "North Eastern",
    "NORTH-EASTERN": "North Eastern",
    "NORTH EAST": "North Eastern",
    "ODISHA": "Odisha",
    "PUNJAB": "Punjab",
    "RAJASTHAN": "Rajasthan",
    "TAMILNADU": "Tamil Nadu",
    "TAMIL NADU": "Tamil Nadu",
    "TAMILANADU": "Tamil Nadu",
    "TELANGANA": "Telangana",
    "UTTARAKHAND": "Uttarakhand",
    "UTTAR PRADESH": "Uttar Pradesh",
    "UTTARPRADESH": "Uttar Pradesh",
    "WEST BENGAL": "West Bengal",
}


def read_all_docx_paras() -> list[str]:
    paras: list[str] = []
    for fn in DOCX_FILES:
        path = os.path.join(DOCX_DIR, fn)
        with zipfile.ZipFile(path) as z:
            xml_bytes = z.read("word/document.xml")
        root = ET.fromstring(xml_bytes)
        for p in root.iter():
            if p.tag.endswith("}p"):
                txt = "".join(t.text or "" for t in p.iter() if t.tag.endswith("}t")).strip()
                if txt:
                    paras.append(txt)
    return paras


def clean_text_and_check_pua(s: str) -> tuple[str, bool]:
    for ch in s:
        if 0xE000 <= ord(ch) <= 0xF8FF:
            return "", False
    res = re.sub(r"\s+", " ", s).strip()
    return res, bool(res)


def is_noise_line(line: str) -> bool:
    s = line.strip()
    if not s:
        return True
    for pat in NOISE_PATTERNS:
        if pat.match(s):
            return True
    return False


def normalize_circle(raw: str) -> str:
    up = re.sub(r"\s+", " ", raw.upper().replace("CIRCLE", "").strip())
    for k, v in CIRCLE_CLEAN.items():
        if k in up:
            return v
    return up.title() if up else "All India"


def detect_2019_2023_header(line: str) -> tuple[str, str] | None:
    s = line.strip()
    up = s.upper()
    if "2019 P.A/S.A PREVIOUS EXAM PAPERS (CANCELLED" in up:
        return ("2019", "2019 PA/SA (Cancelled)")
    if "2019 P.A/S.A PREVIOUS EXAM PAPER" in up:
        return ("2019", "2019 PA/SA Paper")
    m = re.match(r"^([A-Z &\-]+?)\s*CIRCLE.*?(2020|2021|2022|2023)\b", up)
    if m and ("PA/SA" in up or "PA / SA" in up or "EXAM" in up):
        return (m.group(2), normalize_circle(m.group(1)))
    return None


def classify_postal_subject(qtext: str, qnum: int, year: str) -> tuple[str, bool]:
    low = qtext.lower()
    if qnum <= 50:
        if any(
            k in low
            for k in [
                "csi", "cbs", "finacle", "darpan", "rict", "mccamish", "fsi", "cis",
                "core banking", "it modernization", "cept", "dc ", "disaster recovery",
                "vpn", "nsp", "sify", "bsnl", "change management", "moh ", "ni ",
                "rh ", "sol id", "hrm", "sap ", "dpms", "ecms", "pos ",
            ]
        ):
            return ("IT Modernization", True)
        if any(
            k in low
            for k in [
                "posb", "savings account", "savings bank", "time deposit", "td ",
                "recurring deposit", "rd ", "mis", "scss", "senior citizen",
                "ppf", "public provident", "sukanya", "ssa", "nsc", "kvp", "kisan vikas",
                "pli", "rpli", "endowment", "santosh", "suraksha", "suvidha", "sumangal",
                "gram ", "pmjjby", "pmsby", "apy", "atal pension", "ippb", "mssc",
                "pm cares", "nomination", "deceased claim", "passbook", "silent account",
                "indian post office act", "money order", "imo", "emo", "postal life",
            ]
        ):
            return ("Products & POSB/PLI", True)
        if any(
            k in low
            for k in [
                "manual", "volume", "head post office", "sub post office", "branch post",
                "account office", "sorting", "mail office", "rms", "bag office",
                "due mail", "metal token", "tmo", "mail list", "s.o. slip", "b.o. slip",
                "registered bag", "account bag", "transit bag", "parcel bag", "hro", "sro",
                "preservation period", "error book", "order book", "work papers", "sb order",
                "cash remittance", "ho summary", "so summary",
            ]
        ):
            return ("Manual V/VI/VII & SB Orders", True)
        if any(
            k in low
            for k in [
                "po guide", "post office guide", "franking", "post box", "post bag",
                "recall", "redirection", "business reply", "upu", "universal postal",
                "appu", "foreign post", "air parcel", "small packet", "aerogramme",
                "blind literature", "book packet", "pattern and sample", "registered newspaper",
                "late fee", "post restante", "poste restante", "official postal article",
                "prohibited article", "fictitious stamp", "speed post", "bnpl",
                "registered article", "insured", "value payable", "vpp", "vp article",
                "window delivery", "camp bag", "philately", "stamps",
            ]
        ):
            return ("PO Guide I & II", True)
        return ("Postal Knowledge", True)
    if qnum <= 60:
        return ("GK & Ethics", False)
    if qnum <= 80:
        return ("Arithmetic", False)
    return ("Reasoning", False)


def needs_post2024_verify(qtext: str, opts: list[str], subject: str) -> bool:
    if subject not in (
        "PO Guide I & II",
        "Products & POSB/PLI",
        "IT Modernization",
        "Manual V/VI/VII & SB Orders",
        "Postal Knowledge",
    ):
        return False
    blob = (qtext + " " + " ".join(opts)).lower()
    triggers = [
        "1898", "post office act", "ipc", "263", "263-a", "330", "15 lakh", "15 lac",
        "124 month", "115 month", "113 month", "4 kg", "registered", "registration",
        "book packet", "letter card", "pattern and sample", "vp ", "v.p", "value payable",
        "blind literature", "mssc", "scwf", "tds", "interest rate", "finacle",
        "max", "maximum", "limit", "fee", "charge", "tariff", "postage",
    ]
    return any(t in blob for t in triggers)


def is_figure_dependent(qtext: str, opts: list[str]) -> bool:
    if FIGURE_PATTERNS.search(qtext):
        return True
    # Pure picture-choice options such as "(1)/(2)/(3)/(4)" or "A/B/C/D" with short stem referencing diagram
    norm_opts = [re.sub(r"[\s\(\)\.]+", "", o).upper() for o in opts]
    if norm_opts in (["A", "B", "C", "D"], ["1", "2", "3", "4"]):
        if any(w in qtext.lower() for w in ["figure", "diagram", "image", "mirror", "fold", "cube", "dots", "pattern", "shape", "cube"]):
            return True
    if re.search(r"\b(?:fig\.?|diagram)\s*\d*\b", qtext, re.I):
        return True
    return False


def parse_part_a_questions(block_paras: list[str]) -> dict[int, tuple[str, list[str]]]:
    """Parse (1.) ... (A.) ... (B.) ... (C.) ... (D.) ... up to ANSWER."""
    joined_lines = [p for p in block_paras if not is_noise_line(p)]
    text = "\n".join(joined_lines)
    # Match (N.) at line starts (tolerate minor spacing like "( 12 . )")
    q_splits = list(re.finditer(r"(?:^|\n)\((\d{1,3})\.\)\s*", text))
    out: dict[int, tuple[str, list[str]]] = {}
    for idx, m in enumerate(q_splits):
        qnum = int(m.group(1))
        start = m.end()
        end = q_splits[idx + 1].start() if idx + 1 < len(q_splits) else len(text)
        chunk = text[start:end].strip()
        m_opts = re.search(
            r"\(A\.\)\s*(.*?)\s*\(B\.\)\s*(.*?)\s*\(C\.\)\s*(.*?)\s*\(D\.\)\s*(.*)$",
            chunk,
            re.S,
        )
        if not m_opts:
            continue
        qstem = chunk[: m_opts.start()].strip()
        opts = [m_opts.group(k).strip() for k in range(1, 5)]
        # Strip any accidental trailing page-number or paper title at end of opt D
        opts[3] = re.sub(r"\n(?:POSTAL\s+GDS.*|[A-Z &]+CIRCLE.*)$", "", opts[3], flags=re.I | re.S).strip()
        out[qnum] = (qstem, opts)
    return out


def parse_part_a_answers(ans_paras: list[str]) -> dict[int, int]:
    text = " ".join(p for p in ans_paras if not is_noise_line(p))
    keys: dict[int, int] = {}
    for m in re.finditer(r"\((\d{1,3})\.\)\s*([A-Da-d])\b", text):
        qnum = int(m.group(1))
        letter = m.group(2).upper()
        keys[qnum] = ord(letter) - ord("A")
    return keys


def parse_part_b_section(sec_paras: list[str], ans_paras: list[str], subject: str) -> list[dict]:
    """Parse 2024 topic-wise sections: `N. question (LGO Exam-2024 X Circle) a. ... b. ... c. ... d. ...`."""
    q_lines = [p for p in sec_paras if not is_noise_line(p) and not re.match(r"^\d{1,3}$", p)]
    q_text = "\n".join(q_lines)

    a_text = " ".join(p for p in ans_paras if not is_noise_line(p))
    keys: dict[int, int] = {}
    for m in re.finditer(r"(?:^|\s)(\d{1,3})\.\s*([a-dA-D])\b", a_text):
        keys[int(m.group(1))] = ord(m.group(2).lower()) - ord("a")

    q_splits = list(re.finditer(r"(?:^|\n)(\d{1,3})\.\s+", q_text))
    items = []
    for idx, m in enumerate(q_splits):
        qnum = int(m.group(1))
        start = m.end()
        end = q_splits[idx + 1].start() if idx + 1 < len(q_splits) else len(q_text)
        chunk = q_text[start:end].strip()

        m_opts = re.search(
            r"(?:^|\n)a\.\s*(.*?)(?:\n|\s+)b\.\s*(.*?)(?:\n|\s+)c\.\s*(.*?)(?:\n|\s+)d\.\s*(.*)$",
            chunk,
            re.S,
        )
        if not m_opts:
            continue
        raw_stem = chunk[: m_opts.start()].strip()
        opts = [m_opts.group(k).strip() for k in range(1, 5)]

        circle = "All India"
        m_cir = re.search(r"\(LGO\s+Exam-2024\s+([A-Za-z &\-]+?)(?:\s*Circle)?\)", raw_stem, re.I)
        if m_cir:
            circle = normalize_circle(m_cir.group(1))
            raw_stem = re.sub(r"\(LGO\s+Exam-2024\s+[^)]+\)", "", raw_stem, flags=re.I).strip()

        # Check clean text / PUA
        clean_stem, ok_s = clean_text_and_check_pua(raw_stem)
        if not ok_s or not clean_stem:
            continue
        clean_opts = []
        ok_all = True
        for o in opts:
            co, ok_o = clean_text_and_check_pua(o)
            if not ok_o or not co:
                ok_all = False
                break
            clean_opts.append(co)
        if not ok_all or qnum not in keys:
            continue
        if len(clean_stem) > 750 or any(len(co) > 350 for co in clean_opts):
            continue

        items.append(
            {
                "qnum": qnum,
                "year": "2024",
                "circle": circle,
                "subject": subject,
                "question": clean_stem,
                "options": clean_opts,
                "correctIndex": keys[qnum],
            }
        )
    return items


def main() -> None:
    paras = read_all_docx_paras()
    print(f"Loaded {len(paras)} raw paragraphs across {len(DOCX_FILES)} DOCX parts.")

    # Split Part A (2019-2023 Circle papers) vs Part B (2024 Topic-wise bank)
    idx_2024 = next(i for i, p in enumerate(paras) if p == "ARITHMETIC (2024 QUESTIONS)")
    part_a_paras = paras[:idx_2024]
    part_b_paras = paras[idx_2024:]

    # --- PARSE PART A (2019-2023) ---
    # Walk paragraphs tracking current paper header and ANSWER boundary
    papers_raw: list[dict] = []
    cur_header = ("2019", "2019 PA/SA (Cancelled)")
    cur_q_paras: list[str] = []
    cur_ans_paras: list[str] = []
    in_answer = False

    def flush_paper():
        nonlocal cur_q_paras, cur_ans_paras, in_answer
        if cur_q_paras and cur_ans_paras:
            papers_raw.append(
                {
                    "year": cur_header[0],
                    "circle": cur_header[1],
                    "q_paras": cur_q_paras,
                    "ans_paras": cur_ans_paras,
                }
            )
        cur_q_paras = []
        cur_ans_paras = []
        in_answer = False

    for i, line in enumerate(part_a_paras):
        if is_noise_line(line):
            continue
        if line.strip().upper() == "ANSWER":
            in_answer = True
            continue
        hdr = detect_2019_2023_header(line)
        if hdr:
            if in_answer:
                # End previous paper's answer block, start new paper!
                flush_paper()
                cur_header = hdr
            elif cur_q_paras and not cur_ans_paras:
                # Repeated title header just before ANSWER on last page of paper
                # Check if ANSWER appears within next 2 non-empty lines
                nxt = [part_a_paras[j].strip().upper() for j in range(i + 1, min(len(part_a_paras), i + 5))]
                if "ANSWER" in nxt:
                    continue
                # Otherwise a paper without answer (should not happen except partial cut) -> reset
                cur_q_paras = []
                cur_header = hdr
            else:
                cur_header = hdr
            continue
        if in_answer:
            cur_ans_paras.append(line)
        else:
            cur_q_paras.append(line)
    flush_paper()

    print(f"Found {len(papers_raw)} complete Circle papers in Part A (2019-2023).")

    all_records: list[dict] = []
    stats = Counter()
    by_year = Counter()
    by_subject = Counter()

    for p_idx, paper in enumerate(papers_raw):
        yr = paper["year"]
        cir = paper["circle"]
        qmap = parse_part_a_questions(paper["q_paras"])
        kmap = parse_part_a_answers(paper["ans_paras"])
        stats["partA_total_q_parsed"] += len(qmap)
        for qnum in sorted(qmap.keys()):
            if qnum not in kmap:
                stats["skipped_missing_key"] += 1
                continue
            raw_stem, raw_opts = qmap[qnum]
            clean_stem, ok_s = clean_text_and_check_pua(raw_stem)
            if not ok_s or not clean_stem:
                stats["skipped_pua_or_empty"] += 1
                continue
            clean_opts = []
            ok_opts = True
            for o in raw_opts:
                co, ok_o = clean_text_and_check_pua(o)
                if not ok_o or not co:
                    ok_opts = False
                    break
                clean_opts.append(co)
            if not ok_opts:
                stats["skipped_pua_or_empty"] += 1
                continue
            if is_figure_dependent(clean_stem, clean_opts):
                stats["skipped_figure"] += 1
                continue
            if len(clean_stem) > 750 or any(len(co) > 350 for co in clean_opts):
                stats["skipped_too_long_or_bleed"] += 1
                continue

            subj, is_postal = classify_postal_subject(clean_stem, qnum, yr)
            verify_flag = needs_post2024_verify(clean_stem, clean_opts, subj)
            slug_c = re.sub(r"[^a-z0-9]+", "-", cir.lower()).strip("-")
            rec_id = f"pyq-{yr}-{slug_c}-q{qnum}"
            # guard duplicate IDs in case 2019/split repeats
            all_records.append(
                {
                    "id": rec_id,
                    "qnum": qnum,
                    "year": yr,
                    "circle": cir,
                    "subject": subj,
                    "isPostalCore": is_postal,
                    "verify2026": verify_flag,
                    "question": clean_stem,
                    "options": clean_opts,
                    "correctIndex": kmap[qnum],
                }
            )
            stats["kept_partA"] += 1
            by_year[yr] += 1
            by_subject[subj] += 1

    # --- PARSE PART B (2024 Topic-wise) ---
    b_sections: list[tuple[str, list[str], list[str]]] = []
    cur_sec_name = None
    cur_sec_q: list[str] = []
    cur_sec_a: list[str] = []
    in_b_ans = False

    for line in part_b_paras:
        if line in SECTION_2024_HEADERS:
            if cur_sec_name and cur_sec_q and cur_sec_a:
                b_sections.append((cur_sec_name, cur_sec_q, cur_sec_a))
            cur_sec_name = SECTION_2024_HEADERS[line]
            cur_sec_q = []
            cur_sec_a = []
            in_b_ans = False
            continue
        if line.strip().upper() == "ANSWER":
            in_b_ans = True
            continue
        if in_b_ans:
            cur_sec_a.append(line)
        else:
            cur_sec_q.append(line)
    if cur_sec_name and cur_sec_q and cur_sec_a:
        b_sections.append((cur_sec_name, cur_sec_q, cur_sec_a))

    print(f"Found {len(b_sections)} topic sections in Part B (2024 LGO).")
    for s_idx, (subj, sq, sa) in enumerate(b_sections):
        parsed_b = parse_part_b_section(sq, sa, subj)
        stats["partB_total_q_parsed"] += len(parsed_b)
        is_postal = subj in (
            "PO Guide I & II",
            "Products & POSB/PLI",
            "IT Modernization",
            "Manual V/VI/VII & SB Orders",
            "Postal Knowledge",
        )
        for item in parsed_b:
            if is_figure_dependent(item["question"], item["options"]):
                stats["skipped_figure"] += 1
                continue
            verify_flag = needs_post2024_verify(item["question"], item["options"], subj)
            slug_s = re.sub(r"[^a-z0-9]+", "-", subj.lower()).strip("-")[:10]
            rec_id = f"pyq-2024-{slug_s}-{s_idx}-q{item['qnum']}"
            all_records.append(
                {
                    "id": rec_id,
                    "qnum": item["qnum"],
                    "year": "2024",
                    "circle": item["circle"],
                    "subject": subj,
                    "isPostalCore": is_postal,
                    "verify2026": verify_flag,
                    "question": item["question"],
                    "options": item["options"],
                    "correctIndex": item["correctIndex"],
                }
            )
            stats["kept_partB"] += 1
            by_year["2024"] += 1
            by_subject[subj] += 1

    # Ensure strictly unique IDs
    seen_ids: set[str] = set()
    for r in all_records:
        base = r["id"]
        cid = base
        n = 2
        while cid in seen_ids:
            cid = f"{base}-v{n}"
            n += 1
        seen_ids.add(cid)
        r["id"] = cid

    # Compact array representation per row:
    # [id, year, circle, subject, qnum, isPostalCore(1|0), verify2026(1|0), question, [A,B,C,D], correctIndex]
    compact_rows = [
        [
            r["id"],
            r["year"],
            r["circle"],
            r["subject"],
            r["qnum"],
            1 if r["isPostalCore"] else 0,
            1 if r["verify2026"] else 0,
            r["question"],
            r["options"],
            r["correctIndex"],
        ]
        for r in all_records
    ]

    circles_list = sorted({r["circle"] for r in all_records})
    years_list = sorted({r["year"] for r in all_records})
    subjects_list = [
        "PO Guide I & II",
        "Products & POSB/PLI",
        "IT Modernization",
        "Manual V/VI/VII & SB Orders",
        "Postal Knowledge",
        "GK & Ethics",
        "Arithmetic",
        "Reasoning",
    ]
    subjects_present = [s for s in subjects_list if by_subject[s] > 0]

    meta = {
        "totalCount": len(all_records),
        "postalMcqCount": sum(1 for r in all_records if r["isPostalCore"]),
        "years": years_list,
        "circles": circles_list,
        "subjects": subjects_present,
        "byYear": dict(sorted(by_year.items())),
        "bySubject": dict(by_subject),
        "stats": dict(stats),
    }

    js_content = (
        "// Auto-generated by scripts/parse_pyqs_all.py from verified 2019-2024 PA/SA (LGO) PYQ papers.\n"
        "// Compact row format hydrated into standard MCQ/PYQ objects on module import.\n\n"
        f"export const PYQ_PACK_META = {json.dumps(meta, ensure_ascii=False, indent=2)};\n\n"
        f"const RAW_ROWS = {json.dumps(compact_rows, ensure_ascii=False)};\n\n"
        "export const PYQ_PACK_2019_2024 = RAW_ROWS.map((row) => {\n"
        "  const [id, year, circle, subject, qnum, isPostalNum, verifyNum, question, options, correctIndex] = row;\n"
        "  const ansLetter = String.fromCharCode(65 + correctIndex);\n"
        "  const isPostal = Boolean(isPostalNum);\n"
        "  const verify = Boolean(verifyNum);\n"
        "  const sourceLabel = `${circle} · ${year} Q${qnum}`;\n"
        "  return {\n"
        "    id,\n"
        "    exam: 'GDS→PA',\n"
        "    paper: 'Paper-I',\n"
        "    year,\n"
        "    circle,\n"
        "    subject,\n"
        "    topic: `${subject} (${year})`,\n"
        "    qnum,\n"
        "    isPostalCore: isPostal,\n"
        "    sourceTag: verify ? `${sourceLabel} · Verify 2026 rules` : `${sourceLabel} · Official Key`,\n"
        "    question,\n"
        "    options,\n"
        "    correctIndex,\n"
        "    rationale: verify\n"
        "      ? `Official ${year} PA/SA (${circle}) answer key marks (${ansLetter}) \"${options[correctIndex]}\". Verify post-2024/2026 updates (PO Act 2023, PO Regulations 2024, Oct 2025 Registration merger, and current POSB/PLI circulars) on www.indiapost.gov.in.`\n"
        "      : `Official ${year} PA/SA (${circle}) answer key marks (${ansLetter}) \"${options[correctIndex]}\" for Q.${qnum} (${subject}).`,\n"
        "    citation: `PA/SA (LGO) Exam ${year} — ${circle} · Q.${qnum} (${subject})`,\n"
        "  };\n"
        "});\n\n"
        "export const POSTAL_PYQ_MCQS = PYQ_PACK_2019_2024.filter((item) => item.isPostalCore);\n"
    )

    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js_content)

    with open(STATS_JSON, "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)

    print("\n=== PARSE REPORT ===")
    print(json.dumps(meta, ensure_ascii=False, indent=2))
    print(f"Wrote {OUT_JS} ({os.path.getsize(OUT_JS) / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
