import {
  CURRENT_UPDATES_DIGEST,
  PAPER2_RUBRICS,
  STUDY_SUBJECTS,
  computeStudyStreak,
  getTodayKey,
} from '../src/data/studyJourney.js?v=20261207h';
import { cleanStudyText, generateLiveMockSet } from '../src/utils/offlineEngine.js?v=20261213a';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderStudyModulesBody(state, q, isTe) {
  const completedLessons = state.progress.completedLessons || [];
  const activeSubjectId = state.studySubjectId || STUDY_SUBJECTS[0].id;
  const activeSubject = STUDY_SUBJECTS.find((s) => s.id === activeSubjectId) || STUDY_SUBJECTS[0];

  const subjectPills = `
    <div class="pill-row">
      ${STUDY_SUBJECTS.map((sub) => {
        const doneInSub = sub.units.filter((u) => completedLessons.includes(u.id)).length;
        return `
          <button
            type="button"
            class="pill ${sub.id === activeSubject.id ? 'active' : ''}"
            data-study-subject="${esc(sub.id)}"
          >
            ${esc(isTe && sub.titleTe ? sub.titleTe : sub.title)} (${doneInSub}/${sub.units.length})
          </button>
        `;
      }).join('')}
    </div>
  `;

  const searchUnits = [];
  if (q) {
    for (const sub of STUDY_SUBJECTS) {
      for (const u of sub.units) {
        const hay = [
          sub.title,
          u.title,
          u.snapshot,
          u.citation,
          ...(u.mindMap || []).map((m) => `${m.label} ${m.val}`),
          ...(u.lessons || []).map((l) => `${l.heading} ${l.text}`),
        ]
          .join(' ')
          .toLowerCase();
        if (hay.includes(q)) searchUnits.push({ subject: sub, unit: u });
      }
    }
  } else {
    for (const u of activeSubject.units) searchUnits.push({ subject: activeSubject, unit: u });
  }

  const doneCount = activeSubject.units.filter((u) => completedLessons.includes(u.id)).length;
  const pct = activeSubject.units.length ? Math.round((doneCount / activeSubject.units.length) * 100) : 0;

  const subjectHeader = q
    ? `<div class="field-line">Showing <strong>${searchUnits.length}</strong> study unit(s) matching "${esc(q)}" across all subjects.</div>`
    : `
      <article class="card">
        <div class="row-between">
          <span class="badge done">${esc(activeSubject.badge)}</span>
          <span class="topic-area">${doneCount} / ${activeSubject.units.length} UNITS COMPLETED (${pct}%)</span>
        </div>
        <h3 class="topic-title" style="margin-top:8px;">${esc(isTe && activeSubject.titleTe ? activeSubject.titleTe : activeSubject.title)}</h3>
        <p class="field-line">${esc(activeSubject.summary)}</p>
        <div class="lib-progress-track">
          <div class="lib-progress-fill" style="width:${pct}%"></div>
        </div>
        <div class="lib-toolbar">
          <button type="button" class="pill active" data-open-source-page="${esc(activeSubject.bookDocId)}:1">📖 Open Full Book →</button>
          <button type="button" class="pill" data-lib-open-pdf="${esc(activeSubject.bookDocId)}:1">📄 View Original PDF</button>
          <button type="button" class="pill" data-practice-subject="${esc(activeSubject.quizSubject)}">⚡ Practice Micro-Quiz →</button>
        </div>
      </article>
    `;

  const unitsHtml = searchUnits.length
    ? searchUnits
        .map(({ subject, unit }) => {
          const open = state.expandedStudyUnitId === unit.id || Boolean(q);
          const done = completedLessons.includes(unit.id);
          return `
            <article class="card">
              <div class="row-between">
                <span class="topic-area">${esc(subject.title.toUpperCase())} · ${esc(unit.unitNo.toUpperCase())} · ${esc(unit.duration)}</span>
                <div style="display:flex; gap:6px;">
                  <button type="button" class="pill ${done ? 'active' : ''}" data-toggle-unit-done="${esc(unit.id)}">
                    ${done ? '✓ Studied' : 'Mark Studied'}
                  </button>
                  <button type="button" class="pill ${open ? 'active' : ''}" data-toggle-study-unit="${esc(unit.id)}">
                    ${open ? 'Hide ▲' : 'Snapshot ▼'}
                  </button>
                </div>
              </div>
              <h3 class="topic-title" style="margin-top:8px;">${esc(unit.title)}</h3>
              ${
                open
                  ? `
                <div class="snapshot-card">
                  <div class="topic-area">CONCEPT SNAPSHOT &amp; MIND-MAP RECALL</div>
                  <p class="field-line" style="color:var(--text); margin-top:6px;">${esc(unit.snapshot)}</p>
                  <div class="mindmap-grid">
                    ${(unit.mindMap || [])
                      .map(
                        (m) => `
                        <div class="mindmap-node">
                          <div class="mindmap-lbl">${esc(m.label)}</div>
                          <div class="mindmap-val">${esc(m.val)}</div>
                        </div>
                      `
                      )
                      .join('')}
                  </div>
                </div>

                ${(unit.lessons || [])
                  .map(
                    (l) => `
                    <div class="lesson-block">
                      <div style="font-weight:800; color:var(--primary);">${esc(l.heading)}</div>
                      <p class="field-line" style="margin-top:4px;">${esc(l.text)}</p>
                    </div>
                  `
                  )
                  .join('')}

                <div class="citation">Source: ${esc(unit.citation)}</div>
                <div class="lib-toolbar">
                  <button type="button" class="pill active" data-open-source-page="${esc(unit.bookDocId)}:${unit.bookPage || 1}">
                    📖 Read Book (p.${unit.bookPage || 1}) →
                  </button>
                  <button type="button" class="pill" data-lib-open-pdf="${esc(unit.bookDocId)}:${unit.bookPage || 1}">
                    📄 View Original PDF
                  </button>
                  <button type="button" class="pill" data-practice-subject="${esc(unit.quizSubject)}">
                    Practice Sheet (${esc(unit.quizSubject)}) →
                  </button>
                </div>
              `
                  : `<p class="field-line">${esc(unit.snapshot)}</p>`
              }
            </article>
          `;
        })
        .join('')
    : '<p class="subtitle">No matching study units found.</p>';

  return subjectPills + subjectHeader + unitsHtml;
}

export function renderDailyUpdatesDigest() {
  return `
    <div class="section-head" style="margin-top:18px;">
      <div class="eyebrow">LATEST MANUALS, SB ORDERS &amp; STATUTORY DIGEST</div>
      <h2 class="h2">Subject-Tagged Key Updates</h2>
      <p class="subtitle">Verified manual, SB Order, and regulation updates linked straight to source books, original PDFs, and MCQs.</p>
    </div>
    ${CURRENT_UPDATES_DIGEST.map(
      (item) => `
      <article class="card">
        <div class="row-between">
          <span class="badge done">${esc(item.tag)}</span>
          <span class="topic-area">${esc(item.quizSubject)}</span>
        </div>
        <h3 class="topic-title" style="margin-top:8px;">${esc(item.title)}</h3>
        <p class="field-line">${esc(item.summary)}</p>
        <div class="lib-toolbar">
          <button type="button" class="pill active" data-open-source-page="${esc(item.bookDocId)}:${item.bookPage}">📖 Read Book →</button>
          <button type="button" class="pill" data-lib-open-pdf="${esc(item.bookDocId)}:${item.bookPage}">📄 Original PDF</button>
          <button type="button" class="pill" data-practice-subject="${esc(item.quizSubject)}">Practice MCQs →</button>
        </div>
      </article>
    `
    ).join('')}
  `;
}

export function renderProgressAnalytics(state, allQuizzes, allPyqs) {
  const answers = state.progress.quizAnswers || {};
  const todayKey = getTodayKey();
  const todayStats = (state.progress.dailyStats && state.progress.dailyStats[todayKey]) || {
    answered: 0,
    correct: 0,
    pagesRead: 0,
  };
  const goal = Number(state.progress.dailyGoalTarget || 15);
  const streak = computeStudyStreak(state.progress.dailyStats || {});
  const mistakesCount = Object.values(answers).filter((a) => a && !a.correct).length;
  const savedMcqCount = (state.progress.bookmarkedMcqs || []).length;

  const combined = new Map();
  for (const q of [...allQuizzes, ...allPyqs]) {
    if (!combined.has(q.id)) combined.set(q.id, q);
  }

  const bySubject = {};
  let totalAttempted = 0;
  let totalCorrect = 0;
  for (const [id, ans] of Object.entries(answers)) {
    if (!ans) continue;
    totalAttempted += 1;
    if (ans.correct) totalCorrect += 1;
    const item = combined.get(id);
    const sub = item?.subject || item?.exam || 'Other Postal';
    if (!bySubject[sub]) bySubject[sub] = { attempted: 0, correct: 0 };
    bySubject[sub].attempted += 1;
    if (ans.correct) bySubject[sub].correct += 1;
  }

  const overallAcc = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;
  const subjectsOrder = [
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
  for (const k of Object.keys(bySubject)) {
    if (!subjectsOrder.includes(k)) subjectsOrder.push(k);
  }

  return `
    <div class="stats-row" style="margin-bottom:14px;">
      <div class="stat">
        <div class="stat-value">${todayStats.answered}/${goal}</div>
        <div class="stat-label">TODAY TARGET</div>
      </div>
      <div class="stat">
        <div class="stat-value">${streak}d</div>
        <div class="stat-label">STUDY STREAK</div>
      </div>
      <div class="stat">
        <div class="stat-value">${overallAcc}%</div>
        <div class="stat-label">ACCURACY (${totalCorrect}/${totalAttempted})</div>
      </div>
      <div class="stat">
        <div class="stat-value">${mistakesCount}</div>
        <div class="stat-label">MISTAKE BOOK</div>
      </div>
    </div>

    <article class="card">
      <div class="topic-area">ACCURACY TARGET · BENCHMARK: 80%</div>
      <h3 class="topic-title" style="margin-top:6px;">
        ${
          totalAttempted === 0
            ? 'Start practicing MCQs or Today’s 10-MCQ Drill to track your subject accuracy.'
            : overallAcc >= 80
              ? `Strong mastery (${overallAcc}% accuracy across ${totalAttempted} solved questions) — meeting the 80% exam benchmark.`
              : `Your overall accuracy is ${overallAcc}% (${totalCorrect}/${totalAttempted}). Use Mistake Book (${mistakesCount}) to review weak topics toward 80%.`
        }
      </h3>
      <div class="lib-toolbar">
        <button type="button" class="pill active" data-start-daily-drill="1">⚡ Today's 10-MCQ Drill →</button>
        <button type="button" class="pill" data-open-mistakes="1">✕ Review Mistake Book (${mistakesCount})</button>
        <button type="button" class="pill" data-open-saved-mcqs="1">★ Saved MCQs (${savedMcqCount})</button>
      </div>
    </article>

    <article class="card">
      <div class="topic-area">SUBJECT-WISE ACCURACY BREAKDOWN</div>
      <div style="margin-top:10px; display:flex; flex-direction:column; gap:10px;">
        ${subjectsOrder
          .map((sub) => {
            const rec = bySubject[sub] || { attempted: 0, correct: 0 };
            const acc = rec.attempted > 0 ? Math.round((rec.correct / rec.attempted) * 100) : 0;
            return `
              <div>
                <div class="row-between" style="font-size:13px; margin-bottom:4px;">
                  <strong>${esc(sub)}</strong>
                  <span>${rec.attempted > 0 ? `${acc}% (${rec.correct}/${rec.attempted})` : 'Not attempted'}</span>
                </div>
                <div class="lib-progress-track" style="margin-top:0; height:8px;">
                  <div class="lib-progress-fill" style="width:${acc}%; background:${acc >= 80 ? 'var(--primary-bright)' : acc >= 50 ? 'var(--accent)' : '#b42318'};"></div>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    </article>
  `;
}

export function renderPaper2RubricCard(sp, state, isTe) {
  const revealed = state.revealedPaper2.has(sp.id);
  const work = (state.progress.paper2Work && state.progress.paper2Work[sp.id]) || { text: '', checks: [] };
  const draftText = work.text || '';
  const words = draftText.trim() ? draftText.trim().split(/\s+/).length : 0;
  const checks = Array.isArray(work.checks) ? work.checks : [];
  const score10 = Number(((checks.length / PAPER2_RUBRICS.length) * 10).toFixed(1));
  const pct = Math.round((score10 / 10) * 100);
  const label = score10 >= 7.5 ? 'STRONG STRUCTURE' : score10 >= 5 ? 'GOOD BASE' : 'NEEDS MORE POINTS';

  return `
    <article class="card">
      <div class="row-between">
        <span class="badge done">${esc(sp.type)}</span>
        <span class="topic-area">Word Count: ${words}</span>
      </div>
      <h3 class="topic-title" style="margin-top:8px;">${esc(isTe && sp.titleTe ? sp.titleTe : sp.title)}</h3>
      <p class="field-line">${esc(sp.prompt)}</p>

      <label class="topic-area" style="display:block; margin-top:10px; margin-bottom:6px;" for="p2-draft-${esc(sp.id)}">
        YOUR DRAFTING WORKSPACE (LOCAL SAVE)
      </label>
      <textarea
        id="p2-draft-${esc(sp.id)}"
        data-p2-text="${esc(sp.id)}"
        rows="4"
        class="search-box"
        style="width:100%; margin-bottom:8px; resize:vertical; font-family:inherit;"
        placeholder="Type your Case-Mark, File Reference, Rule Position, and Operative Proposal here..."
      >${esc(draftText)}</textarea>

      <div class="snapshot-card" style="margin-top:6px;">
        <div class="row-between">
          <span class="topic-area">SELF-EVALUATION RUBRIC · SCORE: ${score10} / 10</span>
          <span class="badge ${score10 >= 7.5 ? 'done' : 'warn'}">${label}</span>
        </div>
        <div class="rubric-meter" aria-label="Self evaluation score meter">
          <div class="rubric-meter-fill" style="width:${pct}%"></div>
        </div>
        <div style="display:flex; flex-direction:column; gap:6px; margin-top:8px;">
          ${PAPER2_RUBRICS.map((item, idx) => {
            const on = checks.includes(idx);
            return `
              <button
                type="button"
                class="pill ${on ? 'active' : ''}"
                style="text-align:left; justify-content:flex-start;"
                data-p2-check="${esc(sp.id)}:${idx}"
              >
                ${on ? '☑' : '☐'} ${esc(item)}
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <button type="button" class="pill ${revealed ? 'active' : ''}" data-toggle-p2="${esc(sp.id)}" style="margin-top:10px;">
        ${revealed ? 'Hide Model Format ▲' : 'Reveal Model Format & Citations ▼'}
      </button>
      ${
        revealed
          ? `
        <div class="notice" style="margin-top:12px; margin-bottom:0;">
          <div class="notice-label">STANDARD EVALUATION STRUCTURE</div>
          <div class="notice-body" style="white-space:pre-line;">${esc(sp.modelFramework)}</div>
          <div class="citation">Citation: ${esc(sp.citation)}</div>
        </div>
      `
          : ''
      }
    </article>
  `;
}

export function renderLiveMockWorkspace(state, ruleQuizzes, renderMcqCardFn, isTe) {
  const mockSubject = state.mockSubject || 'ALL';
  const mockCount = Number(state.mockCount || 25);
  const mockMix = state.mockMix || 'mixed';
  const quizAnswers = state.progress?.quizAnswers || {};

  if (!Array.isArray(state.mockItems) || state.mockItems.length === 0) {
    state.mockItems = generateLiveMockSet({
      subject: mockSubject,
      count: mockCount,
      mix: mockMix,
      quizzes: ruleQuizzes,
      quizAnswers,
      nonce: state.mockNonce || 1,
    });
  }

  const items = state.mockItems;
  const total = items.length;
  let answeredCount = 0;
  let correctCount = 0;
  items.forEach((qz) => {
    const a = quizAnswers[qz.id];
    if (a) {
      answeredCount += 1;
      if (a.correct) correctCount += 1;
    }
  });
  const attemptedPct = answeredCount ? Math.round((correctCount / answeredCount) * 100) : 0;
  const fullScorePct = total ? Math.round((correctCount / total) * 100) : 0;
  const urPass = fullScorePct >= 40;
  const obcPass = fullScorePct >= 37;
  const scstPass = fullScorePct >= 33;

  const mixModes = [
    { id: 'mixed', label: isTe ? 'మిశ్రమం (PYQ + కాన్సెప్ట్స్)' : 'Mixed (PYQ + Local Concepts)' },
    { id: 'concepts', label: isTe ? 'స్థానిక కాన్సెప్ట్స్ మాత్రమే' : 'Verified Study Concepts' },
    { id: 'pyq', label: isTe ? 'గత పరీక్షల PYQs' : 'Past Exam PYQs Only' },
    { id: 'mistakes', label: isTe ? 'తప్పుల పునశ్చరణ' : 'Mistakes / Weak Areas' },
  ];
  const countChoices = [10, 25, 50, 100];

  const subjectSummaryMap = {};
  items.forEach((qz) => {
    const key = qz.topic || qz.subject || 'General';
    if (!subjectSummaryMap[key]) subjectSummaryMap[key] = { total: 0, correct: 0, answered: 0 };
    subjectSummaryMap[key].total += 1;
    const a = quizAnswers[qz.id];
    if (a) {
      subjectSummaryMap[key].answered += 1;
      if (a.correct) subjectSummaryMap[key].correct += 1;
    }
  });

  return `
    <div class="card" style="border-color: var(--primary-bright); background: var(--surface-alt);">
      <div class="row-between">
        <span class="badge done">${isTe ? 'ఆఫ్‌లైన్ లైవ్ మాక్ / PYQ ఇంజిన్' : 'OFFLINE LIVE MOCK & PYQ ENGINE · 100% LOCAL'}</span>
        <span class="topic-area">${answeredCount}/${total} ANSWERED · ${correctCount} CORRECT</span>
      </div>
      <h3 class="topic-title" style="margin-top:8px;">
        ${isTe ? 'కస్టమ్ ఆఫ్‌లైన్ మాక్ టెస్ట్ & కాన్సెప్ట్ వివరణలు' : 'Synthesize Interactive Mock Tests from Verified Local Study Material'}
      </h3>
      <p class="field-line" style="margin-top:4px;">
        ${
          isTe
            ? 'ఇంటర్నెట్ అవసరం లేకుండా స్థానిక మాన్యువల్స్, స్కీమ్ నియమాలు మరియు 2019–2025 PYQల నుండి ప్రశ్నలను రూపొందిస్తుంది.'
            : cleanStudyText('Generates zero-hallucination MCQs strictly from local India Post rules, schemes, Study Modules, and verified 2019-2025 PYQs — with deep concept, formula, and rule breakdowns beneath every option.')
        }
      </p>

      <div style="margin-top:12px;">
        <div class="topic-area" style="margin-bottom:6px;">1. ${isTe ? 'అంశం ఎంచుకోండి' : 'SELECT SUBJECT / PAPER'}</div>
        <div class="pill-row">
          <button type="button" class="pill ${mockSubject === 'ALL' ? 'active' : ''}" data-mock-subject="ALL">ALL SUBJECTS</button>
          ${STUDY_SUBJECTS.map(
            (s) =>
              `<button type="button" class="pill ${mockSubject === s.quizSubject || mockSubject === s.id ? 'active' : ''}" data-mock-subject="${esc(s.quizSubject)}">${esc(s.title)}</button>`
          ).join('')}
        </div>
      </div>

      <div style="margin-top:10px;">
        <div class="topic-area" style="margin-bottom:6px;">2. ${isTe ? 'ప్రశ్నల రకం' : 'QUESTION MIX MODE'}</div>
        <div class="pill-row">
          ${mixModes
            .map(
              (m) =>
                `<button type="button" class="pill ${mockMix === m.id ? 'active' : ''}" data-mock-mix="${esc(m.id)}">${esc(m.label)}</button>`
            )
            .join('')}
        </div>
      </div>

      <div style="margin-top:10px;">
        <div class="topic-area" style="margin-bottom:6px;">3. ${isTe ? 'ప్రశ్నల సంఖ్య' : 'MOCK SET SIZE'}</div>
        <div class="pill-row">
          ${countChoices
            .map(
              (n) =>
                `<button type="button" class="pill ${mockCount === n ? 'active' : ''}" data-mock-count="${n}">${n} MCQs</button>`
            )
            .join('')}
        </div>
      </div>

      <div class="lib-toolbar" style="margin-top:12px;">
        <button type="button" class="btn btn-primary" style="min-height:40px; padding:8px 14px;" data-mock-generate="1">
          ⚡ ${isTe ? 'కొత్త మాక్ సెట్ రూపొందించు' : 'Generate Fresh Set'}
        </button>
        <button type="button" class="pill ${state.mockGraded ? 'active' : ''}" data-mock-submit="1">
          📊 ${isTe ? 'కటాఫ్ ఫలితం చూపించు' : 'Evaluate Qualifying Score'}
        </button>
        <button type="button" class="pill" data-mock-reset="1">
          ↺ ${isTe ? 'సెట్ రీసెట్' : 'Reset This Set'}
        </button>
      </div>
    </div>

    ${
      state.mockGraded || answeredCount > 0
        ? `
      <div class="card" style="border-color: ${urPass ? '#0f766e' : 'var(--accent)'};">
        <div class="row-between">
          <span class="badge ${urPass ? 'done' : 'warn'}">LIVE MOCK SCORECARD</span>
          <span class="topic-area">ACCURACY: ${attemptedPct}% (ATTEMPTED) · OVERALL: ${fullScorePct}% (${correctCount}/${total})</span>
        </div>
        <div class="stats-row" style="margin-top:10px; margin-bottom:10px;">
          <div class="stat">
            <div class="stat-value">${correctCount}/${total}</div>
            <div class="stat-label">SCORE (${fullScorePct}%)</div>
          </div>
          <div class="stat">
            <div class="stat-value">${urPass ? 'PASS' : 'NEED ' + Math.max(0, 40 - fullScorePct) + '%'}</div>
            <div class="stat-label">UR CUTOFF (40%)</div>
          </div>
          <div class="stat">
            <div class="stat-value">${obcPass ? 'PASS' : 'NEED ' + Math.max(0, 37 - fullScorePct) + '%'}</div>
            <div class="stat-label">OBC / EWS (37%)</div>
          </div>
          <div class="stat">
            <div class="stat-value">${scstPass ? 'PASS' : 'NEED ' + Math.max(0, 33 - fullScorePct) + '%'}</div>
            <div class="stat-label">SC / ST (33%)</div>
          </div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:6px;">
          ${Object.entries(subjectSummaryMap)
            .map(([topicName, st]) => {
              const p = st.answered ? Math.round((st.correct / st.answered) * 100) : 0;
              return `<span class="badge">${esc(topicName)}: ${st.correct}/${st.total} (${p}% acc)</span>`;
            })
            .join('')}
        </div>
      </div>
    `
        : ''
    }

    ${items.map((qz, idx) => renderMcqCardFn(qz, idx, isTe)).join('')}
  `;
}
