import { DIGITAL_CATALOG } from '../src/data/digitalLibrary/catalog.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getPdfHref(filename, page = 1) {
  return `./pdfs/${encodeURIComponent(String(filename || ''))}#page=${Math.max(1, Number(page) || 1)}`;
}

export function getPdfReaderTarget(state) {
  if (!state.libraryPdfOpen || !state.libraryDocId) return null;
  const selectedBook = DIGITAL_CATALOG.books.find((book) => book.docId === state.libraryDocId) || null;
  if (!selectedBook) return null;
  const page = Math.max(1, Math.min(selectedBook.totalPages, Number(state.libraryPage) || 1));
  return {
    docId: selectedBook.docId,
    url: `./pdfs/${encodeURIComponent(String(selectedBook.filename || ''))}`,
    page,
    zoom: Number(state.libraryPdfZoom || 1),
    showTextLayer: Boolean(state.libraryPdfTextOpen),
  };
}

export function renderStudyLibrary(state, copy) {
  const isTe = state.prefs.lang === 'te';
  const libBookmarks = state.progress.libraryBookmarks || [];
  const libReadPages = state.progress.completedLibraryChunks || [];
  const selectedBook = state.libraryDocId
    ? DIGITAL_CATALOG.books.find((book) => book.docId === state.libraryDocId) || null
    : null;

  if (state.libraryPdfOpen && selectedBook) {
    const page = Math.max(1, Math.min(selectedBook.totalPages, Number(state.libraryPage) || 1));
    const pageKey = `${selectedBook.docId}--p${page}`;
    const pdfSrc = getPdfHref(selectedBook.filename, page);
    const zoomPct = Math.round((Number(state.libraryPdfZoom || 1)) * 100);
    return `
      <section class="pdf-reader" aria-label="PDF study reader">
        <header class="pdf-reader-header">
          <button type="button" class="pill" data-lib-close-pdf="1">‹ ${isTe ? 'లైబ్రరీకి తిరిగి' : 'Back'}</button>
          <div class="pdf-reader-title">
            <strong>${esc(selectedBook.title)}</strong>
            <span>Page ${page} / ${selectedBook.totalPages}</span>
          </div>
          <button type="button" class="pill" data-lib-zoom-out="1" aria-label="Zoom out">−</button>
          <button type="button" class="pill" data-lib-zoom-reset="1" aria-label="Reset zoom">${zoomPct}%</button>
          <button type="button" class="pill" data-lib-zoom-in="1" aria-label="Zoom in">+</button>
          <button type="button" class="pill ${state.libraryPdfTextOpen ? 'active' : ''}" data-lib-toggle-text="1">Aa Text</button>
          <a class="pill" href="${esc(pdfSrc)}" target="_blank" rel="noopener noreferrer">Open ↗</a>
        </header>
        <div id="pdf-reader-stage" class="pdf-reader-stage">
          <div id="pdf-reader-status" class="pdf-reader-status">Loading page ${page} of ${selectedBook.totalPages}...</div>
          <canvas id="pdf-page-canvas" class="pdf-canvas"></canvas>
          <pre id="pdf-text-layer-box" class="pdf-text-layer-box" hidden></pre>
          <iframe id="pdf-fallback-frame" class="pdf-reader-frame" src="${esc(pdfSrc)}" title="${esc(selectedBook.title)} PDF" hidden></iframe>
        </div>
        <footer class="pdf-reader-footer">
          <button type="button" class="pill" data-lib-open-page="${esc(selectedBook.docId)}:${Math.max(1, page - 1)}" ${page <= 1 ? 'disabled' : ''}>‹ Prev</button>
          <div class="pdf-goto-wrap">
            <input id="pdf-goto-input" class="pdf-goto-input" type="number" min="1" max="${selectedBook.totalPages}" value="${page}" aria-label="Go to PDF page number" />
            <button type="button" class="pill" data-lib-goto-page="${esc(selectedBook.docId)}">Go</button>
          </div>
          <button type="button" class="pill ${libReadPages.includes(pageKey) ? 'active' : ''}" data-lib-mark-read="${esc(pageKey)}">${libReadPages.includes(pageKey) ? '✓ Read' : 'Mark read'}</button>
          <button type="button" class="pill ${libBookmarks.includes(pageKey) ? 'active' : ''}" data-lib-bookmark="${esc(pageKey)}">${libBookmarks.includes(pageKey) ? '★ Saved' : '☆ Save'}</button>
          <button type="button" class="pill" data-lib-open-page="${esc(selectedBook.docId)}:${Math.min(selectedBook.totalPages, page + 1)}" ${page >= selectedBook.totalPages ? 'disabled' : ''}>Next ›</button>
        </footer>
      </section>
    `;
  }

  if (selectedBook) {
    const toc = selectedBook.toc || [];
    return `
      <div style="margin-bottom:8px;">
        <button type="button" class="pill" data-lib-close-doc="1">‹ ${isTe ? 'అన్ని PDF అధ్యయన సామగ్రి' : 'All PDF study materials'}</button>
      </div>
      <article class="card lib-book-cover">
        <div class="row-between">
          <span class="topic-area">${esc(selectedBook.itemType.toUpperCase())} · ${esc(selectedBook.subject.toUpperCase())} · ${selectedBook.totalPages} PDF PAGES</span>
          <span class="badge ${selectedBook.ocrPages ? 'warn' : 'done'}">${selectedBook.ocrPages ? `${selectedBook.ocrPages} OCR REVIEW` : 'OFFLINE PDF'}</span>
        </div>
        <h2 class="h2" style="margin-top:7px;">${esc(selectedBook.title)}</h2>
        ${isTe && selectedBook.titleTe ? `<div class="scheme-rate">${esc(selectedBook.titleTe)}</div>` : ''}
        <div class="field-line"><strong>Authority:</strong> ${esc(selectedBook.creator)} · <strong>Edition:</strong> ${esc(selectedBook.editionOrDate)}</div>
        <div class="field-line"><strong>Subject:</strong> ${esc(selectedBook.subject)} · <strong>Language:</strong> ${esc(selectedBook.language)} · <strong>Level:</strong> ${esc(selectedBook.learningLevel)}</div>
        ${selectedBook.ocrPages ? `<div class="notice warn"><div class="notice-body">${selectedBook.ocrPages} scanned PDF page(s) need OCR review: ${esc(selectedBook.ocrRanges || '')}</div></div>` : ''}
        <div class="lib-toolbar">
          <button type="button" class="btn btn-primary" data-lib-open-pdf="${esc(selectedBook.docId)}:1">Study PDF full screen →</button>
          <a class="pill" href="${esc(selectedBook.officialUrl)}" target="_blank" rel="noopener noreferrer">Official source ↗</a>
        </div>
      </article>
      <div class="section-head"><h3 class="h2">${isTe ? 'PDF విషయసూచిక' : 'PDF contents'} (${toc.length})</h3></div>
      ${toc.map((section) => `
        <article class="card row-between">
          <div style="flex:1;padding-right:8px;">
            <div class="topic-area">${esc(section.reviewStatus)} · PAGES ${section.startPage}–${section.endPage}</div>
            <div class="topic-title" style="margin-top:4px;">${esc(section.title)}</div>
          </div>
          <button type="button" class="pill active" data-lib-open-pdf="${esc(selectedBook.docId)}:${section.startPage}">Open p.${section.startPage} →</button>
        </article>
      `).join('')}
    `;
  }

  const q = (state.libraryQuery || '').trim().toLowerCase();
  const fSubject = state.libFacetSubject || 'all';
  const fType = state.libFacetType || 'all';
  const fLevel = state.libFacetLevel || 'all';
  const fLang = state.libFacetLang || 'all';
  const filterMode = state.libraryFilter || 'all';
  const facets = DIGITAL_CATALOG.facets || {};
  const filteredBooks = DIGITAL_CATALOG.books.filter((book) => {
    if (fSubject !== 'all' && book.subject !== fSubject) return false;
    if (fType !== 'all' && book.itemType !== fType) return false;
    if (fLevel !== 'all' && book.learningLevel !== fLevel) return false;
    if (fLang !== 'all' && book.language !== fLang) return false;
    if (filterMode === 'sborder' && !(book.docId.startsWith('sb-') || book.itemType === 'SB Orders Compendium')) return false;
    if (filterMode === 'ocr' && book.ocrPages === 0) return false;
    if (filterMode === 'bookmarks' && !libBookmarks.some((mark) => mark.startsWith(`${book.docId}--`))) return false;
    if (!q) return true;
    return [
      book.title, book.titleTe || '', book.creator, book.subject, book.itemType,
      book.editionOrDate, ...(book.toc || []).map((section) => section.title),
    ].join(' ').toLowerCase().includes(q);
  });
  const activeBreadcrumbs = [];
  if (fSubject !== 'all') activeBreadcrumbs.push(`Subject: ${fSubject}`);
  if (fType !== 'all') activeBreadcrumbs.push(`Type: ${fType}`);
  if (fLevel !== 'all') activeBreadcrumbs.push(`Level: ${fLevel}`);
  if (fLang !== 'all') activeBreadcrumbs.push(`Language: ${fLang}`);

  return `
    <div class="section-head">
      <div class="eyebrow">${esc(copy.library?.eyebrow || 'PDF STUDY LIBRARY')}</div>
      <h2 class="h2">${esc(copy.library?.title || 'Digital Book Library')}</h2>
      <p class="subtitle">Open the original PDFs directly. Extracted text documents are not displayed.</p>
    </div>
    <div class="notice warn">
      <div class="notice-label">${esc(copy.library?.disclaimerLabel || 'OFFLINE PDF STUDY LIBRARY')}</div>
      <div class="notice-body">${esc(copy.library?.disclaimerText || 'Original PDF study materials are bundled with Android.')}</div>
    </div>
    <div class="stats-row" style="margin-bottom:10px;">
      <div class="stat"><div class="stat-value">${DIGITAL_CATALOG.totalBooks}</div><div class="stat-label">EMBEDDED PDFs</div></div>
      <div class="stat"><div class="stat-value">${DIGITAL_CATALOG.totalPages.toLocaleString()}</div><div class="stat-label">PDF PAGES</div></div>
      <div class="stat"><div class="stat-value">${DIGITAL_CATALOG.totalOcrPages}</div><div class="stat-label">SCANNED PAGES</div></div>
    </div>
    <input id="library-search" type="search" class="search-input" value="${esc(state.libraryQuery || '')}" placeholder="${esc(copy.library?.searchPlaceholder || 'Search PDF titles, chapters, or subjects')}" aria-label="Search PDF study materials" />
    <div class="ndli-facets-grid">
      <select id="lib-facet-subject" class="filter-select" aria-label="Filter by Subject">
        <option value="all" ${fSubject === 'all' ? 'selected' : ''}>All Subjects (${(facets.subjects || []).length})</option>
        ${(facets.subjects || []).map((subject) => `<option value="${esc(subject)}" ${fSubject === subject ? 'selected' : ''}>${esc(subject)}</option>`).join('')}
      </select>
      <select id="lib-facet-type" class="filter-select" aria-label="Filter by Item Type">
        <option value="all" ${fType === 'all' ? 'selected' : ''}>All Item Types (${(facets.itemTypes || []).length})</option>
        ${(facets.itemTypes || []).map((type) => `<option value="${esc(type)}" ${fType === type ? 'selected' : ''}>${esc(type)}</option>`).join('')}
      </select>
      <select id="lib-facet-level" class="filter-select" aria-label="Filter by Learning Level">
        <option value="all" ${fLevel === 'all' ? 'selected' : ''}>All Staff Levels</option>
        ${(facets.learningLevels || []).map((level) => `<option value="${esc(level)}" ${fLevel === level ? 'selected' : ''}>${esc(level)}</option>`).join('')}
      </select>
      <select id="lib-facet-lang" class="filter-select" aria-label="Filter by Language">
        <option value="all" ${fLang === 'all' ? 'selected' : ''}>All Languages</option>
        ${(facets.languages || []).map((language) => `<option value="${esc(language)}" ${fLang === language ? 'selected' : ''}>${esc(language)}</option>`).join('')}
      </select>
    </div>
    <div class="pill-row">
      <button type="button" class="pill ${filterMode === 'all' ? 'active' : ''}" data-lib-filter="all">All PDFs (${DIGITAL_CATALOG.totalBooks})</button>
      <button type="button" class="pill ${filterMode === 'sborder' ? 'active' : ''}" data-lib-filter="sborder">SB Orders &amp; Circulars</button>
      <button type="button" class="pill ${filterMode === 'ocr' ? 'active' : ''}" data-lib-filter="ocr">OCR Review</button>
      <button type="button" class="pill ${filterMode === 'bookmarks' ? 'active' : ''}" data-lib-filter="bookmarks">Saved Pages</button>
      ${activeBreadcrumbs.length || q || filterMode !== 'all' ? '<button type="button" class="pill" data-lib-reset-facets="1">Clear Filters ✕</button>' : ''}
    </div>
    ${activeBreadcrumbs.length ? `<div class="field-line" style="margin-bottom:8px;"><strong>Active:</strong> ${activeBreadcrumbs.map((crumb) => `<span class="badge done">${esc(crumb)}</span>`).join(' ')}</div>` : ''}
    ${filteredBooks.length === 0
      ? '<article class="card"><p class="field-line">No PDFs match your active search or filters.</p></article>'
      : filteredBooks.map((book) => `
        <article class="card">
          <div class="row-between">
            <span class="topic-area">${esc(book.itemType.toUpperCase())} · ${book.totalPages} PDF PAGES · ${esc(book.sizeMB)} MB</span>
            <span class="badge ${book.ocrPages ? 'warn' : 'done'}">${book.ocrPages ? `${book.ocrPages} OCR` : 'OFFLINE PDF'}</span>
          </div>
          <h3 class="topic-title" style="margin-top:6px;">${esc(book.title)}</h3>
          ${isTe && book.titleTe ? `<div class="scheme-rate">${esc(book.titleTe)}</div>` : ''}
          <div class="field-line"><strong>Subject:</strong> ${esc(book.subject)} · ${esc(book.editionOrDate)}</div>
          <div class="lib-toolbar">
            <button type="button" class="btn btn-primary" data-lib-open-pdf="${esc(book.docId)}:1">Study PDF →</button>
            <button type="button" class="pill" data-lib-open-doc="${esc(book.docId)}">Contents (${book.tocCount})</button>
          </div>
        </article>
      `).join('')}
  `;
}
