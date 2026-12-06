import {
  RAG_DISCLAIMER,
  SUGGESTED_QUESTIONS,
  getIngestionSummary,
} from '../src/utils/ragClient.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function statusBadgeClass(status) {
  if (status === 'Verified from source' || status === 'indexed') return 'done';
  if (status === 'ocr_review_required' || status === 'OCR review required' || status === 'ocr_required') {
    return 'danger';
  }
  return 'warn';
}

export function renderAskManuals(state, copy) {
  const isTe = state.prefs.lang === 'te';
  const summary = getIngestionSummary();
  const mode = state.askSubMode || 'ask'; // 'ask' | 'status'
  const askResult = state.askResult || null;
  const askHistory = state.progress.askHistory || [];

  const docOptions = summary.documents.slice();

  const headerHtml = `
    <div class="section-head">
      <div class="eyebrow">${esc(copy.ask?.eyebrow || 'SOURCE-GROUNDED RAG · CITATIONS & EXCERPTS')}</div>
      <h2 class="h2">${esc(copy.ask?.title || 'Ask the Manuals')}</h2>
      <p class="subtitle">${esc(copy.ask?.detail || '')}</p>
    </div>

    <div class="notice warn">
      <div class="notice-label">${esc(copy.ask?.disclaimerLabel || 'INDEPENDENT LEARNING AID · NOT OFFICIAL INDIA POST ADVICE')}</div>
      <div class="notice-body">${esc(copy.ask?.disclaimerText || RAG_DISCLAIMER)}</div>
    </div>

    <div class="pill-row">
      <button type="button" class="pill ${mode === 'ask' ? 'active' : ''}" data-ask-sub="ask">
        ${isTe ? 'మాన్యువల్స్ అడగండి' : `Ask & Search (${summary.totalChunks} Chunks)`}
      </button>
      <button type="button" class="pill ${mode === 'status' ? 'active' : ''}" data-ask-sub="status">
        ${isTe ? `సోర్స్ స్థితి (${summary.totalDocs})` : `Ingestion & Source Status (${summary.totalDocs} Docs)`}
      </button>
      <button type="button" class="pill ${state.askShowConfig ? 'active' : ''}" data-ask-toggle-cfg="1">
        ${state.prefs.ragBackendUrl ? 'Gemini Server: Configured' : 'Mode: Offline Lexical Search'}
      </button>
    </div>
  `;

  const cfgHtml = state.askShowConfig
    ? `
      <article class="card">
        <div class="topic-area">OPTIONAL GEMINI RAG BACKEND URL (SERVER HOLDS GEMINI_API_KEY)</div>
        <p class="field-line">
          Start <code>python server/rag_server.py</code> with <code>GEMINI_API_KEY</code> exported on the server only (never stored in the app or GitHub Pages). Leave empty on GitHub Pages for offline FTS-style lexical search across all ${summary.totalChunks} indexed chunks.
        </p>
        <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:8px;">
          <input
            id="ask-backend-input"
            type="url"
            class="search-box"
            style="flex:1; min-width:220px; margin-bottom:0;"
            value="${esc(state.askDraftBackendUrl ?? (state.prefs.ragBackendUrl || ''))}"
            placeholder="http://127.0.0.1:8787"
            aria-label="Optional RAG backend URL"
          />
          <button type="button" class="pill active" data-ask-save-url="1">Save URL</button>
          ${state.prefs.ragBackendUrl ? '<button type="button" class="pill" data-ask-clear-url="1">Switch to Offline</button>' : ''}
        </div>
      </article>
    `
    : '';

  if (mode === 'status') {
    const totalTextPp = summary.documents.reduce((a, d) => a + (d.textPages || 0), 0);
    const totalOcrPp = summary.documents.reduce((a, d) => a + (d.ocrPages || 0), 0);

    return (
      headerHtml +
      cfgHtml +
      `
      <div class="stats-row" style="margin-bottom:14px;">
        <div class="stat">
          <div class="stat-value">${summary.totalDocs}</div>
          <div class="stat-label">INDEXED DOCS</div>
        </div>
        <div class="stat">
          <div class="stat-value">${summary.totalChunks}</div>
          <div class="stat-label">RAG CHUNKS</div>
        </div>
        <div class="stat">
          <div class="stat-value">${totalTextPp}</div>
          <div class="stat-label">TEXT PAGES</div>
        </div>
        <div class="stat">
          <div class="stat-value">${totalOcrPp}</div>
          <div class="stat-label">OCR FLAGGED</div>
        </div>
      </div>
      <div class="field-line" style="margin-bottom:12px;">
        <strong>Last Indexed:</strong> ${esc(summary.lastIndexedAt || '2026-12-07')} · Pages marked <code>OCR required</code> are never reconstructed by guessing.
      </div>
      ${summary.documents
        .map(
          (doc) => `
          <article class="card">
            <div class="row-between">
              <span class="topic-area">${esc(doc.sourceType.toUpperCase())} · ${doc.chunksIndexed} RAG CHUNKS</span>
              <span class="badge ${statusBadgeClass(doc.status)}">${
                doc.status === 'ocr_required'
                  ? 'OCR REVIEW REQUIRED'
                  : `${doc.textPages}/${doc.totalPages} PP. TEXT`
              }</span>
            </div>
            <h3 class="topic-title" style="margin-top:8px;">${esc(doc.documentTitle)}</h3>
            <div class="field-line"><strong>Version / Edition:</strong> ${esc(doc.versionOrDate || 'See source')} · <code>${esc(doc.filename)}</code></div>
            ${
              doc.ocrPages > 0
                ? `<div class="notice danger" style="margin:8px 0;">
                     <div class="notice-body">OCR review required on ${doc.ocrPages} page(s): ${esc(doc.ocrRanges)}</div>
                   </div>`
                : ''
            }
            <div class="lib-toolbar">
              <button type="button" class="pill active" data-open-source-page="${esc(doc.docId)}:1:1">
                Read Uploaded Source in Study Library →
              </button>
              <a class="pill" style="text-decoration:none;" href="${esc(doc.officialUrl || 'https://www.indiapost.gov.in')}" target="_blank" rel="noopener noreferrer">
                indiapost.gov.in ↗
              </a>
            </div>
          </article>
        `
        )
        .join('')}
      `
    );
  }

  // ASK & SEARCH VIEW
  return (
    headerHtml +
    cfgHtml +
    `
    <article class="card">
      <div style="display:flex; flex-direction:column; gap:10px;">
        <textarea
          id="ask-query-input"
          class="search-box"
          rows="3"
          style="margin-bottom:0; resize:vertical;"
          placeholder="${esc(copy.ask?.searchPlaceholder || 'Ask a rule question from the manuals...')}"
          aria-label="Ask the Manuals query"
        >${esc(state.askQuery || '')}</textarea>
        <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
          <select id="ask-doc-select" class="filter-select" style="flex:1; min-width:220px;" aria-label="Filter source manual">
            <option value="ALL" ${(state.askDocFilter || 'ALL') === 'ALL' ? 'selected' : ''}>All Uploaded Manuals (${summary.totalDocs} Docs · ${summary.totalChunks} Chunks)</option>
            ${docOptions
              .map(
                (d) =>
                  `<option value="${esc(d.docId)}" ${state.askDocFilter === d.docId ? 'selected' : ''}>${esc(d.documentTitle)} (${d.chunksIndexed} chunks)</option>`
              )
              .join('')}
          </select>
          <button type="button" id="ask-submit-btn" class="btn btn-primary" data-ask-submit="1">
            ${state.askLoading ? 'Searching Sources...' : 'Ask & Cite Sources'}
          </button>
        </div>
      </div>
    </article>

    ${
      state.askError
        ? `<article class="card notice danger">
             <div class="notice-label">RETRIEVAL ERROR</div>
             <div class="notice-body">${esc(state.askError)}</div>
             <button type="button" class="pill active" data-ask-submit="1" style="margin-top:8px;">Retry Search</button>
           </article>`
        : ''
    }

    ${
      askResult
        ? `
        ${
          askResult.backendWarning
            ? `<div class="notice warn"><div class="notice-label">OFFLINE FALLBACK</div><div class="notice-body">${esc(askResult.backendWarning)}</div></div>`
            : ''
        }
        ${
          askResult.conflictDetected
            ? `<div class="notice warn"><div class="notice-label">SUBJECT-MATTER REVIEW / EDITION DIFFERENCE</div><div class="notice-body">${esc(askResult.conflictNote)}</div></div>`
            : ''
        }
        <article class="card" style="background:${askResult.insufficientEvidence ? 'var(--warn-bg)' : 'var(--surface-alt)'}; border-color:${askResult.insufficientEvidence ? 'var(--warn-border)' : 'var(--primary-bright)'};">
          <div class="topic-area">${esc((askResult.explanationLabel || 'AI STUDY EXPLANATION').toUpperCase())}</div>
          <p class="field-line" style="font-size:calc(14.5px * var(--scale)); line-height:1.65; color:var(--text); margin-top:8px;">
            ${esc(askResult.explanation)}
          </p>
          <div class="field-line" style="font-style:italic;">${esc(askResult.disclaimer || RAG_DISCLAIMER)}</div>
          ${
            askResult.insufficientEvidence
              ? `<div style="margin-top:10px;">
                   <a class="pill" style="text-decoration:none;" href="https://www.indiapost.gov.in/documents/guidelines" target="_blank" rel="noopener noreferrer">Verify on www.indiapost.gov.in ↗</a>
                 </div>`
              : ''
          }
        </article>

        ${
          askResult.excerpts && askResult.excerpts.length
            ? `
            <div class="section-head" style="margin-top:16px;">
              <div class="eyebrow">TAPPABLE CITATIONS · VERIFIED FROM INGESTED SOURCES</div>
              <h3 class="h2">Source Excerpts (${askResult.excerpts.length})</h3>
            </div>
            ${askResult.excerpts
              .map((ex) => {
                const pageLabel =
                  ex.pdfPageStart === ex.pdfPageEnd
                    ? `PDF p.${ex.pdfPageStart}`
                    : `PDF pp.${ex.pdfPageStart}–${ex.pdfPageEnd}`;
                return `
                  <article class="card lib-page-card">
                    <div class="row-between">
                      <span class="topic-area">EXCERPT ${ex.index} · ${esc(pageLabel)}</span>
                      <span class="badge ${statusBadgeClass(ex.reviewStatus)}">${esc(ex.reviewStatus)}</span>
                    </div>
                    <h4 class="topic-title" style="margin-top:8px;">${esc(ex.documentTitle)}</h4>
                    <div class="field-line">${esc(ex.versionOrDate || 'Uploaded Source')} · <strong>${esc(ex.heading)}</strong>${ex.printedPage ? ` · ${esc(ex.printedPage)}` : ''}</div>
                    <pre class="lib-source-box" style="max-height:220px;">${esc(ex.quote)}</pre>
                    <div class="lib-toolbar">
                      <button type="button" class="pill active" data-open-source-page="${esc(ex.docId)}:${ex.studyChunkIndex || 1}:${ex.pdfPageStart || 1}">
                        Open Source Page in Study Library (Chunk #${ex.studyChunkIndex || 1}) →
                      </button>
                      <a class="pill" style="text-decoration:none;" href="${esc(ex.officialUrl || 'https://www.indiapost.gov.in')}" target="_blank" rel="noopener noreferrer">
                        indiapost.gov.in ↗
                      </a>
                    </div>
                  </article>
                `;
              })
              .join('')}
            `
            : ''
        }
      `
        : ''
    }

    <article class="card">
      <div class="topic-area" style="margin-bottom:8px;">SUGGESTED QUESTIONS</div>
      <div style="display:flex; flex-direction:column; gap:8px;">
        ${SUGGESTED_QUESTIONS.map(
          (sq) => `
          <button type="button" class="pill" style="text-align:left; border-radius:12px;" data-ask-preset="${esc(sq)}">
            ${esc(sq)}
          </button>
        `
        ).join('')}
      </div>
    </article>

    ${
      askHistory.length
        ? `<article class="card">
             <div class="row-between">
               <span class="topic-area">RECENT SEARCH HISTORY (${askHistory.length})</span>
               <button type="button" class="pill" data-ask-clear-history="1">Clear History</button>
             </div>
             <div class="pill-row" style="margin-top:8px; margin-bottom:0;">
               ${askHistory
                 .map(
                   (hq) =>
                     `<button type="button" class="pill" data-ask-preset="${esc(hq)}">${esc(hq.slice(0, 44))}${hq.length > 44 ? '…' : ''}</button>`
                 )
                 .join('')}
             </div>
           </article>`
        : ''
    }
    `
  );
}
