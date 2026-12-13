import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { STUDY_SUBJECTS, getDailyDrillQuestions } from '../data/studyJourney';
import { sortPyqsBySubjectAndConcept } from '../data/pyqConcepts';
import { buildComprehensiveExplanation, generateLiveMockSet } from '../utils/offlineEngine';
import { Button, NoticeBox, Pill } from './UiPrimitives';

const PAGE_SIZE = 20;

export function QuizDesk({
  scenarios,
  quizzes,
  pyqs = [],
  paper2Specimens = [],
  lang = 'en',
  subTabLabels = {
    cases: 'Case Scenarios',
    quizzes: 'Rule Quizzes',
    pyqs: 'Exam PYQs (GDS→PA / PA→IP)',
  },
  reviewedScenarios,
  quizAnswers,
  onMarkScenarioReviewed,
  onSelectQuizAnswer,
  onResetQuizzes,
  theme,
}) {
  const [subTab, setSubTab] = useState('cases');
  const [quizMode, setQuizMode] = useState('all'); // all | daily | mistakes
  const [quizSubject, setQuizSubject] = useState('ALL');
  const [quizYear, setQuizYear] = useState('ALL');
  const [quizSearch, setQuizSearch] = useState('');
  const [quizPage, setQuizPage] = useState(1);

  const [pyqFilter, setPyqFilter] = useState('ALL');
  const [pyqYear, setPyqYear] = useState('ALL');
  const [pyqSubject, setPyqSubject] = useState('ALL');
  const [pyqCircle, setPyqCircle] = useState('ALL');
  const [pyqSearch, setPyqSearch] = useState('');
  const [pyqPage, setPyqPage] = useState(1);

  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [openP2Id, setOpenP2Id] = useState(null);
  const [mockSubject, setMockSubject] = useState('ALL');
  const [mockMix, setMockMix] = useState('mixed');
  const [mockCount, setMockCount] = useState(10);
  const [mockNonce, setMockNonce] = useState(1);
  const liveMockItems = useMemo(
    () =>
      generateLiveMockSet({
        subject: mockSubject,
        count: mockCount,
        mix: mockMix,
        quizzes,
        quizAnswers,
        nonce: mockNonce,
      }),
    [mockSubject, mockCount, mockMix, mockNonce, quizzes]
  );
  const s = theme.scale;

  const scenario = scenarios[scenarioIndex] || scenarios[0];

  const uniqueTotal = useMemo(() => {
    const seen = new Set();
    for (const q of quizzes) seen.add(q.id);
    for (const q of pyqs) seen.add(q.id);
    return seen.size;
  }, [quizzes, pyqs]);

  const answeredCount = Object.keys(quizAnswers).length;
  const correctCount = Object.values(quizAnswers).filter((v) => v && v.correct).length;

  const quizSubjects = useMemo(
    () => [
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
    ],
    []
  );

  const quizYears = useMemo(() => ['ALL', '2026', '2024', '2023', '2022', '2021', '2020', '2019'], []);

  const pyqYears = useMemo(
    () => ['ALL', 'Statutory 2024–26', '2024', '2023', '2022', '2021', '2020', '2019'],
    []
  );

  const pyqSubjects = useMemo(
    () => [
      'ALL',
      'PO Guide I & II',
      'Products & POSB/PLI',
      'IT Modernization',
      'Manual V/VI/VII & SB Orders',
      'Postal Knowledge',
      'GK & Ethics',
      'Arithmetic',
      'Reasoning',
    ],
    []
  );

  const pyqCircles = useMemo(() => {
    const set = new Set();
    for (const item of pyqs) {
      if (item.circle) set.add(item.circle);
    }
    return ['ALL', ...Array.from(set).sort()];
  }, [pyqs]);

  const filteredQuizzes = useMemo(() => {
    const qLower = quizSearch.trim().toLowerCase();
    const pool = quizMode === 'daily' ? getDailyDrillQuestions(quizzes, 10) : quizzes;
    return pool.filter((item) => {
      if (quizMode === 'mistakes') {
        const a = quizAnswers[item.id];
        if (!a || a.correct) return false;
      }
      if (quizSubject !== 'ALL' && item.subject !== quizSubject) return false;
      if (quizYear !== 'ALL' && item.year !== quizYear) return false;
      if (qLower) {
        const hay = `${item.question} ${item.questionTe || ''} ${item.topic || ''} ${item.circle || ''} ${item.options.join(' ')}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [quizzes, quizMode, quizAnswers, quizSubject, quizYear, quizSearch]);

  const filteredPyqs = useMemo(() => {
    const qLower = pyqSearch.trim().toLowerCase();
    return pyqs.filter((item) => {
      if (pyqFilter !== 'ALL' && item.exam !== pyqFilter) return false;
      if (pyqYear !== 'ALL' && item.year !== pyqYear) return false;
      if (pyqSubject !== 'ALL' && item.subject !== pyqSubject) return false;
      if (pyqCircle !== 'ALL' && item.circle !== pyqCircle) return false;
      if (qLower) {
        const hay = `${item.question} ${item.questionTe || ''} ${item.topic || ''} ${item.circle || ''} ${item.options.join(' ')}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [pyqs, pyqFilter, pyqYear, pyqSubject, pyqCircle, pyqSearch]);
  const arrangedPyqs = useMemo(() => sortPyqsBySubjectAndConcept(filteredPyqs), [filteredPyqs]);

  const quizTotalPages = Math.max(1, Math.ceil(filteredQuizzes.length / PAGE_SIZE));
  const safeQuizPage = Math.min(quizPage, quizTotalPages);
  const quizPageStart = (safeQuizPage - 1) * PAGE_SIZE;
  const pagedQuizzes = filteredQuizzes.slice(quizPageStart, quizPageStart + PAGE_SIZE);

  const pyqTotalPages = Math.max(1, Math.ceil(arrangedPyqs.length / PAGE_SIZE));
  const safePyqPage = Math.min(pyqPage, pyqTotalPages);
  const pyqPageStart = (safePyqPage - 1) * PAGE_SIZE;
  const pagedPyqs = arrangedPyqs.slice(pyqPageStart, pyqPageStart + PAGE_SIZE);
  const renderGroupedPyqs = () => pagedPyqs.map((qz, idx) => {
    const previous = pagedPyqs[idx - 1];
    const showHeading = !previous || previous.subject !== qz.subject || previous.concept !== qz.concept;
    return (
      <React.Fragment key={qz.id}>
        {showHeading ? (
          <View style={[styles.pyqGroupHeading, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}>
            <Text style={[styles.pyqGroupSubject, { color: theme.primaryBright, fontSize: 10 * s }]}>{qz.subject}</Text>
            <Text style={[styles.pyqGroupConcept, { color: theme.text, fontSize: 13 * s }]}>{qz.concept}</Text>
          </View>
        ) : null}
        {renderQuestionList([qz], pyqPageStart + idx)}
      </React.Fragment>
    );
  });

  const renderPager = (totalItems, curPage, totalPages, startIdx, onChangePage) => {
    if (totalItems === 0) return null;
    const endIdx = Math.min(totalItems, startIdx + PAGE_SIZE);
    return (
      <View style={[styles.pagerBar, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <TouchableOpacity
          accessibilityRole="button"
          disabled={curPage <= 1}
          onPress={() => onChangePage(Math.max(1, curPage - 1))}
          style={[styles.pagerBtn, { borderColor: theme.border, opacity: curPage <= 1 ? 0.45 : 1 }]}
        >
          <Text style={[styles.pagerBtnText, { color: theme.primary, fontSize: 12 * s }]}>◀ Prev 20</Text>
        </TouchableOpacity>
        <Text style={[styles.pagerInfo, { color: theme.textMuted, fontSize: 11 * s }]}>
          {startIdx + 1}–{endIdx} of {totalItems} · Page {curPage}/{totalPages}
        </Text>
        <TouchableOpacity
          accessibilityRole="button"
          disabled={curPage >= totalPages}
          onPress={() => onChangePage(Math.min(totalPages, curPage + 1))}
          style={[styles.pagerBtn, { borderColor: theme.border, opacity: curPage >= totalPages ? 0.45 : 1 }]}
        >
          <Text style={[styles.pagerBtnText, { color: theme.primary, fontSize: 12 * s }]}>Next 20 ▶</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderQuestionList = (list, startOffset = 0) =>
    list.map((qz, idx) => {
      const ans = quizAnswers[qz.id];
      const badgeLabel = qz.exam ? `${qz.exam} · ${qz.paper}` : qz.topic;
      return (
        <View
          key={qz.id}
          style={[styles.quizCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <Text style={[styles.topicTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
            Q{startOffset + idx + 1} · {badgeLabel.toUpperCase()}
          </Text>
          {qz.sourceTag ? (
            <Text style={[styles.sourceTag, { color: theme.warnText, fontSize: 10 * s }]}>
              {qz.sourceTag}
            </Text>
          ) : null}
          <Text style={[styles.questionText, { color: theme.text, fontSize: 15 * s, lineHeight: 21 * s }]}>
            {qz.question}
          </Text>
          {lang === 'te' && qz.questionTe ? (
            <Text style={[styles.teluguSub, { color: theme.primary, fontSize: 13 * s, lineHeight: 19 * s }]}>
              తెలుగు: {qz.questionTe}
            </Text>
          ) : null}

          {qz.options.map((opt, optIdx) => {
            const chosen = ans && ans.selectedIndex === optIdx;
            const isCorrectOpt = optIdx === qz.correctIndex;
            let bg = theme.bg;
            let borderCol = theme.border;
            let txtCol = theme.text;

            if (ans) {
              if (isCorrectOpt) {
                bg = theme.surfaceAlt;
                borderCol = theme.primaryBright;
                txtCol = theme.primary;
              } else if (chosen) {
                bg = theme.dangerBg;
                borderCol = theme.dangerBorder;
                txtCol = theme.dangerText;
              }
            }

            return (
              <TouchableOpacity
                key={optIdx}
                accessibilityRole="button"
                accessibilityLabel={`Option ${optIdx + 1}: ${opt}`}
                onPress={() => onSelectQuizAnswer(qz.id, optIdx, optIdx === qz.correctIndex)}
                style={[styles.optionBtn, { backgroundColor: bg, borderColor: borderCol }]}
              >
                <Text style={[styles.optionText, { color: txtCol, fontSize: 13 * s, lineHeight: 18 * s }]}>
                  {String.fromCharCode(65 + optIdx)}. {opt}
                </Text>
              </TouchableOpacity>
            );
          })}

          {ans ? (() => {
            const detail = buildComprehensiveExplanation(qz, ans);
            return (
              <View style={[styles.rationaleBox, { backgroundColor: theme.surfaceAlt }]}>
                <Text
                  style={[
                    styles.topicTag,
                    { color: ans.correct ? theme.primaryBright : theme.dangerText, fontSize: 10 * s },
                  ]}
                >
                  {detail.verdictLabel}
                </Text>
                <Text style={[styles.citationText, { color: theme.text, fontSize: 11 * s, marginTop: 4 }]}>
                  {detail.coreConcept}
                </Text>
                <Text style={[styles.rationaleText, { color: theme.text, fontSize: 12 * s, lineHeight: 18 * s, fontWeight: '700' }]}>
                  {detail.correctAnswerLine}
                </Text>
                <Text style={[styles.rationaleText, { color: theme.text, fontSize: 12 * s, lineHeight: 18 * s }]}>
                  {detail.explanation}
                </Text>
                {(detail.keyRules || []).map((kr, kIdx) => (
                  <Text key={kIdx} style={[styles.rationaleText, { color: theme.textMuted, fontSize: 11 * s, lineHeight: 17 * s }]}>
                    • {kr}
                  </Text>
                ))}
                <Text style={[styles.citationText, { color: theme.primaryBright, fontSize: 11 * s }]}>
                  Citation: {detail.citation}
                </Text>
              </View>
            );
          })() : null}
        </View>
      );
    });

  return (
    <View>
      <NoticeBox
        label="PRACTICE WORKSPACE · SEPARATE FROM OFFICIAL RULEBOOK"
        text="Scenarios, POSB quizzes, and GDS→PA / PA→IP PYQ sets are syllabus-grounded training drills. Always verify official circulars and final QP keys on www.indiapost.gov.in."
        warn
        theme={theme}
      />

      <View style={styles.pillRow}>
        {[
          { key: 'cases', label: subTabLabels.cases },
          { key: 'quizzes', label: subTabLabels.quizzes },
          { key: 'pyqs', label: subTabLabels.pyqs },
          { key: 'livemock', label: subTabLabels.livemock || '⚡ Live Mock / PYQ Engine' },
        ].map((tab) => (
          <Pill key={tab.key} active={subTab === tab.key} onPress={() => setSubTab(tab.key)} theme={theme}>
            {tab.label}
          </Pill>
        ))}
      </View>

      {subTab === 'cases' && scenario ? (
        <View>
          <View style={styles.pillRow}>
            {scenarios.map((sc, i) => (
              <Pill
                key={sc.id}
                active={scenarioIndex === i}
                onPress={() => {
                  setScenarioIndex(i);
                  setShowAnswer(false);
                }}
                theme={theme}
              >
                Case {i + 1}{reviewedScenarios.includes(sc.id) ? ' ✓' : ''}
              </Pill>
            ))}
          </View>

          <View style={[styles.scenarioBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.topicTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
              {scenario.area.toUpperCase()} · CASE {scenarioIndex + 1} OF {scenarios.length}
            </Text>
            <Text style={[styles.scenarioTitle, { color: theme.text, fontSize: 20 * s, lineHeight: 26 * s }]}>
              {scenario.title}
            </Text>
            <Text style={[styles.scenarioPrompt, { color: theme.textMuted, fontSize: 14 * s, lineHeight: 21 * s }]}>
              {scenario.prompt}
            </Text>
            <Button
              title={showAnswer ? 'Hide Cited Guidance' : 'Reveal Cited Guidance'}
              theme={theme}
              onPress={() => setShowAnswer((v) => !v)}
            />
          </View>

          {showAnswer ? (
            <View style={[styles.answerBox, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}>
              <Text style={[styles.topicTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                RECOMMENDED ACTION
              </Text>
              <Text style={[styles.answerText, { color: theme.text, fontSize: 13 * s, lineHeight: 20 * s }]}>
                {scenario.answer}
              </Text>
              <Text style={[styles.citationText, { color: theme.primaryBright, fontSize: 11 * s }]}>
                Citation: {scenario.citation}
              </Text>
              <Button
                title={
                  reviewedScenarios.includes(scenario.id)
                    ? 'Reviewed ✓ · Next Case'
                    : 'Mark Reviewed & Next Case'
                }
                secondary
                theme={theme}
                onPress={() => {
                  onMarkScenarioReviewed(scenario.id);
                  setShowAnswer(false);
                  setScenarioIndex((scenarioIndex + 1) % scenarios.length);
                }}
              />
            </View>
          ) : null}
        </View>
      ) : null}

      {subTab === 'quizzes' ? (
        <View>
          <View style={[styles.scoreBar, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.topicTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                ALL MCQS (CBS MANUAL-2026 + 2019–2024 PYQ PAPERS)
              </Text>
              <Text style={[styles.scoreVal, { color: theme.text, fontSize: 16 * s }]}>
                {correctCount} / {uniqueTotal} total solved ({answeredCount} answered) · {filteredQuizzes.length} in filter
              </Text>
            </View>
            {answeredCount > 0 ? (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Reset quiz answers"
                onPress={onResetQuizzes}
                style={styles.resetBtn}
              >
                <Text style={[styles.resetText, { color: theme.primaryBright, fontSize: 12 * s }]}>
                  Reset
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={styles.pillRow}>
            {[
              { id: 'all', lbl: 'All MCQs' },
              { id: 'daily', lbl: "⚡ Today's 10" },
              { id: 'mistakes', lbl: '✕ Mistake Book' },
            ].map((m) => (
              <Pill
                key={m.id}
                active={quizMode === m.id}
                onPress={() => {
                  setQuizMode(m.id);
                  setQuizPage(1);
                }}
                theme={theme}
              >
                {m.lbl}
              </Pill>
            ))}
          </View>

          <TextInput
            value={quizSearch}
            onChangeText={(val) => {
              setQuizSearch(val);
              setQuizPage(1);
            }}
            placeholder="Search MCQs (e.g. Finacle, HCRT, PLI, Franking, SCSS)..."
            placeholderTextColor={theme.textMuted}
            style={[
              styles.searchBox,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                color: theme.text,
                fontSize: 13 * s,
              },
            ]}
          />

          <View style={styles.pillRow}>
            {quizSubjects.map((sub) => (
              <Pill
                key={sub}
                active={quizSubject === sub}
                onPress={() => {
                  setQuizSubject(sub);
                  setQuizPage(1);
                }}
                theme={theme}
              >
                {sub === 'ALL' ? `All (${quizzes.length})` : sub}
              </Pill>
            ))}
          </View>

          <View style={styles.pillRow}>
            {quizYears.map((yr) => (
              <Pill
                key={yr}
                active={quizYear === yr}
                onPress={() => {
                  setQuizYear(yr);
                  setQuizPage(1);
                }}
                theme={theme}
              >
                {yr === 'ALL' ? 'All Years' : yr === '2026' ? '2026 CBS' : yr}
              </Pill>
            ))}
          </View>

          {renderPager(filteredQuizzes.length, safeQuizPage, quizTotalPages, quizPageStart, setQuizPage)}
          {filteredQuizzes.length === 0 ? (
            <NoticeBox label="NO MATCHING MCQS" text="Clear search text or switch topic/year filters." theme={theme} />
          ) : (
            renderQuestionList(pagedQuizzes, quizPageStart)
          )}
          {renderPager(filteredQuizzes.length, safeQuizPage, quizTotalPages, quizPageStart, setQuizPage)}
        </View>
      ) : null}

      {subTab === 'pyqs' ? (
        <View>
          <View style={[styles.scoreBar, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.topicTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                EXAM PYQS ({pyqs.length} MCQS + {paper2Specimens.length} PAPER-II SPECIMENS)
              </Text>
              <Text style={[styles.scoreVal, { color: theme.text, fontSize: 16 * s }]}>
                {correctCount} / {uniqueTotal} solved · {filteredPyqs.length} matching
              </Text>
            </View>
            {answeredCount > 0 ? (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Reset all quiz answers"
                onPress={onResetQuizzes}
                style={styles.resetBtn}
              >
                <Text style={[styles.resetText, { color: theme.primaryBright, fontSize: 12 * s }]}>
                  Reset
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={styles.pillRow}>
            {[
              { key: 'ALL', label: `All (${pyqs.length})` },
              { key: 'GDS→PA', label: 'GDS → PA/SA' },
              { key: 'PA→IP', label: 'PA → Inspector Posts' },
            ].map((f) => (
              <Pill
                key={f.key}
                active={pyqFilter === f.key}
                onPress={() => {
                  setPyqFilter(f.key);
                  setPyqPage(1);
                }}
                theme={theme}
              >
                {f.label}
              </Pill>
            ))}
          </View>

          <TextInput
            value={pyqSearch}
            onChangeText={(val) => {
              setPyqSearch(val);
              setPyqPage(1);
            }}
            placeholder="Search 2019–2024 PYQs (circle, topic, rule, math, GK)..."
            placeholderTextColor={theme.textMuted}
            style={[
              styles.searchBox,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                color: theme.text,
                fontSize: 13 * s,
              },
            ]}
          />

          <View style={styles.pillRow}>
            {pyqYears.map((yr) => (
              <Pill
                key={yr}
                active={pyqYear === yr}
                onPress={() => {
                  setPyqYear(yr);
                  setPyqPage(1);
                }}
                theme={theme}
              >
                {yr === 'ALL' ? 'All Years' : yr}
              </Pill>
            ))}
          </View>

          <View style={styles.pillRow}>
            {pyqSubjects.map((sub) => (
              <Pill
                key={sub}
                active={pyqSubject === sub}
                onPress={() => {
                  setPyqSubject(sub);
                  setPyqPage(1);
                }}
                theme={theme}
              >
                {sub === 'ALL' ? 'All Subjects' : sub}
              </Pill>
            ))}
          </View>

          <View style={styles.pillRow}>
            {pyqCircles.map((cir) => (
              <Pill
                key={cir}
                active={pyqCircle === cir}
                onPress={() => {
                  setPyqCircle(cir);
                  setPyqPage(1);
                }}
                theme={theme}
              >
                {cir === 'ALL' ? 'All Circles' : cir}
              </Pill>
            ))}
          </View>

          {renderPager(filteredPyqs.length, safePyqPage, pyqTotalPages, pyqPageStart, setPyqPage)}
          {filteredPyqs.length === 0 ? (
            <NoticeBox label="NO MATCHING PYQS" text="Clear search text or switch Year/Subject/Circle filters." theme={theme} />
          ) : (
            renderGroupedPyqs()
          )}
          {renderPager(filteredPyqs.length, safePyqPage, pyqTotalPages, pyqPageStart, setPyqPage)}

          {paper2Specimens.length > 0 ? (
            <View style={{ marginTop: 8 }}>
              <Text style={[styles.topicTag, { color: theme.primaryBright, fontSize: 11 * s, marginBottom: 8 }]}>
                IP-LDCE PAPER-II DESCRIPTIVE SPECIMENS (50 MARKS · 1 HOUR)
              </Text>
              {paper2Specimens.map((sp) => {
                const open = openP2Id === sp.id;
                return (
                  <View
                    key={sp.id}
                    style={[styles.quizCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
                  >
                    <Text style={[styles.topicTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                      {sp.type}
                    </Text>
                    <Text style={[styles.questionText, { color: theme.text, fontSize: 15 * s, lineHeight: 21 * s }]}>
                      {lang === 'te' && sp.titleTe ? sp.titleTe : sp.title}
                    </Text>
                    <Text style={[styles.rationaleText, { color: theme.textMuted, fontSize: 13 * s, lineHeight: 19 * s, marginBottom: 10 }]}>
                      {sp.prompt}
                    </Text>
                    <Button
                      title={open ? 'Hide Model Format ▲' : 'Reveal Model Format & Rule Citations ▼'}
                      secondary={!open}
                      theme={theme}
                      onPress={() => setOpenP2Id(open ? null : sp.id)}
                    />
                    {open ? (
                      <View style={[styles.rationaleBox, { backgroundColor: theme.surfaceAlt, marginTop: 10 }]}>
                        <Text style={[styles.rationaleText, { color: theme.text, fontSize: 12 * s, lineHeight: 19 * s }]}>
                          {sp.modelFramework}
                        </Text>
                        <Text style={[styles.citationText, { color: theme.primaryBright, fontSize: 11 * s }]}>
                          Citation: {sp.citation}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
          ) : null}
        </View>
      ) : null}

      {subTab === 'livemock' ? (
        <View>
          <View style={[styles.scenarioBox, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}>
            <Text style={[styles.topicTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
              OFFLINE LIVE MOCK & PYQ ENGINE · 100% LOCAL
            </Text>
            <View style={[styles.pillRow, { marginTop: 8 }]}>
              <Pill active={mockSubject === 'ALL'} onPress={() => { setMockSubject('ALL'); setMockNonce((n) => n + 1); }} theme={theme}>
                ALL SUBJECTS
              </Pill>
              {STUDY_SUBJECTS.map((sub) => (
                <Pill
                  key={sub.id}
                  active={mockSubject === sub.quizSubject || mockSubject === sub.id}
                  onPress={() => { setMockSubject(sub.quizSubject); setMockNonce((n) => n + 1); }}
                  theme={theme}
                >
                  {sub.title}
                </Pill>
              ))}
            </View>
            <View style={styles.pillRow}>
              {['mixed', 'concepts', 'pyq', 'mistakes'].map((m) => (
                <Pill key={m} active={mockMix === m} onPress={() => { setMockMix(m); setMockNonce((n) => n + 1); }} theme={theme}>
                  {m.toUpperCase()}
                </Pill>
              ))}
            </View>
            <View style={styles.pillRow}>
              {[10, 25, 50].map((c) => (
                <Pill key={c} active={mockCount === c} onPress={() => { setMockCount(c); setMockNonce((n) => n + 1); }} theme={theme}>
                  {c} MCQs
                </Pill>
              ))}
            </View>
            <Button title="⚡ Generate Fresh Mock Set" onPress={() => setMockNonce((n) => n + 1)} theme={theme} />
          </View>
          {renderQuestionList(liveMockItems, 0)}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 },
  scenarioBox: { borderWidth: 1, borderRadius: 18, padding: 18, marginBottom: 12 },
  topicTag: { fontWeight: '900', letterSpacing: 1 },
  sourceTag: { fontWeight: '700', marginTop: 3 },
  scenarioTitle: { fontWeight: '800', marginTop: 8 },
  scenarioPrompt: { marginTop: 10 },
  answerBox: { borderWidth: 1, borderRadius: 16, padding: 16, marginBottom: 12 },
  answerText: { marginTop: 8, marginBottom: 8 },
  citationText: { fontWeight: '700', marginTop: 4 },
  scoreBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 15,
    padding: 14,
    marginBottom: 12,
  },
  scoreVal: { fontWeight: '800', marginTop: 4 },
  searchBox: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 44,
    marginBottom: 10,
  },
  pagerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 10,
  },
  pagerBtn: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    minHeight: 36,
    justifyContent: 'center',
  },
  pagerBtnText: { fontWeight: '800' },
  pagerInfo: { fontWeight: '700', textAlign: 'center', flex: 1, paddingHorizontal: 6 },
  resetBtn: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 10 },
  resetText: { fontWeight: '800' },
  quizCard: { borderWidth: 1, borderRadius: 16, padding: 15, marginBottom: 12 },
  pyqGroupHeading: { borderWidth: 1, borderRadius: 9, paddingHorizontal: 10, paddingVertical: 7, marginBottom: 6 },
  pyqGroupSubject: { fontWeight: '900' },
  pyqGroupConcept: { fontWeight: '800', marginTop: 2 },
  questionText: { fontWeight: '800', marginTop: 6, marginBottom: 8 },
  teluguSub: { fontWeight: '700', marginBottom: 10 },
  optionBtn: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    minHeight: 48,
    justifyContent: 'center',
    marginBottom: 7,
  },
  optionText: { fontWeight: '600' },
  rationaleBox: { borderRadius: 12, padding: 12, marginTop: 6 },
  rationaleText: { marginTop: 5 },
});
