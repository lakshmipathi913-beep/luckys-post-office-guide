// Auto-generated lazy per-chunk loader for processed PDF chunks.
// Loads ONLY the requested chunk into memory.

export async function loadStudyChunk(docId, chunkIndex) {
  const key = `${docId}::${chunkIndex}`;
  switch (key) {
    case 'pli-rpli-brochure::1':
      return (await import('./chunks/pli-rpli-brochure/chunk_0001.js')).default;
    case 'posb-cbs-manual-2026-part-1::1':
      return (await import('./chunks/posb-cbs-manual-2026-part-1/chunk_0001.js')).default;
    case 'posb-cbs-manual-2026-part-1::2':
      return (await import('./chunks/posb-cbs-manual-2026-part-1/chunk_0002.js')).default;
    case 'posb-cbs-manual-2026-part-1::3':
      return (await import('./chunks/posb-cbs-manual-2026-part-1/chunk_0003.js')).default;
    case 'posb-cbs-manual-2026-part-1::4':
      return (await import('./chunks/posb-cbs-manual-2026-part-1/chunk_0004.js')).default;
    case 'posb-cbs-manual-2026-part-1::5':
      return (await import('./chunks/posb-cbs-manual-2026-part-1/chunk_0005.js')).default;
    case 'posb-cbs-manual-2026-part-1::6':
      return (await import('./chunks/posb-cbs-manual-2026-part-1/chunk_0006.js')).default;
    case 'posb-cbs-manual-2026-part-1::7':
      return (await import('./chunks/posb-cbs-manual-2026-part-1/chunk_0007.js')).default;
    default:
      return null;
  }
}
