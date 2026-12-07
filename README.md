# Lucky's Post Office Guide (Open Source · MIT License)

> **Know the rule. Serve with confidence.**  
> **Live Web App (GitHub Pages):** https://lakshmipathi913-beep.github.io/luckys-post-office-guide/  
> **Open-Source Repository:** https://github.com/lakshmipathi913-beep/luckys-post-office-guide

Bilingual (**English ⇄ Telugu / తెలుగు**) Expo React Native (Android & Web) + progressive static web application for India Post counter staff, Branch Postmasters, Postal/Sorting Assistants, and Inspector Posts aspirants — grounded in uploaded manuals and `www.indiapost.gov.in`.

![Lucky's Post Office Guide Label](./assets/app-label.jpg)

---

## Core Features
- **SuperKalam-Style Learner Accounts, Cloud Login & Admin Portal:**
  - **Create Free Account & Instant Access:** Learners/aspirants create an account (`Full Name`, `Username`, optional `Email`, `Exam Goal`, `Postal Circle`, `Password`) and sign straight into the full study workspace with Bearer sessions backed by Cloudflare Workers + D1 (`server/cloudflare-worker.js`). Sign in anytime using **Username or Email**.
  - **Optional Admin Approval Mode:** Administrators (provisioned privately via Cloudflare Worker secrets `ADMIN_USERNAME` / `ADMIN_PASSWORD`) can view all learners, revoke/restore access in the **Admin** console, or set `REQUIRE_ADMIN_APPROVAL="1"` on the Worker / Python server to require pre-login Admin approval.
  - **Study Modules, Mind-Map Snapshots, Daily 10-MCQ Drill, Mistake Book & Paper-II Rubric:** Subject → Unit → Concept Snapshot + Mind-Map Recall learning journey across 5 Postal subjects, Today's 10-MCQ Drill, Mistake Book, Saved MCQs, Subject-wise Accuracy Analytics, and interactive Noting/Drafting/Rule-14 self-evaluation rubric.
- **NDLI-Structured Digital Book Library (30 Full-Text Books · 4,738 Pages):**
  - PDF-only source library modeled on National Digital Library of India (NDLI) Dublin Core & facet metadata (`https://www.ndl.gov.in/`): 30 PDFs (`4,435` full-text searchable pages + `303` explicitly flagged OCR-pending pages), concept-wise text grouped by chapter with original PDF page links, clickable Table of Contents, page reader, in-book keyword search, bookmarks, and direct jump links from **Sources → Document Catalog** and **Learn → Acts, Guides & Manuals**.
  - Includes POSB (CBS) Manual-2026 Parts I & II, PTC Vadodara IP Induction Material (`30.06.2026`), PTC Mysuru Ready Reckoner, Post Office Regulations 2024 Gazette, SB Orders (2007, 2023, 2024, 2026 & e-KYC 2025), Postal Manual Vols IV–VII, and 13 PLI/RPLI brochures/premium tables.
  - Unreadable scanned pages are strictly flagged **`OCR review required`** without guessing text.
- **Rule Quizzes (`9,482` MCQs) & Exam PYQs (`9,488` Questions):**
  - Interactive 2019–2024 PA/SA (LGO) all-circle papers + CBS Manual-2026 MCQs across all 8 subjects (`PO Guide I & II`, `Products & POSB/PLI`, `IT Modernization`, `Manual V/VI/VII & SB Orders`, `Postal Knowledge`, `GK & Ethics`, `Arithmetic`, `Reasoning`), statutory 2024–2026 patterns, and IP-LDCE Paper-II specimens.
- **Bilingual English & Telugu (`EN ⇄ తెలుగు`):** Full UI & bilingual rule/exam summaries.

---

## Shared Authentication on Cloudflare

GitHub Pages serves static files. Shared sign-in and admin approvals use the Cloudflare Worker in [`server/cloudflare-worker.js`](./server/cloudflare-worker.js) with D1 (SQLite). The Worker config and database migration are in [`server/wrangler.toml`](./server/wrangler.toml) and [`server/migrations`](./server/migrations).

Before first use, set `ADMIN_USERNAME` and `ADMIN_PASSWORD` as **Worker secrets** in the Cloudflare dashboard. Use a unique username and a strong password of at least 8 characters; do not commit or share the values. The first health/bootstrap-status request creates the Admin from those secrets. Public Admin bootstrap is disabled. Local browser accounts remain browser-specific and are not suitable for shared production access.

The live Worker URL is `https://luckys-post-office-guide-auth.lakshmipathi913-beep.workers.dev`; it is configured as the app's default auth server in [`serverConfig.js`](./src/config/serverConfig.js). You can also enter an HTTPS server URL in **Sources → Settings**, then select **Test Health** and **Connect Server**. GitHub Pages itself cannot run Python or store SQLite data; the attached deployment guide describes Render, while this repository's shared backend uses Cloudflare Workers + D1.

For local development with the Python server, run `python scripts/create_admin.py` and then `python server/auth_server.py`.

## Android APK

The GitHub Actions workflow builds a debug APK whenever code is pushed to `main`. Open the repository's **Actions → Android APK** run and download the `luckys-post-office-guide-android-apk` artifact. This is an installable debug build for testing; Google Play distribution requires a separately signed release build.

## License & Disclaimer
Licensed under the [MIT License](./LICENSE).  
Lucky's Post Office Guide is an **independent training and exam reference aid** — not an official India Post application. Always verify live tariffs, interest rates, circulars, and official exam notifications on `www.indiapost.gov.in`.
