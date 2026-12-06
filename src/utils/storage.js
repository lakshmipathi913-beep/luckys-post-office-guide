// Safe local persistence utility for Lucky's Post Office Guide.
// Works seamlessly in React Native (in-memory session fallback when native storage
// isn't bundled) and Expo Web (localStorage), without adding native module crashes.

const STORAGE_KEY = 'luckys_post_office_guide_state_v1';

export const OFFLINE_BUNDLE_META = {
  appTitle: "Lucky's Post Office Guide",
  manualTitle: 'POSB (CBS) Manual-2026 (Part-I & Part-II Appendices)',
  correctedUpTo: '31.03.2026',
  circulationOrder: 'SB Order No. 13/2026 (3rd Edition)',
  lastIngestedDate: '2026-12-06',
  ingestedParts: '22 Chapters (Rules 1–179) + 29 Appendices (App. I–XXIX)',
  offlineAvailable: true,
};

export const DEFAULT_PREFS = {
  lang: 'en', // 'en' | 'hi'
  fontScale: 'normal', // 'normal' | 'large' | 'xlarge'
  highContrast: false,
};

export const DEFAULT_PROGRESS = {
  completedTopics: ['ops'],
  completedChapters: [],
  completedFlows: [],
  reviewedScenarios: [],
  quizAnswers: {}, // { [quizId]: { selectedIndex, correct } }
  bookmarks: ['ch-03', 'ch-04', 'app-01'],
  lastSyncCheck: '2026-12-06',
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
  const fallback = {
    prefs: { ...DEFAULT_PREFS },
    progress: { ...DEFAULT_PROGRESS },
    persistedBackend: getWebStorage() ? 'localStorage' : 'session-memory',
  };

  const store = getWebStorage();
  try {
    const raw = store ? store.getItem(STORAGE_KEY) : memoryMirror;
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      prefs: { ...DEFAULT_PREFS, ...(parsed.prefs || {}) },
      progress: {
        ...DEFAULT_PROGRESS,
        ...(parsed.progress || {}),
        quizAnswers: {
          ...DEFAULT_PROGRESS.quizAnswers,
          ...((parsed.progress && parsed.progress.quizAnswers) || {}),
        },
      },
      persistedBackend: store ? 'localStorage' : 'session-memory',
    };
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
    scale,
    highContrast: hc,
    bg: hc ? '#ffffff' : '#f5f6f2',
    surface: '#ffffff',
    surfaceAlt: hc ? '#f0f4f1' : '#eaf0eb',
    primary: hc ? '#0b291f' : '#173e32',
    primaryBright: hc ? '#0f3d2e' : '#1e644e',
    accent: '#f1be72',
    accentText: '#19392e',
    text: hc ? '#000000' : '#172b23',
    textMuted: hc ? '#222b27' : '#58675f',
    border: hc ? '#173e32' : '#dfe6df',
    warnBg: hc ? '#fff3cd' : '#fdf4e3',
    warnBorder: hc ? '#8a5300' : '#e6c27a',
    warnText: hc ? '#4a2900' : '#734608',
    dangerBg: hc ? '#fde8e8' : '#fbf0ef',
    dangerBorder: hc ? '#8f1d1d' : '#dfb3ae',
    dangerText: hc ? '#6b0f0f' : '#85241c',
  };
}
