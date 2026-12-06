import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Button, Pill } from './UiPrimitives';

export function ManualReader({
  chapters,
  appendices,
  finacleQuick,
  query,
  completedChapters,
  bookmarks,
  onToggleChapterComplete,
  onToggleBookmark,
  theme,
}) {
  const [section, setSection] = useState('Part-I (Ch. 1–22)');
  const [expandedId, setExpandedId] = useState('ch-03');
  const s = theme.scale;

  const q = query.trim().toLowerCase();

  const filteredChapters = useMemo(() => {
    if (!q) return chapters;
    return chapters.filter((c) =>
      [c.num, c.title, c.rules, c.summary, ...c.keyPoints, ...c.menus, ...c.forms]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [chapters, q]);

  const filteredAppendices = useMemo(() => {
    if (!q) return appendices;
    return appendices.filter((a) =>
      [a.code, a.title, a.details, a.pages].join(' ').toLowerCase().includes(q)
    );
  }, [appendices, q]);

  const filteredMenus = useMemo(() => {
    if (!q) return finacleQuick;
    return finacleQuick.filter((m) =>
      [m.code, m.group, m.role].join(' ').toLowerCase().includes(q)
    );
  }, [finacleQuick, q]);

  return (
    <View>
      <View style={styles.pillRow}>
        {['Part-I (Ch. 1–22)', 'Part-II (App. I–XXIX)', 'Finacle Menus', 'Bookmarks'].map((tab) => (
          <Pill
            key={tab}
            active={section === tab}
            onPress={() => setSection(tab)}
            theme={theme}
          >
            {tab}
          </Pill>
        ))}
      </View>

      {section === 'Part-I (Ch. 1–22)' || section === 'Bookmarks' ? (
        <View>
          {(section === 'Bookmarks'
            ? filteredChapters.filter((c) => bookmarks.includes(c.id))
            : filteredChapters
          ).map((ch) => {
            const open = expandedId === ch.id;
            const isDone = completedChapters.includes(ch.id);
            const isBookmarked = bookmarks.includes(ch.id);

            return (
              <View
                key={ch.id}
                style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
              >
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={`${ch.num} ${ch.title}`}
                  onPress={() => setExpandedId(open ? null : ch.id)}
                  style={styles.cardHeader}
                >
                  <View style={{ flex: 1 }}>
                    <View style={styles.metaRow}>
                      <Text style={[styles.codeTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                        {ch.num.toUpperCase()} · {ch.rules.toUpperCase()} · {ch.pages}
                      </Text>
                      {isDone ? (
                        <Text style={[styles.doneText, { color: theme.primaryBright, fontSize: 10 * s }]}>
                          ✓ STUDIED
                        </Text>
                      ) : null}
                    </View>
                    <Text style={[styles.cardTitle, { color: theme.text, fontSize: 15 * s }]}>
                      {ch.title}
                    </Text>
                    <Text style={[styles.cardSummary, { color: theme.textMuted, fontSize: 12 * s, lineHeight: 17 * s }]}>
                      {ch.summary}
                    </Text>
                  </View>
                  <Text style={[styles.chevron, { color: theme.textMuted, fontSize: 20 * s }]}>
                    {open ? '−' : '+'}
                  </Text>
                </TouchableOpacity>

                {open ? (
                  <View style={[styles.expandedBody, { borderTopColor: theme.border }]}>
                    {ch.keyPoints.map((pt, idx) => (
                      <Text
                        key={idx}
                        style={[styles.bullet, { color: theme.text, fontSize: 12 * s, lineHeight: 18 * s }]}
                      >
                        • {pt}
                      </Text>
                    ))}
                    <Text style={[styles.subInfo, { color: theme.primaryBright, fontSize: 11 * s }]}>
                      Finacle / App Menus: {ch.menus.join(', ')}
                    </Text>
                    <Text style={[styles.subInfo, { color: theme.textMuted, fontSize: 11 * s }]}>
                      Forms / Passbooks: {ch.forms.join(', ')}
                    </Text>
                    <View style={styles.actionBar}>
                      <Button
                        title={isDone ? 'Studied ✓' : 'Mark Studied'}
                        secondary={isDone}
                        theme={theme}
                        onPress={() => onToggleChapterComplete(ch.id)}
                        style={{ flex: 1, marginRight: 8 }}
                      />
                      <Button
                        title={isBookmarked ? 'Saved ★' : 'Bookmark ☆'}
                        secondary={!isBookmarked}
                        theme={theme}
                        onPress={() => onToggleBookmark(ch.id)}
                        style={{ flex: 1 }}
                      />
                    </View>
                  </View>
                ) : null}
              </View>
            );
          })}
          {section === 'Bookmarks' &&
          filteredChapters.filter((c) => bookmarks.includes(c.id)).length === 0 &&
          filteredAppendices.filter((a) => bookmarks.includes(a.id)).length === 0 ? (
            <Text style={[styles.empty, { color: theme.textMuted, fontSize: 13 * s }]}>
              No chapters or appendices bookmarked yet.
            </Text>
          ) : null}
        </View>
      ) : null}

      {section === 'Part-II (App. I–XXIX)' || section === 'Bookmarks' ? (
        <View>
          {(section === 'Bookmarks'
            ? filteredAppendices.filter((a) => bookmarks.includes(a.id))
            : filteredAppendices
          ).map((app) => {
            const isBookmarked = bookmarks.includes(app.id);
            return (
              <View
                key={app.id}
                style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
              >
                <View style={styles.metaRow}>
                  <Text style={[styles.codeTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                    {app.code.toUpperCase()} · PART-II {app.pages.toUpperCase()}
                  </Text>
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={`Bookmark ${app.code}`}
                    onPress={() => onToggleBookmark(app.id)}
                    style={styles.starBtn}
                  >
                    <Text style={{ color: theme.primaryBright, fontWeight: '800', fontSize: 13 * s }}>
                      {isBookmarked ? '★ Saved' : '☆ Save'}
                    </Text>
                  </TouchableOpacity>
                </View>
                <Text style={[styles.cardTitle, { color: theme.text, fontSize: 15 * s }]}>
                  {app.title}
                </Text>
                <Text style={[styles.bullet, { color: theme.textMuted, fontSize: 12 * s, lineHeight: 18 * s, marginTop: 6 }]}>
                  {app.details}
                </Text>
              </View>
            );
          })}
        </View>
      ) : null}

      {section === 'Finacle Menus' ? (
        <View>
          {filteredMenus.map((item) => (
            <View
              key={item.code}
              style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
            >
              <Text style={[styles.codeTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                {item.group.toUpperCase()}
              </Text>
              <Text style={[styles.cardTitle, { color: theme.text, fontSize: 15 * s }]}>
                {item.code}
              </Text>
              <Text style={[styles.bullet, { color: theme.textMuted, fontSize: 12 * s, lineHeight: 18 * s }]}>
                {item.role}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      {filteredChapters.length === 0 && filteredAppendices.length === 0 && filteredMenus.length === 0 ? (
        <Text style={[styles.empty, { color: theme.textMuted, fontSize: 13 * s }]}>
          No matching manual rule, form, or Finacle menu found.
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 },
  card: {
    borderWidth: 1,
    borderRadius: 15,
    padding: 14,
    marginBottom: 10,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start' },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  codeTag: { fontWeight: '900', letterSpacing: 0.8 },
  doneText: { fontWeight: '900' },
  cardTitle: { fontWeight: '800', marginTop: 4 },
  cardSummary: { marginTop: 5 },
  chevron: { paddingLeft: 10, fontWeight: '800' },
  expandedBody: { marginTop: 12, paddingTop: 10, borderTopWidth: 1 },
  bullet: { marginTop: 4 },
  subInfo: { marginTop: 7, fontWeight: '700' },
  actionBar: { flexDirection: 'row', marginTop: 4 },
  starBtn: { minHeight: 36, justifyContent: 'center', paddingLeft: 8 },
  empty: { paddingVertical: 20, textAlign: 'center' },
});
