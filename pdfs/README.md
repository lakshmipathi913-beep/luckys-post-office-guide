# India Post Source PDFs & Inventory

This directory holds the 31 India Post source PDFs used by `scripts/extract_study_library.py` to generate structured, textbook-style study modules in `src/data/studyLibrary/`.

- Large raw `pdfs/*.pdf` binaries are excluded from Git via `.gitignore` so the repository remains lightweight for GitHub Pages and mobile builds; `pdfs/pdf_inventory.json` records every source file, page count, readability status, and OCR / review flags.
- **Disclaimer:** This app is an independent study aid only — not an official India Post publication. Always verify the latest official circulars, interest rates, tariffs, and orders at [www.indiapost.gov.in](https://www.indiapost.gov.in).
