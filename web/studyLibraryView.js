import { DIGITAL_CATALOG } from '../src/data/digitalLibrary/catalog.js';
import { groupPagesByConcept } from '../src/data/digitalLibrary/conceptSections.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function reviewBadgeClass(status) {
  if (status === 'Verified from PDF' || status === 'Verified from source' || status === 'available') return 'done';
  if (status === 'OCR review required' || status === 'ocr_required') return 'danger';
  return 'warn';
}

function makeMatchSnippet(text, qLower, maxLen = 220) {
  const src = String(text || '');
  const idx = src.toLowerCase().indexOf(qLower);
  if (idx === -1) return src.slice(0, maxLen);
  const start = Math.max(0, idx - 60);
  const end = Math.min(src.length, idx + maxLen - 60);
  return (start > 0 ? '...' : '') + src.slice(start, end).trim() + (end < src.length ? '...' : '');
}

function getOriginalPdfHref(filename, pageNum = 1) {
  return `./pdfs/${encodeURIComponent(String(filename || ''))}#page=${Math.max(1, Number(pageNum) || 1)}`;
}

function getOriginalPdfFileHref(filename) {
  return `./pdfs/${encodeURIComponent(String(filename || ''))}`;
}

function renderFormattedPageText(text) {
  const paras = String(text || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (paras.length === 0) return '<p>(Blank page)</p>';
  return paras
    .map((p) => {
      const isHeadingLike = p.length < 100 && (/^(CHAPTER|Chapter|Rule\s+\d+|APPENDIX|SB\s*Order|SCHEDULE|\d+(\.\d+)+\s)/i.test(p) || p === p.toUpperCase());
      return isHeadingLike
        ? `<p class="ndli-para-heading">${esc(p)}</p>`
        : `<p class="ndli-para">${esc(p)}</p>`;
    })
    .join('');
}

export function renderStudyLibrary(state, copy) {
  const isTe = state.prefs.lang === 'te';
  const libBookmarks = state.progress.libraryBookmarks || [];
  const libReadPages = state.progress.completedLibraryChunks || [];

  const selectedBookMeta = state.libraryDocId
    ? DIGITAL_CATALOG.books.find((b) => b.docId === state.libraryDocId) || null
    : null;
  const loadedBook = state.loadedBook?.meta?.docId === selectedBookMeta?.docId ? state.loadedBook : null;
  const conceptSections = loadedBook ? groupPagesByConcept(loadedBook.pages) : [];
  const selectedConcept = conceptSections.find((section) => section.id === state.libraryConceptId) || null;

  if (selectedBookMeta && selectedConcept) {
    return `
      <div style="margin-bottom:10px;">
        <button type="button" class="pill" data-lib-close-concept="1">← ${isTe ? 'భావనల వారీ విషయసూచిక' : 'Concept-wise Contents'}</button>
      </div>
      <article class="card lib-book-cover">
        <div class="topic-area">${isTe ? 'భావనల వారీ పాఠ్యం' : 'CONCEPT-WISE TEXT'} · ${isTe ? 'పేజీలు' : 'PAGES'} ${selectedConcept.startPage}–${selectedConcept.endPage}</div>
        <h2 class="h2" style="margin-top:8px;">${esc(selectedConcept.title)}</h2>
        <p class="field-line">${selectedConcept.pages.length} ${isTe ? 'మూల PDF పేజీలు; అసలు పాఠ్యం, సమీక్ష గుర్తులు అలాగే ఉంటాయి.' : 'source PDF page(s); original wording and review flags are retained.'}</p>
        <a class="pill active" style="text-decoration:none;" href="${esc(getOriginalPdfHref(selectedBookMeta.filename, selectedConcept.startPage))}" target="_blank" rel="noopener noreferrer">
          ${isTe ? 'మూల PDF తెరవండి · పేజీ' : 'Open source PDF at page'} ${selectedConcept.startPage} ↗
        </a>
      </article>
      ${selectedConcept.pages
        .map(
          (page) => `
            <article class="card">
              <div class="row-between">
                <div class="topic-area">${isTe ? 'PDF పేజీ' : 'PDF PAGE'} ${page.page} · ${esc(page.reviewStatus)}</div>
                <a class="pill" style="text-decoration:none;" href="${esc(getOriginalPdfHref(selectedBookMeta.filename, page.page))}" target="_blank" rel="noopener noreferrer">
                  ${isTe ? 'మూల PDF పేజీ' : 'Source PDF p.'}${page.page} ↗
                </a>
              </div>
              <h3 class="topic-title" style="margin-top:6px;">${esc(page.heading)}</h3>
              ${renderFormattedPageText(page.text)}
            </article>
          `
        )
        .join('')}
    `;
  }

  // ------------------------------------------------------------------
  // VIEW 3: NDLI FULL-BOOK PAGE READER & IN-BOOK FULL-TEXT SEARCH
  // ------------------------------------------------------------------
  if (selectedBookMeta && state.libraryPage) {
    const book = loadedBook;
    const totalPages = book ? book.pages.length : selectedBookMeta.totalPages || 1;
    const curPageNum = Math.min(totalPages, Math.max(1, Number(state.libraryPage) || 1));
    const pageObj = book ? book.pages[curPageNum - 1] : null;
    const pageKey = `${selectedBookMeta.docId}--p${curPageNum}`;
    const isRead = libReadPages.includes(pageKey);
    const isBookmarked = libBookmarks.includes(pageKey);
    const pct = totalPages > 0 ? Math.round((curPageNum / totalPages) * 100) : 0;

    const inBookQ = (state.libraryBookSearch || '').trim().toLowerCase();
    const searchHits = [];
    if (book && inBookQ) {
      for (const pg of book.pages) {
        const hay = `${pg.chapter || ''} ${pg.heading || ''} ${pg.text || ''}`.toLowerCase();
        if (hay.includes(inBookQ)) {
          searchHits.push({
            page: pg.page,
            heading: pg.heading,
            chapter: pg.chapter,
            snippet: makeMatchSnippet(pg.text, inBookQ),
          });
        }
      }
    }

    return `
      <div class="lib-nav-bar">
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          <button type="button" class="pill" data-lib-close-reader="1">← ${isTe ? 'విషయసూచిక (ToC)' : 'Book Info & Contents'}</button>
          <button type="button" class="pill" data-lib-close-doc="1">${isTe ? 'లైబ్రరీకి' : 'All Books'}</button>
        </div>
        <div class="lib-scale-bar" aria-label="Text size controls">
          <button type="button" class="pill ${state.prefs.fontScale === 'normal' ? 'active' : ''}" data-set-scale="normal">A</button>
          <button type="button" class="pill ${state.prefs.fontScale === 'large' ? 'active' : ''}" data-set-scale="large">A+</button>
          <button type="button" class="pill ${state.prefs.fontScale === 'xlarge' ? 'active' : ''}" data-set-scale="xlarge">A++</button>
        </div>
      </div>

      <article class="card lib-book-cover">
        <div class="row-between">
          <span class="topic-area">${esc(selectedBookMeta.itemType.toUpperCase())} · ${esc(selectedBookMeta.subject.toUpperCase())}</span>
          <span class="badge done">Page ${curPageNum} of ${totalPages}</span>
        </div>
        <h2 class="h2" style="margin-top:8px;">${esc(selectedBookMeta.title)}</h2>
        <div class="field-line">${esc(selectedBookMeta.creator)} · ${esc(selectedBookMeta.editionOrDate)}</div>
        <div class="lib-progress-track" aria-label="Book reading progress">
          <div class="lib-progress-fill" style="width:${pct}%"></div>
        </div>
        <div class="lib-toolbar" style="align-items:center;">
          <button type="button" class="pill ${isRead ? 'active' : ''}" data-lib-mark-read="${esc(pageKey)}">
            ${isRead ? '✓ Page Marked Read' : 'Mark Page Read'}
          </button>
          <button type="button" class="pill ${isBookmarked ? 'active' : ''}" data-lib-bookmark="${esc(pageKey)}">
            ${isBookmarked ? '★ Bookmarked Page' : '☆ Bookmark Page'}
          </button>
          <button type="button" class="pill ${state.libraryPdfOpen ? 'active' : ''}" data-lib-toggle-pdf="1">
            ${state.libraryPdfOpen ? 'Hide Original PDF ▲' : '📄 View Original PDF'}
          </button>
          <a class="pill" style="text-decoration:none;" href="${esc(getOriginalPdfHref(selectedBookMeta.filename, curPageNum))}" target="_blank" rel="noopener noreferrer">
            Open PDF ↗
          </a>
          <div style="display:flex; align-items:center; gap:6px; margin-left:auto;">
            <input
              id="lib-goto-page"
              type="number"
              min="1"
              max="${totalPages}"
              value="${curPageNum}"
              aria-label="Go to page number"
              class="filter-select"
              style="width:86px; min-height:36px; padding:4px 8px;"
            />
            <button type="button" class="pill active" data-lib-goto="${esc(selectedBookMeta.docId)}">Go to Page</button>
          </div>
        </div>
      </article>

      <div style="display:flex; gap:8px; margin-bottom:12px;">
        <input
          id="lib-book-search"
          type="search"
          class="search-input"
          style="flex:1; margin-bottom:0;"
          value="${esc(state.libraryBookSearch || '')}"
          placeholder="Search inside all ${totalPages} pages of this digital book…"
          aria-label="Search inside current book"
        />
        ${inBookQ ? '<button type="button" class="pill" data-lib-clear-book-search="1">Clear</button>' : ''}
      </div>

      ${
        state.libraryPdfOpen
          ? `
            <article class="pdf-viewer-card">
              <div class="row-between">
                <div>
                  <div class="topic-area">ORIGINAL UPLOADED PDF · ${esc(selectedBookMeta.sizeMB)} MB · PAGE ${curPageNum}</div>
                  <div class="topic-title" style="margin-top:2px;">${esc(selectedBookMeta.title)}</div>
                </div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <a class="pill active" style="text-decoration:none;" href="${esc(getOriginalPdfHref(selectedBookMeta.filename, curPageNum))}" target="_blank" rel="noopener noreferrer">
                    Open Fullscreen PDF ↗
                  </a>
                  <button type="button" class="pill" data-lib-toggle-pdf="1">Hide PDF ✕</button>
                </div>
              </div>
              <iframe
                id="lib-pdf-iframe"
                class="pdf-embed-frame"
                src="${esc(getOriginalPdfHref(selectedBookMeta.filename, curPageNum))}"
                title="${esc(selectedBookMeta.title)} (Original PDF)"
              ></iframe>
              <p class="field-line" style="margin-top:8px; margin-bottom:0;">
                Source PDF: <code>pdfs/${esc(selectedBookMeta.filename)}</code>. If your mobile browser does not render inline PDF frames, tap <strong>Open Fullscreen PDF ↗</strong>.
              </p>
            </article>
          `
          : ''
      }

      ${
        state.loadingBook
          ? '<article class="card"><p class="field-line">Loading complete digital book into memory…</p></article>'
          : inBookQ
            ? `
              <article class="card">
                <div class="topic-area">FULL-BOOK SEARCH RESULTS (${searchHits.length} MATCHING PAGES)</div>
                ${
                  searchHits.length === 0
                    ? '<p class="field-line">No pages inside this book matched your query.</p>'
                    : searchHits
                        .slice(0, 60)
                        .map(
                          (hit) => `
                          <div style="padding:10px 0; border-bottom:1px solid var(--border);">
                            <div class="row-between">
                              <span class="topic-area">PAGE ${hit.page} · ${esc(hit.chapter)}</span>
                              <button type="button" class="pill active" data-lib-open-page="${esc(selectedBookMeta.docId)}:${hit.page}">Open Page ${hit.page} →</button>
                            </div>
                            <div class="topic-title" style="margin-top:4px;">${esc(hit.heading)}</div>
                            <p class="field-line" style="margin-top:4px;">${esc(hit.snippet)}</p>
                          </div>
                        `
                        )
                        .join('')
                }
              </article>
            `
            : pageObj
              ? `
                <article class="card lib-page-card">
                  <div class="row-between">
                    <span class="topic-area">PAGE ${pageObj.page} OF ${totalPages} · ${esc(pageObj.chapter)}</span>
                    <span class="badge ${reviewBadgeClass(pageObj.reviewStatus)}">${esc(pageObj.reviewStatus)}</span>
                  </div>
                  <h3 class="lib-sec-title" style="margin-top:8px;">${esc(pageObj.heading)}</h3>
                  <div class="field-line" style="margin-top:2px;">
                    ${pageObj.printedPage ? `${esc(pageObj.printedPage)} · ` : ''}Handle: <code>${esc(selectedBookMeta.ndliHandle)}</code>
                  </div>
                  ${
                    pageObj.reviewNote
                      ? `<div class="notice ${pageObj.isOcr ? 'danger' : 'warn'}" style="margin:10px 0;">
                           <div class="notice-body">${esc(pageObj.reviewNote)}</div>
                         </div>`
                      : ''
                  }
                  <div class="ndli-reader-body">${renderFormattedPageText(pageObj.text)}</div>
                  <div class="lib-sec-footer">
                    <span class="field-line" style="margin:0;">Source: ${esc(selectedBookMeta.title)} (Page ${pageObj.page})</span>
                    <a class="link-btn" style="margin:0;" href="${esc(selectedBookMeta.officialUrl)}" target="_blank" rel="noopener noreferrer">
                      indiapost.gov.in ↗
                    </a>
                  </div>
                </article>
              `
              : '<article class="card"><p class="field-line">Select a page to read.</p></article>'
      }

      <div class="lib-pager">
        <button type="button" class="btn btn-secondary" ${curPageNum <= 1 ? 'disabled' : ''} data-lib-open-page="${esc(selectedBookMeta.docId)}:${Math.max(1, curPageNum - 1)}">
          ← Page ${Math.max(1, curPageNum - 1)}
        </button>
        <button type="button" class="btn btn-primary" ${curPageNum >= totalPages ? 'disabled' : ''} data-lib-open-page="${esc(selectedBookMeta.docId)}:${Math.min(totalPages, curPageNum + 1)}">
          Page ${Math.min(totalPages, curPageNum + 1)} →
        </button>
      </div>
    `;
  }

  // ------------------------------------------------------------------
  // VIEW 2: NDLI BIBLIOGRAPHIC RECORD & TABLE OF CONTENTS
  // ------------------------------------------------------------------
  if (selectedBookMeta) {
    const toc = selectedBookMeta.toc || [];
    return `
      <div style="margin-bottom:10px;">
        <button type="button" class="pill" data-lib-close-doc="1">← ${isTe ? 'డిజిటల్ లైబ్రరీకి వెనుకకు' : 'Back to Digital Library'}</button>
      </div>

      <article class="card lib-book-cover">
        <div class="row-between">
          <span class="topic-area">NDLI DIGITAL RECORD · ${esc(selectedBookMeta.itemType.toUpperCase())}</span>
          <span class="badge ${reviewBadgeClass(selectedBookMeta.status)}">${
            selectedBookMeta.status === 'ocr_required' ? 'OCR REVIEW REQUIRED' : 'FULL TEXT READABLE'
          }</span>
        </div>
        <h2 class="h2" style="margin-top:8px;">${esc(selectedBookMeta.title)}</h2>
        ${isTe && selectedBookMeta.titleTe ? `<div class="scheme-rate">${esc(selectedBookMeta.titleTe)}</div>` : ''}
        <p class="field-line">${esc(selectedBookMeta.abstract)}</p>

        <div class="ndli-meta-grid">
          <div><strong>Authority / Creator:</strong> ${esc(selectedBookMeta.creator)}</div>
          <div><strong>Publisher / Source:</strong> ${esc(selectedBookMeta.publisher)}</div>
          <div><strong>Subject / Discipline:</strong> ${esc(selectedBookMeta.subject)}</div>
          <div><strong>Edition / Date:</strong> ${esc(selectedBookMeta.editionOrDate)}</div>
          <div><strong>Language:</strong> ${esc(selectedBookMeta.language)}</div>
          <div><strong>Target Level:</strong> ${esc(selectedBookMeta.learningLevel)}</div>
          <div><strong>Page Extent:</strong> ${selectedBookMeta.totalPages} pages (${selectedBookMeta.readablePages} readable${selectedBookMeta.ocrPages ? `, ${selectedBookMeta.ocrPages} OCR-flagged` : ''})</div>
          <div><strong>Identifier:</strong> <code>${esc(selectedBookMeta.ndliHandle)}</code></div>
          <div><strong>Access Rights:</strong> ${esc(selectedBookMeta.rightsAccess)}</div>
        </div>

        ${
          selectedBookMeta.ocrPages > 0
            ? `<div class="notice warn" style="margin:10px 0 0;">
                 <div class="notice-body">OCR review required on ${selectedBookMeta.ocrPages} scanned page(s): ${esc(selectedBookMeta.ocrRanges)}</div>
               </div>`
            : ''
        }

        <div class="lib-toolbar">
          <button type="button" class="btn btn-primary" data-lib-open-page="${esc(selectedBookMeta.docId)}:1">
            Read Digital Book (Page 1 of ${selectedBookMeta.totalPages}) →
          </button>
          <button type="button" class="pill active" data-lib-open-pdf="${esc(selectedBookMeta.docId)}:1">
            📄 View Original PDF (${esc(selectedBookMeta.sizeMB)} MB)
          </button>
          <a class="pill" style="text-decoration:none;" href="${esc(getOriginalPdfFileHref(selectedBookMeta.filename))}" target="_blank" rel="noopener noreferrer">
            Open / Download PDF ↗
          </a>
          <a class="pill" style="text-decoration:none;" href="${esc(selectedBookMeta.officialUrl)}" target="_blank" rel="noopener noreferrer">
            Official India Post Portal ↗
          </a>
        </div>
      </article>

      <div class="section-head"><h3 class="h2">${isTe ? 'భావనల వారీ పాఠ్యం' : 'Concept-wise Text'} (${conceptSections.length})</h3></div>
      ${
        state.loadingBook
          ? `<article class="card"><p class="field-line">${isTe ? 'భావనల వారీ పాఠ్యాన్ని లోడ్ చేస్తోంది…' : 'Loading extracted text concepts…'}</p></article>`
          : conceptSections.length
            ? conceptSections
                .map(
                  (section) => `
                    <article class="card row-between">
                      <div style="flex:1; padding-right:10px;">
                        <div class="topic-area">${isTe ? 'PDF పేజీలు' : 'PDF PAGES'} ${section.startPage}–${section.endPage} · ${section.pages.length} ${isTe ? 'పేజీలు' : 'PAGE(S)'}</div>
                        <div class="topic-title" style="margin-top:4px;">${esc(section.title)}</div>
                      </div>
                      <button type="button" class="pill active" data-lib-open-concept="${esc(section.id)}">
                        ${isTe ? 'భావన పాఠ్యం చదవండి →' : 'Read concept text →'}
                      </button>
                    </article>
                  `
                )
                .join('')
            : `<article class="card"><p class="field-line">${isTe ? 'ఈ PDF కోసం పాఠ్య భావనలు అందుబాటులో లేవు.' : 'Extracted concept text is not available for this PDF.'}</p></article>`
      }

      <div class="section-head"><h3 class="h2">Table of Contents (${toc.length} Sections)</h3></div>
      ${toc
        .map(
          (ch) => `
          <article class="card row-between">
            <div style="flex:1; padding-right:10px;">
              <div class="topic-area">CHAPTER / SECTION ${ch.order} · PAGES ${ch.startPage}–${ch.endPage}</div>
              <div class="topic-title" style="margin-top:4px;">${esc(ch.title)}</div>
            </div>
            <button type="button" class="pill active" data-lib-open-page="${esc(selectedBookMeta.docId)}:${ch.startPage}">
              Open p.${ch.startPage} →
            </button>
          </article>
        `
        )
        .join('')}
    `;
  }

  // ------------------------------------------------------------------
  // VIEW 1: NDLI FACETED DIGITAL LIBRARY CATALOG
  // ------------------------------------------------------------------
  const q = (state.libraryQuery || '').trim().toLowerCase();
  const fSubject = state.libFacetSubject || 'all';
  const fType = state.libFacetType || 'all';
  const fLevel = state.libFacetLevel || 'all';
  const fLang = state.libFacetLang || 'all';
  const filterMode = state.libraryFilter || 'all';

  const facets = DIGITAL_CATALOG.facets || {};

  const filteredBooks = DIGITAL_CATALOG.books.filter((b) => {
    if (fSubject !== 'all' && b.subject !== fSubject) return false;
    if (fType !== 'all' && b.itemType !== fType) return false;
    if (fLevel !== 'all' && b.learningLevel !== fLevel) return false;
    if (fLang !== 'all' && b.language !== fLang) return false;
    if (filterMode === 'sborder' && !(b.docId.startsWith('sb-') || b.itemType === 'SB Orders Compendium')) return false;
    if (filterMode === 'readable' && b.status === 'ocr_required') return false;
    if (filterMode === 'ocr' && b.ocrPages === 0) return false;
    if (filterMode === 'bookmarks' && !libBookmarks.some((bm) => bm.startsWith(`${b.docId}--`))) return false;
    if (!q) return true;
    const tocText = (b.toc || []).map((t) => t.title).join(' ');
    return [b.title, b.titleTe || '', b.creator, b.subject, b.itemType, b.editionOrDate, b.abstract, tocText]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });

  const activeBreadcrumbs = [];
  if (fSubject !== 'all') activeBreadcrumbs.push(`Subject: ${fSubject}`);
  if (fType !== 'all') activeBreadcrumbs.push(`Type: ${fType}`);
  if (fLevel !== 'all') activeBreadcrumbs.push(`Level: ${fLevel}`);
  if (fLang !== 'all') activeBreadcrumbs.push(`Language: ${fLang}`);

  return `
    <div class="section-head">
      <div class="eyebrow">${esc(copy.library?.eyebrow || 'NDLI-STYLE DIGITAL REPOSITORY')}</div>
      <h2 class="h2">${esc(copy.library?.title || 'Digital Book Library')}</h2>
      <p class="subtitle">${esc(copy.library?.detail || '')}</p>
    </div>

    <div class="notice warn">
      <div class="notice-label">${esc(copy.library?.disclaimerLabel || 'DIGITAL STUDY ARCHIVE')}</div>
      <div class="notice-body">${esc(copy.library?.disclaimerText || '')} Reference model: <code>ndl.gov.in</code> (Dublin Core metadata, faceted discovery &amp; direct page/ToC reading).</div>
    </div>

    <div class="stats-row" style="margin-bottom:14px;">
      <div class="stat">
        <div class="stat-value">${DIGITAL_CATALOG.totalBooks}</div>
        <div class="stat-label">DIGITAL BOOKS</div>
      </div>
      <div class="stat">
        <div class="stat-value">${DIGITAL_CATALOG.totalPages}</div>
        <div class="stat-label">TOTAL PAGES</div>
      </div>
      <div class="stat">
        <div class="stat-value">${DIGITAL_CATALOG.totalReadablePages}</div>
        <div class="stat-label">READABLE PAGES</div>
      </div>
      <div class="stat">
        <div class="stat-value">${DIGITAL_CATALOG.totalOcrPages}</div>
        <div class="stat-label">OCR FLAGGED</div>
      </div>
    </div>

    <input
      id="library-search"
      type="search"
      class="search-input"
      value="${esc(state.libraryQuery || '')}"
      placeholder="${esc(copy.library?.searchPlaceholder || 'Search digital books…')}"
      aria-label="Search Digital Book Catalog"
    />

    <div class="ndli-facets-grid">
      <select id="lib-facet-subject" class="filter-select" aria-label="Filter by Subject">
        <option value="all" ${fSubject === 'all' ? 'selected' : ''}>All Subjects (${(facets.subjects || []).length})</option>
        ${(facets.subjects || []).map((s) => `<option value="${esc(s)}" ${fSubject === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}
      </select>
      <select id="lib-facet-type" class="filter-select" aria-label="Filter by Item Type">
        <option value="all" ${fType === 'all' ? 'selected' : ''}>All Item Types (${(facets.itemTypes || []).length})</option>
        ${(facets.itemTypes || []).map((t) => `<option value="${esc(t)}" ${fType === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
      </select>
      <select id="lib-facet-level" class="filter-select" aria-label="Filter by Learning Level">
        <option value="all" ${fLevel === 'all' ? 'selected' : ''}>All Staff Levels</option>
        ${(facets.learningLevels || []).map((l) => `<option value="${esc(l)}" ${fLevel === l ? 'selected' : ''}>${esc(l)}</option>`).join('')}
      </select>
      <select id="lib-facet-lang" class="filter-select" aria-label="Filter by Language">
        <option value="all" ${fLang === 'all' ? 'selected' : ''}>All Languages</option>
        ${(facets.languages || []).map((l) => `<option value="${esc(l)}" ${fLang === l ? 'selected' : ''}>${esc(l)}</option>`).join('')}
      </select>
    </div>

    <div class="pill-row">
      <button type="button" class="pill ${filterMode === 'all' ? 'active' : ''}" data-lib-filter="all">All Books (${DIGITAL_CATALOG.totalBooks})</button>
      <button type="button" class="pill ${filterMode === 'sborder' ? 'active' : ''}" data-lib-filter="sborder">SB Orders &amp; Circulars PDFs (5)</button>
      <button type="button" class="pill ${filterMode === 'readable' ? 'active' : ''}" data-lib-filter="readable">Full-Text Readable (29)</button>
      <button type="button" class="pill ${filterMode === 'ocr' ? 'active' : ''}" data-lib-filter="ocr">Contains Scanned Pages</button>
      <button type="button" class="pill ${filterMode === 'bookmarks' ? 'active' : ''}" data-lib-filter="bookmarks">Bookmarked Pages</button>
      ${activeBreadcrumbs.length || q || filterMode !== 'all' ? '<button type="button" class="pill" data-lib-reset-facets="1">Clear Filters ✕</button>' : ''}
    </div>

    ${
      activeBreadcrumbs.length
        ? `<div class="field-line" style="margin-bottom:10px;"><strong>Active Facets:</strong> ${activeBreadcrumbs.map((b) => `<span class="badge done">${esc(b)}</span>`).join(' ')}</div>`
        : ''
    }

    ${
      filteredBooks.length === 0
        ? '<article class="card"><p class="field-line">No digital books match your active search or facets.</p></article>'
        : filteredBooks
            .map(
              (b) => `
              <article class="card">
                <div class="row-between">
                  <span class="topic-area">${esc(b.itemType.toUpperCase())} · ${esc(b.subject.toUpperCase())} · ${b.totalPages} PP.</span>
                  <span class="badge ${reviewBadgeClass(b.status)}">${
                    b.status === 'ocr_required' ? 'OCR REVIEW NEEDED' : `${b.readablePages}/${b.totalPages} PP. TEXT`
                  }</span>
                </div>
                <h3 class="topic-title" style="margin-top:8px;">${esc(b.title)}</h3>
                ${isTe && b.titleTe ? `<div class="scheme-rate">${esc(b.titleTe)}</div>` : ''}
                <div class="field-line"><strong>Authority:</strong> ${esc(b.creator)} · <strong>Edition:</strong> ${esc(b.editionOrDate)}</div>
                <div class="field-line"><strong>Level:</strong> ${esc(b.learningLevel)} · <strong>Language:</strong> ${esc(b.language)}</div>
                <p class="field-line">${esc(b.abstract)}</p>
                <div class="lib-toolbar">
                  <button type="button" class="btn btn-primary" style="min-height:40px; padding:8px 14px;" data-lib-open-page="${esc(b.docId)}:1">
                    Open Digital Book →
                  </button>
                  <button type="button" class="pill active" data-lib-open-pdf="${esc(b.docId)}:1">
                    📄 View Original PDF (${esc(b.sizeMB)} MB)
                  </button>
                  <button type="button" class="pill" data-lib-open-doc="${esc(b.docId)}">
                    Catalog Metadata &amp; Contents (${b.tocCount})
                  </button>
                </div>
              </article>
            `
            )
            .join('')
    }
  `;
}
