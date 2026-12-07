# Lucky's Post Office Guide (Open Source · MIT License)

> **Know the rule. Serve with confidence.**  
> **Live Web App (GitHub Pages):** https://lakshmipathi913-beep.github.io/luckys-post-office-guide/  
> **Open-Source Repository:** https://github.com/lakshmipathi913-beep/luckys-post-office-guide

Bilingual (**English ⇄ Telugu / తెలుగు**) Expo React Native (Android & Web) + progressive static web application for India Post counter staff, Branch Postmasters, Postal/Sorting Assistants, and Inspector Posts aspirants — grounded in uploaded manuals and `www.indiapost.gov.in`.

![Lucky's Post Office Guide Label](./assets/app-label.jpg)

---

## Core Features
- **Open Study Access:** No account or login is required. Study progress is saved locally in the browser or device.
  - **Study Modules, Mind-Map Snapshots, Daily 10-MCQ Drill, Mistake Book & Paper-II Rubric:** Subject → Unit → Concept Snapshot + Mind-Map Recall learning journey across 5 Postal subjects, Today's 10-MCQ Drill, Mistake Book, Saved MCQs, Subject-wise Accuracy Analytics, and interactive Noting/Drafting/Rule-14 self-evaluation rubric.
- **NDLI-Structured Digital Book Library (30 Full-Text Books · 4,738 Pages):**
  - PDF-only source library modeled on National Digital Library of India (NDLI) Dublin Core & facet metadata (`https://www.ndl.gov.in/`): 30 PDFs (`4,435` full-text searchable pages + `303` explicitly flagged OCR-pending pages), concept-wise text grouped by chapter with original PDF page links, clickable Table of Contents, page reader, in-book keyword search, bookmarks, and direct jump links from **Sources → Document Catalog** and **Learn → Acts, Guides & Manuals**.
  - Includes POSB (CBS) Manual-2026 Parts I & II, PTC Vadodara IP Induction Material (`30.06.2026`), PTC Mysuru Ready Reckoner, Post Office Regulations 2024 Gazette, SB Orders (2007, 2023, 2024, 2026 & e-KYC 2025), Postal Manual Vols IV–VII, and 13 PLI/RPLI brochures/premium tables.
  - Unreadable scanned pages are strictly flagged **`OCR review required`** without guessing text.
- **Rule Quizzes (`9,482` MCQs) & Exam PYQs (`9,488` Questions):**
  - Interactive 2019–2024 PA/SA (LGO) all-circle papers + CBS Manual-2026 MCQs across all 8 subjects (`PO Guide I & II`, `Products & POSB/PLI`, `IT Modernization`, `Manual V/VI/VII & SB Orders`, `Postal Knowledge`, `GK & Ethics`, `Arithmetic`, `Reasoning`), statutory 2024–2026 patterns, and IP-LDCE Paper-II specimens.
- **Bilingual English & Telugu (`EN ⇄ తెలుగు`):** Full UI & bilingual rule/exam summaries.

---

## Local Study Progress

The app is public and does not require user accounts. Study progress is stored locally in the browser or device and is not synchronized between devices.

## Android APK

Download the [standalone Android APK v1.1.1](https://github.com/lakshmipathi913-beep/luckys-post-office-guide/releases/download/v1.1.1/luckys-post-office-guide-android-1.1.1.apk) (84 MiB). Its JavaScript bundle is packaged in the APK, so it installs and launches without Metro. Verified on Android 14; minimum supported Android version is 7.0 (API 24). SHA-256: `c86719f4dec477a7dd44ed3b1d6502cfd8b19e1472d8f2b94e373387678b83c0`.

This sideload build uses Android's debug signing key and is not accepted by Google Play. A Play Store release needs a production signing keystore and Play Console configuration. The Android APK workflow builds the standalone release variant and verifies that the JavaScript bundle is present.

## License & Disclaimer
Licensed under the [MIT License](./LICENSE).  
Lucky's Post Office Guide is an **independent training and exam reference aid** — not an official India Post application. Always verify live tariffs, interest rates, circulars, and official exam notifications on `www.indiapost.gov.in`.
