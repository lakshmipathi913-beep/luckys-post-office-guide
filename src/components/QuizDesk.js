import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Button, NoticeBox, Pill } from './UiPrimitives';

export function QuizDesk({
  scenarios,
  quizzes,
  reviewedScenarios,
  quizAnswers,
  onMarkScenarioReviewed,
  onSelectQuizAnswer,
  onResetQuizzes,
  theme,
}) {
  const [subTab, setSubTab] = useState('Case Scenarios');
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const s = theme.scale;

  const scenario = scenarios[scenarioIndex] || scenarios[0];
  const answeredCount = Object.keys(quizAnswers).length;
  const correctCount = Object.values(quizAnswers).filter((v) => v && v.correct).length;

  return (
    <View>
      <NoticeBox
        label="PRACTICE WORKSPACE · SEPARATE FROM OFFICIAL RULEBOOK"
        text="Scenarios and quizzes test frontline judgment against POSB (CBS) Manual-2026 rules. Always confirm cited limits before live authorization."
        warn
        theme={theme}
      />

      <View style={styles.pillRow}>
        {['Case Scenarios', 'Rule Quizzes'].map((tab) => (
          <Pill key={tab} active={subTab === tab} onPress={() => setSubTab(tab)} theme={theme}>
            {tab}
          </Pill>
        ))}
      </View>

      {subTab === 'Case Scenarios' && scenario ? (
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

      {subTab === 'Rule Quizzes' ? (
        <View>
          <View style={[styles.scoreBar, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View>
              <Text style={[styles.topicTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                QUIZ SCORE (PERSISTED LOCALLY)
              </Text>
              <Text style={[styles.scoreVal, { color: theme.text, fontSize: 18 * s }]}>
                {correctCount} / {quizzes.length} correct ({answeredCount} answered)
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

          {quizzes.map((qz, idx) => {
            const ans = quizAnswers[qz.id];
            return (
              <View
                key={qz.id}
                style={[styles.quizCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
              >
                <Text style={[styles.topicTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                  Q{idx + 1} · {qz.topic.toUpperCase()}
                </Text>
                <Text style={[styles.questionText, { color: theme.text, fontSize: 15 * s, lineHeight: 21 * s }]}>
                  {qz.question}
                </Text>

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
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 },
  scenarioBox: { borderWidth: 1, borderRadius: 18, padding: 18, marginBottom: 12 },
  topicTag: { fontWeight: '900', letterSpacing: 1 },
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
  questionText: { fontWeight: '800', marginTop: 6, marginBottom: 10 },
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
