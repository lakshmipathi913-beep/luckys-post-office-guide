import { DOCUMENT_CATALOG, OFFICIAL_SECTIONS } from '../src/data/catalog.js';
import { t } from '../src/data/i18n.js';
import {
  DESK_LEARNING_PATHS,
  FINACLE_AND_FORMS_QUICK,
  PART1_CHAPTERS,
  PART2_APPENDICES,
} from '../src/data/manualChapters.js';
import { CASE_SCENARIOS, RULE_QUIZZES } from '../src/data/practice.js';
import {
  DECEASED_CLAIM_MATRIX,
  SCHEMES,
  SERVICE_FEES,
  TDS_AND_NEFT_SUMMARY,
} from '../src/data/schemes.js';
import { WORKFLOW_DIAGRAMS } from '../src/data/workflows.js';
import {
  DEFAULT_PROGRESS,
  OFFLINE_BUNDLE_META,
  buildTheme,
  loadAppState,
  saveAppState,
} from '../src/utils/storage.js';

const initialState = loadAppState();

const state = {
  prefs: initialState.prefs,
  progress: initialState.progress,
  tab: 'Home', // Home | Learn | Scenarios | Sources
  learnMode: 'topics', // topics | schemes | flows | manual
  schemeSection: 'Schemes', // Schemes | Fees | Claims | TDS & NEFT
  manualSection: 'part1', // part1 | part2 | menus
  scenariosMode: 'cases', // cases | quizzes
  sourcesMode: 'catalog', // catalog | offline | settings
  selectedTopicId: null,
  expandedFlowId: WORKFLOW_DIAGRAMS[0]?.id || null,
  expandedChapterId: 'ch-03',
  revealedCases: new Set(),
  query: '',
};

const NAV = [
  { key: 'Home', icon: '⌂' },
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
    RULE_QUIZZES.length;
  const done =
    state.progress.completedTopics.length +
    state.progress.completedFlows.length +
    state.progress.reviewedScenarios.length +
    Object.keys(state.progress.quizAnswers).length;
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
  return `
    <section class="hero">
      <div class="hero-grid">
        <div>
          <div class="hero-top">
            <span class="hero-eyebrow">${esc(copy.home.eyebrow)}</span>
            <span class="hero-mark">31.03.2026</span>
          </div>
          <h1 class="hero-title">${esc(copy.home.heroTitle)}</h1>
          <p class="hero-body">${esc(copy.home.heroBody)}</p>
          <div class="hero-actions">
            <button type="button" class="btn btn-primary" data-go-learn="manual">${esc(copy.home.ctaLearn)}</button>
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
        <div class="stat-value">29</div>
        <div class="stat-label">${esc(copy.home.statAppendices)}</div>
      </div>
      <div class="stat">
        <div class="stat-value">${SCHEMES.length}</div>
        <div class="stat-label">${esc(copy.home.statSchemes)}</div>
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

    <div class="section-head">
      <div class="eyebrow">COUNTER STUDY PATHS</div>
      <h2 class="h2">Core POSB Modules</h2>
      <p class="subtitle">Tap any module for rule-by-rule Finacle menus, limits, and checklists.</p>
    </div>

    ${DESK_LEARNING_PATHS.map(renderTopicCard).join('')}

    <div class="card">
      <div class="row-between">
        <span class="badge">OFFLINE BUNDLE READY</span>
        <span class="topic-area">${esc(OFFLINE_BUNDLE_META.correctedUpTo)}</span>
      </div>
      <div class="topic-title">${esc(OFFLINE_BUNDLE_META.manualTitle)}</div>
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

function renderLearnResults(copy) {
  const q = state.query.trim().toLowerCase();
  if (state.learnMode === 'topics') {
    const items = DESK_LEARNING_PATHS.filter((tp) =>
      matchesQuery([tp.title, tp.area, tp.subtitle, ...tp.steps.map((x) => `${x.title} ${x.text}`)], q)
    );
    return items.length ? items.map(renderTopicCard).join('') : '<p class="subtitle">No matching study paths found.</p>';
  }
  if (state.learnMode === 'schemes') return renderSchemesBody(q);
  if (state.learnMode === 'flows') return renderFlowsBody(q);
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

function renderScenarios(copy) {
  const quizEntries = Object.values(state.progress.quizAnswers);
  const correctCount = quizEntries.filter((x) => x.correct).length;

  return `
    <div class="section-head">
      <div class="eyebrow">${esc(copy.scenarios.eyebrow)}</div>
      <h2 class="h2">${esc(copy.scenarios.title)}</h2>
      <p class="subtitle">${esc(copy.scenarios.detail)}</p>
    </div>

    <div class="notice warn">
      <div class="notice-label">PRACTICE SEPARATION NOTICE</div>
      <div class="notice-body">Scenarios and quizzes are training aids derived from Manual-2026 rules. Always confirm official limits in the Learn Rulebook or indiapost.gov.in before passing live counter transactions.</div>
    </div>

    <div class="pill-row">
      <button type="button" class="pill ${state.scenariosMode === 'cases' ? 'active' : ''}" data-scen-mode="cases">
        ${esc(copy.scenarios.subTabs.cases)} (${CASE_SCENARIOS.length})
      </button>
      <button type="button" class="pill ${state.scenariosMode === 'quizzes' ? 'active' : ''}" data-scen-mode="quizzes">
        ${esc(copy.scenarios.subTabs.quizzes)} (${RULE_QUIZZES.length})
      </button>
    </div>

    ${
      state.scenariosMode === 'cases'
        ? CASE_SCENARIOS.map((c) => {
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
          }).join('')
        : `
          <div class="card">
            <div class="row-between">
              <div>
                <div class="topic-area">KNOWLEDGE CHECK SCORE</div>
                <div class="topic-title">${correctCount} / ${RULE_QUIZZES.length} correct (${quizEntries.length} answered)</div>
              </div>
              <button type="button" class="pill" data-reset-quiz="1">Reset Quiz</button>
            </div>
          </div>
          ${RULE_QUIZZES.map((qz, idx) => {
            const ans = state.progress.quizAnswers[qz.id];
            return `
              <article class="card">
                <div class="topic-area">Q${idx + 1} · ${esc(qz.topic.toUpperCase())}</div>
                <h3 class="topic-title" style="margin-bottom:10px;">${esc(qz.question)}</h3>
                ${qz.options
                  .map((opt, optIdx) => {
                    let cls = 'quiz-opt';
                    if (ans) {
                      if (optIdx === qz.correctIndex) cls += ' correct';
                      else if (optIdx === ans.selectedIndex) cls += ' wrong';
                    }
                    return `<button type="button" class="${cls}" data-quiz-id="${esc(qz.id)}" data-opt-idx="${optIdx}">${esc(opt)}</button>`;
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
          }).join('')}
        `
    }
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
          <a class="link-btn" href="${esc(doc.url)}" target="_blank" rel="noopener noreferrer">Open Official Source ↗</a>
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
        <div class="field-line"><strong>Schemes &amp; Tables:</strong> ${SCHEMES.length} scheme/PLI cards, ${SERVICE_FEES.length} fees, ${DECEASED_CLAIM_MATRIX.length} claim tracks, ${TDS_AND_NEFT_SUMMARY.length} TDS/NEFT rules</div>
        <div class="field-line"><strong>Practice &amp; Flows:</strong> ${WORKFLOW_DIAGRAMS.length} flow diagrams, ${CASE_SCENARIOS.length} case scenarios, ${RULE_QUIZZES.length} rule quizzes</div>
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
    <div class="notice warn">
      <div class="notice-label">BILINGUAL STATUS</div>
      <div class="notice-body">${esc(copy.sources.hindiNotice)}</div>
    </div>

    <article class="card">
      <div class="topic-title">UI Language / भाषा</div>
      <div class="pill-row" style="margin-top:10px; margin-bottom:0;">
        <button type="button" class="pill ${state.prefs.lang === 'en' ? 'active' : ''}" data-set-lang="en">English (Authoritative)</button>
        <button type="button" class="pill ${state.prefs.lang === 'hi' ? 'active' : ''}" data-set-lang="hi">हिन्दी (UI Only)</button>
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
  `;
}

function render() {
  applyCssTheme();
  const copy = t(state.prefs.lang);
  document.documentElement.lang = state.prefs.lang;

  let bodyHtml = '';
  if (state.tab === 'Home') bodyHtml = renderHome(copy);
  else if (state.tab === 'Learn') bodyHtml = renderLearn(copy);
  else if (state.tab === 'Scenarios') bodyHtml = renderScenarios(copy);
  else bodyHtml = renderSources(copy);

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
        <button type="button" class="lang-btn" data-toggle-lang="1" aria-label="Toggle EN/HI language">
          ${state.prefs.lang === 'en' ? 'EN ⇄ HI' : 'HI ⇄ EN'}
        </button>
      </div>
    </header>

    <main class="main-scroll">
      <div class="main-inner">${bodyHtml}</div>
    </main>

    <nav class="bottom-nav" aria-label="Main navigation">
      <div class="bottom-nav-inner">
        ${NAV.map(
          (item) => `
          <button
            type="button"
            class="nav-btn ${state.tab === item.key ? 'active' : ''}"
            data-tab="${esc(item.key)}"
            aria-current="${state.tab === item.key ? 'page' : 'false'}"
          >
            <span class="nav-icon" aria-hidden="true">${item.icon}</span>
            <span>${esc(copy.tabs[item.key])}</span>
          </button>
        `
        ).join('')}
      </div>
    </nav>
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
});

appRoot.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const d = btn.dataset;

  if (d.tab) {
    state.tab = d.tab;
    state.selectedTopicId = null;
    window.scrollTo({ top: 0, behavior: 'auto' });
    render();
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
  if (d.scenMode) {
    state.scenariosMode = d.scenMode;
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
  if (d.reviewCase) {
    state.progress.reviewedScenarios = toggleList(state.progress.reviewedScenarios, d.reviewCase);
    persist();
    render();
    return;
  }
  if (d.quizId && d.optIdx !== undefined) {
    const qz = RULE_QUIZZES.find((q) => q.id === d.quizId);
    if (qz) {
      const selectedIndex = Number(d.optIdx);
      state.progress.quizAnswers[qz.id] = {
        selectedIndex,
        correct: selectedIndex === qz.correctIndex,
      };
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
    state.prefs.lang = state.prefs.lang === 'en' ? 'hi' : 'en';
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
