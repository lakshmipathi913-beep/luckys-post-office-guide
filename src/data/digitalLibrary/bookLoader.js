// Dynamic single-book loader for full-text digital reading and in-book search.
export async function loadDigitalBook(docId) {
  switch (docId) {
    case 'postal-manual-vol-7':
      return (await import('./books/postal-manual-vol-7.js')).default;
    case 'sb-orders-2024':
      return (await import('./books/sb-orders-2024.js')).default;
    case 'scanned-manual-260p-ocr-pending':
      return (await import('./books/scanned-manual-260p-ocr-pending.js')).default;
    case 'sb-orders-2026-and-it-rules':
      return (await import('./books/sb-orders-2026-and-it-rules.js')).default;
    case 'postal-manual-vol-5':
      return (await import('./books/postal-manual-vol-5.js')).default;
    case 'sb-orders-2007-legacy':
      return (await import('./books/sb-orders-2007-legacy.js')).default;
    case 'posb-manual-vol-1-legacy':
      return (await import('./books/posb-manual-vol-1-legacy.js')).default;
    case 'sb-orders-2023':
      return (await import('./books/sb-orders-2023.js')).default;
    case 'postal-manual-vol-4-rules-1-98':
      return (await import('./books/postal-manual-vol-4-rules-1-98.js')).default;
    case 'posb-manual-vol-2-legacy':
      return (await import('./books/posb-manual-vol-2-legacy.js')).default;
    case 'sb-circular-ekyc-2025':
      return (await import('./books/sb-circular-ekyc-2025.js')).default;
    case 'post-office-regulations-2024-gazette':
      return (await import('./books/post-office-regulations-2024-gazette.js')).default;
    case 'postal-manual-vol-6-part-3':
      return (await import('./books/postal-manual-vol-6-part-3.js')).default;
    case 'ptc-mysuru-ready-reckoner-2026':
      return (await import('./books/ptc-mysuru-ready-reckoner-2026.js')).default;
    case 'ptc-vadodara-ip-material-2026':
      return (await import('./books/ptc-vadodara-ip-material-2026.js')).default;
    case 'pli-rpli-brochure':
      return (await import('./books/pli-rpli-brochure.js')).default;
    case 'posb-cbs-manual-2026-part-1':
      return (await import('./books/posb-cbs-manual-2026-part-1.js')).default;
    case 'posb-cbs-manual-2026-part-2':
      return (await import('./books/posb-cbs-manual-2026-part-2.js')).default;
    case 'pli-table-2-endowment-santosh':
      return (await import('./books/pli-table-2-endowment-santosh.js')).default;
    case 'pli-annexure-b-extended-ea':
      return (await import('./books/pli-annexure-b-extended-ea.js')).default;
    case 'rpli-annexure-c-extended-ea':
      return (await import('./books/rpli-annexure-c-extended-ea.js')).default;
    case 'pli-table-4-aea-sumangal':
      return (await import('./books/pli-table-4-aea-sumangal.js')).default;
    case 'pli-table-3-cwla-suvidha':
      return (await import('./books/pli-table-3-cwla-suvidha.js')).default;
    case 'pli-table-1-wla-suraksha':
      return (await import('./books/pli-table-1-wla-suraksha.js')).default;
    case 'pli-table-5-yugal-suraksha':
      return (await import('./books/pli-table-5-yugal-suraksha.js')).default;
    case 'rpli-table-10-gram-sumangal':
      return (await import('./books/rpli-table-10-gram-sumangal.js')).default;
    case 'rpli-annexure-e-children-policy':
      return (await import('./books/rpli-annexure-e-children-policy.js')).default;
    case 'rpli-table-8-gram-suvidha':
      return (await import('./books/rpli-table-8-gram-suvidha.js')).default;
    case 'rpli-table-9-gram-santosh':
      return (await import('./books/rpli-table-9-gram-santosh.js')).default;
    case 'rpli-table-11-gram-priya':
      return (await import('./books/rpli-table-11-gram-priya.js')).default;
    default:
      return null;
  }
}
