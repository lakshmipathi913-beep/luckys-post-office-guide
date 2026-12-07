const CONCEPT_RULES = {
  'PO Guide I & II': [
    ['Mail classes & postage', /\b(letter card|book packet|blind literature|registered newspaper|postage|stamp|weight limit)\b/i],
    ['Mail handling & delivery', /\b(delivery|poste restante|post bag|post box|redirection|recall|undelivered|window delivery)\b/i],
    ['International & customs mail', /\b(foreign post|international|customs|office of exchange|UPU|APPU|overseas)\b/i],
    ['Business mail services', /\b(business reply|business post|BNPL|bulk customer|direct post|bulk mail)\b/i],
    ['Prohibited & restricted articles', /\b(prohibited|explosive|inflammable|dangerous goods|restricted article|transmission by inland post)\b/i],
    ['Postal rules & terminology', /\b(rule|regulation|definition|means|shall|postal article)\b/i],
  ],
  'Products & POSB/PLI': [
    ['Savings accounts & certificates', /\b(savings bank|SB account|recurring deposit|time deposit|monthly income|public provident|national savings|sukanya|certificate|NSC|KVP|SCSS)\b/i],
    ['Account operations & claims', /\b(withdrawal|deposit|transfer|nomination|claim|passbook|joint account|default fee|maturity|premature)\b/i],
    ['Postal Life Insurance', /\b(postal life insurance|PLI|sum assured|policy|premium|insur(?:ed|ance)|rural postal life|RPLI)\b/i],
    ['Pension & social security schemes', /\b(atal pension|pension|PMJJBY|PMSBY|social security|subscriber)\b/i],
    ['Postal products & services', /\b(speed post|IPPB|money order|e-payment|business reply|parcel|product|service)\b/i],
  ],
  'IT Modernization': [
    ['Core systems & CSI', /\b(CSI|core system integrator|SAP|Finacle|McCamish|IPVS|POS\b|HRMS)\b/i],
    ['DARPAN & rural services', /\b(DARPAN|rural post office|GDS user|branch office application)\b/i],
    ['Digital channels & applications', /\b(mobile application|app\b|internet banking|ATM|ESS portal|employee self service|Post Info|online)\b/i],
    ['Cybersecurity & access', /\b(encryption|password|phishing|malware|virus|cyber|authentication|user id|access control)\b/i],
    ['Workflow & digital records', /\b(workflow|e-office|eoffice|digitization|digital signature|electronic record|data flow)\b/i],
  ],
  'Manual V/VI/VII & SB Orders': [
    ['Mail sorting & dispatch', /\b(sorting|mail office|mail guard|mail van|bag|dispatch|despatch|transit|AMPC)\b/i],
    ['Savings operations & accounting', /\b(savings bank|SB account|account office|ledger|treasury|cash balance|error book|fraud|remittance)\b/i],
    ['Staff duties & supervision', /\b(inspector|superintendent|postmaster|GDS|official|supervisor|duty|responsibility)\b/i],
    ['Records & office procedure', /\b(record|preservation|weeding|register|office procedure|token|document)\b/i],
    ['Orders, rules & compliance', /\b(order|circular|rule|compliance|procedure|sanction|limit)\b/i],
  ],
  'Postal Knowledge': [
    ['Postal organization & administration', /\b(head office|sub office|branch office|division|circle|director|department|postmaster general)\b/i],
    ['Mail operations & delivery', /\b(delivery|sorting|dispatch|despatch|mail survey|BO slip|special list|collection|transmission)\b/i],
    ['Postal services & terminology', /\b(postal|mail|parcel|article|service|force majeure|AMPC|office of exchange)\b/i],
    ['International postal services', /\b(international|foreign|customs|UPU|APPU|tracked packet|Western Union|remittance)\b/i],
    ['General postal administration', /\b(headquarters|competent|period of|limit|payment|charges|facility)\b/i],
  ],
  'GK & Ethics': [
    ['Indian polity & governance', /\b(constitution|bill|parliament|lok sabha|rajya sabha|president|governor|money bill|government|fundamental right)\b/i],
    ['Indian geography', /\b(river|mountain|peak|state|district|plantation|geography|climate|soil|forest)\b/i],
    ['Indian history & culture', /\b(history|freedom|revolt|dynasty|empire|dance|festival|temple|heritage|language)\b/i],
    ['Economy & current affairs', /\b(economy|bank|RBI|GDP|scheme|budget|insurance|payment bank|current affairs)\b/i],
    ['Ethics & public service', /\b(ethic|integrity|conduct|transparency|accountability|impartial|corruption|citizen charter)\b/i],
    ['General awareness', /\b(which|who|where|when|what|identify|known as)\b/i],
  ],
  Arithmetic: [
    ['Percentage, profit & loss', /\b(percent(?:age)?|profit|loss|discount|marked price|selling price|cost price)\b/i],
    ['Interest & finance', /\b(simple interest|compound interest|interest|principal|rate per annum|installment)\b/i],
    ['Ratio, proportion & averages', /\b(ratio|proportion|average|mean|mixture|partnership)\b/i],
    ['Time, work & distance', /\b(time and work|work(?:ers)?|speed|distance|train|boat|upstream|downstream|journey)\b/i],
    ['Number system & algebra', /\b(number|remainder|divisib|equation|sequence|fraction|LCM|HCF|roots)\b/i],
    ['Mensuration & data', /\b(area|volume|perimeter|surface|chart|table|data|probability)\b/i],
  ],
  Reasoning: [
    ['Series & patterns', /\b(series|sequence|pattern|next number|missing number)\b/i],
    ['Analogy & classification', /\b(analogy|analogous|odd one|does not belong|classification)\b/i],
    ['Coding & decoding', /\b(coding|decoding|code language|coded as)\b/i],
    ['Direction & distance', /\b(direction|north|south|east|west|left|right|distance)\b/i],
    ['Relations & ordering', /\b(brother|sister|father|mother|relation|rank|position|order|seated)\b/i],
    ['Logic & deduction', /\b(conclusion|statement|assumption|inference|syllogism|logical|true|false)\b/i],
  ],
};

const SUBJECT_ALIASES = new Map([
  ['PO Guide / POSB / Regs 2024', 'PO Guide I & II'],
  ['PA → IP Core', 'Postal Knowledge'],
]);

export function getPyqConcept(item) {
  const subject = SUBJECT_ALIASES.get(item.subject) || item.subject;
  const rules = CONCEPT_RULES[subject] || [];
  const text = `${item.question || ''} ${(item.options || []).join(' ')}`;
  for (const [concept, pattern] of rules) {
    if (pattern.test(text)) return concept;
  }
  return `Other ${subject || 'Exam'} Topics`;
}

export function sortPyqsBySubjectAndConcept(items) {
  return [...items].sort((a, b) =>
    String(a.subject).localeCompare(String(b.subject))
    || String(a.concept).localeCompare(String(b.concept))
    || Number(b.year) - Number(a.year)
    || String(a.circle).localeCompare(String(b.circle))
    || Number(a.qnum) - Number(b.qnum)
  );
}
