// Safe local persistence utility for Lucky's Post Office Guide.
// Works seamlessly in React Native (in-memory session fallback when native storage
// isn't bundled) and Web/PWA (localStorage), without adding native module crashes.

const STORAGE_KEY = 'luckys_post_office_guide_state_v1';
const LEGACY_AUTH_SESSION_KEY = 'luckys_po_guide_session_v1';

export const OFFLINE_BUNDLE_META = {
  appTitle: "Lucky's Post Office Guide",
  manualTitle:
    'POSB (CBS) Manual-2026 + PTC Vadodara IP Material + Acts, PO Guides, Manual Vols II–VIII & Foreign Post Manual',
  correctedUpTo: 'POSB Manual-2026 (31.03.2026) & IP Material (30.06.2026)',
  circulationOrder: 'SB Order 13/2026 (3rd Ed.) & PTC Vadodara IP Compendium',
  lastIngestedDate: '2026-12-06',
  ingestedParts:
    '22 POSB Chapters + 29 Appendices + PO Act 2023 / Rules & Reg 2024 + PO Guide I & II + Postal Manual Vols II–VIII + Foreign Post Manual + 38 IP Study Chapters + GDS→PA & PA→IP Syllabi/PYQs',
  offlineAvailable: true,
};

export const DEFAULT_PREFS = {
  lang: 'en', // 'en' | 'te' (English | Telugu)
  fontScale: 'normal', // 'normal' | 'large' | 'xlarge'
  highContrast: false,
};

export const DEFAULT_PROGRESS = {
  completedTopics: ['ops'],
  completedLessons: [],
  completedChapters: [],
  completedFlows: [],
  completedLibraryChunks: [],
  libraryBookmarks: [],
  lastReadLibraryChunk: null,
  reviewedScenarios: [],
  quizAnswers: {}, // { [quizId]: { selectedIndex, correct } }
  bookmarkedMcqs: [],
  dailyGoalTarget: 15,
  dailyStats: {}, // { ['YYYY-MM-DD']: { answered, correct, pagesRead } }
  paper2Work: {}, // { [specimenId]: { text, checks } }
  bookmarks: ['ch-03', 'ch-04', 'app-01', 'act-po-2023'],
  lastSyncCheck: '2026-12-07',
};

let memoryMirror = null;

function getWebStorage() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    // Ignore restricted storage access
  }
  return null;
}

export function loadAppState() {
  const store = getWebStorage();
  if (store) {
    try {
      store.removeItem(LEGACY_AUTH_SESSION_KEY);
    } catch {
      // Ignore restricted storage access.
    }
  }

  const fallback = {
    prefs: { ...DEFAULT_PREFS },
    progress: { ...DEFAULT_PROGRESS },
    persistedBackend: getWebStorage() ? 'localStorage' : 'session-memory',
  };

  try {
    const raw = store ? store.getItem(STORAGE_KEY) : memoryMirror;
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    const storedPrefs = parsed.prefs || {};
    const hadLegacyAuthSettings =
      Object.prototype.hasOwnProperty.call(storedPrefs, 'authBackendUrl') ||
      Object.prototype.hasOwnProperty.call(storedPrefs, 'authBackendLocalOnly') ||
      Object.prototype.hasOwnProperty.call(storedPrefs, 'ragBackendUrl');
    const parsedPrefs = { ...DEFAULT_PREFS, ...(parsed.prefs || {}) };
    delete parsedPrefs.authBackendUrl;
    delete parsedPrefs.authBackendLocalOnly;
    delete parsedPrefs.ragBackendUrl;
    const normalizedLang = parsedPrefs.lang === 'te' ? 'te' : 'en';
    const normalizedState = {
      prefs: {
        ...parsedPrefs,
        lang: normalizedLang,
      },
      progress: {
        ...DEFAULT_PROGRESS,
        ...(parsed.progress || {}),
        quizAnswers: {
          ...DEFAULT_PROGRESS.quizAnswers,
          ...((parsed.progress && parsed.progress.quizAnswers) || {}),
        },
        dailyStats: {
          ...((parsed.progress && parsed.progress.dailyStats) || {}),
        },
        paper2Work: {
          ...((parsed.progress && parsed.progress.paper2Work) || {}),
        },
      },
      persistedBackend: store ? 'localStorage' : 'session-memory',
    };
    if (store && hadLegacyAuthSettings) saveAppState(normalizedState);
    return normalizedState;
  } catch {
    return fallback;
  }
}

export function saveAppState(nextState) {
  const payload = JSON.stringify({
    prefs: nextState.prefs,
    progress: nextState.progress,
  });
  memoryMirror = payload;
  const store = getWebStorage();
  if (store) {
    try {
      store.setItem(STORAGE_KEY, payload);
    } catch {
      // Ignore quota / private browsing errors
    }
  }
}

export function getScaleMultiplier(fontScale) {
  if (fontScale === 'xlarge') return 1.24;
  if (fontScale === 'large') return 1.12;
  return 1;
}

export function buildTheme(prefs) {
  const hc = Boolean(prefs && prefs.highContrast);
  const scale = getScaleMultiplier(prefs && prefs.fontScale);
  return {
    highContrast: hc,
    scale,
    bg: hc ? '#ffffff' : '#f4f7f2',
    surface: '#ffffff',
    surfaceAlt: hc ? '#eef4ee' : '#e7f0e9',
    primary: '#173e32',
    primaryBright: '#0f5c41',
    accent: '#c87020',
    accentText: '#ffffff',
    text: '#111a16',
    textMuted: hc ? '#22312a' : '#4a5a52',
    border: hc ? '#173e32' : '#dfe6df',
    warnBg: '#fef6ea',
    warnBorder: '#c87020',
    warnText: '#7a440f',
    dangerBg: '#fdeeee',
    dangerBorder: '#b42318',
    dangerText: '#7a1911',
  };
}
