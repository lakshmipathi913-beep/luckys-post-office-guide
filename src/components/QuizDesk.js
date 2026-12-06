import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Button, NoticeBox, Pill } from './UiPrimitives';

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
  const [pyqFilter, setPyqFilter] = useState('ALL');
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [openP2Id, setOpenP2Id] = useState(null);
  const s = theme.scale;

  const scenario = scenarios[scenarioIndex] || scenarios[0];
  const allQuestions = [...quizzes, ...pyqs];
  const answeredCount = Object.keys(quizAnswers).length;
  const correctCount = Object.values(quizAnswers).filter((v) => v && v.correct).length;
  const filteredPyqs =
    pyqFilter === 'ALL' ? pyqs : pyqs.filter((item) => item.exam === pyqFilter);

  const renderQuestionList = (list) =>
    list.map((qz, idx) => {
      const ans = quizAnswers[qz.id];
      const badgeLabel = qz.exam ? `${qz.exam} · ${qz.paper}` : qz.topic;
      return (
        <View
          key={qz.id}
          style={[styles.quizCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <Text style={[styles.topicTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
            Q{idx + 1} · {badgeLabel.toUpperCase()}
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

          {ans ? (
            <View style={[styles.rationaleBox, { backgroundColor: theme.surfaceAlt }]}>
              <Text
                style={[
                  styles.topicTag,
                  { color: ans.correct ? theme.primaryBright : theme.dangerText, fontSize: 10 * s },
                ]}
              >
                {ans.correct ? '✓ CORRECT' : '✗ REVIEW CITED RULE'}
              </Text>
              <Text style={[styles.rationaleText, { color: theme.text, fontSize: 12 * s, lineHeight: 18 * s }]}>
                {qz.rationale}
              </Text>
              <Text style={[styles.citationText, { color: theme.primaryBright, fontSize: 11 * s }]}>
                Citation: {qz.citation}
              </Text>
            </View>
          ) : null}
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
            <View>
              <Text style={[styles.topicTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                TOTAL MCQ SCORE (POSB + EXAM PYQs)
              </Text>
              <Text style={[styles.scoreVal, { color: theme.text, fontSize: 18 * s }]}>
                {correctCount} / {allQuestions.length} correct ({answeredCount} answered)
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
          {renderQuestionList(quizzes)}
        </View>
      ) : null}

      {subTab === 'pyqs' ? (
        <View>
          <View style={[styles.scoreBar, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View>
              <Text style={[styles.topicTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                EXAM PYQ PRACTICE ({pyqs.length} MCQs + {paper2Specimens.length} PAPER-II SPECIMENS)
              </Text>
              <Text style={[styles.scoreVal, { color: theme.text, fontSize: 18 * s }]}>
                {correctCount} / {allQuestions.length} total correct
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
              { key: 'ALL', label: `All PYQs (${pyqs.length})` },
              { key: 'GDS→PA', label: 'GDS → PA/SA' },
              { key: 'PA→IP', label: 'PA → Inspector Posts' },
            ].map((f) => (
              <Pill key={f.key} active={pyqFilter === f.key} onPress={() => setPyqFilter(f.key)} theme={theme}>
                {f.label}
              </Pill>
            ))}
          </View>

          {renderQuestionList(filteredPyqs)}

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
  resetBtn: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 10 },
  resetText: { fontWeight: '800' },
  quizCard: { borderWidth: 1, borderRadius: 16, padding: 15, marginBottom: 12 },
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
