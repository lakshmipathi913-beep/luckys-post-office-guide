// Complete Departmental Examination Syllabus, Prescribed Books, 38-Chapter Study Compendium
// (PTC Vadodara IP Induction Reading Material Corrected up to 30.06.2026),
// GDS->PA Study Guides, and Exam PYQs / Paper-II Model Drills.

import { PYQ_PACK_2019_2024, PYQ_PACK_META } from './pyqPack2019_2024.js';
import { getPyqConcept } from './pyqConcepts.js';

export const EXAM_TRACKS = [
  {
    id: 'gds-to-pa',
    code: 'GDS → PA / SA (LDCE)',
    title: 'GDS / MTS / Postman to Postal Assistant & Sorting Assistant (LDCE)',
    titleTe: 'GDS / MTS / పోస్ట్‌మ్యాన్ నుండి పోస్టల్ అసిస్టెంట్ / సార్టింగ్ అసిస్టెంట్ (LDCE)',
    meritBasis: 'Paper-I (100 Marks · 100 MCQs · 120 Min) decides Merit; DEST (25 Marks · 15 Min) is Qualifying Only.',
    meritBasisTe: 'Paper-I (100 మార్కులు · 120 ని.) ద్వారా మెరిట్ నిర్ణయించబడుతుంది; DEST (25 మార్కులు · 15 ని.) అర్హత పరీక్ష మాత్రమే.',
    qualifyingMarks: 'Paper-I: UR 40% | OBC/EWS 37% | SC/ST 33% · DEST: UR 75% (18.75/25) | OBC/SC/ST/EWS/PwBD 60% (15/25).',
    keyCircularNote:
      'Erstwhile descriptive Local Language Paper-II was abolished vide DoP Letter No. 17-08/2018-SPN-I. Bilingual / local-language translation applies in Paper-I as per Circle RRs.',
    papers: [
      {
        paper: 'Paper-I · Part A: Postal Knowledge (50 Marks · 50 MCQs)',
        paperTe: 'Paper-I · పార్ట్ A: పోస్టల్ నాలెడ్జ్ (50 మార్కులు)',
        topics: [
          '1. Post Office Guide Part-I (Except Telegraphic Money Orders — 10 Marks / 10 Qs): Organization, PO types, hours, stamps/franking, packing/posting/delivery, Post Box/Bag, Poste Restante, redirection, recall, RLO, inland mail classes, Registered/Insured/VP articles.',
          '2. Post Office Guide Part-II (Except British & Irish Postal Orders — 10 Marks / 10 Qs): UPU/APPU principles, foreign letter/parcel post, air/surface mail, small packets, M-Bags, IRC, CN22/CN23 customs, prohibitions.',
          '3. IT Modernisation — Basic Terminologies (10 Marks / 10 Qs): CSI, FSI (Finacle CBS), CIS (McCamish), RICT/DARPAN, APT 2.0, DIGIPIN, CRM, CEPT MIS portals.',
          '4. Products & Services (10 Marks / 10 Qs): Speed Post (incl. Reg merger eff. 01.10.2025), Business/Express/Logistics Parcel, eMO/iMO, POSB schemes (POSA/RD/TD/MIS/SCSS/PPF/SSA/NSC/KVP), PLI/RPLI, Philately, IPPB, POPSK/DNK.',
          '5. Postal Manual Vol VI (Part I & Part III Ch. I–II) + Updated SB Orders (5 Marks / 5 Qs): Counter duties, cash/stamps dual lock, Error Book, SO Daily Account, BO Summary/Slip, Delivery/Postman Book.',
          '6. Postal Manual Vol VII & Foreign Post Manual (5 Marks / 5 Qs): RMS/NSH hubs, Due Mail/Sorting Lists (Rule 153), Mail Abstract, FPO/Office of Exchange, PBE & customs clearance.',
        ],
      },
      {
        paper: 'Paper-I · Part B: General Awareness, Arithmetic & Reasoning (50 Marks · 50 MCQs)',
        paperTe: 'Paper-I · పార్ట్ B: జనరల్ నాలెడ్జ్, గణితం & రీజనింగ్ (50 మార్కులు)',
        topics: [
          'General Awareness / Knowledge (10–20 Qs): Indian Geography, Civics, Constitution basics, Indian Culture, Freedom Struggle, Ethics & Moral Studies.',
          'Basic Arithmetic (20 Qs): BODMAS, Percentage, Profit & Loss, Simple Interest, Average, Time & Work, Time & Distance, Unitary Method.',
          'Reasoning & Analytical Ability (10–20 Qs): Non-verbal / pictorial series, analogies, classification, mirror/pattern completion.',
        ],
      },
      {
        paper: 'DEST — Data Entry Skill Test (25 Marks · 15 Minutes · Qualifying Only)',
        paperTe: 'DEST — డేటా ఎంట్రీ స్కిల్ టెస్ట్ (25 మార్కులు · 15 నిమిషాలు)',
        topics: [
          'Passage typing on computer: 1,000 to 1,200 key depressions (±5% tolerance) in 15 minutes.',
          'Case-sensitive automated evaluation: punctuation, capitalization, spacing, and exact numbers are strictly scored.',
        ],
      },
    ],
    prescribedBooks: [
      'Post Office Guide Part-I (Inland Post, excl. TMO)',
      'Post Office Guide Part-II (Foreign Post, excl. British & Irish PO)',
      'POSB (CBS) Manual-2026 Part-I & Part-II + Latest SB Orders (2025–26)',
      'Postal Manual Volume VI (Part I & Part III Chapters I–II)',
      'Postal Manual Volume VII (RMS) & Foreign Post Manual',
      'India Post IT Modernisation Terminologies & APT 2.0 / Finacle Guide',
    ],
  },
  {
    id: 'pa-to-ip',
    code: 'PA / SA → INSPECTOR POSTS (IP-LDCE)',
    title: 'Postal Assistant / Sorting Assistant to Inspector of Posts (3-Paper LDCE)',
    titleTe: 'PA / SA నుండి ఇన్‌స్పెక్టర్ ఆఫ్ పోస్ట్స్ (IP-LDCE — 3 పేపర్ల సిలబస్)',
    meritBasis: '3 Papers = 600 Marks Total (Without Aid of Books). Cadre: 2/3 LDCE (8 yrs regular PA/SA norm) + 1/3 SSC Direct.',
    meritBasisTe: '3 పేపర్లు = మొత్తం 600 మార్కులు (పుస్తకాలు లేకుండా పరీక్ష). 2/3 LDCE + 1/3 డైరెక్ట్ రిక్రూట్‌మెంట్.',
    qualifyingMarks:
      'General: min 40% in EACH paper + 45% overall average | SC/ST/PwBD: min 33% in EACH paper + 38% overall average.',
    keyCircularNote:
      'Syllabus Cut-off Rule: Circulars/orders issued up to 31st December of the preceding year form part of the exam syllabus (except Annual Report / Book of Information where latest version on indiapost.gov.in applies).',
    papers: [
      {
        paper: 'Paper-I: Postal Laws, Rules & Operations (250 Marks · 2h 30m · 125 MCQs × 2)',
        paperTe: 'Paper-I: తపాలా చట్టాలు, నియమాలు & కార్యకలాపాలు (250 మార్కులు)',
        topics: [
          'Acts: Post Office Act 2023 (16 Secs), Government Savings Promotion Act 1873, PMLA 2002 (AML/KYC), Consumer Protection Act 2019, IT Act 2000.',
          'Rules & Regulations: Post Office Rules 2024 & Post Office Regulations 2024, GSPR-2018 & Scheme Rules 2019 (POSA/RD/TD/MIS/SCSS/PPF/SSA/NSC/KVP), POLI Rules 2011 (Sankalan — Rules 1–62).',
          'Manuals & Operations: Book of BO Rules, PO Guide Part I & II, Foreign Post Manual, Postal Manual Volumes II, III, IV, V, VI, VII, VIII, POSB CBS Manual-2026, Digital/IT Systems (Finacle, McCamish, DARPAN, APT 2.0, CRM).',
        ],
      },
      {
        paper: 'Paper-II: Noting, Drafting & Charge Sheet (50 Marks · 1 Hour · Subjective)',
        paperTe: 'Paper-II: నోటింగ్, డ్రాఫ్టింగ్ & మేజర్ పెనాల్టీ ఛార్జ్‌షీట్ (50 మార్కులు · వివరణాత్మకం)',
        topics: [
          'Noting (15 Marks): Functional Approach to Noting per CSMOP 2022 (16th Ed.), Case-Mark system (Vol II Rules 637–647), eOffice Green/Yellow Note format.',
          'Drafting (15 Marks): Official Letter, D.O. Letter, O.M., I.D. Note, Endorsement, Memorandum, Circular/Notification (CSMOP App. 7.1–7.10).',
          'Draft Major Penalty Charge Sheet (20 Marks): Standard Form of Memorandum under Rule 14 of CCS (CCA) Rules 1965 + Annexure-I (Articles of Charge), Annexure-II (Statement of Imputations), Annexure-III (List of Documents), Annexure-IV (List of Witnesses).',
        ],
      },
      {
        paper: 'Paper-III: Administrative, Financial Rules & General Studies (300 Marks · 3 Hours · 150 MCQs × 2)',
        paperTe: 'Paper-III: పరిపాలన, ఆర్థిక నియమాలు & జనరల్ స్టడీస్ (300 మార్కులు)',
        topics: [
          'Service & Conduct Rules: CCS (Conduct) Rules 1964, CCS (CCA) Rules 1965, CCS (Leave) Rules 1972, CCS (Pension) Rules 2021 & NPS, CCS (Temporary Service) Rules, GPF Rules, POSH Act 2013, APAR/DPC/Reservation.',
          'Financial & Accounts Rules: General Financial Rules (GFR 2017 & GeM), Delegation of Financial Powers Rules (DFPR / Schedule of Financial Powers), FR&SR Parts I–V, Postal Financial Handbook (FHB) Vols I & II, Postal Accounts Manual Vols I & II.',
          'Office Procedure, Vigilance & General Studies: CSMOP 2022, RTI Act 2005, PIDPI/CVC Vigilance, BNS/BNSS/BSA 2023 (eff. 01.07.2024), Parliament Questions & Current Affairs.',
        ],
      },
    ],
    prescribedBooks: [
      'PTC Vadodara — Reading Material for Inspector of Posts Induction Training (38 Chapters, Corrected up to 30.06.2026) [Ingested Below]',
      'Post Office Act 2023, PO Rules 2024 & PO Regulations 2024',
      'POSB (CBS) Manual-2026 (Part-I & Part-II) & POLI Rules 2011 (Sankalan)',
      'Postal Manual Volumes II, III, IV (+Appendices), V, VI (I–III), VII & VIII',
      'PO Guide Part I & II, Foreign Post Manual & Book of BO Rules',
      'CCS (Conduct) Rules 1964, CCS (CCA) Rules 1965 & FRSR Parts I–V',
      'GFR 2017, Schedule of Financial Powers, FHB I–II & Postal Accounts Manuals I–II',
      'RTI Act 2005, CSMOP 2022 & BNS/BNSS/BSA 2023 Handbook',
    ],
  },
];

// Complete 7-Part / 38-Chapter Study Compendium from PTC Vadodara IP Induction Material (Corrected up to 30.06.2026)
export const IP_MATERIAL_PARTS = [
  {
    id: 'ip-part-1',
    part: 'Part I · General Administration (Ch. 1–6)',
    pages: 'pp. 18–126',
    title: 'Organization, IP Duties, BO Opening Norms, Record Preservation & Noting/Drafting',
    titleTe: 'పార్ట్ I: సాధారణ పరిపాలన (చాప్టర్లు 1–6 — సంస్థ, IP విధులు, రికార్డులు, నోటింగ్/డ్రాఫ్టింగ్)',
    chapters: [
      'Ch. 1 (pp. 18–43): DoP Org (23 Circles + Base Circle APS 56/99 APO, 54 Regions, 471 Divisions, 1,64,999 POs on 31.03.2025: 810 HOs / 24,281 SOs / 1,39,908 BOs, 97 NSHs, 126 MMS, 452 POPSKs, 1,013 DNKs, DIGIPIN May 2025, IT 2.0 rollout 21.07.2025); Sec 1.33 Constitutional Arts 14–32, 51A, 309/311/312; Sec 1.34 Index of 27 Core Manuals.',
      'Ch. 2–3 (pp. 44–62): Inspector Posts (2/3 LDCE + 1/3 Direct; PS Gr B after 5 yrs); Manual Vol VIII Rules 260-A/C & 262–335; 13 Periodic Returns; Administrative powers (Dte 28-8/2024-PE-II dt 17.02.2025 & GDS OM 26.11.2025); RMS Inspector 24 hrs/wk (96–108 hrs/mo).',
      'Ch. 4 (pp. 63–71): Planning & BO Opening Norms (eff. 01.04.1991: Normal 3,000 pop / 3 km / ≥33.33% income; Hilly/Tribal 500/1,000 pop / ≥15%; loss cap ₹2,400 normal / ₹4,800 hilly; urban 1.5–2 km / ≥5% profit; upgradation ≥5h workload).',
      'Ch. 5 (pp. 72–88): Record Preservation & Destruction — Cat A (keep + microfilm 25y NAI), Cat B (permanent), Cat C (≤10 yrs); Public Records Act 1993 Form-6; FHB App. 5 & Manual VI/VII/VIII retention tables; GFR 196–198 disposal via Form GFR-17.',
      'Ch. 6 (pp. 89–126): Noting & Drafting — CSMOP 2022 (16th Ed.), eOffice Green/Yellow Notes & DSC/e-Sign, Case-Mark System (Vol II Rules 637–647), 10 Specimen Forms (App. 7.1–7.10), 7 working-day general disposal norm.',
    ],
  },
  {
    id: 'ip-part-2',
    part: 'Part II · Mail Operations (Ch. 7–10)',
    pages: 'pp. 127–182',
    title: 'Post Office Act 2023, PO Rules/Reg 2024, Mail Network, CRM & Loss Investigation',
    titleTe: 'పార్ట్ II: మెయిల్ కార్యకలాపాలు (చాప్టర్లు 7–10 — PO చట్టం 2023, నిబంధనలు 2024, PNOP/MPOP, CRM)',
    chapters: [
      'Ch. 7 (pp. 127–139): Post Office Act 2023 (eff. 18.06.2024, 16 Secs); PO Rules 2024 (eff. 16.12.2024, 19 Rules replacing 225; Rule 16 Interception 30d/90d max, 3d inform / 7d confirm; Rule 19 indemnity); PO Regulations 2024 (Reg 44 Letter Delivery Box; Reg Merger with Speed Post eff. 01.10.2025; Complaints 15–60d dom / 2d damage / 6m intl / 4m EMS; Lost 60d/30d paid in 10d; Domestic Speed Post loss = 2× postage or ₹1,000; Intl Reg 30 SDR, Parcel 40+4.5/kg max 130 SDR, EMS 130 SDR, ITPS ₹1,000).',
      'Ch. 8 (pp. 140–158): Manual Vol VII Rule 153 Due Mail/Sorting Lists; PNOP (79 L1 + 110 L2 = 189 hubs) -> MPOP (40 L1 + 127 L2); MMU Cat I (16 Circles) & Cat II (7 Circles).',
      'Ch. 9–10 (pp. 159–182): APT 2.0 CRM Grievance SLA (90% ≤15d, 99% ≤30d; IPCC same day; CPGRAM 10–15d / Urgent 7d); Search Bills & Mail Theft/Loss Investigation (Manual Vol V Ch. 3).',
    ],
  },
  {
    id: 'ip-part-3',
    part: 'Part III · Savings Bank & PLI/RPLI (Ch. 11–15)',
    pages: 'pp. 182–334',
    title: 'Small Savings, 2025–26 SB Orders, Finacle MIS & POLI Rules 2011 (Rules 1–62)',
    titleTe: 'పార్ట్ III: పొదుపు ఖాతాలు & PLI/RPLI (చాప్టర్లు 11–15 — POSB, Finacle & POLI నియమాలు 2011)',
    chapters: [
      'Ch. 11–14 (pp. 182–287): Small Savings & SB Orders (01/2025 eKYC extending to POSA 06.01.2025, MIS/TD/KVP/NSC 23.04.2025, RD/PPF 27.06.2025; 03/2025 MSSC closed >31.03.2025; 06/2025 SCSS/MSSC 194A ₹1,00,000 senior citizen limit; 10/2025 INOP half-yearly; 12/2025 CPRC Chennai); Finacle Prod vs MIS Server URLs, 90/125 reports, HAFI/HFTI/19 Menus; Deceased claims Rule 172.',
      'Ch. 15 (pp. 288–334): POLI Rules 2011 — PLI 6 plans ₹20k–₹50L (non-med ₹5L ≤40y / ₹2L any age), RPLI max ₹10L (non-med ₹1L ≤35y); Rule 16 claim scaling (35%/60%/90%/100%); Free look 15d; Lapsing Rule 56 (6m) & 57 (12m); Revival Rule 58 (5 yrs); Surrender ≥36m; Loan 90% SV @10%; Suicide Rule 61; Succession cert waiver ≤₹3,00,000 Rule 54; Maturity SOP 14 working days; Death Claim 30d/90d; Appeal 90d -> 45d; Approvers ≤₹20L HSG/SrPM, ₹20L–₹50L Div Head, >₹50L or early <3y DPS/Dir.',
    ],
  },
  {
    id: 'ip-part-4',
    part: 'Part IV · Human Resource Management (Ch. 16–24)',
    pages: 'pp. 335–522',
    title: 'Recruitment, Reservation, POSH, APAR, DPC, GDS Compassionate, CCS Conduct & CCS CCA',
    titleTe: 'పార్ట్ IV: మానవ వనరుల నిర్వహణ (చాప్టర్లు 16–24 — నియామకాలు, POSH, APAR, DPC, CCS నియమాలు)',
    chapters: [
      'Ch. 16 (pp. 335–342): GDS (C&E) Rules 2020 (18d blended training: 3+15d); MTS RR 2019 (50% DR / 50% GDS ≥3y); Postman/MG RR 2023 (50% MTS ≥3y / 50% GDS ≥5y, 4 Papers, 3-wk training).',
      'Ch. 17–22 (pp. 343–448): Reservation (SC 15%/16.66%, ST 7.5%, OBC 27% ₹8L, EWS 10%, PwBD 4%, Sabharwal roster); POSH Act 2013 & Rule 3C (3m complaint, 90d ICC, Rule 48 90d leave); Gradation APP-44 & Rule 38 transfers; APAR SPARROW (40/30/30, MACP "Very Good", May 15–Nov 30 cutoffs); DPC (5/8/10/12/2N+4/1.5N+3, Sealed Cover 6m review/2y ad-hoc); GDS Compassionate Engagement 2023.',
      'Ch. 23 (pp. 449–476): CCS (Conduct) Rules 1964 (Rules 1–25: Rule 13 Gifts ₹25k/₹15k/₹7.5k near relatives & ₹5k/₹2k others; Rule 18 Property >2 months Basic Pay movable & >6 months Basic Pay annual shares/MF by Jan 31 + Gr A/B IPR).',
      'Ch. 24 (pp. 477–522): CCS (CCA) Rules 1965 & Rule 14 — Gr A L10–18 / B L6–9 / C L1–5; Rule 10 Suspension (90d SRC review; FR 53 50% -> ±50%); Rule 11 5 Minor + 5 Major Penalties; Rule 14 timelines (WSD 15d/45d, IO 10d+10d, Insp 5d+5d, Addl docs 10d+10d, 6m completion, Rule 15 15d rep, Rule 25 Appeal 45d, Revision 29/29A); Dept Inquiries Act 1972.',
    ],
  },
  {
    id: 'ip-part-5',
    part: 'Part V · Infrastructure, GFR & Stores (Ch. 25–27)',
    pages: 'pp. 523–572',
    title: 'Buildings/FRAC, GFR 2017 & GeM Procurement, Postal Stock Depots (PSD/CSD)',
    titleTe: 'పార్ట్ V: భవనాలు, కొనుగోళ్లు & స్టోర్స్ (చాప్టర్లు 25–27 — FRAC, GFR 2017, GeM, PSD)',
    chapters: [
      'Ch. 25 (pp. 523–534): FRAC 3-level X/Y/Z cities, 3y/5y lease, max 8% p.a. rent hike; surplus space licensing (max 3y, 10% hike); Div Head building powers (28.03.2025: ₹50k Govt / ₹5k rented).',
      'Ch. 26 (pp. 535–555): GFR 2017 & GeM (Rule 149 ≤₹50k direct, ₹50k–₹10L L-1 min 3 OEMs, >₹10L Bid/RA; Goods Rules 154–172: ≤₹50k no quote, ₹50k–₹5L 3-member LPC, >₹50L Advertised; Bid Security 2–5%, Performance 3–5%; QCBS/LCS/SSS; Loss >₹10k report / >₹50k Police/Govt).',
      'Ch. 27 (pp. 556–572): Material Management — PSD/CSD merged 2020 (AP: PSD Vijayawada; Telangana: PSD/CSD Hyderabad); Forms SK-51/51a/52/53/54/55/85; Master Schedule margins 2% / 10–15%.',
    ],
  },
  {
    id: 'ip-part-6',
    part: 'Part VI · Inspections & Establishment Reviews (Ch. 28–33)',
    pages: 'pp. 573–615',
    title: 'Inspection Norms, BO/Postman/RMS Reviews (2026 APT 2.0), Mail Overseer & Squads',
    titleTe: 'పార్ట్ VI: తనిఖీలు & సిబ్బంది సమీక్షలు (చాప్టర్లు 28–33 — TTP, BO/పోస్ట్‌మ్యాన్ సమీక్షలు 2026)',
    chapters: [
      'Ch. 28 (pp. 573–583): Inspection — HO 6d annual + 3d HY; SO 2–3d (C non-del 1d); BO 1d (Div Head 10% [min 5%]); TTP 100d solo DH / 80+40d with ASP; IR issue 15d/30d, review 60d/90d, compliance 45d HO / 30d others, cycle ≤4.5m; Bad Offices visit ≤3m (≥10 SB & 10 RD passbooks); Vigilance 1 Div/2m.',
      'Ch. 29–33 (pp. 584–615): BO Review (2015 formula + 2026 APT 2.0 time norms, 50%/25% viability, 66% POSB / 75% PLI/RPLI share, 14 fixed pts); Postman Review (congested ≥2,500/km², 450/420 min, 27.03.2026 APT 2.0 seconds factors; Delivery Centres 95/42/43/1/3/1 or 60 parcels); RMS Review (06.02.2023 Est-82/83/85/86); Mail Overseer (28.02.2025: 3y Postman, 3y tenure, quarterly BO); Checking Squads (17.11.2025 Type A/B/C).',
    ],
  },
  {
    id: 'ip-part-7',
    part: 'Part VII · Vigilance, RTI, Legal & Criminal Law (Ch. 34–38)',
    pages: 'pp. 616–686',
    title: 'PIDPI, Fraud Investigation, RTI Act 2005, CAT/CPA 2019 & BNS/BNSS/BSA 2023',
    titleTe: 'పార్ట్ VII: విజిలెన్స్, సమాచార హక్కు, కోర్టు కేసులు & BNS/BNSS/BSA 2023 (చాప్టర్లు 34–38)',
    chapters: [
      'Ch. 34–35 (pp. 616–654): PIDPI 2004 (sealed envelope, no anonymous, no NOC since 16.08.2021, 12-week probe); Fraud Investigation limits (IP/ASP ≤₹2L, DH ₹2L–₹5L, AD/APMG ₹5L–₹10L, DPS+ >₹10L; Preliminary report ≤30d; DLI + Summary + SQF; >₹50k FIR; >₹10L ADG Inv; >₹50L Quarterly HoC Review).',
      'Ch. 36 (pp. 655–672): RTI Act 2005 (CAPIO/CPIO/DAA/CIC; 30d / 48h life & liberty / +10d third party; transfer ≤5d; fee ₹10, ₹2/page, 1st hr free then ₹5/hr; appeal 30d / CIC 90d; ₹250/day max ₹25,000 penalty; Sec 8 exemptions; rtionline.gov.in).',
      'Ch. 37 (pp. 673–678): Court Cases SOP (23.07.2026), CAT Counter Affidavit/CGSC, Consumer Protection Act 2019 (District ≤₹50L, State ₹50L–₹2Cr, National >₹2Cr).',
      'Ch. 38 (pp. 679–686): BNS, BNSS & BSA 2023 (eff. 01.07.2024 replacing IPC/CrPC/IEA): BNS Sec 61, 121, 132, 178–186, 201, 316, 318, 335–344; BNSS Sec 58, 64, 68, 90–92, 95, 107, 173 Zero FIR, 335, 395; BSA Sec 19, 28, 29, 41, 53–58, 61–63 electronic evidence.',
    ],
  },
];

// Core bilingual Statutory/CBS PYQ Bank + Imported 2019–2024 All-Circle PA/SA (LGO) Official PYQ Compendium.
export const CORE_EXAM_PYQS = [
  {
    id: 'pyq-gds-01',
    exam: 'GDS→PA',
    paper: 'Paper-I · PO Guide Part-I',
    sourceTag: 'Recurring LDCE Topic (Verify Official QP Key)',
    question:
      'Under Post Office Guide Part-I, what is the maximum period for which an ordinary "Poste Restante" article (other than a Value Payable article) is detained at the office of delivery?',
    questionTe:
      'PO గైడ్ పార్ట్-I ప్రకారం, సాధారణ "Poste Restante" (VP కాని) ఉత్తరాన్ని డెలివరీ ఆఫీసులో గరిష్టంగా ఎన్ని రోజులు ఉంచవచ్చు?',
    options: [
      '7 days from the date of receipt',
      '15 days from the date of receipt',
      '1 month from the date of receipt',
      '3 months from the date of receipt',
    ],
    correctIndex: 2,
    rationale:
      'Poste Restante articles (except VP articles, which are detained for 7 days) are held for a period not exceeding 1 month at the post office to which addressed before being treated as undeliverable.',
    citation: 'PO Guide Part-I (Poste Restante Clause)',
  },
  {
    id: 'pyq-gds-02',
    exam: 'GDS→PA',
    paper: 'Paper-I · PO Act / Regulations 2024',
    sourceTag: 'Updated Regulation Pattern (w.e.f. 16.12.2024)',
    question:
      'Under Post Office Regulations, 2024, what is the compensation payable for LOSS of a domestic Speed Post article?',
    questionTe:
      'పోస్ట్ ఆఫీస్ నిబంధనలు, 2024 ప్రకారం దేశీయ స్పీడ్ పోస్ట్ నష్టపోయినప్పుడు చెల్లించే పరిహారం ఎంత?',
    options: [
      'Flat ₹500 irrespective of postage paid',
      'Double the Speed Post charges paid or ₹1,000, whichever is less',
      'Actual declared value up to ₹5,000',
      'Only refund of the Speed Post charges paid',
    ],
    correctIndex: 1,
    rationale:
      'Under Post Office Regulations 2024, delay pays back Speed Post charges, while loss/theft/damage pays double the Speed Post charges OR ₹1,000, whichever is less.',
    citation: 'Post Office Regulations, 2024 · IP Material Ch. 7 (pp. 131–139)',
  },
  {
    id: 'pyq-gds-03',
    exam: 'GDS→PA',
    paper: 'Paper-I · PO Guide Part-II & Foreign Post',
    sourceTag: 'Recurring LDCE Topic (Verify Official QP Key)',
    question:
      'For international postal parcels or letter-post items containing goods with value above 300 SDR, which Customs Declaration form is mandatory under Foreign Post rules?',
    questionTe:
      '300 SDR కంటే ఎక్కువ విలువ గల అంతర్జాతీయ పార్శిల్/వస్తువులకు ఏ కస్టమ్స్ డిక్లరేషన్ ఫారమ్ తప్పనిసరి?',
    options: ['CN 22 green label only', 'CN 23 detailed Customs Declaration', 'Form SB-7A', 'Form SK-51'],
    correctIndex: 1,
    rationale:
      'CN 22 is used for small letter-post packets up to 300 SDR, whereas CN 23 is mandatory for higher-value (>300 SDR) items and international parcels.',
    citation: 'PO Guide Part-II / Foreign Post Manual',
  },
  {
    id: 'pyq-gds-04',
    exam: 'GDS→PA',
    paper: 'Paper-I · Foreign Post & PO Reg 2024',
    sourceTag: 'Updated UPU/SDR Pattern',
    question:
      'What is the compensation ceiling for loss/total damage of an International EMS merchandise item under Post Office Regulations, 2024?',
    questionTe:
      'పోస్ట్ ఆఫీస్ నిబంధనలు 2024 ప్రకారం అంతర్జాతీయ EMS సరుకు (Merchandise) నష్టానికి పరిహార గరిష్ట పరిమితి ఎంత?',
    options: ['30 SDR', '40 SDR', '130 SDR', '₹1,000 fixed'],
    correctIndex: 2,
    rationale:
      'Under PO Regulations 2024 international compensation norms: International Registered = 30 SDR; EMS Merchandise = up to 130 SDR (30 SDR document); ITPS = ₹1,000.',
    citation: 'IP Material Ch. 7 (pp. 135–138) · Foreign Post Manual',
  },
  {
    id: 'pyq-gds-05',
    exam: 'GDS→PA',
    paper: 'Paper-I · IT Modernisation & CBS',
    sourceTag: 'Recurring LDCE Topic',
    question:
      'In Finacle CBS used at Post Offices, which menu is executed to verify and authorize daily CIF / KYC modifications or verify customer records, and which menu handles wrong-posting reversals?',
    questionTe:
      'Finacle CBS లో కస్టమర్ (CIF) వెరిఫికేషన్‌కు మరియు తప్పుగా పోస్ట్ చేసిన ఎంట్రీలను సరిదిద్దడానికి (Reversal) వాడే మెనూలు ఏవి?',
    options: ['CIFMD / HCRT', 'HAFI / HFTI', 'CMISAOP / HTM', 'CRDP / HIARM'],
    correctIndex: 0,
    rationale:
      'CIFMD modifies/verifies CIF records, while HCRT handles reversal of wrong/erroneous transactions; HAFI & HFTI are audit/financial inquiry menus.',
    citation: 'POSB (CBS) Manual-2026 Part-I & IP Material Ch. 11–14',
  },
  {
    id: 'pyq-gds-06',
    exam: 'GDS→PA',
    paper: 'Paper-I · Products & POSB Rules',
    sourceTag: 'Recurring LDCE + 2025 SB Order',
    question:
      'Which Small Savings Scheme was closed for new account opening after 31.03.2025 per SB Order No. 03/2025, and what was its individual maximum investment cap?',
    questionTe:
      'SB Order 03/2025 ప్రకారం 31.03.2025 తర్వాత కొత్త ఖాతాలకు మూసివేయబడిన పథకం మరియు దాని గరిష్ట పరిమితి ఏమిటి?',
    options: [
      'SCSS — ₹30,00,000',
      'Mahila Samman Savings Certificate (MSSC-2023) — ₹2,00,000',
      'KVP — No limit',
      'MIS — ₹9,00,000',
    ],
    correctIndex: 1,
    rationale:
      'Mahila Samman Savings Certificate (MSSC-2023) had a ₹2,00,000 cap (7.5% quarterly compounded) and closed for new openings after 31.03.2025 vide SB Order 03/2025.',
    citation: 'POSB (CBS) Manual-2026 Ch. 21 & IP Material Ch. 11',
  },
  {
    id: 'pyq-gds-07',
    exam: 'GDS→PA',
    paper: 'Paper-I · Manual Vol VI & VII',
    sourceTag: 'Recurring LDCE Topic',
    question:
      'Which Postal Manual Volume governs the preparation of Due Mail Lists and Sorting Lists (Rule 153) along with Railway Mail Service (RMS) sorting set procedures?',
    questionTe:
      'Due Mail Lists, Sorting Lists (Rule 153) మరియు RMS సార్టింగ్ సెట్ నియమాలను ఏ పోస్టల్ మాన్యువల్ వాల్యూమ్ వివరిస్తుంది?',
    options: [
      'Postal Manual Volume IV',
      'Postal Manual Volume V',
      'Postal Manual Volume VII',
      'Postal Manual Volume VIII',
    ],
    correctIndex: 2,
    rationale:
      'Postal Manual Volume VII deals with RMS and mail sorting/exchange arrangements including Rule 153 Due Mail & Sorting Lists.',
    citation: 'IP Material Ch. 1 (Sec 1.34) & Ch. 8',
  },
  {
    id: 'pyq-gds-08',
    exam: 'GDS→PA',
    paper: 'Paper-I · Part B Basic Arithmetic',
    sourceTag: 'SYLLABUS ARITHMETIC PYQ PATTERN',
    question:
      'If a post office sells a philatelic pack at a 10% gain for ₹440, what was its cost price, and how much would Simple Interest on ₹4,000 at 7.5% p.a. for 2 years be?',
    questionTe:
      'ఒక ప్యాక్‌ను 10% లాభానికి ₹440 కి అమ్మితే కొన్న వెల ఎంత? అలాగే ₹4,000 పై 7.5% వడ్డీ రేటుతో 2 సంవత్సరాల సాధారణ వడ్డీ ఎంత?',
    options: ['CP ₹400; SI ₹600', 'CP ₹396; SI ₹600', 'CP ₹400; SI ₹550', 'CP ₹410; SI ₹640'],
    correctIndex: 0,
    rationale:
      'CP = 440 / 1.10 = ₹400. Simple Interest = (4000 × 7.5 × 2) / 100 = ₹600. Covers Percentage/Profit & Loss + SI from Paper-I Part B.',
    citation: 'GDS→PA Paper-I Part-B Arithmetic Syllabus',
  },
  {
    id: 'pyq-ip-01',
    exam: 'PA→IP',
    paper: 'Paper-I · Post Office Rules 2024',
    sourceTag: 'High-Yield IP-LDCE Syllabus Topic',
    question:
      'Under Rule 16 of the Post Office Rules, 2024, an interception order remains in force initially for up to how many days, and within how many working days must an emergent interception be informed to the competent authority?',
    questionTe:
      'పోస్ట్ ఆఫీస్ నియమాలు 2024 లోని Rule 16 ప్రకారం, తనిఖీ/నిలిపివేత (Interception) ఉత్తర్వు ప్రారంభ గడువు మరియు అత్యవసర సమాచార గడువు ఎంత?',
    options: [
      '15 days initial; 24 hours to inform / 3 days confirm',
      '30 days initial (max 90 days); 3 working days to inform / 7 working days confirm',
      '60 days initial (max 180 days); 5 days to inform',
      '7 days initial (max 30 days); 48 hours to inform',
    ],
    correctIndex: 1,
    rationale:
      'Under Rule 16 of Post Office Rules, 2024 (which replaced 225 rules of 1933 Rules), interception may run up to 30 days (extendable max 90 days); emergent interception requires informing within 3 working days and confirmation within 7 working days, subject to Review Committee.',
    citation: 'IP Material Ch. 7 (pp. 129–133)',
  },
  {
    id: 'pyq-ip-02',
    exam: 'PA→IP',
    paper: 'Paper-I · POLI Rules 2011',
    sourceTag: 'High-Yield IP-LDCE Topic (Ch. 15)',
    question:
      'Under POLI Rules, 2011 (Rule 16), if an insured person holding a non-medical/scaled policy dies between 1 year and 2 years from acceptance, what proportion of Sum Assured is payable with accrued bonus?',
    questionTe:
      'POLI నియమాలు 2011 (Rule 16) ప్రకారం పాలసీ ప్రారంభమైన 1 నుండి 2 సంవత్సరాల మధ్య మరణం సంభవిస్తే హామీ మొత్తంలో ఎంత శాతం చెల్లిస్తారు?',
    options: ['35%', '60%', '90%', '100%'],
    correctIndex: 1,
    rationale:
      'Rule 16 scaling tiers: <1 year = 35%; 1 to 2 years = 60%; 2 to 3 years = 90%; >3 years = 100% of Sum Assured + accrued bonus.',
    citation: 'IP Material Ch. 15 (pp. 288–334) · POLI Rules 2011 Rule 16',
  },
  {
    id: 'pyq-ip-03',
    exam: 'PA→IP',
    paper: 'Paper-I · PLI Claim Powers & Waiver',
    sourceTag: 'IP-LDCE Paper-I Syllabus Topic',
    question:
      'Under Rule 54 of POLI Rules 2011, up to what death claim amount can legal evidence / succession certificate be waived without insisting on succession certificate, and who approves PLI/RPLI claims between ₹20 Lakh and ₹50 Lakh?',
    questionTe:
      'POLI Rule 54 ప్రకారం సక్సెషన్ సర్టిఫికేట్ లేకుండా ఎంత మొత్తం వరకు క్లెయిమ్ మినహాయింపు ఉంటుంది మరియు ₹20L–₹50L క్లెయిమ్ ఎవరు ఆమోదిస్తారు?',
    options: [
      '₹1,00,000 waiver; IP/ASP approves ₹20L–₹50L',
      '₹3,00,000 waiver; Divisional Head / CPM (Group-A) approves ₹20L–₹50L',
      '₹5,00,000 waiver; HSG/SrPM approves ₹20L–₹50L',
      '₹2,50,000 waiver; ADPS approves ₹20L–₹50L',
    ],
    correctIndex: 1,
    rationale:
      'Rule 54 sets succession certificate waiver ceiling at ₹3,00,000. Claim sanction powers: ≤₹20L HSG/SrPM; ₹20L–₹50L Divisional Head / CPM Group-A; >₹50L or early death <3 yrs DPS / Director GPO (JAG).',
    citation: 'IP Material Ch. 15 (pp. 310–334)',
  },
  {
    id: 'pyq-ip-04',
    exam: 'PA→IP',
    paper: 'Paper-I · Mail & Product Updates',
    sourceTag: 'Latest 2025–26 Exam Cutoff Rule',
    question:
      'On which effective date was traditional Inland Registered Post service merged with Speed Post under Department of Posts mail rationalization?',
    questionTe:
      'దేశీయ రిజిస్టర్డ్ పోస్ట్ సేవను ఏ తేదీ నుండి స్పీడ్ పోస్ట్‌తో విలీనం చేశారు?',
    options: ['18.06.2024', '16.12.2024', '01.10.2025', '01.04.2026'],
    correctIndex: 2,
    rationale:
      'Post Office Act 2023 took effect 18.06.2024; PO Rules & Regs 2024 on 16.12.2024; Inland Registered Post merged with Speed Post w.e.f. 01.10.2025.',
    citation: 'IP Material Ch. 7 (pp. 131–139)',
  },
  {
    id: 'pyq-ip-05',
    exam: 'PA→IP',
    paper: 'Paper-I · PO Regulations / Delivery & Bo Norms',
    sourceTag: 'IP-LDCE Paper-I Syllabus Topic',
    question:
      'Under normal rural area BO opening norms (eff. 01.04.1991), what minimum population, distance from nearest PO, and anticipated income % criteria apply?',
    questionTe:
      'సాధారణ గ్రామీణ ప్రాంతాల్లో కొత్త బ్రాంచ్ ఆఫీస్ (BO) ఏర్పాటుకు అవసరమైన కనీస జనాభా, దూరం మరియు ఆదాయ శాతం నియమాలు ఏమిటి?',
    options: [
      '1,000 pop / 2 km / 15% income',
      '3,000 pop / 3 km / 33.33% income (annual loss cap ₹2,400)',
      '5,000 pop / 5 km / 50% income',
      '2,000 pop / 1.5 km / 25% income',
    ],
    correctIndex: 1,
    rationale:
      'Normal rural BO opening norms: 3,000 population, 3 km from nearest PO, ≥33.33% of cost as income, annual loss cap ₹2,400 (Hilly/Tribal: 500 single/1,000 cluster, ≥15% income, loss cap ₹4,800).',
    citation: 'IP Material Ch. 4 (pp. 63–71)',
  },
  {
    id: 'pyq-ip-06',
    exam: 'PA→IP',
    paper: 'Paper-III · CCS (CCA) Rules 1965 (Rule 14)',
    sourceTag: 'High-Yield IP-LDCE Paper-II & III Topic',
    question:
      'In a Major Penalty Inquiry under Rule 14 of CCS (CCA) Rules, 1965, what are the standard statutory timelines for submitting Written Statement of Defence (WSD), Inquiry completion, and filing Appeal under Rule 25?',
    questionTe:
      'CCS (CCA) Rule 14 విచారణలో WSD దాఖలు, విచారణ పూర్తి మరియు Rule 25 అప్పీలు గడువులు వరుసగా ఎన్ని రోజులు/నెలలు?',
    options: [
      'WSD 10 days (max 30d); Inquiry 12 months; Appeal 30 days',
      'WSD 15 days (extendable max 45d); Inquiry 6 months; Appeal 45 days',
      'WSD 7 days; Inquiry 3 months; Appeal 60 days',
      'WSD 30 days; Inquiry 9 months; Appeal 90 days',
    ],
    correctIndex: 1,
    rationale:
      'Rule 14 standard timelines: WSD 15 days (extendable up to 45d total); Inquiry completion target 6 months; Rule 15 representation 15 days; Appeal under Rule 25 within 45 days.',
    citation: 'IP Material Ch. 24 (pp. 477–522)',
  },
  {
    id: 'pyq-ip-07',
    exam: 'PA→IP',
    paper: 'Paper-III · CCS (Conduct) Rules 1964',
    sourceTag: 'Recurring IP-LDCE Paper-III Topic',
    question:
      'Under Rule 18 of CCS (Conduct) Rules, 1964, a Government servant must report a transaction in movable property exceeding _____ of Basic Pay within 1 month, and file annual shares/MF statement if transactions exceed _____ of Basic Pay by 31st January.',
    questionTe:
      'CCS (Conduct) Rule 18 ప్రకారం కదిలే ఆస్తుల లావాదేవీలు బేసిక్ పేలో ఎంత మొత్తాన్ని దాటితే 1 నెలలో నివేదించాలి మరియు షేర్లు/MF వార్షిక నివేదిక పరిమితి ఎంత?',
    options: [
      '1 month Basic Pay; 3 months Basic Pay',
      '2 months Basic Pay; 6 months Basic Pay',
      '₹50,000 flat; ₹2,00,000 flat',
      '3 months Basic Pay; 12 months Basic Pay',
    ],
    correctIndex: 1,
    rationale:
      'Under Rule 18 (amended norms), movable property >2 months Basic Pay must be reported within 1 month, and aggregate annual investment in shares/securities/debentures/MF >6 months Basic Pay must be reported by Jan 31.',
    citation: 'IP Material Ch. 23 (pp. 449–476)',
  },
  {
    id: 'pyq-ip-08',
    exam: 'PA→IP',
    paper: 'Paper-III · GFR 2017 & GeM Procurement',
    sourceTag: 'Recurring IP-LDCE Paper-III Topic',
    question:
      'Under GFR 2017 Rule 149 (GeM Procurement), what purchase band requires online bidding / Reverse Auction (RA) rather than L-1 comparison across 3 OEMs?',
    questionTe:
      'GFR 2017 Rule 149 (GeM) ప్రకారం ఏ కొనుగోలు పరిమితి దాటితే బిడ్డింగ్ లేదా రివర్స్ ఆక్షన్ (Bid/RA) తప్పనిసరి?',
    options: ['Above ₹50,000', 'Above ₹2,50,000', 'Above ₹5,00,000', 'Above ₹10,00,000'],
    correctIndex: 3,
    rationale:
      'GeM Rule 149 limits: ≤₹50,000 direct purchase; >₹50,000 up to ₹10 Lakh L-1 comparison among min 3 different OEMs; >₹10 Lakh mandatory Bid/Reverse Auction.',
    citation: 'IP Material Ch. 26 (pp. 535–555)',
  },
  {
    id: 'pyq-ip-09',
    exam: 'PA→IP',
    paper: 'Paper-III · RTI Act 2005 & Fraud Limits',
    sourceTag: 'Recurring IP-LDCE Paper-III Topic',
    question:
      'Who is competent to conduct fraud/loss investigation for amounts between ₹2,00,001 and ₹5,00,000, and above what loss threshold is Police FIR + Government reporting mandatory under GFR?',
    questionTe:
      '₹2 లక్షల నుండి ₹5 లక్షల మధ్య నష్టం/మోసం కేసు దర్యాప్తు అధికారం ఎవరికి ఉంటుంది మరియు ఎంత నష్టం దాటితే పోలీస్ FIR తప్పనిసరి?',
    options: [
      'IP/ASP; Police FIR >₹10,000',
      'Divisional Head (SPO/SSPO); Police FIR >₹50,000',
      'AD/APMG; Police FIR >₹1,00,000',
      'DPS; Police FIR >₹5,00,000',
    ],
    correctIndex: 1,
    rationale:
      'Investigation monetary limits: IP/ASP ≤₹2L; Divisional Head ₹2L–₹5L; AD/APMG ₹5L–₹10L; DPS+ >₹10L. Under GFR Rules 33–38 & Postal Fraud rules, loss >₹10k is reported to Audit/higher authority and >₹50,000 requires Police FIR & report to Govt.',
    citation: 'IP Material Ch. 26 (pp. 553) & Ch. 35 (pp. 625–650)',
  },
  {
    id: 'pyq-ip-10',
    exam: 'PA→IP',
    paper: 'Paper-III · BNS / BNSS / BSA 2023 & CPA 2019',
    sourceTag: 'Updated 2024–26 Statutory Syllabus',
    question:
      'Under Bharatiya Nyaya Sanhita (BNS) 2023 (eff. 01.07.2024) and Consumer Protection Act 2019, which sections cover Criminal Breach of Trust / Cheating and District Commission ceiling respectively?',
    questionTe:
      'BNS 2023 ప్రకారం క్రిమినల్ బ్రీచ్ ఆఫ్ ట్రస్ట్ / మోసం సెక్షన్లు మరియు వినియోగదారుల చట్టం 2019 లో జిల్లా కమిషన్ గరిష్ట పరిమితి ఏవి?',
    options: [
      'BNS Sec 316 & 318; District Commission ≤₹50 Lakh',
      'BNS Sec 406 & 420; District Commission ≤₹20 Lakh',
      'BNS Sec 173 & 63; District Commission ≤₹1 Crore',
      'BNS Sec 335 & 344; District Commission ≤₹2 Crore',
    ],
    correctIndex: 0,
    rationale:
      'BNS 2023 (replacing IPC eff. 01.07.2024) encodes Criminal Breach of Trust in Sec 316 and Cheating in Sec 318 (BNSS Sec 173 is Zero FIR; BSA Sec 61–63 cover electronic records). Under CPA 2019: District ≤₹50L, State ₹50L–₹2Cr, National >₹2Cr.',
    citation: 'IP Material Ch. 37 & Ch. 38 (pp. 673–686)',
  },
];

export const EXAM_PYQ_BANK = [
  ...CORE_EXAM_PYQS.map((q) => {
    const subject = q.subject || (q.exam === 'PA→IP' ? 'PA → IP Core' : 'PO Guide / POSB / Regs 2024');
    return {
      ...q,
      year: q.year || 'Statutory 2024–26',
      circle: q.circle || 'Core Pattern',
      subject,
      concept: q.concept || getPyqConcept({ ...q, subject }),
    };
  }),
  ...PYQ_PACK_2019_2024,
];

export { PYQ_PACK_META };

// Paper-II Descriptive Practice Prompts for PA -> Inspector Posts (50 Marks · 1 Hour)
export const IP_PAPER2_SPECIMENS = [
  {
    id: 'p2-noting',
    type: 'NOTING · 15 MARKS',
    title: 'Functional Noting Specimen — Review of Repeated IR Non-Compliance at Delivery SO',
    titleTe: 'నోటింగ్ (15 మార్కులు) — సబ్ పోస్ట్ ఆఫీస్ తనిఖీ నివేదిక (IR) అభ్యంతరాలపై పరిశీలన నోట్',
    prompt:
      'An Inspector Posts conducted the annual inspection of a single-handed Class-C SO and found 40 days delay in compliance to the previous Inspection Report (IR), unverified BO daily accounts, and 3 months backlog in weeding Category-C records. Put up a concise Functional Note for the Divisional Head.',
    modelFramework:
      '1. Top Identification: Sub-Divisional Case-Mark (per Manual Vol II Rules 637–647, e.g., F2/Insp-SO/2026) & PUC page/eOffice reference.\n2. Issue & Facts (Para 1–2): State inspection date, 40-day delay against 30-day compliance norm (Ch. 28), unverified BO slips, and overdue Category-C weeding (Public Records Act 1993 / FHB App. 5).\n3. Rule Position (Para 3): Cite 4.5-month full IR closure cap (Ch. 28) & GDS/SPM supervision duty under Manual Vol VI/VIII.\n4. Suggested Action (Para 4): Call for SPM explanation within 7 days, fix Mail Overseer quarterly check, and put up Draft O.M. for Divisional Head approval.',
    citation: 'IP Material Ch. 5, Ch. 6 (CSMOP 2022) & Ch. 28',
  },
  {
    id: 'p2-drafting',
    type: 'DRAFTING · 15 MARKS',
    title: 'Official Drafting Specimen — Memorandum Seeking Explanation + Endorsement',
    titleTe: 'డ్రాఫ్టింగ్ (15 మార్కులు) — అధికారిక మెమోరాండం & ఎండార్స్‌మెంట్ నమూనా',
    prompt:
      'Draft an Official Memorandum (O.M.) / Warning Memorandum issued by the Superintendent of Post Offices to an SPM for failure to reconcile ₹18,500 suspense / BO remittance discrepancy within the prescribed deadline, with endorsement to the Inspector Posts.',
    modelFramework:
      '1. Header: Department of Posts, India · O/o the Superintendent of Post Offices, ___ Division · Memo No. & Date (Case-Mark coded).\n2. Document Style: MEMORANDUM (3rd person, no salutation/subscription, per CSMOP App. 7.3).\n3. Operative Body: Crisp statement of omitted BO remittance reconciliation, deviation from Manual Vol VI Part-III Ch. I daily SO verification, and 7-day compliance/explanation directive.\n4. Signature Block (SDPO/SPO) + Copy to (Endorsement): Inspector Posts ___ Sub-Division for verification and compliance report.',
    citation: 'IP Material Ch. 6 (App. 7.1–7.10) & Manual Vol II',
  },
  {
    id: 'p2-chargesheet',
    type: 'DRAFT RULE-14 CHARGE SHEET · 20 MARKS',
    title: 'Standard Form of Major Penalty Charge Sheet under Rule 14 of CCS (CCA) Rules, 1965',
    titleTe: 'మేజర్ పెనాల్టీ ఛార్జ్‌షీట్ (20 మార్కులు — CCS (CCA) Rule 14 నమూనా ఫారమ్)',
    prompt:
      'A Postal Assistant posted as SB Counter Clerk accepted ₹45,000 cash across 3 RD accounts, stamped the passbooks, but failed to credit the amount in Finacle CBS / SO Daily Account for 20 days. Draft the complete Rule-14 Charge Sheet structure.',
    modelFramework:
      '• MEMORANDUM (Rule 14(3)): Proposes inquiry against Shri/Smt. ___, PA, ___ PO; 15 days time to submit Written Statement of Defence (WSD) and state if personal hearing is desired; caution against political/outside influence (CCS Conduct Rule 20).\n• ANNEXURE-I (Articles of Charge): Separate numbered Article(s) — non-credit of ₹45,000 RD cash in Finacle / SO Daily Account violating POSB Manual-2026 & Manual Vol VI, showing lack of absolute integrity & devotion to duty contravening Rule 3(1)(i), (ii), (iii) of CCS (Conduct) Rules, 1964.\n• ANNEXURE-II (Statement of Imputations of Misconduct): Chronological account numbers, dates of passbook date-stamp vs Finacle ledger absence, Depositor statements, and preliminary inquiry findings.\n• ANNEXURE-III (List of Documents): Original Passbooks, SB-7 / RD Pay-in slips, Finacle HFTI/Daily Txn Report, SO Daily Account, Depositor statements, Preliminary Report.\n• ANNEXURE-IV (List of Witnesses): Affected Depositors (3), SPM/Treasurer, Investigating Inspector Posts (IP).',
    citation: 'IP Material Ch. 24 (pp. 477–522) · CCS (CCA) Rules 1965 Rule 14',
  },
];
