# Lucky's Post Office Guide

The Android launcher icon is `assets/app-icon.png`. The matching promotional poster is `assets/promo-poster-v2.png`.

**Lucky's Post Office Guide** is an offline-first, source-grounded Expo React Native Android reference and staff-learning guide for India Post operations, built primarily from the **POSB (CBS) Manual-2026 (Part-I Chapters 1–22 & Part-II Appendices I–XXIX, Corrected up to 31.03.2026)** and official **indiapost.gov.in** portals.

> **Disclaimer:** Lucky's Post Office Guide is an independent training and reference aid and is **not an official Department of Posts / India Post application**. Always verify live interest rates, threshold notifications, and circular amendments against official SB Orders and circulars published at [www.indiapost.gov.in](https://www.indiapost.gov.in).

## Features Implemented

1. **Full POSB (CBS) Manual-2026 Ingestion (Offline Ready):**
   - **Part-I (Chapters 1–22, Rules 1–179):** Eligibility, KYC/PAN/Aadhaar, Nomination, Transfer, Service Fees, POSA, Branch Office / DREAM App, RD & Protected Savings Scheme, TD, MIS, SCSS, PPF, SSA, NSS-87/92, Savings Certificates, KVP, NSC VIII/IX, PM CARES, SAS/MPKBY Agency, Deceased Claims, Jan Suraksha (PMJJBY/PMSBY/APY), MSSC-2023, and eKYC.
   - **Part-II (Appendices I–XXIX):** KYC/AML/CFT & CTR/STR escalation, Cheque System, Centralized CBS-CTS Clearing, ECS Outward Credit, eBanking/mBanking, IVR, CBS–CSI & APT 2.0 Integration, SCWF Unclaimed Accounts, GDS BPM Incentives, SOL Merger, TDS (194A/194EE/194H/194N) & CPRC handling, Pensioners, SBCO Voucher/LOT Checks, Rule Relaxations, Historical Rates, Record Retention, CEPT MIS Reports, INOP & Non-Migrated SOPs, HIARM/HACINT, Online PAN Validation, NEFT/RTGS SOP, and Specimen Forms.
2. **Scheme Rulebook & Quick Counter Tables:** Searchable cards with current/verified rates, deposit caps, PMC rules, Finacle CBS menus, forms, GL/office accounts, and exact chapter/rule/page citations.
3. **Visual Procedural Flow Diagrams:** Step-by-step Finacle/DREAM workflows with decision branches, cutoffs, maker-checker roles, and explicit **Stop & Escalate** checkpoints.
4. **Case Practice & Cited Rule Quizzes:** Separated from official instructions; includes practical counter scenarios and multi-choice knowledge checks with rule/page rationales.
5. **Official Document Catalog, Accessibility & Language Support:**
   - Verified `www.indiapost.gov.in` source catalog with document version dates, review statuses (`Reviewed & Ingested` vs `Needs subject-matter review`), and offline bundle timestamps.
   - Local persistence for completed chapters, scenarios, quizzes, and bookmarks.
   - Adjustable text size (`Normal`, `Large`, `Extra Large`), high-contrast toggle, Android accessibility roles/labels, and `EN` / `HI` UI toggle (with explicit notice where rules remain in authoritative English).

## Project Structure

```text
├── App.js                        # Main navigation shell (Home, Learn, Scenarios, Sources)
├── index.js                      # Expo root registration
├── app.json / package.json       # Expo ~58 / React Native 0.88 config
└── src/
    ├── components/
    │   ├── FlowDiagram.js        # Visual step & Stop/Escalate flow viewer
    │   ├── ManualReader.js       # Searchable Chapters 1–22 & Appendices I–XXIX browser
    │   ├── QuizDesk.js           # Case practice & cited rule quiz engine
    │   └── UiPrimitives.js       # Shared accessible editorial UI primitives & theming
    ├── data/
    │   ├── catalog.js            # Official Document Catalog & offline bundle metadata
    │   ├── i18n.js               # EN / HI UI labels & review-status notices
    │   ├── manualChapters.js     # Full Manual-2026 Part-I & Part-II reference + menus/forms
    │   ├── practice.js           # Counter scenarios & multi-choice rule quizzes
    │   ├── schemes.js            # Scheme rulebook, fees, claim limits, TDS & NEFT tables
    │   └── workflows.js          # Step-by-step procedural flow diagrams
    └── utils/
        └── storage.js            # Safe local persistence + theme/font helper
```

## Live Web App & Running Locally

- **Live GitHub Pages App:** `https://lakshmipathi913-beep.github.io/luckys-post-office-guide/` (served directly from `index.html`, `web/app.js`, and `manifest.webmanifest`, sharing the single source-of-truth `src/data/*.js` and `src/utils/storage.js` modules).
- **GitHub Repository:** `https://github.com/lakshmipathi913-beep/luckys-post-office-guide`

Requires **Node.js 22.13+** and **Expo Go** on Android (or open `index.html` via any static web server / GitHub Pages):

```bash
npm install
npm start
# or
npm run android
# or
npm run web
```
