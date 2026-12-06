# Lucky's Post Office Guide (Open Source · MIT License)

> **Know the rule. Serve with confidence.**  
> **Live Web App (GitHub Pages):** https://lakshmipathi913-beep.github.io/luckys-post-office-guide/  
> **Open-Source Repository:** https://github.com/lakshmipathi913-beep/luckys-post-office-guide

Bilingual (**English ⇄ Telugu / తెలుగు**) Expo React Native (Android & Web) + progressive static web application for India Post counter staff, Branch Postmasters, Postal/Sorting Assistants, and Inspector Posts aspirants — grounded in uploaded manuals and `www.indiapost.gov.in`.

![Lucky's Post Office Guide Label](./assets/app-label.jpg)

---

## Core Features
- **Admin Login, Staff Sign-Up & Admin Sign-In Approval Gate:**
  - **Staff Users** submit registration requests (`Pending Admin Approval`) and are blocked from accessing manuals or RAG APIs until an **Administrator** explicitly approves them.
  - **Admin Approval Console (`Admin` tab)** lists Pending, Approved, and Rejected/Revoked accounts with live counts and 1-tap **Approve / Reject / Revoke**.
  - **Two Secure Modes (Zero Hardcoded Passwords):**
    - **Production Server Auth (`server/rag_server.py`):** Uses SQLite (`server/auth.sqlite`, gitignored), 200,000-round salted PBKDF2-HMAC-SHA256 password hashing, and SHA-256 hashed Bearer session tokens.
    - **Browser / Device Sandbox Preview:** When no backend URL is set (e.g., static GitHub Pages preview), the first operator claims their own Admin account on their browser using WebCrypto PBKDF2.
- **Study Library (30 Reference Books Ingested & Readable In-App):**
  - Full extracted chapters/sections for POSB (CBS) Manual-2026 Parts I & II, PTC Vadodara IP Induction Material (corrected up to `30.06.2026`), PTC Mysuru Ready Reckoner (`17.08.2026`), Post Office Regulations 2024 Gazette, SB Orders (2007, 2023, 2024, 2026 & e-KYC 2025), Postal Manual Vols IV–VII, and 13 PLI/RPLI brochures/premium tables.
  - Unreadable scanned pages are strictly flagged **`OCR review required`** without guessing text.
- **Ask the Manuals (Grounded RAG + Offline Lexical Search across 2,593 Chunks):**
  - Connects optionally to `server/rag_server.py` (`GEMINI_API_KEY` read strictly from server environment) or falls back to offline sharded lexical search on static GitHub Pages/mobile.
  - Separates AI/lexical study explanations from verbatim **Source Excerpts**, flags edition conflicts, rejects unsupported queries (`Not enough evidence`), and jumps straight to the cited chunk inside **Study Library**.
- **Rule Quizzes (5,233 Postal MCQs) & Exam PYQs (9,488 Questions):**
  - Interactive 2019–2024 PA/SA (LGO) all-circle papers + statutory 2024–2026 patterns + IP-LDCE Paper-II specimens, with Year, Subject, Circle filters, search, and 20-item pagination.
- **Bilingual English & Telugu (`EN ⇄ తెలుగు`):** Full UI & bilingual rule/exam summaries.

---

## Running Locally (Production Server + Native Expo / Android)

### 1. Start the Production Auth & Gemini RAG Server
```bash
cp server/.env.example server/.env
# Export environment variables on your host (never commit .env):
export GEMINI_API_KEY="your_gemini_key_here"
export RAG_HOST="127.0.0.1"
export RAG_PORT="8787"
export REQUIRE_AUTH_FOR_RAG="1"

# Create the initial Admin account securely via CLI (or claim first Admin in UI):
python scripts/create_admin.py

# Start backend server (FTS5 search + PBKDF2 Auth + Admin Approvals):
python server/rag_server.py
```

### 2. Re-run Resumable Ingestion (Optional — Index Already Committed)
```bash
python scripts/ingest_rag.py --status
python scripts/ingest_rag.py --resume
```

### 3. Run Native React Native / Expo App (Android & Web)
```bash
npm install
npx expo start --android   # Native Android via Expo
npx expo start --web       # Local Expo Web
```

---

## License & Disclaimer
Licensed under the [MIT License](./LICENSE).  
Lucky's Post Office Guide is an **independent training and exam reference aid** — not an official India Post application. Always verify live tariffs, interest rates, circulars, and official exam notifications on `www.indiapost.gov.in`.
