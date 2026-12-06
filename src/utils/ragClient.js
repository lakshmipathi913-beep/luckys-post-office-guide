// Source-grounded retrieval client for "Ask the Manuals".
// Supports BOTH:
// 1. Optional remote/local Gemini RAG backend server (server/rag_server.py reading GEMINI_API_KEY on server only)
// 2. Built-in offline lexical retrieval across sharded source chunks (works standalone on GitHub Pages & Android)

import { RAG_META } from '../data/ragLibrary/ragMeta.js';
import { loadRagShard } from '../data/ragLibrary/shardLoader.js';

export const RAG_DISCLAIMER =
  'Independent learning aid only — not an official India Post application or a substitute for current departmental orders and supervisory instructions.';

export const SUGGESTED_QUESTIONS = [
  'What is the per-transaction limit for paperless Aadhaar e-KYC withdrawal and what name match is required?',
  'When is HCRT reversal mandatory instead of CTM cash adjustment?',
  'What are the monetary sanction limits for Deceased Claims without nomination across SPM, LSG, HSG and Divisional Head?',
  'Under Post Office Regulations 2024, what is the Speed Post compensation for loss or delay?',
  'What is the daily cash deposit and spot withdrawal limit at a Branch Post Office (BO)?',
  'When does a Post Office Savings Account become Silent or SCWF unclaimed?',
];

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'between', 'by', 'can', 'could',
  'details', 'do', 'does', 'during', 'explain', 'for', 'from', 'give', 'how',
  'i', 'if', 'in', 'is', 'it', 'limit', 'many', 'max', 'may', 'much', 'must',
  'need', 'needed', 'of', 'on', 'or', 'per', 'please', 'post', 'postal', 'rule',
  'rules', 'should', 'show', 'tell', 'the', 'their', 'these', 'this', 'those',
  'to', 'under', 'used', 'using', 'what', 'when', 'where', 'which', 'who',
  'why', 'will', 'with', 'within', 'would', 'about', 'after', 'before', 'into',
]);

const shardCache = {};

async function ensureShardsLoaded(docFilter) {
  let shardIds = RAG_META.shardIds || [];
  if (docFilter && docFilter !== 'ALL' && RAG_META.documents?.[docFilter]) {
    shardIds = [RAG_META.documents[docFilter].shardId];
  }
  const rows = [];
  for (const sid of shardIds) {
    if (!shardCache[sid]) {
      shardCache[sid] = await loadRagShard(sid);
    }
    const arr = shardCache[sid] || [];
    for (const r of arr) {
      if (!docFilter || docFilter === 'ALL' || r[1] === docFilter) {
        rows.push(r);
      }
    }
  }
  return rows;
}

function tokenizeQuery(query) {
  const all = String(query || '')
    .toLowerCase()
    .match(/[a-z0-9\-]{2,}/g) || [];
  const filtered = [];
  const seen = new Set();
  for (const w of all) {
    const clean = w.replace(/^-+|-+$/g, '');
    if (clean.length >= 2 && !STOP_WORDS.has(clean) && !seen.has(clean)) {
      seen.add(clean);
      filtered.push(clean);
    }
  }
  if (filtered.length > 0) return filtered.slice(0, 12);
  // Fallback if query only had broad tokens like "rule"
  return Array.from(new Set(all.filter((x) => x.length >= 3))).slice(0, 8);
}

function makeSnippet(text, terms, maxLen = 460) {
  if (!text) return '';
  const low = text.toLowerCase();
  let bestPos = 0;
  let bestHits = -1;
  for (let i = 0; i < text.length; i += 140) {
    const win = low.slice(i, i + maxLen);
    let hits = 0;
    for (const t of terms) {
      if (win.includes(t)) hits += 1;
    }
    if (hits > bestHits) {
      bestHits = hits;
      bestPos = i;
    }
  }
  if (bestPos > 0) {
    const sp = text.indexOf(' ', bestPos);
    if (sp !== -1 && sp - bestPos < 35) bestPos = sp + 1;
  }
  let out = text.slice(bestPos, bestPos + maxLen).trim();
  if (bestPos > 0) out = '...' + out;
  if (bestPos + maxLen < text.length) {
    const lastSpace = out.lastIndexOf(' ');
    if (lastSpace > 80) out = out.slice(0, lastSpace) + '...';
  }
  return out;
}

function detectClientConflicts(excerpts) {
  if (excerpts.length < 2) return { conflictDetected: false, conflictNote: '' };
  const hasLegacy = excerpts.some((e) =>
    /legacy|2007|2023|2024|vol-5|vol-6|vol-7/i.test(e.docId)
  );
  const hasCurrent = excerpts.some((e) =>
    /2026|2025/i.test(`${e.docId} ${e.versionOrDate}`)
  );
  const hasReview = excerpts.some((e) => e.reviewStatus === 'Subject-matter review required');
  if ((hasLegacy && hasCurrent) || hasReview) {
    const names = Array.from(
      new Set(excerpts.slice(0, 4).map((e) => `${e.documentTitle} (${e.versionOrDate})`))
    );
    return {
      conflictDetected: true,
      conflictNote:
        `Retrieved passages span multiple editions/dates or carry review flags (${names.join('; ')}). Subject-matter review / check against latest official order is advised.`,
    };
  }
  return { conflictDetected: false, conflictNote: '' };
}

export async function runOfflineLexicalRag(query, docFilter = 'ALL', topK = 5) {
  const cleanQ = String(query || '').trim();
  if (!cleanQ) {
    throw new Error('Please enter a question to search the ingested manuals.');
  }
  const terms = tokenizeQuery(cleanQ);
  const rows = await ensureShardsLoaded(docFilter);

  if (terms.length === 0) {
    return {
      query: cleanQ,
      mode: 'offline-lexical',
      explanationLabel: 'Offline lexical search',
      insufficientEvidence: true,
      conflictDetected: false,
      conflictNote: '',
      explanation:
        'Please include specific postal keywords (e.g., e-KYC, HCRT, SCSS, PLI, Postman, Franking, Speed Post) so relevant rules can be retrieved.',
      excerpts: [],
      disclaimer: RAG_DISCLAIMER,
      lastIndexedAt: RAG_META.lastIndexedAt,
    };
  }

  const minTerms = terms.length <= 2 ? 1 : Math.max(2, Math.ceil(terms.length * 0.45));
  const termRegexes = terms.map((t) => new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g'));
  const scored = [];
  for (const r of rows) {
    // [chunkId, docId, pdfPageStart, pdfPageEnd, printedPage, heading, extractionMethod, reviewStatus, studyChunkIndex, text]
    const docMeta = RAG_META.documents?.[r[1]] || {};
    const hdgLow = String(r[5] || '').toLowerCase();
    const titleLow = String(docMeta.documentTitle || '').toLowerCase();
    const txtLow = String(r[9] || '').toLowerCase();

    let distinctHits = 0;
    let score = 0;
    for (let ti = 0; ti < terms.length; ti += 1) {
      const re = termRegexes[ti];
      let termScore = 0;
      if (re.test(hdgLow)) termScore += 3.5;
      re.lastIndex = 0;
      if (re.test(titleLow)) termScore += 2.0;
      re.lastIndex = 0;
      const matches = txtLow.match(re);
      if (matches && matches.length > 0) {
        termScore += 1.0 + Math.min(4, matches.length) * 0.45;
      }
      re.lastIndex = 0;
      if (termScore > 0) {
        distinctHits += 1;
        score += termScore;
      }
    }
    if (distinctHits >= minTerms) {
      // Slight freshness tie-breaker toward 2026 / 2025 manuals without suppressing historical matches
      if (/2026|2025/.test(`${r[1]} ${docMeta.versionOrDate || ''}`)) score += 0.35;
      scored.push({ row: r, docMeta, distinctHits, score });
    }
  }

  scored.sort((a, b) => b.distinctHits - a.distinctHits || b.score - a.score);
  const top = scored.slice(0, topK);

  if (top.length === 0) {
    return {
      query: cleanQ,
      mode: 'offline-lexical',
      explanationLabel: 'Offline lexical search',
      insufficientEvidence: true,
      conflictDetected: false,
      conflictNote: '',
      explanation:
        'Not enough evidence: the ingested India Post manuals do not confirm an answer for this query (no passages matched enough terms). Verify current rules or circulars on www.indiapost.gov.in.',
      excerpts: [],
      disclaimer: RAG_DISCLAIMER,
      lastIndexedAt: RAG_META.lastIndexedAt,
    };
  }

  const excerpts = top.map((item, idx) => {
    const r = item.row;
    const m = item.docMeta;
    return {
      index: idx + 1,
      chunkId: r[0],
      docId: r[1],
      filename: m.filename || '',
      documentTitle: m.documentTitle || r[1],
      partOrVolume: m.partOrVolume || '',
      versionOrDate: m.versionOrDate || '',
      pdfPageStart: r[2],
      pdfPageEnd: r[3],
      printedPage: r[4],
      heading: r[5],
      extractionMethod: r[6],
      reviewStatus: r[7],
      studyChunkIndex: r[8] || 1,
      officialUrl: m.officialUrl || 'https://www.indiapost.gov.in',
      quote: makeSnippet(r[9], terms),
    };
  });

  const { conflictDetected, conflictNote } = detectClientConflicts(excerpts);
  const topSources = excerpts
    .slice(0, 3)
    .map((e) => `${e.documentTitle} (${e.versionOrDate || 'Source'}, PDF p.${e.pdfPageStart})`)
    .join('; ');

  return {
    query: cleanQ,
    mode: 'offline-lexical',
    explanationLabel: 'Grounded lexical excerpt match (offline mode)',
    insufficientEvidence: false,
    conflictDetected,
    conflictNote,
    explanation: `Matched ${excerpts.length} passage(s) across ${topSources}. Read the verbatim source excerpts below and tap "Open Source Page" to verify the complete rule context in Study Library.`,
    excerpts,
    disclaimer: RAG_DISCLAIMER,
    lastIndexedAt: RAG_META.lastIndexedAt,
  };
}

export async function askManuals({ query, docFilter = 'ALL', backendUrl = '', topK = 5 }) {
  const cleanUrl = String(backendUrl || '').trim().replace(/\/+$/, '');
  if (cleanUrl) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 18000) : null;
    try {
      const resp = await fetch(`${cleanUrl}/api/rag/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, docFilter, topK }),
        signal: controller ? controller.signal : undefined,
      });
      if (timer) clearTimeout(timer);
      if (!resp.ok) {
        const errBody = await resp.json().catch(() => ({}));
        throw new Error(errBody.error || `Backend returned HTTP ${resp.status}`);
      }
      return await resp.json();
    } catch (err) {
      if (timer) clearTimeout(timer);
      // Surface explicit error when user configured a backend URL so retry button works cleanly
      const offlineFallback = await runOfflineLexicalRag(query, docFilter, topK);
      return {
        ...offlineFallback,
        backendWarning: `Backend unreachable (${err.message || 'network error'}). Showing offline lexical source search instead.`,
      };
    }
  }
  return runOfflineLexicalRag(query, docFilter, topK);
}

export function getIngestionSummary() {
  const docs = Object.values(RAG_META.documents || {});
  return {
    lastIndexedAt: RAG_META.lastIndexedAt,
    totalDocs: RAG_META.totalDocsIndexed || docs.length,
    totalChunks: RAG_META.totalRagChunks || 0,
    documents: docs,
  };
}
