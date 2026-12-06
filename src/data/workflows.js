// Visual Procedural Flow Diagrams with numbered steps, actors, Finacle/DREAM menus,
// decision branches, citations, and explicit "Stop & Escalate" guardrails.

export const WORKFLOW_DIAGRAMS = [
  {
    id: 'flow-account-opening',
    title: 'New CIF & Account Opening (Physical vs Paperless eKYC)',
    area: 'KYC & Onboarding',
    docCitation: 'Part-I Ch. 3 (Rules 11–12), Ch. 4 (Rule 48), Ch. 22 (Rule 179); Part-II Apps I & XXVI',
    summary:
      'Choose Physical SB-AOF/SB-KYC or Paperless eKYC (SB-eKYC-1 + SB-eKYC-AOF), enforce mandatory NSDL/Protean PAN check, link mobile (max 5 CIFs), and register up to 4 nominees.',
    steps: [
      {
        num: '01',
        actor: 'Counter PA',
        action: 'Verify Customer Eligibility & De-duplicate',
        menus: ['CDEDUP', 'CCIFINQ'],
        detail:
          'Confirm Resident Indian status, minor/guardian eligibility (Rule 10), and check existing CIF via Aadhaar/Mobile (max 5 CIFs per mobile; unique mobile required for eBanking/mBanking).',
      },
      {
        num: '02',
        actor: 'Counter PA',
        action: 'Create / Update CIF & Validate PAN Online',
        menus: ['CCRC', 'ECCRC', 'CMRC'],
        branch:
          'Paperless eKYC (06.01.2025+): use ECCRC (>80% name/gender match) with SB-eKYC-1. Physical: CCRC with 2 photos (3 at BO) & Protean NSDL PAN validation (or Form-60). High-risk (>₹10L deposit/total balance): obtain Source of Funds proof.',
      },
      {
        num: '03',
        actor: 'Counter PA',
        action: 'Open Account & Register Mandatory Nomination',
        menus: ['CASBAO', 'CRDOAAC', 'CMISAOP', 'CPPFAO', 'CSCAOP'],
        detail:
          'Enter up to 4 nominees with % share & capacity (Trustee/Owner). No fee for Form-10 variation w.e.f. 03.04.2025. Verify scheme caps (MIS ₹9L/₹15L, SCSS ₹30L, PPF/SSA ₹1.5L/FY).',
      },
      {
        num: '04',
        actor: 'Supervisor & CPC',
        action: 'Verify Account, Fund Initial Deposit & Print Passbook',
        menus: ['CASBAV', 'HTM / CTM / CPDTM', 'HPBP', 'IES'],
        detail:
          'Supervisor verifies CIF/account; never process cheque/transfer credits as CTM cash. Send SB-KYC to CPC daily for photo/signature upload.',
      },
    ],
    stopEscalate: [
      'STOP if PAN validation returns Fake / Deactivated / Deleted / Name or DOB mismatch — do NOT proceed with CCRC/CMRC.',
      'ESCALATE via Same-Day STR (to Divisional Head -> Circle -> DDG/FIU-IND) if forged documents or counterfeit notes are tendered or customer aborts transaction upon KYC scrutiny (App. I §4.2, p. 15–16).',
    ],
  },
  {
    id: 'flow-cts-clearing',
    title: 'CBS-CTS Integrated Outward & Inward Cheque Clearing',
    area: 'Cheque Clearing',
    docCitation: 'Part-II Appendix II & Appendix III (One Nation One Grid eff. 16.10.2023)',
    summary:
      'Outward banking cheques are scanned at HOs before 1600 hrs (never open Finacle outward zones in HO/SO); Inward Refer-to-Branch (RTB) items must be cleared before 1200 hrs.',
    steps: [
      {
        num: '01',
        actor: 'SO / Counter PA',
        action: 'Scrutinize & Forward Banking Cheques to Clearing HO',
        menus: ['SB-103', 'SB-104 LOD', 'SOLID+0382'],
        detail:
          'Verify CTS-2010 standard, ≤3 months old, ≥₹50 (POSB cheque rules App. II), payee in favour of Postmaster/endorsed. Note account/reason/mobile on reverse; keep PLI/non-CBS cheques SEPARATE for bank clearing.',
      },
      {
        num: '02',
        actor: 'HO Scanning PA & Supervisor',
        action: 'Scan, Repair MICR & Verify in CTS ORIGIN before 1600 Hrs',
        menus: ['CTS ORIGIN', 'HCLUPLD (Nodal)'],
        branch:
          'All Capture, IQA Pass/Fail check, MICR Repair, Account Entry (API validated), and Supervisor Commit MUST finish before 1600 hrs cutoff. Chennai GPO (60000100) uploads HCLUPLD & regularizes HMCLZOH.',
      },
      {
        num: '03',
        actor: 'SO / HO on T+1 / T+2',
        action: 'Confirm Realization & Complete Deposit / Account Opening',
        menus: ['HACLINQ (0382)', 'HFINRPT'],
        detail:
          'Check SOLID+0382 credit on T+1/T+2 via HACLINQ, then debit 0382 to open/credit RD/PPF/SSA immediately. Dishonour: issue SB-105 memo & recover ₹100+18% GST.',
      },
      {
        num: '04',
        actor: 'HO RTB PA & Supervisor (Inward)',
        action: 'Dispose Refer-to-Branch (RTB) Inward Cheques before 1200 Hrs',
        menus: ['CTS RTB Module', 'IES / SB-3'],
        detail:
          'Validate Non-CBS/old numbers, unlinked cheque books, missing Finacle signatures, and High-Value (>₹50,000) cheques before 1200 hrs cutoff. Schedule CPC signature upload next day.',
      },
    ],
    stopEscalate: [
      'STOP: Never scan Non-CBS (PLI/Counter/Telecom) cheques in CTS ORIGIN, and never open manual Finacle clearing zones at HOs/SOs.',
      'ESCALATE: Any RTB cheque left unattended past 1200 hrs is auto Force-Marked at 1230 hrs as "84 Connectivity Failure". Any encoding amount mismatch must be reported immediately on the same day to Divisional Head / Chief PM for Pay Order rectification (App. III pp. 39–40, 52).',
    ],
  },
  {
    id: 'flow-ecs-closure',
    title: 'Maturity / Premature Closure Payout via ECS Outward Credit',
    area: 'Closures & Payouts',
    docCitation: 'Part-I Rules 16, 86, 101, 108, 114; Part-II Appendix IV (pp. 56–67)',
    summary:
      'Payments ≥₹20,000 (except POSA cash withdrawal) cannot be paid in cash. Use Customer Instruction (TDA) or HCAAC + HOTCE (SBA) for D+1 bank credit via Chennai GPO NACH.',
    steps: [
      {
        num: '01',
        actor: 'Counter PA',
        action: 'Scrutinize Closure Form & Bank Mandate Proofs',
        menus: ['SB-7A / SB-7B', 'ECS-I'],
        detail:
          'Collect Passbook/SB-5A, signed SB-7A/7B (acquittance signed upfront), cancelled cheque or 1st page of Bank Passbook, and 9-digit MICR code.',
      },
      {
        num: '02',
        actor: 'Counter PA & Supervisor',
        action: 'Update ECS Mandate (TDA) or Transfer to ESCOW (SBA)',
        menus: ['CMISAM / CSCAM / CRDACM', 'HCAAC'],
        branch:
          'TDA (TD/MIS/SCSS/RD/KVP/NSC): enable ECS Flag in CMISAM/CSCAM/CRDACM with Flow Code IO+PO (TD/MIS/SCSS) or TO (NSC/KVP/RD) + verify. SBA (SB/PPF/SSA/NSS): close via HCAAC Transfer to SOLID+ESCOW.',
      },
      {
        num: '03',
        actor: 'Counter PA & Supervisor',
        action: 'Execute Closure / HOTCE Mandate & Print Receipt',
        menus: ['HCAACTD / CRDCAAC / CSCCAAC', 'HOTCE → Add', 'HTM', 'HPR'],
        detail:
          'For TDA select Repayment Mode "Customer Instruction" -> credits Chennai GPO 600001000098. For SBA run HOTCE (verify triggers SOLID+ECSOW -> 600007000098 transaction to verify in HTM). Print HPR Closure Report / ECS Advice for customer.',
      },
      {
        num: '04',
        actor: 'Counter PA (If ECS Returned)',
        action: 'Settle Failed Credits from Suspense SOLID+0098',
        menus: ['HACLINQ (0098)', 'CTM / CXFER (0340)'],
        detail:
          'NACH credits bank on D+1 working day. If returned to SOLID+0098: confirm credit exists first! Pay Cash (<₹20,000) via CTM or Postmaster Cheque (≥₹20,000) via CXFER to SOLID+0340.',
      },
    ],
    stopEscalate: [
      'STOP: Never modify 600001000098 / SOLID+ESCOW defaults, and never pay ≥₹20,000 closure/TDA proceeds in cash.',
      'ESCALATE IMMEDIATELY: Once HOTCE is verified it cannot be edited. If a wrong bank account/MICR was verified, email Nodal Chennai GPO (dbtnodalchgpo.tn@indiapost.gov.in) immediately; recovery after destination credit depends on receiving bank (App. IV p. 62).',
    ],
  },
  {
    id: 'flow-deceased-claim',
    title: 'Deceased Claim Settlement Decision & Sanction Flow',
    area: 'Deceased Claims',
    docCitation: 'Part-I Chapter 19 (Rules 172–174, pp. 295–323); App. XXIX Forms 11, 13, 14, 15',
    summary:
      'Route claim strictly along the 3 statutory tracks: Nomination (1 day, no limit), Legal Evidence (7 days), or Without Nomination/Legal Evidence (wait 6 months, max ₹5,00,000).',
    steps: [
      {
        num: '01',
        actor: 'Counter PA / SPM',
        action: 'Register Claim, Issue Same-Day Ack & Verify Track',
        menus: ['Form-11', 'Deceased Claim Register'],
        detail:
          'Enter in Deceased Claim Register & issue same-day receipt. Verify death certificate, passbook, claimant KYC, and check Finacle nomination status (plus Name Reconciliation Cert if minor spelling differs, Rule 172(15)).',
      },
      {
        num: '02',
        actor: 'Sanctioning Authority',
        action: 'Apply Monetary Power & Mandatory Waiting / Doc Rules',
        menus: ['Form-13 / 14 / 15'],
        branch:
          'Nomination: All SPMs/HOs, NO limit, settle in 1 working day. Legal Evidence (Probate/Succession/Tahsildar): Time Scale/LSG ₹50k; HSG/HO/Div Head No Limit (7 days). No Nomination/Legal: WAIT 6 MONTHS, max ₹5L (TS/LSG ₹50k · HSG-NG/DPM/PM ₹1L · Gazetted PM/SPO/CPM ₹5L), collect Forms 13+14+15.',
      },
      {
        num: '03',
        actor: 'Counter PA & Supervisor',
        action: 'Adjust Post-Death Interest (if applicable) & Close/Transfer',
        menus: ['HINTTM', 'HIARM', 'HCAAC / HCAACTD / HOTCE'],
        detail:
          'Apply scheme post-death interest rule (e.g. MIS precedes month; SCSS/SSA pay POSA after death date via HINTTM SBRAT/SBINT; RD PSS claim via SB-101 to Circle).',
      },
      {
        num: '04',
        actor: 'Supervisor',
        action: 'Disburse Exclusively by Non-Cash Mode & Archive',
        menus: ['POSA Transfer', 'ECS / 0340 Cheque'],
        detail:
          'All deceased claim settlements MUST be paid by Account Payee Cheque, credit to POSA, or Bank ECS Outward (never cash). Preserve records 3 yrs after settlement (App. XIX).',
      },
    ],
    stopEscalate: [
      'STOP: Never settle a non-nominated / non-legal-evidence claim BEFORE 6 months from death, or above ₹5,00,000, or via cash.',
      'ESCALATE: If rival claimants dispute the claim, or if amount without nomination exceeds ₹5,00,000, insist on a competent Court Succession Certificate / Letters of Administration. For missing person (<7 yrs), halt until 7 yrs + FIR/Non-Traceable/Court Decree (Rules 172–174).',
    ],
  },
  {
    id: 'flow-silent-inop-scwf',
    title: 'Silent Account Revival, INOP (>3 Yrs) & SCWF Unclaimed Closure',
    area: 'Account Lifecycle',
    docCitation: 'Part-I Rule 63; Part-II Appendix IX (SCWF 2016) & Appendix XXI (INOP >3 Yrs)',
    summary:
      'All three states require Head Post Office (HO) level supervisory action—SOs/BOs cannot unfreeze Silent, INOP, or SCWFR accounts directly.',
    steps: [
      {
        num: '01',
        actor: 'SO / Counter PA',
        action: 'Identify Freeze Reason & Collect Fresh KYC + Original Passbook',
        menus: ['HACLI', 'SB-28', 'SB-7A / Application'],
        detail:
          'Distinguish: (a) Silent SB (no txn 3 complete FYs), (b) INOP (>3 yrs past maturity, App. XXI), or (c) SCWFR (10 yrs past maturity / 7 yrs after SB silent, App. IX). Issue SB-28 receipt if retained.',
      },
      {
        num: '02',
        actor: 'SO → HO Forward',
        action: 'Verify Signatures & Clear Pending Sundry Interest before HO Dispatch',
        menus: ['IES / SB-3', 'LOD (SB-104)'],
        branch:
          'For INOP TD/MIS/SCSS: SO MUST pay any pending Sundry interest BEFORE forwarding to HO. For SCWFR: obtain fresh self-attested KYC of holder PLUS 2 Witnesses with their KYC + originals.',
      },
      {
        num: '03',
        actor: 'Head Postmaster & Two HO Supervisors',
        action: 'Unfreeze at HO Only (Dual Supervisor Verification)',
        menus: ['HAFSM (2 Supervisors)', 'Account Mod'],
        detail:
          'SCWFR: HPM records "CLOSURE ALLOWED" + attests holder & 2 witness KYC; NO revival allowed—closure only! INOP: 2 HO Supervisors unfreeze & close into POSA/Bank ECS. Silent SB: 2 HO Supervisors unfreeze & switch Dormant -> Active.',
      },
      {
        num: '04',
        actor: 'HO & SBCO',
        action: 'Record in Mandatory HO Registers & Audit at SBCO',
        menus: ['Manual Registers', 'HPR'],
        detail:
          'Record in HO Closure Register (SCWF or INOP), obtain HPM seen, transmit vouchers + KYC copies to SBCO, and cross-check fortnightly CEPT unfreeze report (App. XXI). NO cash payout on SCWFR closures.',
      },
    ],
    stopEscalate: [
      'STOP: Never use freeze code "SCWFR" manually, never revive an SCWFR account (closure only), and never disburse SCWFR proceeds in cash.',
      'ESCALATE: Any balance discrepancy found during Silent/INOP verification or missing pre-CBS ledger must go to Head Postmaster / Divisional Head under App. XXII / XXVIII.',
    ],
  },
  {
    id: 'flow-bo-dream',
    title: 'Branch Office (BO) DREAM App & High-Value Withdrawal (> ₹20,000)',
    area: 'Branch Offices',
    docCitation: 'Part-I Chapter 5 (Rules 65–80, pp. 125–152); Part-II Appendix VIII',
    summary:
      'BOs process daily deposits ≤₹50,000 and spot withdrawals ≤₹20,000 via DREAM App; high-value withdrawals (>₹20,000), closures, loans, and TDA interest require AO sanction.',
    steps: [
      {
        num: '01',
        actor: 'GDS BPM (DREAM App)',
        action: 'Check Daily Cash Cap & Passbook Presentation',
        menus: ['DREAM App', 'SB-26 / SB-5'],
        detail:
          'BO account passbook is mandatory at both BO & CBS POs. Daily BO cash deposit cap ₹50,000/account; spot cash withdrawal max ₹20,000/day (1/day). Issue SB-26 Preliminary Receipt for new BO accounts.',
      },
      {
        num: '02',
        actor: 'GDS BPM → Account Office',
        action: 'Initiate High-Value Request (>₹20,000) or Account Opening in DREAM',
        menus: ['DREAM High Value WD', 'SB-45 Register'],
        branch:
          'New SB/RD/TD/SSA via DREAM -> AO runs HACLPOA (SOLID+BO Code+N) -> CASBAO/CRDOAAC/CMISAOP/CPPFAO -> HTM/CPDTM. Withdrawals >₹20,000 require AO prior sanction (valid 7 days from BO receipt, else lapses).',
      },
      {
        num: '03',
        actor: 'Account Office Supervisor',
        action: 'Verify Signature, Approve EXCW & Dispatch Warrant',
        menus: ['EXCW', 'IES', 'SB-45'],
        detail:
          'AO checks balance & signature, updates SB-45 register, authorizes in EXCW, and returns warrant + passbook to BO. Closures (SB-7A/7B), RD loans, and PPF/SSA withdrawals NEVER occur directly at BO—route to AO for cheque/POSA/ECS payout.',
      },
      {
        num: '04',
        actor: 'AO & Inspecting Staff',
        action: 'Post-Facto Half-Margin Check (BO Withdrawals ≥ ₹10,000)',
        menus: ['Half-Margin Memo', 'DTR / APT 2.0'],
        detail:
          'Every BO withdrawal ≥₹10,000 requires half-margin verification via SDI/ASP (30 days) or PRI(P) (10 days), reminders at 15/35 days. DREAM EOD syncs directly to BO DTR in APT 2.0 (App. VIII).',
      },
    ],
    stopEscalate: [
      'STOP: Never exceed ₹50,000/day BO cash deposit or ₹20,000 spot withdrawal without EXCW sanction, and never pay a lapsed >7-day sanction.',
      'ESCALATE: If half-margin verification returns unsatisfactory, depositor disputes entry, or non-RICT office account 0339 shows unexplained pendency, escalate immediately to Divisional Head / Inspector Posts (Rule 64 & App. VIII).',
    ],
  },
  {
    id: 'flow-hiarm-hcrt',
    title: 'Wrong Txn Reversal (HCRT) & Interest Adjustment (HIARM → HACINT)',
    area: 'Rectifications & SBCO',
    docCitation: 'Part-I Rules 45–46; Part-II Appendix I (p. 17–18), XVI (p. 159–160) & XXV (p. 233–237)',
    summary:
      'Wrong counter deposits/withdrawals MUST be reversed via HCRT (never CTM!). Interest adjustments require Divisional/Gazetted PM sanction, SBCO HIARM entry, and CPC HACINT before 1500 hrs.',
    steps: [
      {
        num: '01',
        actor: 'Counter PA & Supervisor',
        action: 'Reverse Erroneous Deposit / Withdrawal Immediately via HCRT',
        menus: ['HCRT (NEVER CTM!)'],
        detail:
          'Same-day reversal request to CPC/CEPT/DO (complete within ≤3 days & same month). Adjusting wrong credit/debit via CTM corrupts FIU-IND CTR, IT SFT-005, and Sec 194N TDS!',
      },
      {
        num: '02',
        actor: 'SPM / HPM → Div Head',
        action: 'Obtain Written Competent Authority Sanction for Interest/Balance Fix',
        menus: ['Special Error Book', 'HAFI Check'],
        branch:
          'For Principal/Interest adjustment: HPM sends error copy to Divisional Head (or Gazetted PM/Director GPO in Gazetted HO) for written approval. Verify NO pending HAFI audit modifications exist first.',
      },
      {
        num: '03',
        actor: 'Supervisor SBCO',
        action: 'Post IAR in HIARM & Log Adjustment Register',
        menus: ['HIARM', 'Adjustment Register (App. XVI/XXV)'],
        detail:
          'Enter positive amount only, Run Indicator = "C", Debit/Credit = "D" or "C", Applicable Date = 31-03-xxxx (last FY). Record in permanent Interest Adjustment Register & submit to HPM; check TRAN ID after 1 week.',
      },
      {
        num: '04',
        actor: 'CBS-CPC In-Charge (before 1500 Hrs)',
        action: 'Verify HAITINQ, Trial Run & Post via HACINT',
        menus: ['HAITINQ', 'HACINT (No → Yes)', 'HPR', 'HACLI'],
        detail:
          'Set To Date & Value Date = 1st April (01-04-xxxx), run Trial (Post=No) -> check HPR Interest Adjustment -> Post=Yes before 1500 hrs EOD. Check HACLI! (If account is closing now, skip HACINT and tick "Apply current year interest" during closure.)',
      },
    ],
    stopEscalate: [
      'STOP: HACINT posting is IRREVERSIBLE—never leave From/To A/c ID blank (runs entire SOL!) and never leave To Date as Current BOD unless closing a PPF Loan ODA account.',
      'ESCALATE: Any back-value date parameter relaxation or pre-CBS balance difference must go via Circle Office to Director CPRC Chennai under Appendix XXVIII (45-working-day SLA).',
    ],
  },
  {
    id: 'flow-aml-str',
    title: 'AML/CFT Suspicious Transaction Reporting (STR) & Counterfeit/Forgery Escalation',
    area: 'AML & Compliance',
    docCitation: 'Part-I Rule 2; Part-II Appendix I §4.1–4.2 (pp. 13–16) & Appendix XXVI',
    summary:
      'Counterfeit currency, forged documents, voucher erasures, or suspicious/aborted complex transactions MUST be escalated on the VERY SAME DAY up to FIU-IND with zero tipping off.',
    steps: [
      {
        num: '01',
        actor: 'Counter PA / Postman',
        action: 'Detect Trigger & Preserve Evidence (Even if Aborted!)',
        menus: ['Voucher / KYC / Notes'],
        detail:
          'Triggers: counterfeit notes, forged ID/PAN/instrument, suspicious complexity/no economic rationale, or customer abruptly abandoning transaction when asked for KYC/Source of Funds.',
      },
      {
        num: '02',
        actor: 'In-Charge of Departmental PO',
        action: 'Prepare Same-Day Confidential STR Report to Divisional Head',
        menus: ['Same-Day STR (By Name)'],
        detail:
          'Record transaction nature, amount, name, address, date, PO, PAN (if any), and exact reason for suspicion. Dispatch BY NAME to Head of Division on the VERY SAME DAY. Also report any erasures/alterations on SB-103/SB-7/AOF confidentially.',
      },
      {
        num: '03',
        actor: 'Head of Division → Head of Circle',
        action: 'Same-Day Chain Forwarding to Directorate & FIU-IND',
        menus: ['SAS-AML 7.1', 'Finnet 2.0'],
        detail:
          'Divisional Head forwards PO-wise STR list to Head of Circle BY NAME same day -> Circle forwards consolidated list to DDG (PCO/PMLA) same day -> FIU-IND. Circle Nodal Officers close SAS-AML 7.1 alerts daily in real time.',
      },
    ],
    stopEscalate: [
      'STRICT CONFIDENTIALITY (NO TIPPING OFF): Never alert, confront, or disclose to the customer that a Suspected Transaction Report (STR) is being filed (App. I Note 3, p. 16).',
      'CTR vs STR: Monthly Cash Transactions Reports (>₹10L single or connected/month) are generated centrally by CEPT Reports Team by the 6th working day of next month; STRs apply irrespective of ₹ amount and require SAME-DAY manual escalation.',
    ],
  },
];
