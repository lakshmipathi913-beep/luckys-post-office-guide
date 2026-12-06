// Official Document Catalog & Reference Links for Lucky's Post Office Guide.
// Tracks document title, type, version/effective date, review status, ingested scope, and URL.

export const DOCUMENT_CATALOG = [
  {
    id: 'posb-manual-2026-part1',
    title: 'POSB (CBS) Manual-2026, Part-I (Chapters 1 to 22)',
    docType: 'Departmental Manual',
    versionDate: '3rd Edition · Corrected up to 31.03.2026',
    effectiveRef: 'Circulated via SB Order No. 13/2026 (dt. 17.11.2026)',
    reviewStatus: 'Reviewed & Ingested (Offline)',
    verified: true,
    topics: ['POSB', 'Finacle CBS', 'KYC', 'Schemes', 'Deceased Claims', 'eKYC', 'DREAM App'],
    scopeSummary:
      'All 22 Chapters (Rules 1–179, pp. 1–389): General duties, important forms/registers, eligibility, KYC/PAN/mobile, nomination, transfers, fees, POSA, BO/DREAM operations, RD (+PSS), TD, MIS, SCSS, PPF, SSA, NSS-87/92, Certificates, KVP, NSC VIII/IX, PM CARES, SAS/MPKBY agency, Deceased Claims, Jan Suraksha (PMJJBY/PMSBY/APY), MSSC-2023, and eKYC.',
    url: 'https://www.indiapost.gov.in/documents/guidelines',
  },
  {
    id: 'posb-manual-2026-part2',
    title: 'POSB (CBS) Manual-2026, Part-II (Appendices I to XXIX)',
    docType: 'Appendices & SOP Compendium',
    versionDate: '3rd Edition · Corrected up to 31.03.2026',
    effectiveRef: 'Circulated via SB Order No. 13/2026 (dt. 17.11.2026)',
    reviewStatus: 'Reviewed & Ingested (Offline)',
    verified: true,
    topics: ['AML/CFT', 'CTS Clearing', 'ECS', 'APT 2.0', 'SCWF', 'SBCO', 'TDS/194N', 'NEFT/RTGS', 'Forms'],
    scopeSummary:
      'All 29 Appendices (pp. 1–359): KYC/AML/CTR/STR norms, Cheque System & CBS-CTS Clearing, ECS Outward Credit, Internet & Mobile Banking, IVR (18002666868), CBS-CSI & APT 2.0 Integration, SCWF 2016 Unclaimed Accounts, GDS BPM Incentive, SOL Merger, TDS & CPRC accounting, P&T/Railway/Freedom Fighter Pensions, SBCO checks, Rule Relaxation, Interest Rates since 1981, Record Retention, CEPT MIS Reports, INOP & Non-Migrated SOPs, HIARM/HACINT, Online PAN Validation, NEFT/RTGS, and Specimen Forms.',
    url: 'https://www.indiapost.gov.in/documents/guidelines',
  },
  {
    id: 'gspr-2018-schemes-2019',
    title: 'Government Savings Promotion Act, 1873; GSPR-2018 & National Savings Scheme Rules, 2019',
    docType: 'Acts & Statutory Rules',
    versionDate: 'Statutory Base · As amended up to 31.03.2026',
    effectiveRef: 'Referenced across Manual-2026 Part-I & Part-II (SB-AOF RTI-Manual-5)',
    reviewStatus: 'Cross-Referenced via Manual-2026',
    verified: true,
    topics: ['Acts & Policies', 'GSPR 2018', 'Contravention', 'Nomination', 'Claim Forms'],
    scopeSummary:
      'Governing rules for Form-5 (transfer), Form-7 (pledge), Form-10 (nomination), Form-11/13/14/15 (deceased claims), Form-12 (infirmity), Rule 6 PAN rules, and Rule 24(6) PO liability exemption.',
    url: 'https://www.indiapost.gov.in/documents/actsandpolicies',
  },
  {
    id: 'small-savings-portal',
    title: 'Post Office Small Savings Schemes & Quarterly Interest Notifications',
    docType: 'Scheme Portal & Rate Schedules',
    versionDate: 'Appendix XVIII up to 30.09.2025 · Live portal check advised for 2026 quarters',
    effectiveRef: 'Ministry of Finance (DEA) quarterly rate circulars',
    reviewStatus: 'Reviewed via Appendix XVIII + Web Check',
    verified: true,
    topics: ['Interest Rates', 'POSA', 'RD', 'TD', 'MIS', 'SCSS', 'PPF', 'SSA', 'KVP', 'NSC', 'MSSC'],
    scopeSummary:
      'Verified rates & caps: POSA 4.0%, RD 6.7%, 1Y/2Y/3Y/5Y TD (6.9/7.0/7.1/7.5%), MIS 7.4% (₹9L/₹15L), SCSS 8.2% (₹30L), PPF 7.1% (₹1.5L/FY), SSA 8.2% (₹1.5L/FY), NSC 7.7%, KVP 7.5% (115 mo), MSSC 7.5% (closed 31.03.2025), NSS-87/92 (0% w.e.f. 01.10.2024). Check live indiapost.gov.in for any new quarterly revisions.',
    url: 'https://www.indiapost.gov.in/banking-services/savings',
  },
  {
    id: 'sb-orders-2026',
    title: 'SB Orders 2026 Circulars (SB Orders 11/2026, 13/2026, 14/2026)',
    docType: 'Orders & Notices',
    versionDate: '2026 Series (Nov 2026 indexed)',
    effectiveRef: 'Financial Services Division, Directorate',
    reviewStatus: 'Needs subject-matter review (PDF circulars not locally attached)',
    verified: false,
    topics: ['Orders & Notices', 'HIARM SOP', 'POSB Manual 2026', 'DAK MITRA', 'BO NSC/KVP'],
    scopeSummary:
      'SB 13/2026 (17.11.2026) issued Manual-2026 Part I & II (ingested). Web summaries indicate SB 11/2026 updated HIARM Maker-Checker controls and SB 14/2026 (27.11.2026) extended NSC/KVP via DAK MITRA to GDS BOs—consult original PDF circulars on indiapost.gov.in before applying new BO/HIARM steps.',
    url: 'https://www.indiapost.gov.in/documents/ordersandnotices',
  },
  {
    id: 'post-office-act-rules-2024',
    title: 'The Post Office Act, 2023 (No. 43 of 2023) & Post Office Rules / Regulations, 2024',
    docType: 'Acts & Policies / Mail Operations',
    versionDate: 'Act eff. 18.06.2024 · Rules eff. 16.12.2024',
    effectiveRef: 'Supersedes Indian Post Office Act 1898 & Rules 1933',
    reviewStatus: 'Needs subject-matter review (Full mail & tariff PDFs not ingested)',
    verified: false,
    topics: ['Acts & Policies', 'Mail Operations', 'Post Office Guide', 'Standards & Tariffs'],
    scopeSummary:
      'Modern legislative framework for India Post mail, parcels, digital address identifiers, and citizen services. Detailed PO Guide Part-I/II mail tariffs and international post clauses require direct inspection on indiapost.gov.in.',
    url: 'https://www.indiapost.gov.in/documents/actsandpolicies',
  },
  {
    id: 'pli-rpli-rules',
    title: 'Postal Life Insurance (PLI) & Rural PLI (RPLI) Rules and Annual Bonus Notifications',
    docType: 'Insurance Rules & Schemes',
    versionDate: 'POLI Rules (as amended) · Live portal reference',
    effectiveRef: 'Directorate of PLI, Department of Posts',
    reviewStatus: 'Needs subject-matter review (Official PDF rulebook not attached)',
    verified: false,
    topics: ['PLI', 'RPLI', 'Insurance', 'Loans', 'Surrender', 'Bonus'],
    scopeSummary:
      'Covers PLI (Suraksha/Santosh/Suvidha/Yugal Suraksha/Sumangal/Bal Jeevan Bima) and RPLI (Gram Santosh/Suraksha/Suvidha/Sumangal/Priya/Bal Jeevan Bima). Baseline limits and bonus benchmarks require verification against official indiapost.gov.in PLI portal & customer portal.',
    url: 'https://www.indiapost.gov.in/insurance-services/pli',
  },
  {
    id: 'rti-manual-5',
    title: 'Department of Posts RTI Manual-5 (Rules, Regulations & Instructions)',
    docType: 'Official Portal Index',
    versionDate: 'Ongoing Official Compendium',
    effectiveRef: 'Cited verbatim on SB-AOF & SB-eKYC-AOF Declarations',
    reviewStatus: 'Official Portal Link',
    verified: true,
    topics: ['RTI Manual', 'POSB Rules', 'Forms'],
    scopeSummary:
      'Official India Post portal path referenced on every Account Opening Form declaration for current Small Savings Scheme rules and amendments.',
    url: 'https://www.indiapost.gov.in/VAS/Pages/RTI/RTI-Manual-5.aspx',
  },
  {
    id: 'cept-mis-portal',
    title: 'CEPT CBS MIS Portal & Operational Support Links',
    docType: 'Internal Operations Portal',
    versionDate: 'Appendix XX & XXVII Reference',
    effectiveRef: '21 Mandatory CBS MIS Reports (T-1 / T-2 / Monthly)',
    reviewStatus: 'Verified Reference in Appendix XX',
    verified: true,
    topics: ['MIS Portal', 'Reports', 'eKYC Report', 'DBT', 'Silent Accounts', 'Complaints'],
    scopeSummary:
      'Official reporting portal (mis.cept.gov.in) for eKYC, DBT, Aadhaar seeding, ATM counts, Channel txns, MSSC, CIF updation, BO accounts not opened at AO, and Silent Account reports—must be used instead of Finacle for these 21 reports.',
    url: 'https://mis.cept.gov.in',
  },
  {
    id: 'indiapost-complaints',
    title: 'India Post Customer Care & Complaint Registration Portal',
    docType: 'Grievance Portal',
    versionDate: 'Appendix V, VI, VII, XXVII Reference',
    effectiveRef: 'Toll-free: 1800-2666-868 · ATM Help: 1800-425-2440',
    reviewStatus: 'Verified Reference in Manual-2026',
    verified: true,
    topics: ['Grievance', 'NEFT/RTGS', 'eBanking', 'IVR', 'ATM'],
    scopeSummary:
      'Online complaint portal for Savings Bank, NEFT/RTGS (UTR mandatory), ATM, and eBanking/mBanking disputes. Nodal NEFT/RTGS e-mail: neftrtgscprc.tn@indiapost.gov.in; eBanking: dopebanking@indiapost.gov.in.',
    url: 'https://www.indiapost.gov.in/VAS/Pages/ComplaintRegistration.aspx',
  },
];

export const OFFICIAL_SECTIONS = [
  {
    id: 'guidelines',
    title: 'Official Guidelines & Manuals',
    type: 'indiapost.gov.in',
    url: 'https://www.indiapost.gov.in/documents/guidelines',
  },
  {
    id: 'orders',
    title: 'Orders, Notices & SB Orders',
    type: 'indiapost.gov.in',
    url: 'https://www.indiapost.gov.in/documents/ordersandnotices',
  },
  {
    id: 'acts',
    title: 'Post Office Acts & Policies',
    type: 'indiapost.gov.in',
    url: 'https://www.indiapost.gov.in/documents/actsandpolicies',
  },
  {
    id: 'savings',
    title: 'POSB & Small Savings Schemes',
    type: 'indiapost.gov.in',
    url: 'https://www.indiapost.gov.in/banking-services/savings',
  },
  {
    id: 'pli',
    title: 'Postal Life Insurance (PLI / RPLI)',
    type: 'indiapost.gov.in',
    url: 'https://www.indiapost.gov.in/insurance-services/pli',
  },
];
