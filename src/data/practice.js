// Practical Counter Case Scenarios & Cited Multi-Choice Rule Quizzes.
// Explicitly separated from official rulebook text for active staff self-testing.

import { PYQ_PACK_2019_2024 } from './pyqPack2019_2024.js';

export const CASE_SCENARIOS = [
  {
    id: 'pan-trigger',
    title: 'Form-60 Account Crosses ₹50,000',
    area: 'KYC & PAN',
    prompt:
      'A POSA depositor opened an account using Form-60 four months ago. Their balance crossed ₹50,000 two months and five days ago, and they have still not submitted PAN. Today they present SB-7 to withdraw ₹12,000. What should the counter do?',
    answer:
      'Account ceases to be operational until PAN is submitted and validated via CMRC (Protean/NSDL). Under Rule 11(2) & Appendix I §2.5.1(a), Form-60 depositors must furnish PAN within 2 months of balance exceeding ₹50,000, annual credits exceeding ₹1,00,000, or monthly withdrawals/transfers exceeding ₹10,000 (whichever is earliest). Do not honour the withdrawal; collect validated PAN first.',
    citation: 'POSB (CBS) Manual-2026 Part-I Ch. 3 Rule 11; Part-II App. I p. 8 & App. XXVI',
  },
  {
    id: 'wrong-credit-hcrt',
    title: 'Excess Cash Deposit Mistake at Counter',
    area: 'Reversals & AML',
    prompt:
      'At 11:30 AM a Counter PA accidentally posts ₹80,000 instead of ₹8,000 in CTM cash deposit. To save time before lunch, the PA suggests passing a ₹72,000 cash withdrawal in CTM to balance the cash. Is that allowed?',
    answer:
      'NO — strictly prohibited! Never adjust a wrong deposit or withdrawal via CTM. Reverse the erroneous entry immediately using the HCRT menu (same-day request to CPC/CEPT/DO, completed within ≤3 days in the same transaction month). Using CTM corrupts FIU-IND CTR reporting, IT Dept SFT-005 reporting, and Sec 194N TDS calculations.',
    citation: 'POSB (CBS) Manual-2026 Part-I Rule 46; Part-II App. I pp. 17–18 & App. XXIV p. 231',
  },
  {
    id: 'cts-cutoff-rtb',
    title: 'Unattended RTB Cheque Past 1200 Hrs & PLI Cheque in SO Bag',
    area: 'Cheque Clearing',
    prompt:
      'A Sub Office sends 4 POSB deposit cheques and 1 PLI renewal cheque in SB-104 LOD to its Clearing HO. At the HO, an Inward Refer-to-Branch (RTB) cheque of ₹65,000 for "No Signature Upload" remains unattended at 12:15 PM. What happens?',
    answer:
      '(1) Never scan the non-CBS PLI cheque in CTS ORIGIN—the HO clears PLI/counter cheques separately through its associated bank. (2) Because the HO missed the 1200 hrs RTB cutoff, Chennai GPO Nodal Admin will Force-Mark the ₹65,000 cheque at 1230 hrs as "84 Connectivity Failure", holding the HO solely responsible. Also ensure High Value (>₹50k) RTB cheques get Supervisor verification and missing signatures are uploaded via CPC next day.',
    citation: 'POSB (CBS) Manual-2026 Part-II App. III pp. 32, 35, 47, 50–52',
  },
  {
    id: 'mis-scss-payout',
    title: '₹4,50,000 Matured 5Y TD Payment Mode & 2024 Premature Closure',
    area: 'TD, MIS & Payouts',
    prompt:
      'A customer wants immediate cash payout of ₹4,50,000 from a matured 5-Year TD, and also asks to prematurely close a separate 5-Year TD opened on 15.01.2024 (completed 2 years). How should both requests be handled?',
    answer:
      '(1) Payments ≥₹20,000 (except POSA cash withdrawal) MUST NEVER be paid in cash—credit to customer POSA or Bank Account via ECS Outward ("Customer Instruction" with IO+PO flags in CMISAM, credited D+1). (2) A 5-Year TD opened on or after 10.11.2023 CANNOT be prematurely closed before completing 4 years (after 4 years it earns POSA rate). Reject the 2-year PMC request under Rule 101.',
    citation: 'POSB (CBS) Manual-2026 Part-I Rules 16, 101 (pp. 177–178); Part-II App. IV pp. 56–60',
  },
  {
    id: 'deceased-no-nom',
    title: 'Deceased Claim Without Nomination (3 Months After Death)',
    area: 'Deceased Claims',
    prompt:
      'A depositor passed away 3 months ago leaving ₹3,20,000 in a single SCSS account with NO nomination and no court Succession Certificate. Legal heirs present Form-11, Affidavit (Form-13), Disclaimer (Form-14), and Indemnity Bond (Form-15) at an LSG Sub Office.',
    answer:
      'Cannot be settled yet on two counts: (1) Without nomination and without legal evidence, settlement is permitted ONLY AFTER 6 months from the date of death. (2) After 6 months, an LSG SPM can sanction only up to ₹50,000 (HSG Non-Gazetted/DPM/PM up to ₹1,00,000; Gazetted PM/SPO/Sr.SPO/CPM/Director up to ₹5,00,000). This ₹3,20,000 claim must be forwarded after 6 months to the Divisional Head / Gazetted PM, and paid strictly by cheque / POSA / ECS (never cash).',
    citation: 'POSB (CBS) Manual-2026 Part-I Ch. 19 Rule 172 (pp. 295–320)',
  },
  {
    id: 'bo-high-value',
    title: 'Branch Office ₹32,000 Withdrawal Sanction Held 9 Days',
    area: 'Branch Offices',
    prompt:
      'A depositor at a GDS Branch Office requests ₹32,000 cash withdrawal. The AO Supervisor sanctions it in EXCW and logs SB-45, but the warrant arrives at the BO and the customer turns up 9 days later. Can the BPM pay ₹32,000 today?',
    answer:
      'NO — DO NOT PAY! At a BO, spot cash withdrawal without prior AO sanction is capped at ₹20,000/day (1/day). An AO-sanctioned High-Value withdrawal (>₹20,000) LAPSES if not paid within 7 days from the date of receipt at the BO. A fresh high-value withdrawal request must be submitted through DREAM/AO. (Also note: any BO withdrawal ≥₹10,000 triggers a half-margin verification memo via SDI/ASP 30d or PRI(P) 10d.)',
    citation: 'POSB (CBS) Manual-2026 Part-I Rule 64 (p. 124) & Ch. 5 Rules 65–72 (pp. 125–140)',
  },
  {
    id: 'scwf-cash-request',
    title: 'Claimant Visits SO for Account Marked Frozen "SCWFR"',
    area: 'Unclaimed & INOP',
    prompt:
      'A holder visits a Sub Post Office with an old passbook showing no activity for 11 years; Finacle shows freeze code "SCWFR". They ask to unfreeze and continue operating the account, or else take ₹28,000 in cash today.',
    answer:
      'Both requests must be declined at the SO: (1) Accounts frozen under "SCWFR" (SCWF Rules 2016: 10 yrs from maturity, or 7 yrs after SB becomes Silent = 10 yrs from last txn FY) CANNOT be revived—closure only! (2) SCWFR accounts can ONLY be closed at the Head Post Office (HO) after collecting fresh self-attested KYC of holder PLUS 2 Witnesses with their KYC + originals, and Head Postmaster writing "CLOSURE ALLOWED". (3) Cash payment is NEVER allowed under any circumstances on SCWFR closure.',
    citation: 'POSB (CBS) Manual-2026 Part-II Appendix IX (pp. 99–102)',
  },
  {
    id: 'suspected-forged-pan',
    title: 'Customer Aborts Large Cash Account Opening After PAN Reject',
    area: 'AML / CFT',
    prompt:
      'During CCRC, Protean NSDL validation flags the customer’s PAN as mismatched/fake while they try to open a ₹12 lakh TD in cash. When the PA asks for Source of Funds and original ID, the customer grabs the cash and leaves.',
    answer:
      'Even though the transaction was ABORTED and never completed, it MUST be reported on the VERY SAME DAY as a Suspected Transaction Report (STR)! The PO in-charge sends a confidential report BY NAME to the Head of Division same day -> Circle Head same day -> DDG (PCO/PMLA) same day -> FIU-IND. Never tip off the customer.',
    citation: 'POSB (CBS) Manual-2026 Part-II Appendix I §4.1–4.2 (pp. 13–16) & App. XXVI Note (p. 239)',
  },
  {
    id: 'mssc-partial-2026',
    title: 'MSSC Account Opened Jan 2025 Requests Partial Withdrawal',
    area: 'MSSC-2023',
    prompt:
      'A woman opened a ₹2,00,000 MSSC account on 10.01.2025 (before the 31.03.2025 sunset). In March 2026 she visits asking for a 40% partial withdrawal using Form-3, and asks to open a second MSSC of ₹1,00,000.',
    answer:
      'Allow the 40% partial withdrawal (₹80,000 + eligible handling via HCAACTD option MSWD), because 1 year has elapsed since opening (rule allows one 40% partial withdrawal after 1 yr). Decline opening a new MSSC because (a) MSSC new openings ceased after 31.03.2025, and (b) her ₹2,00,000 aggregate cap is already full.',
    citation: 'POSB (CBS) Manual-2026 Part-I Ch. 21 Rule 178 (pp. 370–374); Part-II App. V (p. 74)',
  },
];

export const CORE_RULE_QUIZZES = [
  {
    id: 'q1-hcrt',
    topic: 'Finacle Reversals',
    question: 'Which Finacle menu MUST be used to adjust an incorrect cash deposit or withdrawal entered at the counter?',
    options: [
      'CTM (opposite entry)',
      'HCRT (Transaction Reversal)',
      'CXFER',
      'HIARM',
    ],
    correctIndex: 1,
    rationale:
      'Part-I Rule 46 and Appendix I (pp. 17–18) explicitly forbid adjusting wrong deposits/withdrawals via CTM, as it distorts FIU-IND CTR, SFT-005, and Sec 194N TDS. Always reverse via HCRT within ≤3 days in the same month.',
    citation: 'Part-I Rule 46; Part-II App. I pp. 17–18, App. XXIV p. 231',
  },
  {
    id: 'q2-5ytd-pmc',
    topic: 'Time Deposit (TD)',
    question: 'When is premature closure (PMC) allowed for a 5-Year Time Deposit opened on or after 10.11.2023?',
    options: [
      'After 6 months at POSA rate',
      'After 1 year with 2% interest penalty',
      'Only after 4 years, earning POSA simple interest rate',
      'Never allowed except on death',
    ],
    correctIndex: 2,
    rationale:
      'Under Ch. 7 (Rules 96–104), 5-Year TDs opened on/after 10.11.2023 cannot be closed prematurely before 4 years; between 4 and 5 years they earn only the POSA interest rate.',
    citation: 'Part-I Ch. 7 Rule 101 (pp. 177–178)',
  },
  {
    id: 'q3-deceased-nom',
    topic: 'Deceased Claims',
    question: 'What is the prescribed timeline for settling a deceased claim where a valid nomination is registered in Finacle?',
    options: [
      'Within 1 working day (no monetary limit for SPMs/HOs)',
      'Within 7 working days up to ₹5,00,000',
      'Only after 6 months waiting period',
      'Within 30 days after Divisional Head sanction',
    ],
    correctIndex: 0,
    rationale:
      'Under Ch. 19 Rule 172, where valid nomination exists, all SPMs and HOs have unlimited monetary power and must settle the claim within 1 working day (non-cash mode).',
    citation: 'Part-I Ch. 19 Rule 172 (pp. 295–305)',
  },
  {
    id: 'q4-cts-cutoff',
    topic: 'CTS Clearing',
    question: 'What are the daily operational cutoff timings for (a) HO Outward CTS scanning and (b) HO Inward RTB disposal?',
    options: [
      '1400 hrs Outward / 1100 hrs RTB',
      '1600 hrs Outward / 1200 hrs RTB (Force-Marked at 1230 hrs)',
      '1700 hrs Outward / 1500 hrs RTB',
      '1500 hrs Outward / 1400 hrs RTB',
    ],
    correctIndex: 1,
    rationale:
      'Appendix III mandates all HO outward CTS scanning, MICR repair, account entry, and verification before 1600 hrs; Inward Refer-to-Branch (RTB) cheques must be cleared before 1200 hrs else Force-Marked at 1230 hrs with code "84 Connectivity Failure".',
    citation: 'Part-II App. III pp. 35, 38, 40, 52',
  },
  {
    id: 'q5-ekyc-limit',
    topic: 'eKYC & Aadhaar',
    question: 'What is the per-transaction limit for paperless Aadhaar biometric withdrawals/transfers under eKYC (launched 06.01.2025)?',
    options: [
      '₹2,000',
      '₹5,000',
      '₹10,000',
      '₹20,000',
    ],
    correctIndex: 1,
    rationale:
      'Chapter 22 Rule 179 caps paperless biometric Aadhaar withdrawals and transfers (CTM/CXFER without pay-in-slip) at ₹5,000 per transaction, and requires ECCRC >80% name/gender match plus masking of the first 8 Aadhaar digits.',
    citation: 'Part-I Ch. 22 Rule 179 (pp. 375–388)',
  },
  {
    id: 'q6-scss-tds',
    topic: 'SCSS & TDS 194A',
    question: 'From FY 2025-26 onward, what is the annual Sec 194A TDS interest threshold for Senior Citizens (≥60 yrs) in SCSS/MSSC?',
    options: [
      '₹40,000',
      '₹50,000',
      '₹1,00,000 (code TDSNS; ₹50,000 TDSNR for <60 yrs)',
      'No TDS applies to SCSS',
    ],
    correctIndex: 2,
    rationale:
      'Rule 115 specifies the Sec 194A TDS threshold increased to ₹1,00,000/FY for citizens ≥60 yrs (TDSNS) w.e.f. FY 2025-26, while ₹50,000 applies to <60 yrs (TDSNR). All POSB TDS accounting & Form 16A shifted to CPRC w.e.f. 01.12.2025 (App. XII).',
    citation: 'Part-I Ch. 9 Rule 115 (p. 197); Part-II App. XII (pp. 118–120)',
  },
  {
    id: 'q7-bo-limits',
    topic: 'Branch Offices',
    question: 'What are the daily cash deposit limit and spot cash withdrawal limit (without AO sanction) at a Branch Post Office (BO)?',
    options: [
      'Deposit ₹20,000 / Withdrawal ₹5,000',
      'Deposit ₹50,000 per account / Withdrawal ₹20,000 (1/day)',
      'Deposit ₹1,00,000 / Withdrawal ₹25,000',
      'Deposit ₹25,000 / Withdrawal ₹10,000',
    ],
    correctIndex: 1,
    rationale:
      'Chapter 5 (Rules 65–72) allows BO cash deposits up to ₹50,000/day/account and spot cash withdrawals up to ₹20,000/day (1/day). Higher withdrawals need AO EXCW sanction (valid 7 days).',
    citation: 'Part-I Ch. 5 Rules 65–72 (pp. 125–140)',
  },
  {
    id: 'q8-ppf-loan',
    topic: 'PPF Loan & WD',
    question: 'During which financial years is a PPF Loan permitted, and what is the maximum loan limit?',
    options: [
      '3rd to 6th FY, up to 25% of balance at the end of 2nd preceding FY (1% interest, 36 mo)',
      '2nd to 5th FY, up to 50% of current balance (RD rate + 2%)',
      'From 7th FY onward, up to 50% of balance',
      '1st to 3rd FY, up to 25% of balance',
    ],
    correctIndex: 0,
    rationale:
      'Under Ch. 10, PPF Loans are granted from 3rd to 6th FY up to 25% of balance at the end of the 2nd preceding FY at 1% p.a. (6% penal if >36 months). Partial withdrawals begin from the 7th FY onward (50% cap).',
    citation: 'Part-I Ch. 10 Rules 117–122 (pp. 200–214)',
  },
  {
    id: 'q9-scwf-unclaimed',
    topic: 'SCWF & INOP',
    question: 'When is a Post Office Savings Account (POSA) identified as unclaimed under SCWF Rules 2016 (freeze code SCWFR)?',
    options: [
      '3 complete FYs of inactivity',
      '5 years from last transaction',
      '7 years after turning Silent (i.e., 10 years from last transaction FY)',
      '15 years from account opening',
    ],
    correctIndex: 2,
    rationale:
      'Appendix IX table Sl. 8 defines Savings Account unclaimed threshold as 7 years from the date it became Silent (= 10 years from last transaction FY). Other schemes (TD/MIS/RD/PPF/SSA/SCSS/NSC/KVP) are 10 years from maturity. Never revive SCWFR; close at HO only, never cash.',
    citation: 'Part-II App. IX (pp. 99–102)',
  },
  {
    id: 'q10-ecs-menus',
    topic: 'ECS Outward Credit',
    question: 'Which office account and Finacle menu are used to remit SBA (SB/PPF/SSA/NSS) closure proceeds to another Bank via ECS Outward?',
    options: [
      'SOLID+0382 with HMICZ',
      'HCAAC Transfer to SOLID+ESCOW, followed by HOTCE -> Add',
      'SOLID+0340 with HPORDM',
      'CMISAM Flow Code IO+PO only',
    ],
    correctIndex: 1,
    rationale:
      'Appendix IV §3A specifies closing SBA accounts in HCAAC with Transfer to SOLID+ESCOW, then creating a 5-field payout mandate in HOTCE (Add -> Verify, triggering HTM vs 600007000098). CMISAM IO+PO & Customer Instruction apply to TDA schemes.',
    citation: 'Part-II App. IV §3 & §3A (pp. 58–62)',
  },
  {
    id: 'q11-neft-ifsc',
    topic: 'NEFT / RTGS',
    question: 'What is the sole IFSC for all POSB accounts nationwide, and what is the eBanking/mBanking NEFT charge?',
    options: [
      'IPOS0000001 · ₹2.50 per txn',
      'IPOS0000DOP · FREE in eBanking/mBanking (₹2L/txn, max 5/day, ₹10L daily)',
      'SBIN0000DOP · Free above ₹1 lakh',
      'DOPB0000001 · ₹5 + GST across all channels',
    ],
    correctIndex: 1,
    rationale:
      'Appendix XXVII confirms IPOS0000DOP is the single POSB IFSC nationwide. Counter NEFT (HPORDM, up to ₹15L) carries ₹2.50–₹25+GST charges, whereas eBanking/mBanking outward NEFT is FREE (up to ₹2L/txn, 5 txns/day, ₹10L/day, and ₹2L cap from 8 PM–8 AM).',
    citation: 'Part-II App. XXVII (pp. 243–245)',
  },
  {
    id: 'q12-hacint-time',
    topic: 'SBCO & HACINT',
    question: 'Which two critical safeguards apply when CBS-CPC executes HACINT for an SBCO HIARM interest adjustment?',
    options: [
      'Run after 1700 hrs and set To Date = Current BOD',
      'Verify zero pending HAFI entries, set To Date/Value Date = 1st April (not Current BOD), run Trial Post=No first, and execute BEFORE 1500 hrs (irreversible!)',
      'Leave From/To Account ID blank so the whole SOL refreshes',
      'Use negative amounts in HIARM if debiting interest',
    ],
    correctIndex: 1,
    rationale:
      'Appendix XXV warns HACINT is irreversible, leaving To/From A/c blank runs the whole SOL, negative values in HIARM fail, To Date must be 01-04-xxxx (except PPF Loan ODA), Trial Post=No is mandatory first, and execution must finish before 1500 hrs.',
    citation: 'Part-II App. XXV (pp. 233–237)',
  },
];

export const RULE_QUIZZES = [
  ...CORE_RULE_QUIZZES.map((q) => ({
    ...q,
    subject: 'CBS Manual-2026',
    year: '2026',
    circle: 'CBS Manual',
  })),
  ...PYQ_PACK_2019_2024,
];
