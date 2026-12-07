import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { STUDY_SUBJECTS } from '../data/studyJourney';
import { Button, Pill, StatusBadge } from './UiPrimitives';

export function StudyModulesView({
  query = '',
  lang = 'en',
  completedLessons = [],
  onToggleLessonDone,
  onOpenBookPage,
  onOpenPracticeSubject,
  theme,
}) {
  const [subjectId, setSubjectId] = useState(STUDY_SUBJECTS[0].id);
  const [expandedUnitId, setExpandedUnitId] = useState(STUDY_SUBJECTS[0].units[0].id);
  const s = theme.scale;
  const isTe = lang === 'te';
  const q = query.trim().toLowerCase();

  const activeSubject = useMemo(
    () => STUDY_SUBJECTS.find((sb) => sb.id === subjectId) || STUDY_SUBJECTS[0],
    [subjectId]
  );

  const visibleUnits = useMemo(() => {
    if (!q) return activeSubject.units.map((u) => ({ subject: activeSubject, unit: u }));
    const out = [];
    for (const sb of STUDY_SUBJECTS) {
      for (const u of sb.units) {
        const hay = [
          sb.title,
          u.title,
          u.snapshot,
          u.citation,
          ...(u.mindMap || []).map((m) => `${m.label} ${m.val}`),
          ...(u.lessons || []).map((l) => `${l.heading} ${l.text}`),
        ]
          .join(' ')
          .toLowerCase();
        if (hay.includes(q)) out.push({ subject: sb, unit: u });
      }
    }
    return out;
  }, [activeSubject, q]);

  const doneCount = activeSubject.units.filter((u) => completedLessons.includes(u.id)).length;
  const pct = activeSubject.units.length ? Math.round((doneCount / activeSubject.units.length) * 100) : 0;

  return (
    <View>
      <View style={styles.pillRow}>
        {STUDY_SUBJECTS.map((sb) => {
          const cnt = sb.units.filter((u) => completedLessons.includes(u.id)).length;
          return (
            <Pill
              key={sb.id}
              active={sb.id === activeSubject.id}
              onPress={() => {
                setSubjectId(sb.id);
                setExpandedUnitId(sb.units?.[0]?.id || null);
              }}
              theme={theme}
            >
              {(isTe && sb.titleTe ? sb.titleTe : sb.title)} ({cnt}/{sb.units.length})
            </Pill>
          );
        })}
      </View>

      {!q ? (
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.rowBetween}>
            <StatusBadge label={activeSubject.badge} verified theme={theme} />
            <Text style={[styles.metaTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
              {doneCount}/{activeSubject.units.length} UNITS ({pct}%)
            </Text>
          </View>
          <Text style={[styles.title, { color: theme.text, fontSize: 17 * s, marginTop: 8 }]}>
            {isTe && activeSubject.titleTe ? activeSubject.titleTe : activeSubject.title}
          </Text>
          <Text style={[styles.sub, { color: theme.textMuted, fontSize: 12 * s, lineHeight: 18 * s }]}>
            {activeSubject.summary}
          </Text>
          <View style={[styles.pillRow, { marginTop: 10, marginBottom: 0 }]}>
            <Button
              title="📖 Open Book →"
              theme={theme}
              onPress={() => onOpenBookPage && onOpenBookPage(activeSubject.bookDocId, 1)}
            />
            <Button
              title="⚡ Practice Micro-Quiz"
              secondary
              theme={theme}
              onPress={() => onOpenPracticeSubject && onOpenPracticeSubject(activeSubject.quizSubject)}
            />
          </View>
        </View>
      ) : null}

      {visibleUnits.map(({ subject, unit }) => {
        const open = expandedUnitId === unit.id || Boolean(q);
        const done = completedLessons.includes(unit.id);
        return (
          <View key={unit.id} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.rowBetween}>
              <Text style={[styles.metaTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                {unit.unitNo.toUpperCase()} · {unit.duration} · {subject.title.toUpperCase()}
              </Text>
              <Pill active={done} onPress={() => onToggleLessonDone && onToggleLessonDone(unit.id)} theme={theme}>
                {done ? '✓ Studied' : 'Mark Studied'}
              </Pill>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => setExpandedUnitId(open && !q ? null : unit.id)}
              style={{ marginTop: 6 }}
            >
              <Text style={[styles.title, { color: theme.text, fontSize: 16 * s }]}>
                {unit.title} {open ? '▲' : '▼'}
              </Text>
            </TouchableOpacity>
            {open ? (
              <View>
                <View style={[styles.snapshotBox, { backgroundColor: theme.warnBg, borderColor: theme.warnBorder }]}>
                  <Text style={[styles.metaTag, { color: theme.warnText, fontSize: 10 * s }]}>
                    CONCEPT SNAPSHOT &amp; MIND-MAP RECALL
                  </Text>
                  <Text style={[styles.sub, { color: theme.text, fontSize: 13 * s, lineHeight: 19 * s }]}>
                    {unit.snapshot}
                  </Text>
                  {(unit.mindMap || []).map((m) => (
                    <View key={m.label} style={[styles.mindNode, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                      <Text style={[styles.metaTag, { color: theme.primaryBright, fontSize: 10 * s }]}>{m.label}</Text>
                      <Text style={{ color: theme.text, fontSize: 12 * s, fontWeight: '700', marginTop: 2 }}>{m.val}</Text>
                    </View>
                  ))}
                </View>

                {(unit.lessons || []).map((ls) => (
                  <View key={ls.heading} style={[styles.lessonBox, { backgroundColor: theme.surfaceAlt }]}>
                    <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 13 * s }}>{ls.heading}</Text>
                    <Text style={{ color: theme.text, fontSize: 12 * s, lineHeight: 18 * s, marginTop: 3 }}>{ls.text}</Text>
                  </View>
                ))}

                <Text style={[styles.citation, { color: theme.primaryBright, fontSize: 11 * s }]}>
                  Source: {unit.citation}
                </Text>
                <View style={[styles.pillRow, { marginTop: 8, marginBottom: 0 }]}>
                  <Button
                    title={`📖 Read Book (p.${unit.bookPage || 1})`}
                    theme={theme}
                    onPress={() => onOpenBookPage && onOpenBookPage(unit.bookDocId, unit.bookPage || 1)}
                  />
                  <Button
                    title="Practice Micro-Quiz →"
                    secondary
                    theme={theme}
                    onPress={() => onOpenPracticeSubject && onOpenPracticeSubject(unit.quizSubject)}
                  />
                </View>
              </View>
            ) : (
              <Text style={[styles.sub, { color: theme.textMuted, fontSize: 12 * s }]}>{unit.snapshot}</Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10, gap: 6 },
  card: { borderWidth: 1, borderRadius: 16, padding: 15, marginBottom: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  metaTag: { fontWeight: '800', letterSpacing: 0.5 },
  title: { fontWeight: '800' },
  sub: { marginTop: 4 },
  snapshotBox: { borderWidth: 1, borderRadius: 12, padding: 12, marginTop: 10 },
  mindNode: { borderWidth: 1, borderRadius: 10, padding: 8, marginTop: 6 },
  lessonBox: { borderRadius: 10, padding: 10, marginTop: 8 },
  citation: { fontWeight: '700', marginTop: 10 },
});
