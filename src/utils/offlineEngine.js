// Offline-First Educational System Engine for Lucky's Post Office Guide.
// Zero network access required:
//   1. Strips OCR/layout debris, orphan page numbers, and broken header/footer artifacts.
//   2. Aligns fused manual clauses, tables, notes, and formulas into clean reading blocks.
//   3. Synthesizes interactive PYQ & Concept Mock Assessments strictly from local study data
//      with comprehensive multi-part concept breakdowns beneath every graded answer.

import { SCHEMES } from '../data/schemes.js';
import { STUDY_SUBJECTS } from '../data/studyJourney.js';

const WATERMARK_RE =
  /^(?:scanned\s+(?:with|by)\s+.*|camscanner.*|page\s+\d+\s+of\s+\d+|[-_=~*]{4,}|copyright\s+.*|\[page\s*\d+\])$/i;

export function cleanStudyText(rawText, pageMeta = null) {
  let txt = String(rawText || '');
  if (!txt) return '';

  // Remove control chars, soft hyphens, replacement chars, and zero-width debris
  txt = txt
    .replace(/\r\n?/g, '\n')
    .replace(/[\u00AD\u200B-\u200D\uFEFF\uFFFD]/g, '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, ' ');

  // Fix common mid-word whitespace OCR breaks safely
  txt = txt
    .replace(/\bth\s+erefore\b/gi, 'therefore')
    .replace(/\bwhe\s+re\b/gi, 'where')
    .replace(/\bacco\s+unt\b/gi, 'account')
    .replace(/\bcertif\s+icate\b/gi, 'certificate')
    .replace(/\bwithd\s+rawal\b/gi, 'withdrawal')
    .replace(/\bdepos\s+itor\b/gi, 'depositor');

  // Strip fused leading printed page number (e.g. "25 xiv. Issue..." or "6 Sr. Deputy...")
  const pageNumStr = pageMeta?.page ? String(pageMeta.page) : '';
  txt = txt.replace(/^\s*(?:Page\s*\d+(?:\s*of\s*\d+)?\s+|(?:\d{1,4})\s+(?=(?:[a-z]{1,4}\.|Sr\.|Note\b|\([a-z0-9]+\))))/i, '');
  if (pageNumStr) {
    const exactLead = new RegExp(`^\\s*${pageNumStr}\\s+(?=[A-Za-z(])`);
    txt = txt.replace(exactLead, '');
  }

  // Filter repeating watermark / divider lines and trailing isolated page digits
  const lines = txt.split('\n').filter((line) => {
    const trimmed = line.trim();
    if (!trimmed) return true;
    if (WATERMARK_RE.test(trimmed)) return false;
    if (/^\d{1,4}$/.test(trimmed) && pageMeta && Number(trimmed) <= Number(pageMeta.totalPages || 1500)) {
      return false;
    }
    return true;
  });
  txt = lines.join('\n');

  // De-crush fused inline roman/lettered/numbered sub-clauses into clean aligned lines
  txt = txt
    .replace(/\s+(?=(?:x?i{1,3}|iv|vi{0,3}|ix|x)\.\s+[A-Z])/g, '\n')
    .replace(/\s+(?=\([a-z0-9]{1,3}\)\s+[A-Z])/g, '\n')
    .replace(/\s+(?=(?:Note|Caution|IMPORTANT)\s*[:\-])/g, '\n\n')
    .replace(/[ \t]{3,}/g, '  ');

  return txt.trim();
}

export function parseAlignedBlocks(rawText, pageMeta = null) {
  const cleaned = cleanStudyText(rawText, pageMeta);
  if (!cleaned) return [];

  const blocks = [];
  const rawParagraphs = cleaned.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

  for (const chunk of rawParagraphs) {
    const subLines = chunk.split('\n').map((l) => l.trim()).filter(Boolean);
    let tableRows = [];

    const flushTable = () => {
      if (tableRows.length >= 2) {
        blocks.push({ type: 'table', rows: tableRows });
      } else {
        for (const r of tableRows) {
          blocks.push({ type: 'paragraph', text: r.join(' · ') });
        }
      }
      tableRows = [];
    };

    for (const line of subLines) {
      // Pipe-delimited or multi-column space-aligned tabular row
      if (line.includes('|') && line.split('|').filter((c) => c.trim()).length >= 2) {
        tableRows.push(line.split('|').map((c) => c.trim()).filter(Boolean));
        continue;
      }
      if (/\s{4,}/.test(line) && line.split(/\s{4,}/).length >= 2 && line.split(/\s{4,}/).length <= 5) {
        tableRows.push(line.split(/\s{4,}/).map((c) => c.trim()).filter(Boolean));
        continue;
      }
      if (tableRows.length) flushTable();

      const isNote = /^(?:Note|Caution|IMPORTANT|Warning)\s*[:\-]/i.test(line);
      const isHeading =
        !isNote &&
        line.length < 110 &&
        (/^(?:CHAPTER|Chapter|Rule\s+\d+|APPENDIX|SB\s*Order|SCHEDULE|PART\s+[IVX]+|\d+(?:\.\d+)+\s)/i.test(line) ||
          (line === line.toUpperCase() && /[A-Z]{3,}/.test(line)));
      const isFormula =
        !isHeading &&
        !isNote &&
        line.length < 180 &&
        (/(?:Formula|Interest Rate|Compounding|Penalty|Indemnity|Limit)\s*[:=]/i.test(line) ||
          /\d+(?:\.\d+)?%\s*(?:p\.a\.|per\s+annum|of\s+SV)/i.test(line));
      const isListItem =
        /^(?:(?:[ivxlc]{1,5}|\d{1,3})\.\s|\([a-z0-9]{1,3}\)\s|[•\-]\s)/i.test(line);

      if (isNote) blocks.push({ type: 'note', text: line });
      else if (isHeading) blocks.push({ type: 'heading', text: line });
      else if (isFormula) blocks.push({ type: 'formula', text: line });
      else if (isListItem) blocks.push({ type: 'list', text: line });
      else blocks.push({ type: 'paragraph', text: line });
    }
    if (tableRows.length) flushTable();
  }
  return blocks;
}

// ---------------------------------------------------------------------------
// Offline Live PYQ & Concept Assessment Generator (Strictly Local Data)
// ---------------------------------------------------------------------------

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

function deterministicShuffle(arr, seedNum) {
  const copy = [...arr];
  let s = seedNum >>> 0 || 1234567;
  for (let i = copy.length - 1; i > 0; i -= 1) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

let cachedConceptMcqs = null;

export function buildConceptMcqsFromLocalData() {
  if (cachedConceptMcqs) return cachedConceptMcqs;

  const generated = [];
  const allMindVals = [];
  for (const sub of STUDY_SUBJECTS) {
    for (const unit of sub.units || []) {
      for (const node of unit.mindMap || []) {
        allMindVals.push({ val: node.val, subject: sub.quizSubject });
      }
    }
  }

  for (const sub of STUDY_SUBJECTS) {
    for (const unit of sub.units || []) {
      const nodes = unit.mindMap || [];
      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i];
        const seed = hashSeed(`${unit.id}:${node.label}`);
        const sameSubCands = allMindVals.filter((c) => c.subject === sub.quizSubject && c.val !== node.val);
        const otherCands = allMindVals.filter((c) => c.subject !== sub.quizSubject && c.val !== node.val);
        const orderedCands = [
          ...deterministicShuffle(sameSubCands, seed + 7),
          ...deterministicShuffle(otherCands, seed + 19),
        ];
        const distractors = [];
        for (const cand of orderedCands) {
          if (!distractors.includes(cand.val)) {
            distractors.push(cand.val);
          }
          if (distractors.length >= 3) break;
        }
        if (distractors.length < 3) continue;

        const rawOpts = [node.val, ...distractors];
        const shuffled = deterministicShuffle(rawOpts, seed);
        const correctIndex = shuffled.indexOf(node.val);
        const lessonDetail = (unit.lessons || [])
          .map((l) => `${l.heading}: ${l.text}`)
          .join(' ');

        generated.push({
          id: `concept-${unit.id}-${i}`,
          subject: unit.quizSubject || sub.quizSubject,
          year: 'Concept Drill',
          circle: 'Verified Study Unit',
          topic: `${sub.title} · ${unit.unitNo}`,
          question: `Under ${unit.title} (${sub.title}), what is the verified rule or limit for "${node.label}"?`,
          options: shuffled,
          correctIndex,
          rationale: `Exact provision: ${node.label} = ${node.val}. ${unit.snapshot}${lessonDetail ? ` ${lessonDetail}` : ''}`,
          citation: unit.citation,
          studyLink: { docId: unit.bookDocId, page: unit.bookPage || 1, label: unit.title },
          sourceTag: 'Local Concept Engine',
        });
      }
    }
  }

  // Add verified Scheme Rate & Deposit Cap MCQs directly from SCHEMES
  const rateVals = Array.from(new Set(SCHEMES.map((s) => s.rate).filter(Boolean)));
  for (const sc of SCHEMES) {
    if (!sc.rate) continue;
    const dist = rateVals.filter((r) => r !== sc.rate).slice(0, 3);
    if (dist.length < 3) continue;
    const opts = deterministicShuffle([sc.rate, ...dist], hashSeed(`rate-${sc.id}`));
    generated.push({
      id: `concept-scheme-${sc.id}`,
      subject: 'Products & POSB/PLI',
      year: 'Concept Drill',
      circle: 'Verified Scheme Matrix',
      topic: `${sc.name} (${sc.code})`,
      question: `As recorded in the verified Scheme Matrix, what is the interest / payout structure for "${sc.name}"?`,
      options: opts,
      correctIndex: opts.indexOf(sc.rate),
      rationale: `${sc.name}: Rate ${sc.rate}; Compounding/Payout: ${sc.compounding}; Limits: Min ${sc.minDeposit}, Max ${sc.maxDeposit}; Tenure: ${sc.tenure}.`,
      citation: sc.citation,
      sourceTag: 'Verified Scheme Matrix',
    });
  }

  cachedConceptMcqs = generated;
  return generated;
}

export function generateLiveMockSet({
  subject = 'ALL',
  count = 25,
  mix = 'mixed', // mixed | pyq | concepts | mistakes
  quizzes = [],
  quizAnswers = {},
  nonce = 1,
}) {
  const targetCount = Math.min(100, Math.max(5, Number(count) || 25));
  const conceptPool = buildConceptMcqsFromLocalData();

  let pool = [];
  if (mix === 'concepts') {
    pool = conceptPool;
  } else if (mix === 'pyq') {
    pool = quizzes;
  } else if (mix === 'mistakes') {
    const wrongIds = new Set(
      Object.entries(quizAnswers || {})
        .filter(([, a]) => a && !a.correct)
        .map(([id]) => id)
    );
    pool = [...quizzes, ...conceptPool].filter((q) => wrongIds.has(q.id));
  } else {
    pool = [...conceptPool, ...quizzes];
  }

  const resolvedSubject =
    subject === 'ALL'
      ? 'ALL'
      : STUDY_SUBJECTS.find((s) => s.id === subject || s.quizSubject === subject)?.quizSubject || subject;

  const subjectFiltered =
    resolvedSubject === 'ALL'
      ? pool
      : pool.filter((q) => q.subject === resolvedSubject);

  const finalPool = subjectFiltered.length ? subjectFiltered : pool;
  const shuffled = deterministicShuffle(finalPool, hashSeed(`${subject}:${mix}:${nonce}`));
  return shuffled.slice(0, Math.min(targetCount, shuffled.length));
}

export function findMatchingStudyUnit(qz) {
  const hay = `${qz.subject || ''} ${qz.topic || ''} ${qz.question || ''} ${qz.citation || ''}`.toLowerCase();
  let best = null;
  let bestScore = 0;
  for (const sub of STUDY_SUBJECTS) {
    for (const unit of sub.units || []) {
      let score = 0;
      if (qz.subject && (unit.quizSubject === qz.subject || sub.quizSubject === qz.subject)) score += 2;
      for (const node of unit.mindMap || []) {
        const keyWords = node.label.toLowerCase().split(/\W+/).filter((w) => w.length >= 4);
        for (const w of keyWords) {
          if (hay.includes(w)) score += 2;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        best = { subject: sub, unit };
      }
    }
  }
  return bestScore >= 3 ? best : null;
}

export function buildComprehensiveExplanation(qz, ans) {
  const match = findMatchingStudyUnit(qz);
  const correctOpt = qz.options?.[qz.correctIndex] || '';
  const correctLetter = String.fromCharCode(65 + Number(qz.correctIndex || 0));

  const coreConcept = match
    ? `${match.unit.title}: ${match.unit.snapshot}`
    : `${qz.subject || qz.topic || 'India Post Syllabus'} — Evaluate exact statutory/manual threshold, form/Finacle code, or qualifying rule before selecting.`;

  const keyRules = match?.unit?.mindMap
    ? match.unit.mindMap.slice(0, 3).map((m) => `${m.label}: ${m.val}`)
    : [
        qz.subject ? `Syllabus Paper / Domain: ${qz.subject}` : null,
        qz.topic ? `Verified Topic Tag: ${qz.topic}` : null,
        qz.year || qz.circle ? `Source Record: ${[qz.year, qz.circle].filter(Boolean).join(' · ')}` : null,
      ].filter(Boolean);

  return {
    verdictLabel: ans?.correct ? '✓ CORRECT (+1 MARK)' : '✕ INCORRECT (0 MARKS — REVIEW CONCEPT)',
    correctAnswerLine: `Correct Answer: Option ${correctLetter} — ${correctOpt}`,
    coreConcept,
    keyRules,
    explanation: qz.rationale || 'Verified from official syllabus key.',
    citation: qz.citation || 'Local Study Material',
    studyJump: qz.studyLink || (match ? { docId: match.unit.bookDocId, page: match.unit.bookPage || 1, label: match.unit.title } : null),
  };
}
