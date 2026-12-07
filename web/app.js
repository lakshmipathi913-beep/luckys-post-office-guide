import { ACTS_AND_MANUAL_CATEGORIES, ACTS_AND_MANUALS } from '../src/data/actsAndManuals.js';
import { DOCUMENT_CATALOG, DIGITAL_BOOK_LINKS, OFFICIAL_SECTIONS } from '../src/data/catalog.js?v=20261207d';
import {
  CORE_EXAM_PYQS,
  EXAM_PYQ_BANK,
  EXAM_TRACKS,
  IP_MATERIAL_PARTS,
  IP_PAPER2_SPECIMENS,
} from '../src/data/exams.js';
import { t } from '../src/data/i18n.js?v=20261207h';
import {
  DESK_LEARNING_PATHS,
  FINACLE_AND_FORMS_QUICK,
  PART1_CHAPTERS,
  PART2_APPENDICES,
} from '../src/data/manualChapters.js';
import { CASE_SCENARIOS, CORE_RULE_QUIZZES, RULE_QUIZZES } from '../src/data/practice.js?v=20261207d';
import {
  STUDY_SUBJECTS,
  computeStudyStreak,
  getDailyDrillQuestions,
  getTodayKey,
} from '../src/data/studyJourney.js?v=20261207h';
import {
  DECEASED_CLAIM_MATRIX,
  SCHEMES,
  SERVICE_FEES,
  TDS_AND_NEFT_SUMMARY,
} from '../src/data/schemes.js';
import { WORKFLOW_DIAGRAMS } from '../src/data/workflows.js';
import { loadDigitalBook } from '../src/data/digitalLibrary/bookLoader.js?v=20261207c';
import {
  bootstrapInitialAdmin,
  checkPythonServerHealth,
  decideUserApproval,
  getAuthBootstrapStatus,
  listManagedUsers,
  loadSavedSession,
  loginAccount,
  logoutAccount,
  parseServerParamFromLocation,
  registerStaffUser,
  verifyActiveSession,
} from '../src/utils/authClient.js?v=20261207i';
import {
  DEFAULT_PROGRESS,
  OFFLINE_BUNDLE_META,
  buildTheme,
  loadAppState,
  saveAppState,
} from '../src/utils/storage.js?v=20261207h';
import {
  renderAdminApprovals,
  renderAuthGate,
  renderPythonServerPanel,
} from './authView.js?v=20261207i';
import { renderStudyLibrary } from './studyLibraryView.js?v=20261207h';
import {
  renderDailyUpdatesDigest,
  renderPaper2RubricCard,
  renderProgressAnalytics,
  renderStudyModulesBody,
} from './studyModulesView.js?v=20261207h';

const initialState = loadAppState();

const state = {
  prefs: initialState.prefs,
  progress: initialState.progress,
  tab: 'Home', // Home | Learn | Scenarios | Sources
  learnMode: 'topics', // topics | schemes | flows | manual | acts | exams
  schemeSection: 'Schemes', // Schemes | Fees | Claims | TDS & NEFT
  manualSection: 'part1', // part1 | part2 | menus
  actsCategory: 'all', // all | acts | guides | manuals | hr_fin
  examTrackFilter: 'all', // all | gds-to-pa | pa-to-ip
  scenariosMode: 'cases', // cases | quizzes | pyqs | analytics
  studySubjectId: STUDY_SUBJECTS[0].id,
  expandedStudyUnitId: STUDY_SUBJECTS[0].units[0].id,
  quizModeFilter: 'all', // all | daily | mistakes | saved
  quizSubjectFilter: 'ALL',
  quizYearFilter: 'ALL',
  quizSearch: '',
  quizPage: 1,
  pyqExamFilter: 'ALL', // ALL | GDS→PA | PA→IP
  pyqYearFilter: 'ALL',
  pyqSubjectFilter: 'ALL',
  pyqCircleFilter: 'ALL',
  pyqSearch: '',
  pyqPage: 1,
  sourcesMode: 'catalog', // catalog | offline | settings
  selectedTopicId: null,
  expandedFlowId: WORKFLOW_DIAGRAMS[0]?.id || null,
  expandedChapterId: 'ch-03',
  expandedActId: 'act-po-2023',
  expandedIpPartId: 'ip-part-1',
  revealedCases: new Set(),
  revealedPaper2: new Set(),
  collapsedSourceIds: new Set(),
  query: '',
  libraryQuery: '',
  libraryFilter: 'all',
  libFacetSubject: 'all',
  libFacetType: 'all',
  libFacetLevel: 'all',
  libFacetLang: 'all',
  libraryDocId: null,
  libraryPage: null,
  libraryConceptId: null,
  libraryBookSearch: '',
  libraryPdfOpen: false,
  loadedBook: null,
  loadingBook: false,
  authDraftBackendUrl: null,
  serverHealth: null,
  serverInviteCopied: '',
  authSession: loadSavedSession(),
  authBootstrap: { adminExists: true, pendingCount: 0, mode: 'local-sandbox' },
  authTab: 'user-login',
  authFullName: '',
  authUsername: '',
  authEmail: '',
  authCircle: 'Andhra Pradesh',
  authDesignation: 'Postal Assistant (PA/SA)',
  authPassword: '',
  authLoading: false,
  authError: '',
  authInfo: '',
  authShowServerCfg: false,
  adminUsers: [],
  adminCounts: { pending: 0, approved: 0, rejected: 0 },
  adminFilter: 'pending',
  adminError: '',
};

const BASE_NAV = [
  { key: 'Home', icon: '⌂' },
  { key: 'Library', icon: '📖' },
  { key: 'Learn', icon: '▤' },
  { key: 'Scenarios', icon: '◇' },
  { key: 'Sources', icon: '↗' },
];

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toggleList(arr, id) {
  return arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id];
}

function persist() {
  saveAppState({ prefs: state.prefs, progress: state.progress });
}

function applyCssTheme() {
  const theme = buildTheme(state.prefs);
  const root = document.documentElement;
  root.style.setProperty('--bg', theme.bg);
  root.style.setProperty('--surface', theme.surface);
  root.style.setProperty('--surface-alt', theme.surfaceAlt);
  root.style.setProperty('--primary', theme.primary);
  root.style.setProperty('--primary-bright', theme.primaryBright);
  root.style.setProperty('--accent', theme.accent);
  root.style.setProperty('--accent-text', theme.accentText);
  root.style.setProperty('--text', theme.text);
  root.style.setProperty('--text-muted', theme.textMuted);
  root.style.setProperty('--border', theme.border);
  root.style.setProperty('--warn-bg', theme.warnBg);
  root.style.setProperty('--warn-border', theme.warnBorder);
  root.style.setProperty('--warn-text', theme.warnText);
  root.style.setProperty('--danger-bg', theme.dangerBg);
  root.style.setProperty('--danger-border', theme.dangerBorder);
  root.style.setProperty('--danger-text', theme.dangerText);
  root.style.setProperty('--scale', String(theme.scale));
}

function getProgressPercent() {
  const totalTrackable =
    DESK_LEARNING_PATHS.length +
    WORKFLOW_DIAGRAMS.length +
    CASE_SCENARIOS.length +
    CORE_RULE_QUIZZES.length +
    CORE_EXAM_PYQS.length;
  const coreAnswered = Object.keys(state.progress.quizAnswers).filter(
    (id) => CORE_RULE_QUIZZES.some((q) => q.id === id) || CORE_EXAM_PYQS.some((q) => q.id === id)
  ).length;
  const done =
    state.progress.completedTopics.length +
    state.progress.completedFlows.length +
    state.progress.reviewedScenarios.length +
    coreAnswered;
  return Math.min(100, Math.round((done / totalTrackable) * 100));
}

function matchesQuery(parts, q) {
  if (!q) return true;
  return parts.join(' ').toLowerCase().includes(q);
}

function renderTopicCard(tp) {
  const done = state.progress.completedTopics.includes(tp.id);
  return `
    <button type="button" class="card topic-card" data-open-topic="${esc(tp.id)}">
      <div class="icon-box" style="background:${esc(tp.tint)}">${esc(tp.icon)}</div>
      <div class="topic-copy">
        <div class="row-between">
          <span class="topic-area">${esc(tp.area.toUpperCase())}</span>
          ${done ? '<span class="badge done">✓ Completed</span>' : ''}
        </div>
        <div class="topic-title">${esc(tp.title)}</div>
        <div class="topic-sub">${esc(tp.subtitle)}</div>
      </div>
      <span aria-hidden="true">›</span>
    </button>
  `;
}

function renderTopicDetail(tp) {
  const done = state.progress.completedTopics.includes(tp.id);
  return `
    <div style="margin-bottom: 12px;">
      <button type="button" class="pill" data-close-topic="1">← Back to Desk Paths</button>
    </div>
    <div class="card" style="background: ${esc(tp.tint)};">
      <div class="topic-area">${esc(tp.area)}</div>
      <h2 class="h2">${esc(tp.title)}</h2>
      <p class="subtitle" style="color: var(--text);">${esc(tp.subtitle)}</p>
      <div class="citation">Source: ${esc(tp.sourceTitle)}</div>
      <a class="link-btn" href="${esc(tp.url)}" target="_blank" rel="noopener noreferrer">Open indiapost.gov.in Reference ↗</a>
    </div>
    ${tp.steps
      .map(
        (st, idx) => `
      <div class="step-card">
        <div class="step-num">${idx + 1}</div>
        <div>
          <div style="font-weight:800;">${esc(st.title)}</div>
          <div class="field-line">${esc(st.text)}</div>
        </div>
      </div>
    `
      )
      .join('')}
    <button type="button" class="btn ${done ? 'btn-secondary' : 'btn-primary'} btn-block" data-toggle-topic-done="${esc(tp.id)}">
      ${done ? '✓ Marked Completed (Tap to Undo)' : 'Mark Path as Completed'}
    </button>
  `;
}

function renderHome(copy) {
  const pct = getProgressPercent();
  const isTe = state.prefs.lang === 'te';
  const todayKey = getTodayKey();
  const todayStats = (state.progress.dailyStats && state.progress.dailyStats[todayKey]) || {
    answered: 0,
    correct: 0,
    pagesRead: 0,
  };
  const streak = computeStudyStreak(state.progress.dailyStats || {});
  const goal = Number(state.progress.dailyGoalTarget || 15);
  const mistakesCount = Object.values(state.progress.quizAnswers || {}).filter((x) => x && !x.correct).length;
  const savedCount = (state.progress.bookmarkedMcqs || []).length;
  const goalPct = Math.min(100, Math.round((todayStats.answered / Math.max(1, goal)) * 100));
  return `
    <section class="hero">
      <div class="hero-grid">
        <div>
          <div class="hero-top">
            <span class="hero-eyebrow">${esc(copy.home.eyebrow)}</span>
            <span class="hero-mark">30.06.2026</span>
          </div>
          <h1 class="hero-title">${esc(copy.home.heroTitle)}</h1>
          <p class="hero-body">${esc(copy.home.heroBody)}</p>
          <div class="hero-actions">
            <button type="button" class="btn btn-primary" data-tab="Library">${esc(copy.home.ctaLibrary || 'Open Study Library')}</button>
            <button type="button" class="btn btn-secondary" data-go-learn="acts">${esc(copy.home.ctaLearn)}</button>
            <button type="button" class="btn btn-secondary" data-go-learn="exams">${esc(copy.home.ctaExams)}</button>
            <button type="button" class="btn btn-secondary" data-go-learn="flows">${esc(copy.home.ctaFlows)}</button>
          </div>
        </div>
        <div class="app-label-wrap">
          <img
            src="./assets/app-label.jpg"
            alt="Lucky's Post Office Guide — Know the rule. Serve with confidence. Savings Schemes, PLI, RPLI. Visual learning, Practice cases, Official source links. Independent employee learning concept."
            class="app-label-img"
          />
        </div>
      </div>
    </section>

    <div class="stats-row">
      <div class="stat">
        <div class="stat-value">${PART1_CHAPTERS.length}</div>
        <div class="stat-label">${esc(copy.home.statModules)}</div>
      </div>
      <div class="stat">
        <div class="stat-value">${ACTS_AND_MANUALS.length}</div>
        <div class="stat-label">${esc(copy.home.statActs)}</div>
      </div>
      <div class="stat">
        <div class="stat-value">38</div>
        <div class="stat-label">${esc(copy.home.statExams)}</div>
      </div>
      <div class="stat">
        <div class="stat-value">${pct}%</div>
        <div class="stat-label">${esc(copy.home.statCompleted)}</div>
      </div>
    </div>

    <div class="notice warn">
      <div class="notice-label">${esc(copy.home.disclaimerLabel)}</div>
      <div class="notice-body">${esc(copy.home.disclaimerText)}</div>
    </div>

    <div class="card" style="border-color: var(--accent);">
      <div class="row-between">
        <span class="badge warn">DAILY DISCIPLINE · ${todayKey}</span>
        <span class="topic-area">STREAK: ${streak} DAY(S)</span>
      </div>
      <h3 class="topic-title" style="margin-top:8px;">
        ${isTe ? `నేటి లక్ష్యం: ${todayStats.answered} / ${goal} MCQs పూర్తి` : `Today's Study Target: ${todayStats.answered} / ${goal} MCQs Solved`}
      </h3>
      <div class="lib-progress-track">
        <div class="lib-progress-fill" style="width:${goalPct}%"></div>
      </div>
      <div class="lib-toolbar">
        <button type="button" class="btn btn-primary" style="min-height:40px; padding:8px 14px;" data-start-daily-drill="1">
          ⚡ Practice Today's 10 MCQs →
        </button>
        <button type="button" class="pill" data-go-learn="topics">📖 Study Modules (${STUDY_SUBJECTS.length} Subjects)</button>
        <button type="button" class="pill" data-open-mistakes="1">✕ Mistake Book (${mistakesCount})</button>
        <button type="button" class="pill" data-open-saved-mcqs="1">★ Saved (${savedCount})</button>
      </div>
    </div>

    <div class="card" style="background: var(--surface-alt); border-color: var(--primary-bright);">
      <div class="row-between">
        <span class="badge done">${isTe ? 'పరీక్షా సన్నద్ధత · EN ⇄ తెలుగు' : 'EXAM SUITE · GDS→PA & PA→IP'}</span>
        <span class="topic-area">${EXAM_PYQ_BANK.length} PYQs + ${IP_PAPER2_SPECIMENS.length} PAPER-II</span>
      </div>
      <h3 class="topic-title" style="margin-top:8px;">${esc(copy.home.quickExamBannerTitle)}</h3>
      <p class="field-line">${esc(copy.home.quickExamBannerBody)}</p>
      <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:10px;">
        <button type="button" class="pill active" data-go-learn="exams">${isTe ? 'సిలబస్ & పుస్తకాలు తెరవండి' : 'Open Syllabus & 38-Ch IP Material'}</button>
        <button type="button" class="pill" data-go-pyqs="1">${isTe ? 'PYQ & రూల్-14 అభ్యాసం' : 'Practice Exam PYQs & Paper-II'}</button>
      </div>
    </div>

    <div class="section-head">
      <div class="eyebrow">COUNTER STUDY PATHS</div>
      <h2 class="h2">${esc(copy.home.quickModulesTitle)}</h2>
      <p class="subtitle">Tap any module for rule-by-rule Finacle menus, limits, and checklists.</p>
    </div>

    ${DESK_LEARNING_PATHS.map(renderTopicCard).join('')}

    ${renderDailyUpdatesDigest()}

    <div class="card">
      <div class="row-between">
        <span class="badge">OFFLINE BUNDLE READY</span>
        <span class="topic-area">${esc(OFFLINE_BUNDLE_META.correctedUpTo)}</span>
      </div>
      <div class="topic-title" style="margin-top:8px;">${esc(OFFLINE_BUNDLE_META.manualTitle)}</div>
      <div class="topic-sub">${esc(OFFLINE_BUNDLE_META.ingestedParts)} · ${esc(OFFLINE_BUNDLE_META.circulationOrder)}</div>
    </div>
  `;
}

function renderSchemesBody(q) {
  const subTabs = ['Schemes', 'Fees', 'Claims', 'TDS & NEFT'];
  const tabsHtml = `
    <div class="pill-row">
      ${subTabs
        .map(
          (name) =>
            `<button type="button" class="pill ${state.schemeSection === name ? 'active' : ''}" data-scheme-sec="${esc(name)}">${esc(name)}</button>`
        )
        .join('')}
    </div>
  `;

  if (state.schemeSection === 'Schemes') {
    const items = SCHEMES.filter((sc) =>
      matchesQuery([sc.code, sc.name, sc.rate, sc.eligibility, sc.withdrawalPmc, sc.menusAndForms, sc.citation], q)
    );
    return (
      tabsHtml +
      (items.length
        ? items
            .map((sc) => {
              const review = sc.reviewStatus !== 'Reviewed & Ingested';
              return `
                <article class="card">
                  <div class="row-between">
                    <span class="badge ${review ? 'warn' : ''}">${esc(sc.code)} · ${esc(sc.reviewStatus)}</span>
                  </div>
                  <h3 class="topic-title" style="margin-top:8px;">${esc(sc.name)}</h3>
                  <div class="scheme-rate">${esc(sc.rate)}</div>
                  <div class="field-line"><strong>Compounding / Payout:</strong> ${esc(sc.compounding)}</div>
                  <div class="field-line"><strong>Min / Max Deposit:</strong> ${esc(sc.minDeposit)} | ${esc(sc.maxDeposit)}</div>
                  <div class="field-line"><strong>Tenure / Dormancy:</strong> ${esc(sc.tenure)}</div>
                  <div class="field-line"><strong>Eligibility:</strong> ${esc(sc.eligibility)}</div>
                  <div class="field-line"><strong>Withdrawal / PMC / Loan:</strong> ${esc(sc.withdrawalPmc)}</div>
                  <div class="field-line"><strong>Tax / TDS:</strong> ${esc(sc.taxTds)}</div>
                  <div class="field-line"><strong>Menus &amp; Forms:</strong> ${esc(sc.menusAndForms)}</div>
                  <div class="citation">Citation: ${esc(sc.citation)}</div>
                  <a class="link-btn" href="${esc(sc.url)}" target="_blank" rel="noopener noreferrer">indiapost.gov.in Scheme Page ↗</a>
                </article>
              `;
            })
            .join('')
        : '<p class="subtitle">No matching schemes found.</p>')
    );
  }

  if (state.schemeSection === 'Fees') {
    const items = SERVICE_FEES.filter((f) => matchesQuery([f.item, f.fee, f.code, f.citation], q));
    return (
      tabsHtml +
      items
        .map(
          (f) => `
          <article class="card">
            <div class="topic-title">${esc(f.item)}</div>
            <div class="scheme-rate">${esc(f.fee)}</div>
            <div class="field-line"><strong>Menu / Form:</strong> ${esc(f.code)}</div>
            <div class="citation">${esc(f.citation)}</div>
          </article>
        `
        )
        .join('')
    );
  }

  if (state.schemeSection === 'Claims') {
    const items = DECEASED_CLAIM_MATRIX.filter((c) => matchesQuery([c.category, c.limit, c.docs, c.citation], q));
    return (
      tabsHtml +
      items
        .map(
          (c) => `
          <article class="card">
            <div class="topic-title">${esc(c.category)}</div>
            <div class="scheme-rate">${esc(c.limit)}</div>
            <div class="field-line"><strong>Timeline:</strong> ${esc(c.timeline)}</div>
            <div class="field-line"><strong>Required Forms &amp; Docs:</strong> ${esc(c.docs)}</div>
            <div class="citation">${esc(c.citation)}</div>
          </article>
        `
        )
        .join('')
    );
  }

  const items = TDS_AND_NEFT_SUMMARY.filter((tItem) => matchesQuery([tItem.title, tItem.rule, tItem.citation], q));
  return (
    tabsHtml +
    items
      .map(
        (tItem) => `
        <article class="card">
          <div class="topic-title">${esc(tItem.title)}</div>
          <div class="field-line">${esc(tItem.rule)}</div>
          <div class="citation">${esc(tItem.citation)}</div>
        </article>
      `
      )
      .join('')
  );
}

function renderFlowsBody(q) {
  const items = WORKFLOW_DIAGRAMS.filter((f) =>
    matchesQuery(
      [
        f.title,
        f.area,
        f.summary,
        f.docCitation,
        ...f.steps.map((s) => `${s.action} ${s.detail || ''} ${s.branch || ''} ${(s.menus || []).join(' ')}`),
      ],
      q
    )
  );
  if (!items.length) return '<p class="subtitle">No matching workflow diagrams found.</p>';

  return items
    .map((flow) => {
      const open = state.expandedFlowId === flow.id;
      const done = state.progress.completedFlows.includes(flow.id);
      return `
        <article class="card">
          <div class="row-between">
            <span class="topic-area">${esc(flow.area.toUpperCase())}</span>
            ${done ? '<span class="badge done">✓ Reviewed</span>' : ''}
          </div>
          <h3 class="topic-title">${esc(flow.title)}</h3>
          <p class="topic-sub">${esc(flow.summary)}</p>
          <div class="citation">Citation: ${esc(flow.docCitation)}</div>
          <div style="margin-top: 10px; display: flex; flex-wrap: wrap; gap: 8px;">
            <button type="button" class="pill ${open ? 'active' : ''}" data-toggle-flow="${esc(flow.id)}">
              ${open ? 'Hide Flow Steps ▲' : `Open ${flow.steps.length} Steps & Escalation Gates ▼`}
            </button>
            <button type="button" class="pill" data-mark-flow="${esc(flow.id)}">
              ${done ? '✓ Completed' : 'Mark Flow Complete'}
            </button>
          </div>
          ${
            open
              ? `
            <div style="margin-top: 14px;">
              ${flow.steps
                .map(
                  (st) => `
                <div class="step-card">
                  <div class="step-num">${esc(st.num)}</div>
                  <div style="flex:1;">
                    <div class="topic-area">${esc(st.actor)}</div>
                    <div style="font-weight:800; margin-top:2px;">${esc(st.action)}</div>
                    ${
                      st.menus && st.menus.length
                        ? `<div style="margin:6px 0;">${st.menus.map((m) => `<span class="code-chip">${esc(m)}</span>`).join('')}</div>`
                        : ''
                    }
                    ${st.detail ? `<div class="field-line">${esc(st.detail)}</div>` : ''}
                    ${st.branch ? `<div class="flow-branch"><strong>Decision Branch:</strong> ${esc(st.branch)}</div>` : ''}
                  </div>
                </div>
              `
                )
                .join('')}
              <div class="notice danger" style="margin-top:10px; margin-bottom:0;">
                <div class="notice-label">STOP &amp; ESCALATE CHECKPOINTS</div>
                <ul class="list-ul" style="margin-bottom:0;">
                  ${flow.stopEscalate.map((s) => `<li>${esc(s)}</li>`).join('')}
                </ul>
              </div>
            </div>
          `
              : ''
          }
        </article>
      `;
    })
    .join('');
}

function renderManualBody(q) {
  const secTabs = [
    { key: 'part1', label: `Part-I Chapters (${PART1_CHAPTERS.length})` },
    { key: 'part2', label: `Part-II Appendices (${PART2_APPENDICES.length} cards / I–XXIX)` },
    { key: 'menus', label: `Menus & Forms (${FINACLE_AND_FORMS_QUICK.length})` },
  ];
  const tabsHtml = `
    <div class="pill-row">
      ${secTabs
        .map(
          (tItem) =>
            `<button type="button" class="pill ${state.manualSection === tItem.key ? 'active' : ''}" data-manual-sec="${esc(tItem.key)}">${esc(tItem.label)}</button>`
        )
        .join('')}
    </div>
  `;

  if (state.manualSection === 'part1') {
    const items = PART1_CHAPTERS.filter((c) =>
      matchesQuery([c.num, c.title, c.rules, c.summary, ...(c.keyPoints || []), ...(c.menus || []), ...(c.forms || [])], q)
    );
    return (
      tabsHtml +
      (items.length
        ? items
            .map((ch) => {
              const open = state.expandedChapterId === ch.id || Boolean(q);
              const bookmarked = state.progress.bookmarks.includes(ch.id);
              const readDone = state.progress.completedChapters.includes(ch.id);
              return `
                <article class="card">
                  <div class="row-between">
                    <span class="badge">${esc(ch.num)} · ${esc(ch.rules)} · ${esc(ch.pages)}</span>
                    <div style="display:flex; gap:6px;">
                      <button type="button" class="pill" data-bookmark="${esc(ch.id)}">${bookmarked ? '★ Saved' : '☆ Save'}</button>
                      <button type="button" class="pill" data-chapter-done="${esc(ch.id)}">${readDone ? '✓ Read' : 'Mark Read'}</button>
                    </div>
                  </div>
                  <h3 class="topic-title" style="margin-top:8px;">${esc(ch.title)}</h3>
                  <p class="field-line">${esc(ch.summary)}</p>
                  <button type="button" class="pill" data-toggle-ch="${esc(ch.id)}" style="margin-top:6px;">
                    ${open ? 'Hide Key Rules & Menus ▲' : 'Show Key Rules, Menus & Forms ▼'}
                  </button>
                  ${
                    open
                      ? `
                    <ul class="list-ul">
                      ${(ch.keyPoints || []).map((kp) => `<li>${esc(kp)}</li>`).join('')}
                    </ul>
                    ${
                      ch.menus && ch.menus.length
                        ? `<div class="field-line"><strong>Finacle / DREAM Menus:</strong> ${ch.menus.map((m) => `<span class="code-chip">${esc(m)}</span>`).join('')}</div>`
                        : ''
                    }
                    ${
                      ch.forms && ch.forms.length
                        ? `<div class="field-line"><strong>Forms &amp; Registers:</strong> ${ch.forms.map((f) => `<span class="code-chip">${esc(f)}</span>`).join('')}</div>`
                        : ''
                    }
                  `
                      : ''
                  }
                </article>
              `;
            })
            .join('')
        : '<p class="subtitle">No matching chapters found.</p>')
    );
  }

  if (state.manualSection === 'part2') {
    const items = PART2_APPENDICES.filter((a) => matchesQuery([a.code, a.title, a.details, a.pages], q));
    return (
      tabsHtml +
      (items.length
        ? items
            .map((a) => {
              const bookmarked = state.progress.bookmarks.includes(a.id);
              return `
                <article class="card">
                  <div class="row-between">
                    <span class="badge">${esc(a.code)} · Part-II ${esc(a.pages)}</span>
                    <button type="button" class="pill" data-bookmark="${esc(a.id)}">${bookmarked ? '★ Saved' : '☆ Save'}</button>
                  </div>
                  <h3 class="topic-title" style="margin-top:8px;">${esc(a.title)}</h3>
                  <p class="field-line">${esc(a.details)}</p>
                </article>
              `;
            })
            .join('')
        : '<p class="subtitle">No matching appendices found.</p>')
    );
  }

  const items = FINACLE_AND_FORMS_QUICK.filter((m) => matchesQuery([m.code, m.group, m.role], q));
  return (
    tabsHtml +
    items
      .map(
        (m) => `
        <article class="card">
          <div class="row-between">
            <span class="code-chip">${esc(m.code)}</span>
            <span class="topic-area">${esc(m.group)}</span>
          </div>
          <p class="field-line" style="margin-top:8px;">${esc(m.role)}</p>
        </article>
      `
      )
      .join('')
  );
}

function renderActsBody(q) {
  const isTe = state.prefs.lang === 'te';
  const catHtml = `
    <div class="pill-row">
      ${ACTS_AND_MANUAL_CATEGORIES.map(
        (c) => `
        <button type="button" class="pill ${state.actsCategory === c.id ? 'active' : ''}" data-acts-cat="${esc(c.id)}">
          ${esc(isTe ? c.labelTe : c.labelEn)}
        </button>
      `
      ).join('')}
    </div>
  `;

  const items = ACTS_AND_MANUALS.filter((item) => {
    if (state.actsCategory !== 'all' && item.category !== state.actsCategory) return false;
    return matchesQuery(
      [
        item.code,
        item.title,
        item.titleTe || '',
        item.summary,
        item.summaryTe || '',
        item.examRelevance || '',
        item.citation,
        ...(item.keyRules || []),
      ],
      q
    );
  });

  if (!items.length) return catHtml + '<p class="subtitle">No matching Act, PO Guide, or Postal Manual found.</p>';

  return (
    catHtml +
    items
      .map((item) => {
        const open = state.expandedActId === item.id || Boolean(q);
        const saved = state.progress.bookmarks.includes(item.id);
        return `
          <article class="card">
            <div class="row-between">
              <span class="badge ${item.verified ? 'done' : 'warn'}">${esc(item.code)}</span>
              <button type="button" class="pill" data-bookmark="${esc(item.id)}">${saved ? '★ Saved' : '☆ Save'}</button>
            </div>
            <h3 class="topic-title" style="margin-top:8px;">${esc(item.title)}</h3>
            ${isTe && item.titleTe ? `<div class="scheme-rate" style="margin-top:4px;">${esc(item.titleTe)}</div>` : ''}
            <div class="field-line"><strong>Authority / Status:</strong> ${esc(item.effectiveDate)} · ${esc(item.authority)}</div>
            <p class="field-line">${esc(isTe && item.summaryTe ? item.summaryTe : item.summary)}</p>
            ${item.examRelevance ? `<div class="field-line"><strong>Exam Relevance:</strong> ${esc(item.examRelevance)}</div>` : ''}
            <button type="button" class="pill ${open ? 'active' : ''}" data-toggle-act="${esc(item.id)}" style="margin-top:6px;">
              ${open ? 'Hide Provisions & Rules ▲' : `Open ${item.keyRules.length} Statutory Rules & Citations ▼`}
            </button>
            ${
              open
                ? `
              <ul class="list-ul">
                ${(item.keyRules || []).map((r) => `<li>${esc(r)}</li>`).join('')}
              </ul>
              <div class="citation">Source: ${esc(item.citation)}</div>
              <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:8px;">
                ${
                  DIGITAL_BOOK_LINKS[item.id]
                    ? `<button type="button" class="pill active" data-open-source-page="${esc(DIGITAL_BOOK_LINKS[item.id].docId)}:${DIGITAL_BOOK_LINKS[item.id].page}">📖 ${esc(DIGITAL_BOOK_LINKS[item.id].label)} →</button>`
                    : ''
                }
                <a class="link-btn" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">Open on www.indiapost.gov.in ↗</a>
              </div>
            `
                : ''
            }
          </article>
        `;
      })
      .join('')
  );
}

function renderExamsBody(q) {
  const isTe = state.prefs.lang === 'te';
  const filterHtml = `
    <div class="notice">
      <div class="notice-label">${isTe ? 'డిపార్ట్‌మెంటల్ పరీక్షా సిలబస్ & పుస్తకాలు (30.06.2026)' : 'DEPARTMENTAL EXAMS · SYLLABUS, BOOKS & 38-CH IP MATERIAL'}</div>
      <div class="notice-body">
        ${
          isTe
            ? 'GDS → PA/SA (Paper-I 100 మార్కులు + DEST) మరియు PA → Inspector Posts (3 పేపర్లు = 600 మార్కులు) పూర్తి సిలబస్, పుస్తకాలు మరియు PTC వడోదర IP స్టడీ మెటీరియల్.'
            : 'Revised DoP LDCE syllabi, prescribed booklists, and complete 7-Part / 38-Chapter PTC Vadodara IP Induction Material corrected up to 30.06.2026.'
        }
      </div>
    </div>
    <div class="pill-row">
      <button type="button" class="pill ${state.examTrackFilter === 'all' ? 'active' : ''}" data-exam-track="all">${isTe ? 'అన్నీ' : 'All Exams'}</button>
      <button type="button" class="pill ${state.examTrackFilter === 'gds-to-pa' ? 'active' : ''}" data-exam-track="gds-to-pa">GDS → PA/SA</button>
      <button type="button" class="pill ${state.examTrackFilter === 'pa-to-ip' ? 'active' : ''}" data-exam-track="pa-to-ip">PA → Inspector Posts</button>
      <button type="button" class="pill" data-go-pyqs="1">${isTe ? 'PYQ క్విజ్‌లు →' : 'Open Exam PYQs →'}</button>
    </div>
  `;

  const tracks = EXAM_TRACKS.filter((tr) => {
    if (state.examTrackFilter !== 'all' && tr.id !== state.examTrackFilter) return false;
    return matchesQuery(
      [
        tr.code,
        tr.title,
        tr.titleTe || '',
        tr.meritBasis,
        ...tr.prescribedBooks,
        ...tr.papers.flatMap((p) => [p.paper, p.paperTe || '', ...p.topics]),
      ],
      q
    );
  });

  const tracksHtml = tracks
    .map(
      (tr) => `
    <article class="card">
      <span class="badge done">${esc(tr.code)}</span>
      <h3 class="topic-title" style="margin-top:8px;">${esc(tr.title)}</h3>
      ${isTe && tr.titleTe ? `<div class="scheme-rate">${esc(tr.titleTe)}</div>` : ''}
      <div class="field-line"><strong>Pattern / Merit:</strong> ${esc(isTe && tr.meritBasisTe ? tr.meritBasisTe : tr.meritBasis)}</div>
      <div class="field-line"><strong>Qualifying Marks:</strong> ${esc(tr.qualifyingMarks)}</div>
      <div class="field-line"><strong>Circular / Cutoff Note:</strong> ${esc(tr.keyCircularNote)}</div>
      ${tr.papers
        .map(
          (pp) => `
        <div class="notice" style="margin:10px 0 6px; padding:10px 12px;">
          <div class="notice-label">${esc(isTe && pp.paperTe ? pp.paperTe : pp.paper)}</div>
          <ul class="list-ul" style="margin:6px 0 0;">
            ${pp.topics.map((tp) => `<li>${esc(tp)}</li>`).join('')}
          </ul>
        </div>
      `
        )
        .join('')}
      <div class="topic-area" style="margin-top:10px;">PRESCRIBED BOOKS &amp; MANUALS (${tr.prescribedBooks.length})</div>
      <ul class="list-ul">
        ${tr.prescribedBooks.map((bk) => `<li>${esc(bk)}</li>`).join('')}
      </ul>
    </article>
  `
    )
    .join('');

  const parts = IP_MATERIAL_PARTS.filter((pt) =>
    matchesQuery([pt.part, pt.title, pt.titleTe || '', ...pt.chapters], q)
  );

  const partsHtml = `
    <div class="section-head" style="margin-top: 18px;">
      <div class="eyebrow">PTC VADODARA COMPENDIUM · CORRECTED UP TO 30.06.2026</div>
      <h3 class="h2">${isTe ? 'IP ఇండక్షన్ పూర్తి స్టడీ మెటీరియల్ (7 భాగాలు · 38 అధ్యాయాలు)' : 'Complete IP Study Material — 7 Parts (38 Chapters)'}</h3>
    </div>
    ${parts
      .map((pt) => {
        const open = state.expandedIpPartId === pt.id || Boolean(q);
        return `
        <article class="card">
          <div class="row-between">
            <span class="badge">${esc(pt.part)} · ${esc(pt.pages)}</span>
          </div>
          <h3 class="topic-title" style="margin-top:8px;">${esc(pt.title)}</h3>
          ${isTe && pt.titleTe ? `<div class="scheme-rate">${esc(pt.titleTe)}</div>` : ''}
          <button type="button" class="pill ${open ? 'active' : ''}" data-toggle-ip-part="${esc(pt.id)}" style="margin-top:6px;">
            ${open ? 'Hide Chapter Notes ▲' : `Open ${pt.chapters.length} Study Units ▼`}
          </button>
          ${
            open
              ? `
            <ul class="list-ul">
              ${pt.chapters.map((ch) => `<li>${esc(ch)}</li>`).join('')}
            </ul>
          `
              : ''
          }
        </article>
      `;
      })
      .join('')}
  `;

  return filterHtml + tracksHtml + partsHtml;
}

function renderLearnResults(copy) {
  const q = state.query.trim().toLowerCase();
  const isTe = state.prefs.lang === 'te';
  if (state.learnMode === 'topics') {
    return renderStudyModulesBody(state, q, isTe);
  }
  if (state.learnMode === 'schemes') return renderSchemesBody(q);
  if (state.learnMode === 'flows') return renderFlowsBody(q);
  if (state.learnMode === 'acts') return renderActsBody(q);
  if (state.learnMode === 'exams') return renderExamsBody(q);
  return renderManualBody(q);
}

function renderLearn(copy) {
  if (state.selectedTopicId) {
    const tp = DESK_LEARNING_PATHS.find((x) => x.id === state.selectedTopicId);
    if (tp) return renderTopicDetail(tp);
  }

  const modes = [
    { key: 'topics', label: copy.learn.subTabs.topics },
    { key: 'schemes', label: copy.learn.subTabs.schemes },
    { key: 'flows', label: copy.learn.subTabs.flows },
    { key: 'manual', label: copy.learn.subTabs.manual },
    { key: 'acts', label: copy.learn.subTabs.acts },
    { key: 'exams', label: copy.learn.subTabs.exams },
  ];

  return `
    <div class="section-head">
      <div class="eyebrow">${esc(copy.learn.eyebrow)}</div>
      <h2 class="h2">${esc(copy.learn.title)}</h2>
      <p class="subtitle">${esc(copy.learn.detail)}</p>
    </div>

    <div class="pill-row">
      ${modes
        .map(
          (m) =>
            `<button type="button" class="pill ${state.learnMode === m.key ? 'active' : ''}" data-learn-mode="${esc(m.key)}">${esc(m.label)}</button>`
        )
        .join('')}
    </div>

    <input
      id="learn-search"
      type="search"
      class="search-box"
      value="${esc(state.query)}"
      placeholder="${esc(copy.learn.searchPlaceholder)}"
      aria-label="${esc(copy.learn.searchPlaceholder)}"
    />

    <div id="learn-results">${renderLearnResults(copy)}</div>
  `;
}

function renderMcqCard(qz, idx, isTe) {
  const ans = state.progress.quizAnswers[qz.id];
  const headerTag = qz.exam ? `${qz.exam} · ${qz.paper}` : qz.topic;
  const saved = (state.progress.bookmarkedMcqs || []).includes(qz.id);
  return `
    <article class="card">
      <div class="row-between">
        <span class="topic-area">Q${idx + 1} · ${esc(headerTag.toUpperCase())}</span>
        <div style="display:flex; gap:6px; align-items:center;">
          ${qz.sourceTag ? `<span class="badge warn">${esc(qz.sourceTag)}</span>` : ''}
          <button type="button" class="pill ${saved ? 'active' : ''}" data-bookmark-mcq="${esc(qz.id)}">
            ${saved ? '★ Saved' : '☆ Save'}
          </button>
        </div>
      </div>
      <h3 class="topic-title" style="margin:8px 0;">${esc(qz.question)}</h3>
      ${isTe && qz.questionTe ? `<div class="scheme-rate" style="margin-bottom:10px;">తెలుగు: ${esc(qz.questionTe)}</div>` : ''}
      ${qz.options
        .map((opt, optIdx) => {
          let cls = 'quiz-opt';
          if (ans) {
            if (optIdx === qz.correctIndex) cls += ' correct';
            else if (optIdx === ans.selectedIndex) cls += ' wrong';
          }
          return `<button type="button" class="${cls}" data-quiz-id="${esc(qz.id)}" data-opt-idx="${optIdx}">${String.fromCharCode(65 + optIdx)}. ${esc(opt)}</button>`;
        })
        .join('')}
      ${
        ans
          ? `
        <div class="notice ${ans.correct ? '' : 'warn'}" style="margin-top:8px; margin-bottom:0;">
          <div class="notice-label">${ans.correct ? '✓ CORRECT' : '✕ REVIEW RULE'}</div>
          <div class="notice-body">${esc(qz.rationale)}</div>
          <div class="citation">Citation: ${esc(qz.citation)}</div>
        </div>
      `
          : ''
      }
    </article>
  `;
}

const MCQ_PAGE_SIZE = 20;

function renderPagerHtml(totalItems, curPage, totalPages, startIdx, attrName) {
  if (totalItems === 0) return '';
  const endIdx = Math.min(totalItems, startIdx + MCQ_PAGE_SIZE);
  const prevPage = Math.max(1, curPage - 1);
  const nextPage = Math.min(totalPages, curPage + 1);
  return `
    <div class="pager-bar">
      <button type="button" class="pill" ${curPage <= 1 ? 'disabled' : ''} data-${attrName}="${prevPage}">◀ Prev 20</button>
      <span class="pager-info">${startIdx + 1}–${endIdx} of ${totalItems} · Page ${curPage}/${totalPages}</span>
      <button type="button" class="pill" ${curPage >= totalPages ? 'disabled' : ''} data-${attrName}="${nextPage}">Next 20 ▶</button>
    </div>
  `;
}

function renderScenarios(copy) {
  const isTe = state.prefs.lang === 'te';
  const uniqueTotal = CORE_RULE_QUIZZES.length + EXAM_PYQ_BANK.length;
  const quizEntries = Object.values(state.progress.quizAnswers);
  const correctCount = quizEntries.filter((x) => x && x.correct).length;

  let bodyHtml = '';
  if (state.scenariosMode === 'cases') {
    bodyHtml = CASE_SCENARIOS.map((c) => {
      const revealed = state.revealedCases.has(c.id);
      const reviewed = state.progress.reviewedScenarios.includes(c.id);
      return `
        <article class="card">
          <div class="row-between">
            <span class="topic-area">${esc(c.area.toUpperCase())}</span>
            ${reviewed ? '<span class="badge done">✓ Reviewed</span>' : ''}
          </div>
          <h3 class="topic-title">${esc(c.title)}</h3>
          <p class="field-line">${esc(c.prompt)}</p>
          <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:10px;">
            <button type="button" class="pill ${revealed ? 'active' : ''}" data-toggle-case="${esc(c.id)}">
              ${revealed ? 'Hide Official Resolution ▲' : 'Reveal Official Resolution ▼'}
            </button>
            <button type="button" class="pill" data-review-case="${esc(c.id)}">
              ${reviewed ? '✓ Marked Reviewed' : 'Mark Reviewed'}
            </button>
          </div>
          ${
            revealed
              ? `
            <div class="notice" style="margin-top:12px; margin-bottom:0;">
              <div class="notice-label">CITED COUNTER ACTION</div>
              <div class="notice-body">${esc(c.answer)}</div>
              <div class="citation">Citation: ${esc(c.citation)}</div>
            </div>
          `
              : ''
          }
        </article>
      `;
    }).join('');
  } else if (state.scenariosMode === 'quizzes') {
    const qLower = state.quizSearch.trim().toLowerCase();
    const quizSubjects = [
      'ALL',
      'CBS Manual-2026',
      'PO Guide I & II',
      'Products & POSB/PLI',
      'IT Modernization',
      'Manual V/VI/VII & SB Orders',
      'Postal Knowledge',
      'GK & Ethics',
      'Arithmetic',
      'Reasoning',
    ];
    const quizYears = ['ALL', '2026', '2024', '2023', '2022', '2021', '2020', '2019'];
    const basePool =
      state.quizModeFilter === 'daily'
        ? getDailyDrillQuestions(RULE_QUIZZES, 10)
        : RULE_QUIZZES;
    const savedSet = new Set(state.progress.bookmarkedMcqs || []);
    const mistakesTotal = Object.values(state.progress.quizAnswers || {}).filter((x) => x && !x.correct).length;
    const filteredQuizzes = basePool.filter((item) => {
      if (state.quizModeFilter === 'mistakes') {
        const a = state.progress.quizAnswers[item.id];
        if (!a || a.correct) return false;
      }
      if (state.quizModeFilter === 'saved' && !savedSet.has(item.id)) return false;
      if (state.quizSubjectFilter !== 'ALL' && item.subject !== state.quizSubjectFilter) return false;
      if (state.quizYearFilter !== 'ALL' && item.year !== state.quizYearFilter) return false;
      if (qLower) {
        const hay = `${item.question} ${item.questionTe || ''} ${item.topic || ''} ${item.circle || ''} ${item.options.join(' ')}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
    const answeredInDeck = filteredQuizzes.filter((it) => Boolean(state.progress.quizAnswers[it.id])).length;
    const correctInDeck = filteredQuizzes.filter((it) => state.progress.quizAnswers[it.id]?.correct).length;
    const deckPct = filteredQuizzes.length ? Math.round((answeredInDeck / filteredQuizzes.length) * 100) : 0;
    const deckAcc = answeredInDeck ? Math.round((correctInDeck / answeredInDeck) * 100) : 0;
    const totalPages = Math.max(1, Math.ceil(filteredQuizzes.length / MCQ_PAGE_SIZE));
    const curPage = Math.min(state.quizPage, totalPages);
    const startIdx = (curPage - 1) * MCQ_PAGE_SIZE;
    const pagedQuizzes = filteredQuizzes.slice(startIdx, startIdx + MCQ_PAGE_SIZE);
    const pagerHtml = renderPagerHtml(filteredQuizzes.length, curPage, totalPages, startIdx, 'quiz-page');

    bodyHtml = `
      <div class="card">
        <div class="row-between">
          <div>
            <div class="topic-area">ALL MCQS (CBS MANUAL-2026 + 2019–2024 PYQ PAPERS)</div>
            <div class="topic-title">${correctCount} / ${uniqueTotal} solved (${quizEntries.length} answered) · ${filteredQuizzes.length} in deck (${deckAcc}% deck accuracy)</div>
          </div>
          <button type="button" class="pill" data-reset-quiz="1">Reset Quiz</button>
        </div>
        <div class="lib-progress-track" aria-label="Quiz progress">
          <div class="lib-progress-fill" style="width:${deckPct}%"></div>
        </div>
        <div class="pill-row" style="margin-top:10px; margin-bottom:0;">
          <button type="button" class="pill ${state.quizModeFilter === 'all' ? 'active' : ''}" data-quiz-mode="all">All MCQs</button>
          <button type="button" class="pill ${state.quizModeFilter === 'daily' ? 'active' : ''}" data-quiz-mode="daily">⚡ Today's 10-MCQ Drill</button>
          <button type="button" class="pill ${state.quizModeFilter === 'mistakes' ? 'active' : ''}" data-quiz-mode="mistakes">✕ Mistake Book (${mistakesTotal})</button>
          <button type="button" class="pill ${state.quizModeFilter === 'saved' ? 'active' : ''}" data-quiz-mode="saved">★ Saved MCQs (${savedSet.size})</button>
        </div>
      </div>

      <input
        id="quiz-search"
        type="search"
        class="search-box"
        value="${esc(state.quizSearch)}"
        placeholder="Search MCQs by keyword, Finacle menu, rule, PLI, POSB, circle..."
        aria-label="Search MCQs"
      />

      <div class="pill-row">
        ${quizSubjects
          .map(
            (sub) =>
              `<button type="button" class="pill ${state.quizSubjectFilter === sub ? 'active' : ''}" data-quiz-subject="${esc(sub)}">${
                sub === 'ALL' ? `All MCQs (${RULE_QUIZZES.length})` : esc(sub)
              }</button>`
          )
          .join('')}
      </div>

      <div class="pill-row">
        ${quizYears
          .map(
            (yr) =>
              `<button type="button" class="pill ${state.quizYearFilter === yr ? 'active' : ''}" data-quiz-year="${esc(yr)}">${
                yr === 'ALL' ? 'All Years' : yr === '2026' ? '2026 CBS' : esc(yr)
              }</button>`
          )
          .join('')}
      </div>

      ${pagerHtml}
      ${
        pagedQuizzes.length
          ? pagedQuizzes.map((qz, idx) => renderMcqCard(qz, startIdx + idx, isTe)).join('')
          : '<p class="subtitle">No MCQs match the active search or filters.</p>'
      }
      ${pagerHtml}
    `;
  } else {
    const qLower = state.pyqSearch.trim().toLowerCase();
    const pyqYears = ['ALL', 'Statutory 2024–26', '2024', '2023', '2022', '2021', '2020', '2019'];
    const pyqSubjects = [
      'ALL',
      'PO Guide I & II',
      'Products & POSB/PLI',
      'IT Modernization',
      'Manual V/VI/VII & SB Orders',
      'Postal Knowledge',
      'GK & Ethics',
      'Arithmetic',
      'Reasoning',
    ];
    const circleList = Array.from(
      new Set(EXAM_PYQ_BANK.map((x) => x.circle).filter(Boolean))
    ).sort();

    const filteredPyqs = EXAM_PYQ_BANK.filter((item) => {
      if (state.pyqExamFilter !== 'ALL' && item.exam !== state.pyqExamFilter) return false;
      if (state.pyqYearFilter !== 'ALL' && item.year !== state.pyqYearFilter) return false;
      if (state.pyqSubjectFilter !== 'ALL' && item.subject !== state.pyqSubjectFilter) return false;
      if (state.pyqCircleFilter !== 'ALL' && item.circle !== state.pyqCircleFilter) return false;
      if (qLower) {
        const hay = `${item.question} ${item.questionTe || ''} ${item.topic || ''} ${item.circle || ''} ${item.options.join(' ')}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });

    const totalPages = Math.max(1, Math.ceil(filteredPyqs.length / MCQ_PAGE_SIZE));
    const curPage = Math.min(state.pyqPage, totalPages);
    const startIdx = (curPage - 1) * MCQ_PAGE_SIZE;
    const pagedPyqs = filteredPyqs.slice(startIdx, startIdx + MCQ_PAGE_SIZE);
    const pagerHtml = renderPagerHtml(filteredPyqs.length, curPage, totalPages, startIdx, 'pyq-page');

    bodyHtml = `
      <div class="card">
        <div class="row-between">
          <div>
            <div class="topic-area">2019–2024 PA/SA &amp; PA→IP PYQ PRACTICE + PAPER-II SPECIMENS</div>
            <div class="topic-title">${correctCount} / ${uniqueTotal} solved · ${filteredPyqs.length} matching</div>
          </div>
          <button type="button" class="pill" data-reset-quiz="1">Reset All</button>
        </div>
        <div class="pill-row" style="margin-top:10px; margin-bottom:0;">
          <button type="button" class="pill ${state.pyqExamFilter === 'ALL' ? 'active' : ''}" data-pyq-filter="ALL">All PYQs (${EXAM_PYQ_BANK.length})</button>
          <button type="button" class="pill ${state.pyqExamFilter === 'GDS→PA' ? 'active' : ''}" data-pyq-filter="GDS→PA">GDS → PA/SA</button>
          <button type="button" class="pill ${state.pyqExamFilter === 'PA→IP' ? 'active' : ''}" data-pyq-filter="PA→IP">PA → Inspector Posts</button>
        </div>
      </div>

      <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
        <input
          id="pyq-search"
          type="search"
          class="search-box"
          style="flex:1; min-width:220px; margin-bottom:0;"
          value="${esc(state.pyqSearch)}"
          placeholder="Search 2019–2024 PYQs (circle, topic, question)..."
          aria-label="Search Exam PYQs"
        />
        <select id="pyq-circle-select" class="filter-select" aria-label="Filter by Postal Circle">
          <option value="ALL" ${state.pyqCircleFilter === 'ALL' ? 'selected' : ''}>All Circles (${circleList.length})</option>
          ${circleList
            .map(
              (c) =>
                `<option value="${esc(c)}" ${state.pyqCircleFilter === c ? 'selected' : ''}>${esc(c)}</option>`
            )
            .join('')}
        </select>
      </div>

      <div class="pill-row">
        ${pyqYears
          .map(
            (yr) =>
              `<button type="button" class="pill ${state.pyqYearFilter === yr ? 'active' : ''}" data-pyq-year="${esc(yr)}">${
                yr === 'ALL' ? 'All Years' : esc(yr)
              }</button>`
          )
          .join('')}
      </div>

      <div class="pill-row">
        ${pyqSubjects
          .map(
            (sub) =>
              `<button type="button" class="pill ${state.pyqSubjectFilter === sub ? 'active' : ''}" data-pyq-subject="${esc(sub)}">${
                sub === 'ALL' ? 'All Subjects' : esc(sub)
              }</button>`
          )
          .join('')}
      </div>

      ${pagerHtml}
      ${
        pagedPyqs.length
          ? pagedPyqs.map((qz, idx) => renderMcqCard(qz, startIdx + idx, isTe)).join('')
          : '<p class="subtitle">No PYQs match the active search or filters.</p>'
      }
      ${pagerHtml}

      <div class="section-head" style="margin-top: 20px;">
        <div class="eyebrow">IP-LDCE PAPER-II · 50 MARKS · 1 HOUR</div>
        <h3 class="h2">${isTe ? 'నోటింగ్, డ్రాఫ్టింగ్ & రూల్-14 ఛార్జ్‌షీట్ నమూనాలు' : 'Noting, Drafting & Rule-14 Major Penalty Charge Sheet Practice'}</h3>
      </div>
      ${IP_PAPER2_SPECIMENS.map((sp) => renderPaper2RubricCard(sp, state, isTe)).join('')}
    `;
  }
  if (state.scenariosMode === 'analytics') {
    bodyHtml = renderProgressAnalytics(state, RULE_QUIZZES, EXAM_PYQ_BANK);
  }

  return `
    <div class="section-head">
      <div class="eyebrow">${esc(copy.scenarios.eyebrow)}</div>
      <h2 class="h2">${esc(copy.scenarios.title)}</h2>
      <p class="subtitle">${esc(copy.scenarios.detail)}</p>
    </div>

    <div class="notice warn">
      <div class="notice-label">PRACTICE SEPARATION NOTICE</div>
      <div class="notice-body">Scenarios, POSB rule quizzes, and GDS→PA / PA→IP PYQ questions are syllabus-grounded training aids. Verify live tariffs, circulars, and official QP keys on www.indiapost.gov.in.</div>
    </div>

    <div class="pill-row">
      <button type="button" class="pill ${state.scenariosMode === 'cases' ? 'active' : ''}" data-scen-mode="cases">
        ${esc(copy.scenarios.subTabs.cases)} (${CASE_SCENARIOS.length})
      </button>
      <button type="button" class="pill ${state.scenariosMode === 'quizzes' ? 'active' : ''}" data-scen-mode="quizzes">
        ${esc(copy.scenarios.subTabs.quizzes)} (${RULE_QUIZZES.length})
      </button>
      <button type="button" class="pill ${state.scenariosMode === 'pyqs' ? 'active' : ''}" data-scen-mode="pyqs">
        ${esc(copy.scenarios.subTabs.pyqs)} (${EXAM_PYQ_BANK.length})
      </button>
      <button type="button" class="pill ${state.scenariosMode === 'analytics' ? 'active' : ''}" data-scen-mode="analytics">
        📊 ${esc(copy.scenarios.subTabs.analytics || 'My Progress')}
      </button>
    </div>

    ${bodyHtml}
  `;
}

function renderSources(copy) {
  const modeTabs = [
    { key: 'catalog', label: copy.sources.subTabs.catalog },
    { key: 'offline', label: copy.sources.subTabs.offline },
    { key: 'settings', label: copy.sources.subTabs.settings },
  ];

  const tabsHtml = `
    <div class="pill-row">
      ${modeTabs
        .map(
          (m) =>
            `<button type="button" class="pill ${state.sourcesMode === m.key ? 'active' : ''}" data-src-mode="${esc(m.key)}">${esc(m.label)}</button>`
        )
        .join('')}
    </div>
  `;

  if (state.sourcesMode === 'catalog') {
    return `
      <div class="section-head">
        <div class="eyebrow">${esc(copy.sources.eyebrow)}</div>
        <h2 class="h2">${esc(copy.sources.title)}</h2>
        <p class="subtitle">${esc(copy.sources.detail)}</p>
      </div>
      ${tabsHtml}
      ${DOCUMENT_CATALOG.map(
        (doc) => `
        <article class="card">
          <div class="row-between">
            <span class="badge ${doc.verified ? 'done' : 'warn'}">${esc(doc.reviewStatus)}</span>
            <span class="topic-area">${esc(doc.docType)}</span>
          </div>
          <h3 class="topic-title" style="margin-top:8px;">${esc(doc.title)}</h3>
          <div class="field-line"><strong>Edition / Date:</strong> ${esc(doc.versionDate)}</div>
          <div class="field-line"><strong>Authority / Circular:</strong> ${esc(doc.effectiveRef)}</div>
          <p class="field-line">${esc(doc.scopeSummary)}</p>
          <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:8px;">
            ${
              DIGITAL_BOOK_LINKS[doc.id]
                ? `
                  <button type="button" class="pill active" data-open-source-page="${esc(DIGITAL_BOOK_LINKS[doc.id].docId)}:${DIGITAL_BOOK_LINKS[doc.id].page}">📖 ${esc(DIGITAL_BOOK_LINKS[doc.id].label)} →</button>
                  <button type="button" class="pill" data-lib-open-pdf="${esc(DIGITAL_BOOK_LINKS[doc.id].docId)}:${DIGITAL_BOOK_LINKS[doc.id].page}">📄 View Original PDF</button>
                `
                : ''
            }
            ${
              doc.id === 'sb-orders-2026'
                ? `
                  <button type="button" class="pill" data-lib-open-pdf="sb-orders-2024:1">📄 SB Orders 2024 PDF</button>
                  <button type="button" class="pill" data-lib-open-pdf="sb-orders-2023:1">📄 SB Orders 2023 PDF</button>
                  <button type="button" class="pill" data-lib-open-pdf="sb-circular-ekyc-2025:1">📄 e-KYC Circular 2025 PDF</button>
                  <button type="button" class="pill" data-lib-open-pdf="sb-orders-2007-legacy:1">📄 SB Orders 2007 PDF</button>
                `
                : ''
            }
            <a class="link-btn" href="${esc(doc.url)}" target="_blank" rel="noopener noreferrer">Open Official Source ↗</a>
          </div>
        </article>
      `
      ).join('')}

      <div class="section-head" style="margin-top: 20px;">
        <div class="eyebrow">OFFICIAL PORTALS</div>
        <h3 class="h2">indiapost.gov.in Direct Sections</h3>
      </div>
      ${OFFICIAL_SECTIONS.map(
        (sec) => `
        <article class="card row-between">
          <div>
            <div class="topic-area">${esc(sec.type)}</div>
            <div class="topic-title">${esc(sec.title)}</div>
          </div>
          <a class="pill" style="text-decoration:none;" href="${esc(sec.url)}" target="_blank" rel="noopener noreferrer">Open ↗</a>
        </article>
      `
      ).join('')}
    `;
  }

  if (state.sourcesMode === 'offline') {
    return `
      <div class="section-head">
        <div class="eyebrow">${esc(copy.sources.eyebrow)}</div>
        <h2 class="h2">${esc(copy.sources.subTabs.offline)}</h2>
      </div>
      ${tabsHtml}
      <article class="card">
        <span class="badge done">OFFLINE BUNDLE ACTIVE</span>
        <h3 class="topic-title" style="margin-top:8px;">${esc(OFFLINE_BUNDLE_META.manualTitle)}</h3>
        <div class="field-line"><strong>Corrected Up To:</strong> ${esc(OFFLINE_BUNDLE_META.correctedUpTo)}</div>
        <div class="field-line"><strong>Circulation Order:</strong> ${esc(OFFLINE_BUNDLE_META.circulationOrder)}</div>
        <div class="field-line"><strong>Bundled Coverage:</strong> ${esc(OFFLINE_BUNDLE_META.ingestedParts)}</div>
        <div class="field-line"><strong>Acts, Guides &amp; Manuals:</strong> ${ACTS_AND_MANUALS.length} statutory &amp; manual volumes (PO Act 2023, PO Rules/Reg 2024, PO Guide I &amp; II, Manual Vols II–VIII, Foreign Post Manual, POLI Rules 2011, CCS, GFR, RTI, BNS/BNSS/BSA)</div>
        <div class="field-line"><strong>Exams &amp; PYQs:</strong> ${EXAM_TRACKS.length} exam tracks (GDS→PA &amp; PA→IP), ${IP_MATERIAL_PARTS.length} IP study parts (38 chapters), ${EXAM_PYQ_BANK.length} PYQs + ${IP_PAPER2_SPECIMENS.length} Paper-II specimens</div>
        <div class="field-line"><strong>Schemes &amp; Tables:</strong> ${SCHEMES.length} scheme/PLI cards, ${SERVICE_FEES.length} fees, ${DECEASED_CLAIM_MATRIX.length} claim tracks, ${TDS_AND_NEFT_SUMMARY.length} TDS/NEFT rules</div>
        <div class="field-line"><strong>Saved Bookmarks:</strong> ${state.progress.bookmarks.length}</div>
      </article>
    `;
  }

  return `
    <div class="section-head">
      <div class="eyebrow">${esc(copy.sources.eyebrow)}</div>
      <h2 class="h2">${esc(copy.sources.subTabs.settings)}</h2>
    </div>
    ${tabsHtml}
    <div class="notice ${state.prefs.lang === 'te' ? '' : 'warn'}">
      <div class="notice-label">BILINGUAL STATUS (ENGLISH / తెలుగు)</div>
      <div class="notice-body">${esc(copy.sources.teNotice)}</div>
    </div>

    <article class="card">
      <div class="topic-title">${esc(copy.sources.langHeading)}</div>
      <div class="pill-row" style="margin-top:10px; margin-bottom:0;">
        <button type="button" class="pill ${state.prefs.lang === 'en' ? 'active' : ''}" data-set-lang="en">${esc(copy.sources.langOptions.en)}</button>
        <button type="button" class="pill ${state.prefs.lang === 'te' ? 'active' : ''}" data-set-lang="te">${esc(copy.sources.langOptions.te)}</button>
      </div>
    </article>

    <article class="card">
      <div class="topic-title">Text Scale</div>
      <div class="pill-row" style="margin-top:10px; margin-bottom:0;">
        <button type="button" class="pill ${state.prefs.fontScale === 'normal' ? 'active' : ''}" data-set-scale="normal">Normal (1.0x)</button>
        <button type="button" class="pill ${state.prefs.fontScale === 'large' ? 'active' : ''}" data-set-scale="large">Large (1.12x)</button>
        <button type="button" class="pill ${state.prefs.fontScale === 'xlarge' ? 'active' : ''}" data-set-scale="xlarge">Extra Large (1.24x)</button>
      </div>
    </article>

    <article class="card">
      <div class="row-between">
        <div>
          <div class="topic-title">High Contrast Mode</div>
          <div class="topic-sub">Stronger ink borders &amp; pure white surfaces for bright counters.</div>
        </div>
        <button type="button" class="pill ${state.prefs.highContrast ? 'active' : ''}" data-toggle-hc="1">
          ${state.prefs.highContrast ? 'ON' : 'OFF'}
        </button>
      </div>
    </article>

    <article class="card">
      <div class="row-between">
        <div>
          <div class="topic-title">Local Learning Progress</div>
          <div class="topic-sub">Saved automatically in browser localStorage.</div>
        </div>
        <button type="button" class="pill" data-reset-all="1">Reset All Progress</button>
      </div>
    </article>

    ${renderPythonServerPanel(state)}
  `;
}

function render() {
  applyCssTheme();
  const copy = t(state.prefs.lang);
  document.documentElement.lang = state.prefs.lang;
  const session = state.authSession;
  const isAdmin = session?.user?.role === 'admin';
  const navItems = isAdmin ? [...BASE_NAV, { key: 'Admin', icon: '🛡' }] : BASE_NAV;

  let bodyHtml = '';
  if (!session) {
    bodyHtml = renderAuthGate(state, copy);
  } else if (state.tab === 'Home') bodyHtml = renderHome(copy);
  else if (state.tab === 'Library') bodyHtml = renderStudyLibrary(state, copy);
  else if (state.tab === 'Learn') bodyHtml = renderLearn(copy);
  else if (state.tab === 'Scenarios') bodyHtml = renderScenarios(copy);
  else if (state.tab === 'Admin' && isAdmin) bodyHtml = renderAdminApprovals(state);
  else bodyHtml = renderSources(copy);

  const pendingBadge =
    isAdmin && state.adminCounts?.pending ? ` (${state.adminCounts.pending})` : '';

  const root = document.getElementById('app');
  root.innerHTML = `
    <header class="topbar">
      <div class="topbar-inner">
        <div class="brand-icon" aria-hidden="true">
          <img src="./assets/app-icon.png" alt="" />
        </div>
        <div class="brand-meta">
          <div class="brand-title">${esc(copy.brandTitle)}</div>
          <div class="brand-sub">${esc(copy.brandSub)}</div>
        </div>
        ${
          session
            ? `<button type="button" class="lang-btn" style="background:var(--surface-alt);" data-auth-logout="1" title="Signed in as ${esc(session.user.fullName)} (${esc(session.user.role)})">
                 @${esc(session.user.username)} · Sign Out
               </button>`
            : ''
        }
        <button type="button" class="lang-btn" data-toggle-lang="1" aria-label="Toggle English and Telugu language">
          ${esc(copy.langToggleLabel)}
        </button>
      </div>
    </header>

    <main class="main-scroll">
      <div class="main-inner">${bodyHtml}</div>
    </main>

    ${
      session
        ? `<nav class="bottom-nav" aria-label="Main navigation">
             <div class="bottom-nav-inner">
               ${navItems
                 .map(
                   (item) => `
                   <button
                     type="button"
                     class="nav-btn ${state.tab === item.key ? 'active' : ''}"
                     data-tab="${esc(item.key)}"
                     aria-current="${state.tab === item.key ? 'page' : 'false'}"
                   >
                     <span class="nav-icon" aria-hidden="true">${item.icon}</span>
                     <span>${esc(copy.tabs[item.key])}${item.key === 'Admin' ? esc(pendingBadge) : ''}</span>
                   </button>
                 `
                 )
                 .join('')}
             </div>
           </nav>`
        : ''
    }
  `;
}

const appRoot = document.getElementById('app');

appRoot.addEventListener('input', (e) => {
  if (e.target && e.target.id === 'learn-search') {
    state.query = e.target.value;
    const container = document.getElementById('learn-results');
    if (container) {
      container.innerHTML = renderLearnResults(t(state.prefs.lang));
    }
  }
  if (e.target && e.target.id === 'library-search') {
    const pos = e.target.selectionStart;
    state.libraryQuery = e.target.value;
    render();
    const el = document.getElementById('library-search');
    if (el) {
      el.focus();
      if (typeof pos === 'number') el.setSelectionRange(pos, pos);
    }
  }
  if (e.target && e.target.id === 'quiz-search') {
    const pos = e.target.selectionStart;
    state.quizSearch = e.target.value;
    state.quizPage = 1;
    render();
    const el = document.getElementById('quiz-search');
    if (el) {
      el.focus();
      if (typeof pos === 'number') el.setSelectionRange(pos, pos);
    }
  }
  if (e.target && e.target.id === 'pyq-search') {
    const pos = e.target.selectionStart;
    state.pyqSearch = e.target.value;
    state.pyqPage = 1;
    render();
    const el = document.getElementById('pyq-search');
    if (el) {
      el.focus();
      if (typeof pos === 'number') el.setSelectionRange(pos, pos);
    }
  }
  if (e.target && e.target.id === 'lib-book-search') {
    const pos = e.target.selectionStart;
    state.libraryBookSearch = e.target.value;
    render();
    const el = document.getElementById('lib-book-search');
    if (el) {
      el.focus();
      if (typeof pos === 'number') el.setSelectionRange(pos, pos);
    }
  }
  if (e.target && e.target.id === 'auth-fullname') state.authFullName = e.target.value;
  if (e.target && e.target.id === 'auth-username') state.authUsername = e.target.value;
  if (e.target && e.target.id === 'auth-email') state.authEmail = e.target.value;
  if (e.target && e.target.id === 'auth-circle') state.authCircle = e.target.value;
  if (e.target && e.target.id === 'auth-designation') state.authDesignation = e.target.value;
  if (e.target && e.target.id === 'auth-password') state.authPassword = e.target.value;
  if (e.target && e.target.id === 'auth-server-input') state.authDraftBackendUrl = e.target.value;
  if (e.target && e.target.dataset && e.target.dataset.p2Text) {
    const spId = e.target.dataset.p2Text;
    if (!state.progress.paper2Work) state.progress.paper2Work = {};
    const cur = state.progress.paper2Work[spId] || { text: '', checks: [] };
    state.progress.paper2Work[spId] = { ...cur, text: e.target.value };
    persist();
  }
});

async function refreshAuthAndAdmin() {
  const srvUrl = (state.prefs.authBackendUrl || '').trim();
  if (srvUrl) {
    state.serverHealth = await checkPythonServerHealth(srvUrl);
  } else {
    state.serverHealth = null;
  }
  try {
    state.authBootstrap = await getAuthBootstrapStatus(srvUrl);
  } catch {
    state.authBootstrap = { adminExists: true, pendingCount: 0, mode: 'server-unreachable' };
  }
  if (state.authSession?.user?.role === 'admin') {
    try {
      const res = await listManagedUsers(state.authSession);
      state.adminUsers = res.users || [];
      state.adminCounts = res.counts || { pending: 0, approved: 0, rejected: 0 };
      state.adminError = '';
    } catch (e) {
      state.adminError = e?.message || 'Unable to load pending approvals.';
    }
  }
  render();
}

appRoot.addEventListener('submit', async (e) => {
  if (!e.target || e.target.id !== 'auth-form') return;
  e.preventDefault();
  state.authLoading = true;
  state.authError = '';
  state.authInfo = '';
  render();
  const backendUrl = state.prefs.authBackendUrl || '';
  try {
    if (state.authTab === 'register') {
      const res = await registerStaffUser({
        backendUrl,
        username: state.authUsername,
        fullName: state.authFullName,
        email: state.authEmail,
        circle: state.authCircle,
        designation: state.authDesignation,
        password: state.authPassword,
      });
      if (res.autoLoggedIn && res.session) {
        state.authSession = res.session;
        state.authPassword = '';
        state.tab = 'Home';
        await refreshAuthAndAdmin();
        return;
      }
      state.authInfo = res.message;
      state.authPassword = '';
      await refreshAuthAndAdmin();
    } else if (
      state.authTab === 'admin-login' &&
      !state.authBootstrap.adminExists &&
      state.authBootstrap.allowBootstrap !== false
    ) {
      const sess = await bootstrapInitialAdmin({
        backendUrl,
        username: state.authUsername,
        fullName: state.authFullName || 'Division Administrator',
        password: state.authPassword,
      });
      state.authSession = sess;
      state.authPassword = '';
      state.tab = 'Admin';
      await refreshAuthAndAdmin();
    } else {
      const sess = await loginAccount({
        backendUrl,
        username: state.authUsername,
        password: state.authPassword,
        expectedRole: state.authTab === 'admin-login' ? 'admin' : null,
      });
      state.authSession = sess;
      state.authPassword = '';
      state.tab = sess.user.role === 'admin' ? 'Admin' : 'Home';
      await refreshAuthAndAdmin();
    }
  } catch (err) {
    state.authError = err?.message || 'Authentication failed.';
  } finally {
    state.authLoading = false;
    render();
  }
});

appRoot.addEventListener('change', (e) => {
  if (e.target && e.target.id === 'pyq-circle-select') {
    state.pyqCircleFilter = e.target.value;
    state.pyqPage = 1;
    render();
  }
  if (e.target && e.target.id === 'lib-facet-subject') { state.libFacetSubject = e.target.value; render(); }
  if (e.target && e.target.id === 'lib-facet-type') { state.libFacetType = e.target.value; render(); }
  if (e.target && e.target.id === 'lib-facet-level') { state.libFacetLevel = e.target.value; render(); }
  if (e.target && e.target.id === 'lib-facet-lang') { state.libFacetLang = e.target.value; render(); }
});

appRoot.addEventListener('click', async (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const d = btn.dataset;

  if (d.tab) {
    state.tab = d.tab;
    state.selectedTopicId = null;
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (d.tab === 'Admin') {
      refreshAuthAndAdmin();
    } else {
      render();
    }
    return;
  }
  if (d.authTab) {
    state.authTab = d.authTab;
    state.authError = '';
    state.authInfo = '';
    render();
    return;
  }
  if (d.authToggleSrv) {
    state.authShowServerCfg = !state.authShowServerCfg;
    render();
    return;
  }
  if (d.authTestSrv) {
    const targetUrl = String(state.authDraftBackendUrl ?? (state.prefs.authBackendUrl || '')).trim();
    state.serverHealth = await checkPythonServerHealth(targetUrl);
    render();
    return;
  }
  if (d.authSaveSrv) {
    const nextUrl = String(state.authDraftBackendUrl ?? (state.prefs.authBackendUrl || '')).trim().replace(/\/+$/, '');
    const changed = nextUrl !== (state.prefs.authBackendUrl || '');
    state.prefs.authBackendUrl = nextUrl;
    state.prefs.authBackendLocalOnly = !nextUrl;
    state.authDraftBackendUrl = nextUrl;
    state.serverInviteCopied = '';
    if (changed && state.authSession) {
      await logoutAccount(state.authSession);
      state.authSession = null;
      state.tab = 'Home';
    }
    persist();
    refreshAuthAndAdmin();
    return;
  }
  if (d.authClearSrv) {
    state.prefs.authBackendUrl = '';
    state.prefs.authBackendLocalOnly = true;
    state.authDraftBackendUrl = '';
    state.serverHealth = null;
    state.serverInviteCopied = '';
    if (state.authSession?.backendUrl) {
      await logoutAccount(state.authSession);
      state.authSession = null;
      state.tab = 'Home';
    }
    persist();
    refreshAuthAndAdmin();
    return;
  }
  if (d.authCopyInvite) {
    const srvUrl = (state.prefs.authBackendUrl || '').trim();
    if (srvUrl) {
      const baseHref = window.location.href.split('?')[0].split('#')[0];
      const inviteUrl = `${baseHref}?server=${encodeURIComponent(srvUrl)}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(inviteUrl).catch(() => {});
      }
      state.serverInviteCopied = `Invite URL ready: ${inviteUrl}`;
      render();
    }
    return;
  }
  if (d.authLogout) {
    logoutAccount(state.authSession).then(() => {
      state.authSession = null;
      state.tab = 'Home';
      state.authError = '';
      state.authInfo = '';
      refreshAuthAndAdmin();
    });
    return;
  }
  if (d.adminFilter) {
    state.adminFilter = d.adminFilter;
    render();
    return;
  }
  if (d.adminRefresh) {
    refreshAuthAndAdmin();
    return;
  }
  if (d.adminDecide) {
    const [userId, decision] = d.adminDecide.split(':');
    decideUserApproval(state.authSession, { userId, decision })
      .then(() => refreshAuthAndAdmin())
      .catch((err) => {
        state.adminError = err?.message || 'Unable to update user approval.';
        render();
      });
    return;
  }
  function openDigitalBookPage(docId, pageNum, openPdf = false) {
    const safePage = Math.max(1, Number(pageNum) || 1);
    state.tab = 'Library';
    state.libraryDocId = docId;
    state.libraryPage = safePage;
    state.libraryConceptId = null;
    state.libraryBookSearch = '';
    if (openPdf !== null) state.libraryPdfOpen = Boolean(openPdf);
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (state.loadedBook && state.loadedBook.meta?.docId === docId) {
      render();
      return;
    }
    state.loadingBook = true;
    render();
    loadDigitalBook(docId).then((res) => {
      state.loadedBook = res;
      state.loadingBook = false;
      render();
    });
  }

  if (d.libFilter) {
    state.libraryFilter = d.libFilter;
    render();
    return;
  }
  if (d.libResetFacets) {
    state.libraryQuery = '';
    state.libraryFilter = 'all';
    state.libFacetSubject = 'all';
    state.libFacetType = 'all';
    state.libFacetLevel = 'all';
    state.libFacetLang = 'all';
    render();
    return;
  }
  if (d.libOpenDoc) {
    state.libraryDocId = d.libOpenDoc;
    state.libraryPage = null;
    state.libraryConceptId = null;
    state.libraryBookSearch = '';
    state.libraryPdfOpen = false;
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (!state.loadedBook || state.loadedBook.meta?.docId !== d.libOpenDoc) {
      state.loadingBook = true;
      render();
      loadDigitalBook(d.libOpenDoc).then((res) => {
        state.loadedBook = res;
        state.loadingBook = false;
        render();
      });
      return;
    }
    render();
    return;
  }
  if (d.libCloseDoc) {
    state.libraryDocId = null;
    state.libraryPage = null;
    state.libraryConceptId = null;
    state.libraryBookSearch = '';
    state.libraryPdfOpen = false;
    render();
    return;
  }
  if (d.libOpenPage) {
    const [docId, pStr] = d.libOpenPage.split(':');
    if (docId) openDigitalBookPage(docId, pStr, state.libraryPdfOpen ? true : false);
    return;
  }
  if (d.libOpenConcept) {
    state.libraryConceptId = d.libOpenConcept;
    render();
    return;
  }
  if (d.libCloseConcept) {
    state.libraryConceptId = null;
    render();
    return;
  }
  if (d.libOpenPdf) {
    const [docId, pStr] = d.libOpenPdf.split(':');
    if (docId) openDigitalBookPage(docId, pStr || 1, true);
    return;
  }
  if (d.libTogglePdf) {
    state.libraryPdfOpen = !state.libraryPdfOpen;
    render();
    return;
  }
  if (d.libGoto) {
    const inp = document.getElementById('lib-goto-page');
    openDigitalBookPage(d.libGoto, inp ? inp.value : 1);
    return;
  }
  if (d.libCloseReader) {
    state.libraryPage = null;
    state.libraryConceptId = null;
    state.libraryBookSearch = '';
    render();
    return;
  }
  if (d.libClearBookSearch) {
    state.libraryBookSearch = '';
    render();
    return;
  }
  if (d.libToggleSrc) {
    if (state.collapsedSourceIds.has(d.libToggleSrc)) state.collapsedSourceIds.delete(d.libToggleSrc);
    else state.collapsedSourceIds.add(d.libToggleSrc);
    render();
    return;
  }
  if (d.libMarkRead) {
    const prev = state.progress.completedLibraryChunks || [];
    const wasRead = prev.includes(d.libMarkRead);
    state.progress.completedLibraryChunks = toggleList(prev, d.libMarkRead);
    if (!wasRead) {
      const tk = getTodayKey();
      if (!state.progress.dailyStats) state.progress.dailyStats = {};
      const cur = state.progress.dailyStats[tk] || { answered: 0, correct: 0, pagesRead: 0 };
      state.progress.dailyStats[tk] = { ...cur, pagesRead: cur.pagesRead + 1 };
    }
    persist();
    render();
    return;
  }
  if (d.libBookmark) {
    state.progress.libraryBookmarks = toggleList(
      state.progress.libraryBookmarks || [],
      d.libBookmark
    );
    persist();
    render();
    return;
  }
  if (d.openSourcePage) {
    const parts = d.openSourcePage.split(':');
    const docId = parts[0];
    const pageNum = Math.max(1, Number(parts[parts.length - 1]) || 1);
    if (docId) openDigitalBookPage(docId, pageNum);
    return;
  }
  if (d.goLearn) {
    state.tab = 'Learn';
    state.learnMode = d.goLearn;
    state.selectedTopicId = null;
    window.scrollTo({ top: 0, behavior: 'auto' });
    render();
    return;
  }
  if (d.goPyqs) {
    state.tab = 'Scenarios';
    state.scenariosMode = 'pyqs';
    state.selectedTopicId = null;
    window.scrollTo({ top: 0, behavior: 'auto' });
    render();
    return;
  }
  if (d.learnMode) {
    state.learnMode = d.learnMode;
    render();
    return;
  }
  if (d.schemeSec) {
    state.schemeSection = d.schemeSec;
    render();
    return;
  }
  if (d.manualSec) {
    state.manualSection = d.manualSec;
    render();
    return;
  }
  if (d.actsCat) {
    state.actsCategory = d.actsCat;
    render();
    return;
  }
  if (d.toggleAct) {
    state.expandedActId = state.expandedActId === d.toggleAct ? null : d.toggleAct;
    render();
    return;
  }
  if (d.examTrack) {
    state.examTrackFilter = d.examTrack;
    render();
    return;
  }
  if (d.toggleIpPart) {
    state.expandedIpPartId = state.expandedIpPartId === d.toggleIpPart ? null : d.toggleIpPart;
    render();
    return;
  }
  if (d.scenMode) {
    state.scenariosMode = d.scenMode;
    render();
    return;
  }
  if (d.pyqFilter) {
    state.pyqExamFilter = d.pyqFilter;
    state.pyqPage = 1;
    render();
    return;
  }
  if (d.studySubject) {
    state.studySubjectId = d.studySubject;
    const sub = STUDY_SUBJECTS.find((s) => s.id === d.studySubject);
    state.expandedStudyUnitId = sub?.units?.[0]?.id || null;
    render();
    return;
  }
  if (d.toggleStudyUnit) {
    state.expandedStudyUnitId = state.expandedStudyUnitId === d.toggleStudyUnit ? null : d.toggleStudyUnit;
    render();
    return;
  }
  if (d.toggleUnitDone) {
    state.progress.completedLessons = toggleList(state.progress.completedLessons || [], d.toggleUnitDone);
    persist();
    render();
    return;
  }
  if (d.practiceSubject) {
    state.tab = 'Scenarios';
    state.scenariosMode = 'quizzes';
    state.quizModeFilter = 'all';
    state.quizSubjectFilter = d.practiceSubject;
    state.quizYearFilter = 'ALL';
    state.quizPage = 1;
    window.scrollTo({ top: 0, behavior: 'auto' });
    render();
    return;
  }
  if (d.startDailyDrill) {
    state.tab = 'Scenarios';
    state.scenariosMode = 'quizzes';
    state.quizModeFilter = 'daily';
    state.quizSubjectFilter = 'ALL';
    state.quizYearFilter = 'ALL';
    state.quizPage = 1;
    window.scrollTo({ top: 0, behavior: 'auto' });
    render();
    return;
  }
  if (d.openMistakes) {
    state.tab = 'Scenarios';
    state.scenariosMode = 'quizzes';
    state.quizModeFilter = 'mistakes';
    state.quizSubjectFilter = 'ALL';
    state.quizYearFilter = 'ALL';
    state.quizPage = 1;
    window.scrollTo({ top: 0, behavior: 'auto' });
    render();
    return;
  }
  if (d.openSavedMcqs) {
    state.tab = 'Scenarios';
    state.scenariosMode = 'quizzes';
    state.quizModeFilter = 'saved';
    state.quizSubjectFilter = 'ALL';
    state.quizYearFilter = 'ALL';
    state.quizPage = 1;
    window.scrollTo({ top: 0, behavior: 'auto' });
    render();
    return;
  }
  if (d.quizMode) {
    state.quizModeFilter = d.quizMode;
    state.quizPage = 1;
    render();
    return;
  }
  if (d.bookmarkMcq) {
    state.progress.bookmarkedMcqs = toggleList(state.progress.bookmarkedMcqs || [], d.bookmarkMcq);
    persist();
    render();
    return;
  }
  if (d.p2Check) {
    const [spId, idxStr] = d.p2Check.split(':');
    const idx = Number(idxStr);
    if (!state.progress.paper2Work) state.progress.paper2Work = {};
    const cur = state.progress.paper2Work[spId] || { text: '', checks: [] };
    const nextChecks = toggleList(cur.checks || [], idx);
    state.progress.paper2Work[spId] = { ...cur, checks: nextChecks };
    persist();
    render();
    return;
  }
  if (d.quizSubject) {
    state.quizSubjectFilter = d.quizSubject;
    state.quizPage = 1;
    render();
    return;
  }
  if (d.quizYear) {
    state.quizYearFilter = d.quizYear;
    state.quizPage = 1;
    render();
    return;
  }
  if (d.quizPage) {
    state.quizPage = Math.max(1, Number(d.quizPage));
    window.scrollTo({ top: 0, behavior: 'auto' });
    render();
    return;
  }
  if (d.pyqYear) {
    state.pyqYearFilter = d.pyqYear;
    state.pyqPage = 1;
    render();
    return;
  }
  if (d.pyqSubject) {
    state.pyqSubjectFilter = d.pyqSubject;
    state.pyqPage = 1;
    render();
    return;
  }
  if (d.pyqPage) {
    state.pyqPage = Math.max(1, Number(d.pyqPage));
    window.scrollTo({ top: 0, behavior: 'auto' });
    render();
    return;
  }
  if (d.srcMode) {
    state.sourcesMode = d.srcMode;
    render();
    return;
  }
  if (d.openTopic) {
    state.tab = 'Learn';
    state.learnMode = 'topics';
    state.selectedTopicId = d.openTopic;
    window.scrollTo({ top: 0, behavior: 'auto' });
    render();
    return;
  }
  if (d.closeTopic) {
    state.selectedTopicId = null;
    render();
    return;
  }
  if (d.toggleTopicDone) {
    state.progress.completedTopics = toggleList(state.progress.completedTopics, d.toggleTopicDone);
    persist();
    render();
    return;
  }
  if (d.toggleFlow) {
    state.expandedFlowId = state.expandedFlowId === d.toggleFlow ? null : d.toggleFlow;
    render();
    return;
  }
  if (d.markFlow) {
    state.progress.completedFlows = toggleList(state.progress.completedFlows, d.markFlow);
    persist();
    render();
    return;
  }
  if (d.toggleCh) {
    state.expandedChapterId = state.expandedChapterId === d.toggleCh ? null : d.toggleCh;
    render();
    return;
  }
  if (d.bookmark) {
    state.progress.bookmarks = toggleList(state.progress.bookmarks, d.bookmark);
    persist();
    render();
    return;
  }
  if (d.chapterDone) {
    state.progress.completedChapters = toggleList(state.progress.completedChapters, d.chapterDone);
    persist();
    render();
    return;
  }
  if (d.toggleCase) {
    if (state.revealedCases.has(d.toggleCase)) state.revealedCases.delete(d.toggleCase);
    else state.revealedCases.add(d.toggleCase);
    render();
    return;
  }
  if (d.toggleP2) {
    if (state.revealedPaper2.has(d.toggleP2)) state.revealedPaper2.delete(d.toggleP2);
    else state.revealedPaper2.add(d.toggleP2);
    render();
    return;
  }
  if (d.reviewCase) {
    state.progress.reviewedScenarios = toggleList(state.progress.reviewedScenarios, d.reviewCase);
    persist();
    render();
    return;
  }
  if (d.quizId && d.optIdx !== undefined) {
    const qz =
      RULE_QUIZZES.find((q) => q.id === d.quizId) ||
      EXAM_PYQ_BANK.find((q) => q.id === d.quizId);
    if (qz) {
      const selectedIndex = Number(d.optIdx);
      const isCorrect = selectedIndex === qz.correctIndex;
      const hadPrev = Boolean(state.progress.quizAnswers[qz.id]);
      state.progress.quizAnswers[qz.id] = {
        selectedIndex,
        correct: isCorrect,
      };
      if (!hadPrev) {
        const tk = getTodayKey();
        if (!state.progress.dailyStats) state.progress.dailyStats = {};
        const cur = state.progress.dailyStats[tk] || { answered: 0, correct: 0, pagesRead: 0 };
        state.progress.dailyStats[tk] = {
          ...cur,
          answered: cur.answered + 1,
          correct: cur.correct + (isCorrect ? 1 : 0),
        };
      }
      persist();
      render();
    }
    return;
  }
  if (d.resetQuiz) {
    state.progress.quizAnswers = {};
    persist();
    render();
    return;
  }
  if (d.toggleLang) {
    state.prefs.lang = state.prefs.lang === 'en' ? 'te' : 'en';
    persist();
    render();
    return;
  }
  if (d.setLang) {
    state.prefs.lang = d.setLang;
    persist();
    render();
    return;
  }
  if (d.setScale) {
    state.prefs.fontScale = d.setScale;
    persist();
    render();
    return;
  }
  if (d.toggleHc) {
    state.prefs.highContrast = !state.prefs.highContrast;
    persist();
    render();
    return;
  }
  if (d.resetAll) {
    state.progress = { ...DEFAULT_PROGRESS, quizAnswers: {} };
    persist();
    render();
  }
});

render();
(async () => {
  const paramServer = parseServerParamFromLocation();
  if (paramServer && paramServer !== (state.prefs.authBackendUrl || '')) {
    state.prefs.authBackendUrl = paramServer;
    state.prefs.authBackendLocalOnly = false;
    state.authDraftBackendUrl = paramServer;
    persist();
  }
  if (state.authSession) {
    if ((state.authSession.backendUrl || '') !== (state.prefs.authBackendUrl || '')) {
      await logoutAccount(state.authSession);
      state.authSession = null;
    } else {
      state.authSession = await verifyActiveSession(state.authSession);
    }
  }
  await refreshAuthAndAdmin();
})();
