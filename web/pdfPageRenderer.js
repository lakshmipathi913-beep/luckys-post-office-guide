const PDFJS_CDN_URL = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs';
const PDFJS_WORKER_URL = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';

let pdfjsLibPromise = null;
const docCache = new Map();
let activeRenderTask = null;
let lastRenderToken = 0;

async function getPdfJs() {
  if (!pdfjsLibPromise) {
    pdfjsLibPromise = import(PDFJS_CDN_URL).then((mod) => {
      if (mod?.GlobalWorkerOptions) {
        mod.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
      }
      return mod;
    });
  }
  return pdfjsLibPromise;
}

async function getPdfDocument(url) {
  if (docCache.has(url)) {
    return docCache.get(url);
  }
  const pdfjs = await getPdfJs();
  const loadingTask = pdfjs.getDocument({
    url,
    cMapPacked: true,
    disableAutoFetch: false,
    disableStream: false,
  });
  const docPromise = loadingTask.promise.catch((err) => {
    docCache.delete(url);
    throw err;
  });
  docCache.set(url, docPromise);
  return docPromise;
}

function buildReadablePageLines(items) {
  const rows = [];
  let currentY = null;
  let currentRow = [];
  for (const item of items || []) {
    const str = String(item?.str || '').trim();
    if (!str) continue;
    const y = Math.round((item?.transform?.[5] || 0) / 4) * 4;
    if (currentY !== null && Math.abs(y - currentY) > 6) {
      if (currentRow.length) rows.push(currentRow.join(' '));
      currentRow = [];
    }
    currentY = y;
    currentRow.push(str);
  }
  if (currentRow.length) rows.push(currentRow.join(' '));
  return rows.join('\n');
}

export async function renderPdfPageInApp({
  url,
  page = 1,
  zoom = 1,
  showTextLayer = false,
}) {
  const token = ++lastRenderToken;
  const stageEl = document.getElementById('pdf-reader-stage');
  const canvas = document.getElementById('pdf-page-canvas');
  const statusEl = document.getElementById('pdf-reader-status');
  const fallbackFrame = document.getElementById('pdf-fallback-frame');
  const textBox = document.getElementById('pdf-text-layer-box');
  if (!stageEl || !canvas) return;

  if (statusEl) {
    statusEl.hidden = false;
    statusEl.textContent = `Loading page ${page}...`;
  }

  try {
    const pdfDoc = await getPdfDocument(url);
    if (token !== lastRenderToken) return;

    const totalPages = pdfDoc.numPages || 1;
    const safePage = Math.max(1, Math.min(totalPages, Number(page) || 1));
    const pdfPage = await pdfDoc.getPage(safePage);
    if (token !== lastRenderToken) return;

    const baseViewport = pdfPage.getViewport({ scale: 1 });
    const containerWidth = Math.max(280, (stageEl.clientWidth || window.innerWidth || 360) - 24);
    const fitScale = Math.min(2.2, containerWidth / baseViewport.width);
    const renderScale = Math.max(0.5, fitScale * (Number(zoom) || 1));
    const viewport = pdfPage.getViewport({ scale: renderScale });

    const dpr = Math.min(2.5, window.devicePixelRatio || 1);
    canvas.width = Math.floor(viewport.width * dpr);
    canvas.height = Math.floor(viewport.height * dpr);
    canvas.style.width = `${Math.floor(viewport.width)}px`;
    canvas.style.height = `${Math.floor(viewport.height)}px`;
    canvas.hidden = false;
    if (fallbackFrame) fallbackFrame.hidden = true;

    const ctx = canvas.getContext('2d');
    if (activeRenderTask && typeof activeRenderTask.cancel === 'function') {
      try {
        activeRenderTask.cancel();
      } catch {}
    }

    activeRenderTask = pdfPage.render({
      canvasContext: ctx,
      viewport,
      transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null,
    });
    await activeRenderTask.promise;
    if (token !== lastRenderToken) return;

    if (statusEl) {
      statusEl.hidden = true;
    }

    if (showTextLayer && textBox) {
      textBox.hidden = false;
      const content = await pdfPage.getTextContent();
      if (token !== lastRenderToken) return;
      const extracted = buildReadablePageLines(content?.items || []);
      textBox.textContent = extracted || 'No selectable embedded text on this page (scanned page — view rendered PDF page above).';
    } else if (textBox) {
      textBox.hidden = true;
    }
  } catch (err) {
    if (err?.name === 'RenderingCancelledException') return;
    if (token !== lastRenderToken) return;
    canvas.hidden = true;
    if (statusEl) {
      statusEl.hidden = false;
      statusEl.textContent = `Showing browser PDF frame for page ${page}.`;
    }
    if (fallbackFrame) {
      fallbackFrame.hidden = false;
      fallbackFrame.src = `${url}#page=${Math.max(1, Number(page) || 1)}`;
    }
  }
}
