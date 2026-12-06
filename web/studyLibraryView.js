import { COMPLETED_CHAPTER_INDEXES } from '../src/data/studyLibrary/indexes.js';
import { PDF_MANIFEST } from '../src/data/studyLibrary/manifest.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isLocalStaticPdfAvailable() {
  try {
    const h = typeof window !== 'undefined' && window.location ? window.location.hostname : '';
    const p = typeof window !== 'undefined' && window.location ? window.location.protocol : '';
    return p === 'file:' || h === 'localhost' || h === '127.0.0.1';
  } catch {
    return false;
  }
}

function pdfHref(filename, pageNum, officialUrl) {
  if (isLocalStaticPdfAvailable()) {
    const p = Number(pageNum) || 1;
    return `./pdfs/${encodeURIComponent(filename)}#page=${p}`;
  }
  return officialUrl || 'https://www.indiapost.gov.in/documents/guidelines';
}

function pdfLinkLabel(pageNum) {
  const p = Number(pageNum) || 1;
  return isLocalStaticPdfAvailable()
    ? `View Original PDF (p.${p}) ↗`
    : `Official indiapost.gov.in (PDF p.${p}) ↗`;
}

function reviewBadgeClass(status) {
  if (status === 'Verified from PDF') return 'done';
  if (status === 'OCR review required') return 'danger';
  return 'warn';
}

export function renderStudyLibrary(state, copy) {
  const isTe = state.prefs.lang === 'te';
  const q = (state.libraryQuery || '').trim().toLowerCase();
  const libBookmarks = state.progress.libraryBookmarks || [];
  const libCompleted = state.progress.completedLibraryChunks || [];

  const selectedDoc = state.libraryDocId
    ? PDF_MANIFEST.files.find((f) => f.docId === state.libraryDocId) || null
    : null;

  // ------------------------------------------------------------------
  // VIEW 3: TEXTBOOK CHUNK READER
  // ------------------------------------------------------------------
  if (selectedDoc && state.libraryChunkIndex) {
    const chunkIdx = state.libraryChunkIndex;
    const chunkKey = `${selectedDoc.docId}--chunk-${String(chunkIdx).padStart(4, '0')}`;
    const isRead = libCompleted.includes(chunkKey);
    const isSaved = libBookmarks.includes(chunkKey);
    const maxDone = selectedDoc.chunksCompleted || 0;
    const chunk =
      state.loadedChunk &&
      state.loadedChunk.docId === selectedDoc.docId &&
      state.loadedChunk.chunkIndex === chunkIdx
        ? state.loadedChunk
        : null;

    const sections = (chunk?.sections || []).filter((s) => {
      if (!q) return true;
      return [s.sectionTitle, s.chapter, s.sourceText, s.studyExplanation, s.reviewStatus]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });

    const pctChunk = maxDone > 0 ? Math.round((chunkIdx / maxDone) * 100) : 0;

    return `
      <div class="lib-nav-bar">
        <button type="button" class="pill" data-lib-close-chunk="1">← ${isTe ? 'పుస్తక విషయసూచిక' : 'Book Outline'}</button>
        <div class="lib-scale-bar" aria-label="Text size controls">
          <button type="button" class="pill ${state.prefs.fontScale === 'normal' ? 'active' : ''}" data-set-scale="normal">A</button>
          <button type="button" class="pill ${state.prefs.fontScale === 'large' ? 'active' : ''}" data-set-scale="large">A+</button>
          <button type="button" class="pill ${state.prefs.fontScale === 'xlarge' ? 'active' : ''}" data-set-scale="xlarge">A++</button>
        </div>
      </div>

      <article class="card lib-book-cover">
        <div class="row-between">
          <span class="topic-area">${esc(selectedDoc.subject.toUpperCase())}</span>
          <span class="badge done">Chunk ${chunkIdx} of ${maxDone} saved (${selectedDoc.totalChunks} est.)</span>
        </div>
        <h2 class="h2" style="margin-top:8px;">${esc(selectedDoc.documentTitle)}</h2>
        <div class="field-line">${esc(selectedDoc.versionOrDate)} · <code>${esc(selectedDoc.filename)}</code> (${selectedDoc.pageCount} pp.)</div>
        ${
          chunk
            ? `<div class="field-line"><strong>${isTe ? 'ప్రస్తుత పేజీలు:' : 'Active PDF Pages:'}</strong> pp. ${chunk.startPage}–${chunk.endPage}</div>`
            : ''
        }
        <div class="lib-progress-track" aria-label="Chunk reading progress">
          <div class="lib-progress-fill" style="width:${pctChunk}%"></div>
        </div>
        <div class="lib-toolbar">
          <button type="button" class="pill ${isRead ? 'active' : ''}" data-lib-mark-read="${esc(chunkKey)}">
            ${isRead ? '✓ Marked Read' : 'Mark Chunk Read'}
          </button>
          <button type="button" class="pill ${isSaved ? 'active' : ''}" data-lib-bookmark="${esc(chunkKey)}">
            ${isSaved ? '★ Bookmarked' : '☆ Bookmark'}
          </button>
          <a class="pill" style="text-decoration:none; background:var(--warn-bg); border-color:var(--warn-border); color:var(--warn-text);" href="${esc(pdfHref(selectedDoc.filename, chunk ? chunk.startPage : 1, selectedDoc.officialUrl))}" target="_blank" rel="noopener noreferrer">
            ${esc(pdfLinkLabel(chunk ? chunk.startPage : 1))}
          </a>
        </div>
      </article>

      <input
        id="library-search"
        type="search"
        class="search-input"
        value="${esc(state.libraryQuery || '')}"
        placeholder="${esc(isTe ? 'ఈ భాగంలో నియమాలు లేదా పదాలు వెతకండి…' : 'Search within this chunk…')}"
        aria-label="Search within active chunk"
      />

      ${
        state.loadingChunk
          ? '<div class="card"><p class="field-line">Loading chunk from local study store…</p></div>'
          : sections
              .map((sec) => {
                const isSrcOpen = !state.collapsedSourceIds?.has(sec.id);
                return `
                  <article class="card lib-page-card">
                    <div class="row-between">
                      <span class="topic-area">${esc(sec.chapter)} · PDF P.${esc(sec.pdfPage)}</span>
                      <span class="field-line" style="margin:0;">${esc(sec.printedPage || '')}</span>
                    </div>
                    <h3 class="lib-sec-title">${esc(sec.sectionTitle)}</h3>
                    <div style="margin:6px 0 8px;">
                      <span class="badge ${reviewBadgeClass(sec.reviewStatus)}">${esc(sec.reviewStatus)}</span>
                    </div>
                    ${
                      sec.reviewNote
                        ? `<div class="notice ${sec.reviewStatus === 'OCR review required' ? 'danger' : 'warn'}" style="margin:8px 0;">
                             <div class="notice-body">${esc(sec.reviewNote)}</div>
                           </div>`
                        : ''
                    }

                    <div class="lib-prose">
                      <div class="lib-sub-label">${isTe ? 'అధ్యయన వివరణ (STUDY EXPLANATION)' : 'STUDY EXPLANATION'}</div>
                      <p>${esc(isTe && sec.studyExplanationTe ? sec.studyExplanationTe : sec.studyExplanation)}</p>
                      ${isTe ? `<p class="lib-en-sub">${esc(sec.studyExplanation)}</p>` : ''}
                    </div>

                    <div style="margin-top:10px;">
                      <button type="button" class="pill" data-lib-toggle-src="${esc(sec.id)}">
                        ${isSrcOpen ? '▼ Hide Verbatim Source Text' : '▶ Show Verbatim Source Text'}
                      </button>
                    </div>
                    ${
                      isSrcOpen
                        ? `<pre class="lib-source-box">${esc(sec.sourceText)}</pre>`
                        : ''
                    }

                    <div class="lib-sec-footer">
                      <a class="link-btn" href="${esc(pdfHref(sec.pdfFilename, sec.pdfPageStart || 1, sec.officialUrl))}" target="_blank" rel="noopener noreferrer">
                        ${esc(pdfLinkLabel(sec.pdfPageStart || 1))}
                      </a>
                      <a class="link-btn" style="color:var(--text-muted);" href="${esc(sec.officialUrl)}" target="_blank" rel="noopener noreferrer">
                        indiapost.gov.in ↗
                      </a>
                    </div>
                  </article>
                `;
              })
              .join('')
      }

      ${
        chunk
          ? `<article class="card" style="background:var(--surface-alt);">
               <div class="lib-sub-label">${isTe ? 'భాగం సారాంశం (QUICK RECAP)' : 'CHUNK RECAP & SOURCE PAGES'}</div>
               <ul class="list-ul">
                 <li><strong>Document:</strong> ${esc(selectedDoc.documentTitle)} (${esc(selectedDoc.versionOrDate)})</li>
                 <li><strong>Source Pages:</strong> <code>${esc(selectedDoc.filename)}</code> · PDF pp. ${chunk.startPage}–${chunk.endPage}</li>
                 <li><strong>Disclaimer:</strong> Independent study aid only — confirm latest orders on <code>www.indiapost.gov.in</code>.</li>
               </ul>
             </article>`
          : ''
      }

      <div class="lib-pager">
        <button type="button" class="btn btn-secondary" ${chunkIdx <= 1 ? 'disabled' : ''} data-lib-open-chunk="${esc(selectedDoc.docId)}:${chunkIdx - 1}">
          ← Prev Chunk
        </button>
        <button type="button" class="btn btn-primary" ${chunkIdx >= maxDone ? 'disabled' : ''} data-lib-open-chunk="${esc(selectedDoc.docId)}:${chunkIdx + 1}">
          Next Chunk →
        </button>
      </div>
    `;
  }

  // ------------------------------------------------------------------
  // VIEW 2: DOCUMENT OUTLINE / CHAPTER INDEX / PROCESSED CHUNKS
  // ------------------------------------------------------------------
  if (selectedDoc) {
    const chapIndex = COMPLETED_CHAPTER_INDEXES[selectedDoc.docId];
    const ranges = selectedDoc.completedPageRanges || [];
    return `
      <div style="margin-bottom:10px;">
        <button type="button" class="pill" data-lib-close-doc="1">← ${isTe ? 'స్టడీ లైబ్రరీకి వెనుకకు' : 'Back to Study Library'}</button>
      </div>
      <article class="card lib-book-cover">
        <div class="row-between">
          <span class="topic-area">${esc(selectedDoc.subject.toUpperCase())}</span>
          <span class="badge ${selectedDoc.processingStatus === 'completed' ? 'done' : 'warn'}">${esc(selectedDoc.processingStatus.toUpperCase())}</span>
        </div>
        <h2 class="h2" style="margin-top:8px;">${esc(selectedDoc.documentTitle)}</h2>
        ${isTe && selectedDoc.documentTitleTe ? `<div class="scheme-rate">${esc(selectedDoc.documentTitleTe)}</div>` : ''}
        <div class="field-line"><strong>File:</strong> <code>${esc(selectedDoc.filename)}</code> (${selectedDoc.sizeMB} MB · ${selectedDoc.pageCount} pages)</div>
        <div class="field-line"><strong>Version / Date:</strong> ${esc(selectedDoc.versionOrDate)}</div>
        <div class="field-line"><strong>Incremental Progress:</strong> ${selectedDoc.chunksCompleted}/${selectedDoc.totalChunks} chunks saved · Next page: ${selectedDoc.nextPage > selectedDoc.pageCount ? 'Completed' : 'p.' + selectedDoc.nextPage}</div>
        <div class="lib-toolbar">
          <a class="pill" style="text-decoration:none; background:var(--warn-bg); border-color:var(--warn-border); color:var(--warn-text);" href="${esc(pdfHref(selectedDoc.filename, 1, selectedDoc.officialUrl))}" target="_blank" rel="noopener noreferrer">
            ${esc(isLocalStaticPdfAvailable() ? 'View Original PDF ↗' : 'Official Portal ↗')}
          </a>
          <a class="pill" style="text-decoration:none;" href="${esc(selectedDoc.officialUrl)}" target="_blank" rel="noopener noreferrer">
            Official indiapost.gov.in ↗
          </a>
        </div>
      </article>

      ${
        chapIndex
          ? `
            <div class="section-head"><h3 class="h2">Chapter Index</h3></div>
            ${chapIndex.chapters
              .map(
                (ch) => `
                <article class="card">
                  <div class="row-between">
                    <span class="topic-area">CHAPTER ${ch.chapterOrder} · PDF PP. ${esc(ch.pdfPages)}</span>
                    <span class="badge ${reviewBadgeClass(ch.reviewStatus)}">${esc(ch.reviewStatus)}</span>
                  </div>
                  <h4 class="topic-title" style="margin-top:6px;">${esc(ch.chapterTitle)}</h4>
                  <div class="field-line">${ch.sectionCount} extracted sections</div>
                  <button type="button" class="pill active" style="margin-top:8px;" data-lib-open-chunk="${esc(selectedDoc.docId)}:${ch.chunkIndexes[0] || 1}">
                    Read Chapter (Chunk ${ch.chunkIndexes[0] || 1}) →
                  </button>
                </article>
              `
              )
              .join('')}
          `
          : ''
      }

      <div class="section-head"><h3 class="h2">Processed Chunks (5–10 Page Batches)</h3></div>
      ${
        ranges.length === 0
          ? `<div class="notice warn">
               <div class="notice-label">QUEUED FOR INCREMENTAL CHUNK EXTRACTION</div>
               <div class="notice-body">
                 This PDF (${selectedDoc.pageCount} pages) is registered in <code>pdfs/manifest.json</code> and not yet chunked into the local study DB.
                 Run <code>python scripts/process_pdf_chunk.py --doc ${esc(selectedDoc.docId)} --chunk-pages 8 --max-chunks 2</code> to extract incrementally without exceeding context.
               </div>
             </div>`
          : ranges
              .map((rg) => {
                const cKey = `${selectedDoc.docId}--chunk-${String(rg.chunkIndex).padStart(4, '0')}`;
                const done = libCompleted.includes(cKey);
                return `
                  <article class="card row-between">
                    <div>
                      <div class="topic-area">CHUNK ${rg.chunkIndex} · PDF PP. ${rg.startPage}–${rg.endPage}</div>
                      <div class="topic-title">${rg.sectionCount ? `${rg.sectionCount} Sections · ` : ''}${esc(rg.reviewStatus)}</div>
                    </div>
                    <button type="button" class="pill ${done ? '' : 'active'}" data-lib-open-chunk="${esc(selectedDoc.docId)}:${rg.chunkIndex}">
                      ${done ? '✓ Read Again' : 'Open Chunk →'}
                    </button>
                  </article>
                `;
              })
              .join('')
      }
    `;
  }

  // ------------------------------------------------------------------
  // VIEW 1: STUDY LIBRARY SHELF + MANIFEST QUEUE
  // ------------------------------------------------------------------
  const subjects = ['all', ...Array.from(new Set(PDF_MANIFEST.files.map((f) => f.subject)))];
  const filterMode = state.libraryFilter || 'all';
  const subjectFilter = state.librarySubject || 'all';

  const items = PDF_MANIFEST.files.filter((f) => {
    if (subjectFilter !== 'all' && f.subject !== subjectFilter) return false;
    if (filterMode === 'ready' && f.chunksCompleted === 0) return false;
    if (filterMode === 'pending' && f.processingStatus !== 'pending') return false;
    if (filterMode === 'bookmarks' && !libBookmarks.some((b) => b.startsWith(f.docId))) return false;
    if (!q) return true;
    const chapIndex = COMPLETED_CHAPTER_INDEXES[f.docId];
    const chapTxt = chapIndex ? chapIndex.chapters.map((c) => c.chapterTitle).join(' ') : '';
    return [f.documentTitle, f.documentTitleTe || '', f.filename, f.subject, f.versionOrDate, chapTxt]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });

  return `
    <div class="section-head">
      <div class="eyebrow">${esc(copy.library?.eyebrow || 'STUDY LIBRARY')}</div>
      <h2 class="h2">${esc(copy.library?.title || 'Study Library')}</h2>
      <p class="subtitle">${esc(copy.library?.detail || '')}</p>
    </div>

    <div class="notice warn">
      <div class="notice-label">${esc(copy.library?.disclaimerLabel || 'STUDY AID ONLY')}</div>
      <div class="notice-body">${esc(copy.library?.disclaimerText || '')}</div>
    </div>

    <div class="stats-row" style="margin-bottom:12px;">
      <div class="stat">
        <div class="stat-value">${PDF_MANIFEST.totalFiles}</div>
        <div class="stat-label">SOURCE PDFs</div>
      </div>
      <div class="stat">
        <div class="stat-value">${PDF_MANIFEST.totalPages}</div>
        <div class="stat-label">TOTAL PAGES</div>
      </div>
      <div class="stat">
        <div class="stat-value">${(PDF_MANIFEST.statusCounts.completed || 0) + (PDF_MANIFEST.statusCounts.paused || 0) + (PDF_MANIFEST.statusCounts.ocr_required || 0)}</div>
        <div class="stat-label">INGESTED BOOKS</div>
      </div>
      <div class="stat">
        <div class="stat-value">${PDF_MANIFEST.statusCounts.pending}</div>
        <div class="stat-label">IN PYQ BANK</div>
      </div>
    </div>

    <input
      id="library-search"
      type="search"
      class="search-input"
      value="${esc(state.libraryQuery || '')}"
      placeholder="${esc(copy.library?.searchPlaceholder || 'Search PDFs…')}"
      aria-label="Search Study Library"
    />

    <div class="pill-row">
      <button type="button" class="pill ${filterMode === 'all' ? 'active' : ''}" data-lib-filter="all">All (${PDF_MANIFEST.totalFiles})</button>
      <button type="button" class="pill ${filterMode === 'ready' ? 'active' : ''}" data-lib-filter="ready">Readable Sources (${(PDF_MANIFEST.statusCounts.completed || 0) + (PDF_MANIFEST.statusCounts.paused || 0) + (PDF_MANIFEST.statusCounts.ocr_required || 0)})</button>
      <button type="button" class="pill ${filterMode === 'pending' ? 'active' : ''}" data-lib-filter="pending">PYQ Booklet (${PDF_MANIFEST.statusCounts.pending})</button>
      <button type="button" class="pill ${filterMode === 'bookmarks' ? 'active' : ''}" data-lib-filter="bookmarks">Bookmarks</button>
    </div>

    <div class="pill-row">
      ${subjects
        .slice(0, 6)
        .map(
          (sub) => `
          <button type="button" class="pill ${subjectFilter === sub ? 'active' : ''}" data-lib-subj="${esc(sub)}">
            ${sub === 'all' ? (isTe ? 'అన్ని అంశాలు' : 'All Subjects') : esc(sub)}
          </button>
        `
        )
        .join('')}
    </div>

    ${items
      .map((f) => {
        const isReady = f.chunksCompleted > 0;
        return `
          <article class="card">
            <div class="row-between">
              <span class="topic-area">${esc(f.subject.toUpperCase())} · ${f.pageCount} PP. (${f.sizeMB} MB)</span>
              <span class="badge ${f.processingStatus === 'completed' ? 'done' : 'warn'}">${esc(f.processingStatus.toUpperCase())}</span>
            </div>
            <h3 class="topic-title" style="margin-top:6px;">${esc(f.documentTitle)}</h3>
            ${isTe && f.documentTitleTe ? `<div class="scheme-rate">${esc(f.documentTitleTe)}</div>` : ''}
            <div class="field-line">${esc(f.versionOrDate)} · <code>${esc(f.filename)}</code></div>
            <div class="field-line" style="color:var(--primary); font-weight:700;">
              ${
                isReady
                  ? `Saved ${f.chunksCompleted}/${f.totalChunks} chunks (next: ${f.nextPage > f.pageCount ? 'Completed' : 'p.' + f.nextPage})`
                  : `Queued in manifest (est. ${f.totalChunks} chunks × ${f.chunkSize} pages)`
              }
            </div>
            <div class="lib-toolbar">
              <button type="button" class="pill active" data-lib-open-doc="${esc(f.docId)}">
                ${isReady ? 'Open Study Book →' : 'Inspect Outline & Queue →'}
              </button>
              <a class="pill" style="text-decoration:none;" href="${esc(pdfHref(f.filename, 1, f.officialUrl))}" target="_blank" rel="noopener noreferrer">
                ${esc(isLocalStaticPdfAvailable() ? 'View Original PDF ↗' : 'Official Portal ↗')}
              </a>
            </div>
          </article>
        `;
      })
      .join('')}
  `;
}
