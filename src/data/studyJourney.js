// Structured Subject -> Unit -> Concept Snapshot Study Journey
// Grounded strictly in verified repository sources:
// POSB (CBS) Manual-2026 (31.03.2026), SB Orders 2007–2026, PO Act 2023 / Rules & Regs 2024,
// POLI Rules 2011, and PTC Vadodara IP Induction Material (30.06.2026).

export const STUDY_SUBJECTS = [
  {
    id: 'posb-2026',
    title: 'POSB (CBS) Manual-2026',
    titleTe: 'POSB (CBS) మాన్యువల్-2026',
    bookDocId: 'posb-cbs-manual-2026-part-1',
    quizSubject: 'CBS Manual-2026',
    badge: '3rd Ed. · 31.03.2026',
    summary: 'All 22 Chapters & 29 Appendices covering counter duties, KYC, schemes, claims & Finacle CBS menus.',
    units: [
      {
        id: 'posb-u1',
        unitNo: 'Unit 1',
        duration: '12m',
        title: 'Counter Duties, Passbooks (SB-5/5A) & Forms',
        citation: 'POSB Manual-2026 Part-I, Ch. 1–2 (Rules 1–9, pp. 22–38)',
        bookDocId: 'posb-cbs-manual-2026-part-1',
        bookPage: 22,
        quizSubject: 'CBS Manual-2026',
        snapshot:
          'Supervisors verify EOD pending transactions, protect passwords, check indiapost.gov.in daily, and enforce SB-5 / SB-5A passbook printing across counters.',
        mindMap: [
          { label: 'SB-5 Passbook', val: 'SB / RD / MIS / SCSS / SSA / PPF' },
          { label: 'SB-5A Passbook', val: 'NSC / KVP / MSSC / TD' },
          { label: 'Undeliverable PB', val: 'SO 30d -> HO 3m -> SBCO (SB-33)' },
          { label: 'Withdrawal Forms', val: 'SB-7 / 7A (Mat) / 7B (PMC) / 7C (Loan)' },
        ],
        lessons: [
          {
            heading: '1. Office & Supervisor Daily Discipline (Rule 2)',
            text: 'Verify all Finacle EOD pending transactions, monitor USB port locks, inspect the Directorate website for new SB Orders, and escalate erasures/alterations confidentially.',
          },
          {
            heading: '2. Passbooks & Mandatory Printing (Rule 4)',
            text: 'Passbook printer output is mandatory except for RD/SSA/PPF penalty and RD rebate manual entries. SB-103 Pay-in-slip must record scheme and Tran ID in red.',
          },
        ],
      },
      {
        id: 'posb-u2',
        unitNo: 'Unit 2',
        duration: '15m',
        title: 'KYC Risk Tiers, Protean PAN, Nomination & Reversals',
        citation: 'POSB Manual-2026 Part-I, Ch. 3 (Rules 10–46) & Part-II Apps I, XXVI',
        bookDocId: 'posb-cbs-manual-2026-part-1',
        bookPage: 39,
        quizSubject: 'CBS Manual-2026',
        snapshot:
          'Strict customer onboarding tiers, Protean/NSDL online PAN validation triggers, up to 4 nominees with % share, and mandatory HCRT reversal for wrong transactions.',
        mindMap: [
          { label: 'KYC Risk Review', val: 'Low 7y (≤₹50k) · Med 5y · High 2y (>₹10L)' },
          { label: 'Form-60 PAN Trigger', val: '2 months once Bal >₹50k / Cr >₹1L / Dr >₹10k' },
          { label: 'Nomination (Rule 12)', val: 'Max 4 nominees · NRIs eligible w.e.f. 03.07.2023' },
          { label: 'Transfer & Reversal', val: 'Form-5 (HACXFSOL at HO) · Wrong txn via HCRT only' },
        ],
        lessons: [
          {
            heading: '1. PAN & CIF Integrity (Rule 11 / App. XXVI)',
            text: 'Validate PAN live via NSDL in CCRC/CMRC (Guardian PAN for minors). Maximum 5 CIFs may share one mobile number.',
          },
          {
            heading: '2. Transfers & Error Correction (Rules 21, 46)',
            text: 'Account transfers (Form-5, ₹100+GST) execute at HO by 2 Supervisors via HACXFSOL. Wrong posted transactions must be reversed via HCRT — never CTM.',
          },
        ],
      },
      {
        id: 'posb-u3',
        unitNo: 'Unit 3',
        duration: '14m',
        title: 'POSA, Silent Revival, CTS Clearing & BO DREAM Limits',
        citation: 'POSB Manual-2026 Part-I, Ch. 4–5 (Rules 47–80) & Part-II Apps II, III',
        bookDocId: 'posb-cbs-manual-2026-part-1',
        bookPage: 89,
        quizSubject: 'CBS Manual-2026',
        snapshot:
          'One single regular POSA per citizen, ₹50,000 Inter-SOL limit, One-Nation-One-Grid CTS clearing cutoffs, and strict Branch Office DREAM App cash caps.',
        mindMap: [
          { label: 'Inter-SOL Cash Cap', val: '₹50,000/day · CTM >₹5,000 Supervisor verify' },
          { label: 'BO Spot Withdrawal', val: 'Max ₹20,000/day (1/day) · >₹20k needs AO EXCW (7d)' },
          { label: 'Silent Account Cutoff', val: '3 complete FYs inactive · Revival ONLY at HO' },
          { label: 'CTS Clearing Cutoffs', val: 'Outward <1600 hrs (T+2 HACLINQ) · RTB <1200 hrs' },
        ],
        lessons: [
          {
            heading: '1. BO DREAM Deposit & Half-Margin Rules (Rules 64–72)',
            text: 'BO cash deposit cap is ₹50,000/day/account; half-margin verification memo applies at ₹10,000 and above.',
          },
          {
            heading: '2. Silent Account Maintenance Fee (Rule 63)',
            text: 'If no deposit/withdrawal occurs for 3 complete Financial Years, POSA becomes Silent (₹50 incl. GST yearly fee if balance <₹500). Revival occurs only at HO by 2 Supervisors.',
          },
        ],
      },
      {
        id: 'posb-u4',
        unitNo: 'Unit 4',
        duration: '18m',
        title: 'Small Savings & Certificate Schemes + Non-Cash Rules',
        citation: 'POSB Manual-2026 Part-I, Ch. 6–17, 21 & Part-II App. XVIII',
        bookDocId: 'posb-cbs-manual-2026-part-2',
        bookPage: 1,
        quizSubject: 'Products & POSB/PLI',
        snapshot:
          'Consolidated deposit limits, lock-in & PMC periods, loan percentages, extension windows (SB-EXT1), MSSC/NSS deadlines, and ≥₹20,000 non-cash payout rules.',
        mindMap: [
          { label: 'Caps (w.e.f. 31.03.23)', val: 'MIS ₹9L/₹15L · SCSS ₹30L · PPF/SSA ₹1.5L/FY' },
          { label: 'Sunset / Cessation', val: 'MSSC closed >31.03.2025 · NSS-87/92 0% >01.10.2024' },
          { label: 'KVP / NSC / 5Y TD', val: 'KVP 115 mo (PMC 2.5y) · NSC 5y · 5Y TD PMC >4y' },
          { label: 'Payout ≥₹20,000', val: 'POSA credit / Cheque / ECS Outward only (App. IV)' },
        ],
        lessons: [
          {
            heading: '1. Loans, Partial Withdrawals & Extensions',
            text: 'RD loan up to 50% after 1 yr/12 deposits; PPF loan 25% (3rd–6th FY) & partial WD 50% (7th FY+); SSA 50% education WD at 18 or 10th pass.',
          },
          {
            heading: '2. TDS Sec 194A & Senior Citizen Threshold',
            text: 'Senior citizen TDS exemption on SCSS/MSSC interest stands at ₹1,00,000/FY (FY 2025-26), reported centrally at CPRC Chennai w.e.f. 01.12.2025.',
          },
        ],
      },
      {
        id: 'posb-u5',
        unitNo: 'Unit 5',
        duration: '15m',
        title: 'Deceased Claims (Rule 172), eKYC, APT 2.0 & SBCO',
        citation: 'POSB Manual-2026 Part-I, Ch. 18–22 & Part-II Apps IV–XXVIII',
        bookDocId: 'posb-cbs-manual-2026-part-1',
        bookPage: 340,
        quizSubject: 'CBS Manual-2026',
        snapshot:
          'Three deceased claim sanction tracks, Aadhaar e-KYC biometric limits, APT 2.0 HISCOD->CSMDAY end-of-day sync, NEFT/RTGS IFSC IPOS0000DOP, and SBCO HIARM/HACINT.',
        mindMap: [
          { label: 'Claim without Nom/Legal', val: 'Max ₹5 Lakh · Wait 6 months · Forms 11+13+14+15' },
          { label: 'Paperless e-KYC', val: 'ECCRC >80% · Biometric WD cap ₹5,000' },
          { label: 'POSB NEFT IFSC', val: 'IPOS0000DOP (Counter HPORDM · eBanking FREE)' },
          { label: 'SBCO HACINT Rule', val: 'Zero HAFI · Value Date 1st April · Run <1500 hrs' },
        ],
        lessons: [
          {
            heading: '1. Nominee & Legal Evidence Tracks (Rule 172)',
            text: 'Nominee claims have no monetary ceiling (1-day SLA). Legal evidence claims are sanctioned by TS/LSG (≤₹50k) and HSG/HO/DO (no limit) within 7 days.',
          },
          {
            heading: '2. APT 2.0 EOD & Pre-CBS Gap SLA',
            text: 'Run HISCOD -> CSMDAY for same-day DTR. Follow the 45-day SLA for pre-CBS balance gap resolution (App. XXVIII) and audit 21 mandatory CEPT MIS reports.',
          },
        ],
      },
    ],
  },
  {
    id: 'sb-orders',
    title: 'SB Orders & Circulars (2007–2026)',
    titleTe: 'SB ఆర్డర్లు & సర్క్యులర్లు (2007–2026)',
    bookDocId: 'sb-orders-2026-and-it-rules',
    quizSubject: 'Manual V/VI/VII & SB Orders',
    badge: '5 Original PDFs Uploaded',
    summary: 'Complete compendium of uploaded SB Orders (2026, 2024, 2023, 2007) and the Paperless e-KYC Circular.',
    units: [
      {
        id: 'sb-u1',
        unitNo: 'Unit 1',
        duration: '10m',
        title: 'SB Orders 2025–2026 & Income-tax Rules 2026',
        citation: 'Uploaded PDF: SB Orders 2026 Compendium (01/2026–10/2026, 1,061 pp.)',
        bookDocId: 'sb-orders-2026-and-it-rules',
        bookPage: 1,
        quizSubject: 'Manual V/VI/VII & SB Orders',
        snapshot:
          'Latest 2025–2026 Financial Services Division circulars: MSSC closure after 31.03.2025, 194A senior ₹1L TDS ceiling, INOP half-yearly review, and CPRC Chennai TDS integration.',
        mindMap: [
          { label: 'SB 03/2025', val: 'MSSC discontinued after 31.03.2025' },
          { label: 'SB 06/2025', val: 'Senior 194A TDS exemption ₹1,00,000' },
          { label: 'SB 10/2025', val: 'Half-yearly INOP check & audit trail' },
          { label: 'SB 12/2025', val: 'CPRC Chennai centralized POSB TDS' },
        ],
        lessons: [
          {
            heading: '1. Verifying External 2026 Orders (SB 11/2026 & 14/2026)',
            text: 'SB 11/2026 (HIARM) and SB 14/2026 (27.11.2026 BO NSC/KVP via DAK MITRA) require direct verification on www.indiapost.gov.in orders portal.',
          },
        ],
      },
      {
        id: 'sb-u2',
        unitNo: 'Unit 2',
        duration: '8m',
        title: 'Paperless e-KYC & Aadhaar Biometric POSB SOP (2025)',
        citation: 'Uploaded PDF: Paperless e-KYC Circular (53 pp.)',
        bookDocId: 'sb-circular-ekyc-2025',
        bookPage: 1,
        quizSubject: 'CBS Manual-2026',
        snapshot:
          'Rollout of paperless Aadhaar biometric authentication from POSA (06.01.2025) to MIS/TD/KVP/NSC (23.04.2025) and RD/PPF (27.06.2025).',
        mindMap: [
          { label: 'POSA e-KYC Launch', val: 'w.e.f. 06.01.2025 (SB Order 01/2025)' },
          { label: 'MIS/TD/KVP/NSC', val: 'w.e.f. 23.04.2025' },
          { label: 'RD / PPF e-KYC', val: 'w.e.f. 27.06.2025' },
          { label: 'Aadhaar Privacy', val: 'Mask first 8 digits on physical vouchers' },
        ],
        lessons: [
          {
            heading: '1. Fingerprint / ECCRC Thresholds',
            text: 'Execute ECCRC verification (>80% demographic match); cash biometric withdrawal cap at non-home/e-KYC mode is ₹5,000.',
          },
        ],
      },
      {
        id: 'sb-u3',
        unitNo: 'Unit 3',
        duration: '8m',
        title: 'SB Orders Archive: 2024, 2023 & 2007 Compendiums',
        citation: 'Uploaded PDFs: SB Orders 2024 (37p), 2023 (184p), 2007 (202p)',
        bookDocId: 'sb-orders-2024',
        bookPage: 1,
        quizSubject: 'Manual V/VI/VII & SB Orders',
        snapshot:
          'Historical and transitional SB Order compendiums available inside Digital Library both as full-text searchable pages and original PDFs.',
        mindMap: [
          { label: 'SB Orders 2024', val: '37 pages · 8.08 MB Original PDF' },
          { label: 'SB Orders 2023', val: '184 pages · 25.00 MB Original PDF' },
          { label: 'SB Orders 2007', val: '202 pages · 0.63 MB Historical PDF' },
          { label: 'Review Flag', val: 'Always cross-check newer 2026 circulars' },
        ],
        lessons: [
          {
            heading: '1. Precedence of POSB Manual-2026',
            text: 'Where a 2007, 2023, or 2024 circular conflicts with POSB (CBS) Manual-2026 (31.03.2026) or newer SB Orders, treat it as superseded unless explicitly retained.',
          },
        ],
      },
    ],
  },
  {
    id: 'acts-mail',
    title: 'Acts, PO Rules 2024 & Mail Manuals',
    titleTe: 'చట్టాలు, నిబంధనలు & మెయిల్ మాన్యువల్స్',
    bookDocId: 'post-office-regulations-2024-gazette',
    quizSubject: 'PO Guide I & II',
    badge: 'Statutory 2023–25',
    summary: 'Post Office Act 2023, Rules & Regulations 2024 (incl. Oct 2025 Registration merger), PO Guides & Manual Vols IV–VII.',
    units: [
      {
        id: 'acts-u1',
        unitNo: 'Unit 1',
        duration: '12m',
        title: 'Post Office Act 2023, Rules 2024 & Regs 2024',
        citation: 'IP Material Ch. 7 (pp. 127–139) & Gazette S.O. 5440(E)',
        bookDocId: 'post-office-regulations-2024-gazette',
        bookPage: 1,
        quizSubject: 'PO Guide I & II',
        snapshot:
          '16 sections of PO Act 2023 (eff. 18.06.2024), 19 Rules replacing 225 rules (16.12.2024), DIGIPIN, Rule 16 Interception, and Registration merger with Speed Post (01.10.2025).',
        mindMap: [
          { label: 'Interception Rule 16', val: '30d (max 90d) · Emergent 3d inform / 7d confirm' },
          { label: 'Domestic Speed Loss', val: '2× Speed Post charges OR ₹1,000 (lesser)' },
          { label: 'Intl Indemnities', val: 'Reg 30 SDR · Air Parcel 40+4.5/kg · EMS 130 SDR' },
          { label: 'Complaint Windows', val: 'Dom 15–60d · Damage 2d · Intl 6m (EMS 4m)' },
        ],
        lessons: [
          {
            heading: '1. DIGIPIN & Letter Delivery Boxes (Reg 44)',
            text: 'Sec 5 empowers digital address standards (10-char alphanumeric DIGIPIN, launched May 2025). Reg 44 mandates ground-floor letter delivery boxes in multi-storey buildings.',
          },
          {
            heading: '2. Product Rationalization (w.e.f. 01.10.2025)',
            text: 'Traditional Inland Registered Post merged with Speed Post service.',
          },
        ],
      },
      {
        id: 'acts-u2',
        unitNo: 'Unit 2',
        duration: '12m',
        title: 'Postal Manual Vols V, VI (Pt-III) & VII (RMS)',
        citation: 'Uploaded PDFs: Manual Vol V, Vol VI Part-III, Vol VII',
        bookDocId: 'postal-manual-vol-7',
        bookPage: 1,
        quizSubject: 'Manual V/VI/VII & SB Orders',
        snapshot:
          'Core mail definitions (L/R/T/Parcel/Account bags), SO/BO accounts verification, Error Book discipline, RMS/NSH sorting lists (Rule 153), and bag exchanges.',
        mindMap: [
          { label: 'Manual Vol V', val: 'Definitions, Mail Transit & Investigation' },
          { label: 'Manual Vol VI', val: 'Counter, Error Book, SO Daily A/c & Delivery' },
          { label: 'Manual Vol VII', val: 'RMS, NSH Hubs & Rule 153 Sorting Lists' },
          { label: 'Manual Vol IV', val: 'Rules 1–98 Leave, Pension & Recruitment' },
        ],
        lessons: [
          {
            heading: '1. Operational Audit Checks',
            text: 'Every irregularity is entered in the Error Book; Daily Account / BO Slip mismatches are verified by the SPM and reported via prescribed SO/HO channels.',
          },
        ],
      },
    ],
  },
  {
    id: 'pli-rpli',
    title: 'PLI & RPLI (POLI Rules 2011)',
    titleTe: 'PLI & RPLI బీమా నియమాలు',
    bookDocId: 'pli-rpli-brochure',
    quizSubject: 'Products & POSB/PLI',
    badge: '13 Original PDFs',
    summary: 'Whole Life, Endowment, Anticipated EA, Joint Life, Gram Priya, Rules 16, 54, 56–58 & premium tables.',
    units: [
      {
        id: 'pli-u1',
        unitNo: 'Unit 1',
        duration: '12m',
        title: 'PLI Plans (6), RPLI Plans & POLI Rules 1–62',
        citation: 'IP Material Ch. 15 (pp. 288–334) & PLI/RPLI Brochure',
        bookDocId: 'pli-rpli-brochure',
        bookPage: 1,
        quizSubject: 'Products & POSB/PLI',
        snapshot:
          'PLI (₹20k–₹50L) and RPLI (up to ₹10L), Rule 16 scaled early claims, 15-day free-look, Rules 56–58 lapsing/revival, 90% SV loan @10%, and Rule 54 waiver ≤₹3L.',
        mindMap: [
          { label: 'Rule 16 Claim Scaling', val: '<1y 35% · <2y 60% · <3y 90% · ≥3y 100%+Bonus' },
          { label: 'Lapsing (Rules 56–57)', val: 'Rule 56: 6m (<3y) · Rule 57: 12m (≥3y)' },
          { label: 'Loan & Surrender', val: 'Loan 90% SV @10% · Surrender ≥36 months' },
          { label: 'Rule 54 & Maturity', val: 'Nominee-less waiver ≤₹3L · Maturity 14 work-days' },
        ],
        lessons: [
          {
            heading: '1. Non-Medical Caps & Claim Approvers',
            text: 'PLI non-medical limit: ₹5L (≤40y) / ₹2L (any age); RPLI non-medical: ₹1L (≤35y). Claims ≤₹20L sanctioned by HSG/SrPM, ₹20L–₹50L Div Head, >₹50L or early <3y by DPS/Director.',
          },
        ],
      },
    ],
  },
  {
    id: 'ip-ldce',
    title: 'Inspector Posts (38 Chapters)',
    titleTe: 'ఇన్‌స్పెక్టర్ పోస్ట్స్ (38 అధ్యాయాలు)',
    bookDocId: 'ptc-vadodara-ip-material-2026',
    quizSubject: 'Postal Knowledge',
    badge: 'PTC Vadodara · 30.06.2026',
    summary: 'Complete 686-page, 7-Part training material covering HRM, CCS Conduct/CCA Rule 14, GFR/GeM, Inspections & BNS/BNSS/BSA.',
    units: [
      {
        id: 'ip-u1',
        unitNo: 'Unit 1',
        duration: '15m',
        title: 'CCS (Conduct) 1964, CCS (CCA) 1965 & Rule 14 Timelines',
        citation: 'IP Material Part IV Ch. 23–24 (pp. 449–522)',
        bookDocId: 'ptc-vadodara-ip-material-2026',
        bookPage: 449,
        quizSubject: 'Postal Knowledge',
        snapshot:
          'Mandatory Rule 14 inquiry timelines, Rule 10 suspension review (90 days), Rule 11 Minor & Major penalties, Conduct Rule 13 gift caps, and Rule 18 property limits.',
        mindMap: [
          { label: 'Rule 10 Suspension', val: 'SRC review 90 days · FR 53 50% (±50%)' },
          { label: 'Rule 14 WSD & IO', val: 'WSD 15d (max 45d) · Completion 6 months' },
          { label: 'Rule 25 Appeal', val: '45 days from order receipt · Rule 15 15d rep' },
          { label: 'Conduct Rules 13/18', val: 'Near relative gift ₹25k/₹15k/₹7.5k · IPR Jan 31' },
        ],
        lessons: [
          {
            heading: '1. Rule 14 Inquiry Stages (Paper-II Core)',
            text: 'Memorandum -> Annexure-I (Articles of Charge) -> Annexure-II (Imputations) -> Annexure-III (Documents) -> Annexure-IV (Witnesses); WSD 15d, IO/PO appointment, 6-month inquiry completion.',
          },
        ],
      },
      {
        id: 'ip-u2',
        unitNo: 'Unit 2',
        duration: '14m',
        title: 'GFR 2017/GeM, Inspections (APT 2.0), RTI & BNS 2023',
        citation: 'IP Material Parts V–VII Ch. 25–38 (pp. 523–686)',
        bookDocId: 'ptc-vadodara-ip-material-2026',
        bookPage: 523,
        quizSubject: 'Postal Knowledge',
        snapshot:
          'GeM Rule 149 procurement bands, HO/SO/BO inspection norms & TTP, fraud investigation ceilings, RTI 2005 deadlines, CPA 2019 pecuniary caps, and BNS/BNSS/BSA 2023.',
        mindMap: [
          { label: 'GeM Rule 149', val: '≤₹50k Direct · ₹50k–₹10L 3-OEM L1 · >₹10L Bid/RA' },
          { label: 'Fraud Probe Ceilings', val: 'IP ≤₹2L · DH ₹2L–₹5L · AD ₹5L–₹10L · >₹50k FIR' },
          { label: 'RTI 2005 Deadlines', val: '30d reply · 48h life/liberty · ₹250/d max ₹25k' },
          { label: 'BNS & CPA 2019', val: 'BNS 316 CBT / 318 Cheat · Dist ≤₹50L / State ≤₹2Cr' },
        ],
        lessons: [
          {
            heading: '1. Inspection & Compliance Cycles (Ch. 28)',
            text: 'HO 6d annual + 3d half-yearly; SO 2–3d; BO 1d. IR issue 15d/30d, review 60d/90d, compliance 45d HO / 30d others, full closure cycle ≤4.5 months.',
          },
        ],
      },
    ],
  },
];

export const CURRENT_UPDATES_DIGEST = [
  {
    id: 'upd-posb-2026',
    tag: 'POSB MANUAL · 31.03.2026',
    title: 'POSB (CBS) Manual-2026 (3rd Ed.) — Parts I & II Full Text',
    summary: 'Complete 22 Chapters & 29 Appendices circulated via SB Order 13/2026 (dt. 17.11.2026). Covers eKYC, APT 2.0, HCRT reversals, Rule 172 claims & CPRC.',
    bookDocId: 'posb-cbs-manual-2026-part-1',
    bookPage: 1,
    quizSubject: 'CBS Manual-2026',
  },
  {
    id: 'upd-sb-2026',
    tag: 'SB ORDERS · 2025–2026',
    title: 'SB Orders Compendium (01/2026–10/2026) & Paperless e-KYC SOP',
    summary: 'Read all 5 uploaded SB Order PDFs inside Library: MSSC closure, Senior Sec 194A ₹1,00,000 cap, INOP checks & ₹5,000 biometric withdrawal limit.',
    bookDocId: 'sb-orders-2026-and-it-rules',
    bookPage: 1,
    quizSubject: 'Manual V/VI/VII & SB Orders',
  },
  {
    id: 'upd-regs-2025',
    tag: 'STATUTORY · 01.10.2025',
    title: 'PO Act 2023, PO Regulations 2024 & Speed Post Registration Merger',
    summary: 'Registered Post merged with Speed Post w.e.f. 01.10.2025; Speed Post loss indemnity is 2× charges or ₹1,000; Reg 44 Letter Delivery Boxes.',
    bookDocId: 'post-office-regulations-2024-gazette',
    bookPage: 1,
    quizSubject: 'PO Guide I & II',
  },
  {
    id: 'upd-ip-2026',
    tag: 'IP-LDCE · 30.06.2026',
    title: 'PTC Vadodara 38-Ch IP Material + 2026 APT 2.0 Inspection Norms',
    summary: 'Covers BO/Postman APT 2.0 review formulas (27.03.2026), GeM Rule 149 bands, CCS (CCA) Rule 14 timelines, and BNS/BNSS/BSA 2023 updates.',
    bookDocId: 'ptc-vadodara-ip-material-2026',
    bookPage: 1,
    quizSubject: 'Postal Knowledge',
  },
];

export const PAPER2_RUBRICS = [
  'Case-Mark / Office Header & PUC File Reference stated cleanly',
  'Relevant Departmental Rule / Manual / Circular cited accurately',
  'Structured Flow: Issue/Facts → Rule Position → Operative Proposal',
  'Formal 3rd-person / Official tone without ambiguity + Endorsement',
];

export function getTodayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeStudyStreak(dailyStats = {}, today = new Date()) {
  let streak = 0;
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  for (let i = 0; i < 365; i += 1) {
    const k = getTodayKey(cursor);
    const entry = dailyStats[k];
    if (entry && (entry.answered > 0 || entry.pagesRead > 0)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else if (i === 0) {
      // Allow streak from yesterday if user hasn't answered today yet
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function getDailyDrillQuestions(pool = [], count = 10, dateKey = getTodayKey()) {
  if (!Array.isArray(pool) || pool.length === 0) return [];
  if (pool.length <= count) return pool;
  let hash = 2166136261;
  for (let i = 0; i < dateKey.length; i += 1) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  const stride = Math.max(1, Math.floor(pool.length / count));
  const start = hash % pool.length;
  const out = [];
  const used = new Set();
  for (let i = 0; i < count; i += 1) {
    let idx = (start + i * stride) % pool.length;
    while (used.has(idx)) idx = (idx + 1) % pool.length;
    used.add(idx);
    out.push(pool[idx]);
  }
  return out;
}
