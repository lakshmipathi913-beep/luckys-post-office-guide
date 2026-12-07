# Lucky's Post Office Guide (Open Source · MIT License)

> **Know the rule. Serve with confidence.**  
> **Live Web App (GitHub Pages):** https://lakshmipathi913-beep.github.io/luckys-post-office-guide/  
> **Open-Source Repository:** https://github.com/lakshmipathi913-beep/luckys-post-office-guide

Bilingual (**English ⇄ Telugu / తెలుగు**) Expo React Native (Android & Web) + progressive static web application for India Post counter staff, Branch Postmasters, Postal/Sorting Assistants, and Inspector Posts aspirants — grounded in uploaded manuals and `www.indiapost.gov.in`.

![Lucky's Post Office Guide Label](./assets/app-label.jpg)

---

## Core Features
- **Admin Login, Staff Sign-Up & Admin Sign-In Approval Gate:**
  - **Staff Users** submit registration requests (`Pending Admin Approval`) and are blocked from accessing the app until an **Administrator** explicitly approves them.
  - **Admin Approval Console (`Admin` tab)** lists Pending, Approved, and Rejected/Revoked accounts with live counts and 1-tap **Approve / Reject / Revoke**.
  - **Local Browser Sandbox Mode (GitHub Pages Preview):** Pre-seeded sandbox Administrator account (`admin` / `Admin@2026`) with a 1-click **Fill Admin Credentials** helper on the `Admin Login` tab, using WebCrypto PBKDF2 local storage.
  - **Production Server Auth (`server/auth_server.py`):** Uses SQLite (`server/auth.sqlite`, gitignored), 200,000-round salted PBKDF2-HMAC-SHA256 password hashing, and SHA-256 hashed Bearer session tokens. Create production Admin accounts via `ADMIN_USERNAME` / `ADMIN_PASSWORD` or `python scripts/create_admin.py`.
- **NDLI-Structured Digital Book Library (30 Full-Text Books · 4,738 Pages):**
  - Chunk-free full-book digital repository modeled on National Digital Library of India (NDLI) Dublin Core & facet metadata (`https://www.ndl.gov.in/`): 30 books (`4,435` full-text searchable pages + `303` explicitly flagged OCR-pending pages), clickable Table of Contents, page-by-page reader, in-book keyword search, bookmarks, and direct jump links from **Sources → Document Catalog** and **Learn → Acts, Guides & Manuals**.
  - Includes POSB (CBS) Manual-2026 Parts I & II, PTC Vadodara IP Induction Material (`30.06.2026`), PTC Mysuru Ready Reckoner, Post Office Regulations 2024 Gazette, SB Orders (2007, 2023, 2024, 2026 & e-KYC 2025), Postal Manual Vols IV–VII, and 13 PLI/RPLI brochures/premium tables.
  - Unreadable scanned pages are strictly flagged **`OCR review required`** without guessing text.
- **Rule Quizzes (`9,482` MCQs) & Exam PYQs (`9,488` Questions):**
  - Interactive 2019–2024 PA/SA (LGO) all-circle papers + CBS Manual-2026 MCQs across all 8 subjects (`PO Guide I & II`, `Products & POSB/PLI`, `IT Modernization`, `Manual V/VI/VII & SB Orders`, `Postal Knowledge`, `GK & Ethics`, `Arithmetic`, `Reasoning`), statutory 2024–2026 patterns, and IP-LDCE Paper-II specimens.
- **Bilingual English & Telugu (`EN ⇄ తెలుగు`):** Full UI & bilingual rule/exam summaries.

---

## Deploy Shared SQLite Authentication

GitHub Pages serves static files. Shared sign-in and admin approvals require the Python server in this repository.

The included [Render Blueprint](./render.yaml) configures a paid web service with a 1 GB persistent disk for SQLite. Render's free web service filesystem is temporary, so it is unsuitable for durable account storage. During deployment, set the required `ADMIN_USERNAME` and `ADMIN_PASSWORD` values as private environment variables. The public first-admin bootstrap endpoint is disabled in this configuration.

After deployment, open the site with the backend URL, for example:

```text
https://lakshmipathi913-beep.github.io/luckys-post-office-guide/?server=https://YOUR-SERVICE.onrender.com
```

You can also enter the HTTPS server URL in the app's **Live Python Auth Server Integration** panel or **Sources → Settings**, then select **Test Health** and **Connect Server**. For a permanent default URL, set `DEFAULT_AUTH_BACKEND_URL` in [serverConfig.js](./src/config/serverConfig.js) and publish the change.

For local development, run `python scripts/create_admin.py` and then `python server/auth_server.py`.

## Android APK

The GitHub Actions workflow builds a debug APK whenever code is pushed to `main`. Open the repository's **Actions → Android APK** run and download the `luckys-post-office-guide-android-apk` artifact. This is an installable debug build for testing; Google Play distribution requires a separately signed release build.

## License & Disclaimer
Licensed under the [MIT License](./LICENSE).  
Lucky's Post Office Guide is an **independent training and exam reference aid** — not an official India Post application. Always verify live tariffs, interest rates, circulars, and official exam notifications on `www.indiapost.gov.in`.
