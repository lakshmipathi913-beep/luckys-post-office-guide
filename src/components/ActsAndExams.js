import React, { useMemo, useState } from 'react';
import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ACTS_AND_MANUAL_CATEGORIES, ACTS_AND_MANUALS } from '../data/actsAndManuals';
import { DIGITAL_BOOK_LINKS } from '../data/catalog';
import { EXAM_TRACKS, IP_MATERIAL_PARTS } from '../data/exams';
import { Button, NoticeBox, Pill, SectionTitle } from './UiPrimitives';

export function ActsAndManualsView({
  query,
  lang = 'en',
  bookmarks = [],
  onToggleBookmark,
  onOpenDigitalBook,
  theme,
}) {
  const [cat, setCat] = useState('all');
  const [expandedId, setExpandedId] = useState('act-po-2023');
  const s = theme.scale;
  const q = query.trim().toLowerCase();

  const items = useMemo(
    () =>
      ACTS_AND_MANUALS.filter((item) => {
        if (cat !== 'all' && item.category !== cat) return false;
        if (!q) return true;
        return [
          item.code,
          item.title,
          item.titleTe || '',
          item.summary,
          item.summaryTe || '',
          item.examRelevance || '',
          item.citation,
          ...(item.keyRules || []),
        ]
          .join(' ')
          .toLowerCase()
          .includes(q);
      }),
    [cat, q]
  );

  return (
    <View>
      <View style={styles.pillRow}>
        {ACTS_AND_MANUAL_CATEGORIES.map((c) => (
          <Pill key={c.id} active={cat === c.id} onPress={() => setCat(c.id)} theme={theme}>
            {lang === 'te' ? c.labelTe : c.labelEn}
          </Pill>
        ))}
      </View>

      {items.map((item) => {
        const open = expandedId === item.id || Boolean(q);
        const saved = bookmarks.includes(item.id);
        return (
          <View
            key={item.id}
            style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <View style={styles.rowBetween}>
              <Text style={[styles.codeTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                {item.code}
              </Text>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={`Bookmark ${item.title}`}
                onPress={() => onToggleBookmark && onToggleBookmark(item.id)}
              >
                <Text style={[styles.saveTxt, { color: theme.primaryBright, fontSize: 12 * s }]}>
                  {saved ? '★ Saved' : '☆ Save'}
                </Text>
              </TouchableOpacity>
            </View>
            <Text style={[styles.title, { color: theme.text, fontSize: 16 * s }]}>
              {item.title}
            </Text>
            {lang === 'te' && item.titleTe ? (
              <Text style={[styles.teTitle, { color: theme.primaryBright, fontSize: 13 * s }]}>
                {item.titleTe}
              </Text>
            ) : null}
            <Text style={[styles.meta, { color: theme.textMuted, fontSize: 11 * s }]}>
              {item.effectiveDate} · {item.authority}
            </Text>
            <Text style={[styles.summary, { color: theme.text, fontSize: 12 * s, lineHeight: 18 * s }]}>
              {lang === 'te' && item.summaryTe ? item.summaryTe : item.summary}
            </Text>
            {item.examRelevance ? (
              <Text style={[styles.examTag, { color: theme.primaryBright, fontSize: 11 * s }]}>
                Exam Scope: {item.examRelevance}
              </Text>
            ) : null}

            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => setExpandedId(open && !q ? null : item.id)}
              style={[styles.toggleBtn, { backgroundColor: theme.surfaceAlt }]}
            >
              <Text style={[styles.toggleTxt, { color: theme.primary, fontSize: 12 * s }]}>
                {open ? 'Hide Rules & Citations ▲' : `View ${item.keyRules.length} Key Rules & Provisions ▼`}
              </Text>
            </TouchableOpacity>

            {open ? (
              <View style={[styles.bodyBox, { borderTopColor: theme.border }]}>
                {item.keyRules.map((rule, idx) => (
                  <Text
                    key={idx}
                    style={[styles.bullet, { color: theme.text, fontSize: 12 * s, lineHeight: 18 * s }]}
                  >
                    • {rule}
                  </Text>
                ))}
                <Text style={[styles.citation, { color: theme.primaryBright, fontSize: 11 * s }]}>
                  Source: {item.citation}
                </Text>
                {DIGITAL_BOOK_LINKS[item.id] && onOpenDigitalBook ? (
                  <Button
                    title={`📖 ${DIGITAL_BOOK_LINKS[item.id].label}`}
                    theme={theme}
                    onPress={() => onOpenDigitalBook(DIGITAL_BOOK_LINKS[item.id].docId, DIGITAL_BOOK_LINKS[item.id].page)}
                    style={{ marginTop: 8 }}
                  />
                ) : null}
                {item.url ? (
                  <Button
                    title="Open indiapost.gov.in Reference ↗"
                    secondary
                    theme={theme}
                    onPress={() => Linking.openURL(item.url)}
                    style={{ marginTop: 8 }}
                  />
                ) : null}
              </View>
            ) : null}
          </View>
        );
      })}

      {items.length === 0 ? (
        <Text style={[styles.empty, { color: theme.textMuted, fontSize: 13 * s }]}>
          No Act, PO Guide, or Postal Manual matched that search.
        </Text>
      ) : null}
    </View>
  );
}

export function ExamStudyView({ query, lang = 'en', onOpenPyqs, theme }) {
  const [trackFilter, setTrackFilter] = useState('all');
  const [openPartId, setOpenPartId] = useState('ip-part-1');
  const s = theme.scale;
  const q = query.trim().toLowerCase();

  const tracks = useMemo(
    () =>
      EXAM_TRACKS.filter((tr) => {
        if (trackFilter !== 'all' && tr.id !== trackFilter) return false;
        if (!q) return true;
        return [
          tr.code,
          tr.title,
          tr.titleTe || '',
          tr.meritBasis,
          ...tr.prescribedBooks,
          ...tr.papers.flatMap((p) => [p.paper, p.paperTe || '', ...p.topics]),
        ]
          .join(' ')
          .toLowerCase()
          .includes(q);
      }),
    [trackFilter, q]
  );

  const ipParts = useMemo(
    () =>
      IP_MATERIAL_PARTS.filter(
        (pt) =>
          !q ||
          [pt.part, pt.title, pt.titleTe || '', ...pt.chapters]
            .join(' ')
            .toLowerCase()
            .includes(q)
      ),
    [q]
  );

  return (
    <View>
      <NoticeBox
        label="DEPARTMENTAL EXAM SYLLABUS, BOOKS & 30.06.2026 IP MATERIAL"
        text={
          lang === 'te'
            ? 'GDS → PA/SA (Paper-I & DEST) మరియు PA → Inspector Posts (3 పేపర్లు: 250+50+300 మార్కులు) పూర్తి సిలబస్, పుస్తకాలు మరియు PTC వడోదర IP 38-అధ్యాయాల స్టడీ మెటీరియల్.'
            : 'Complete revised GDS→PA/SA and PA→Inspector Posts (IP-LDCE) syllabi, booklists, and all 38 chapters from PTC Vadodara IP Material (corrected up to 30.06.2026).'
        }
        theme={theme}
      />

      <View style={styles.pillRow}>
        {[
          { id: 'all', label: lang === 'te' ? 'అన్ని పరీక్షలు' : 'All Exam Tracks' },
          { id: 'gds-to-pa', label: 'GDS → PA / SA' },
          { id: 'pa-to-ip', label: 'PA → Inspector Posts' },
        ].map((f) => (
          <Pill
            key={f.id}
            active={trackFilter === f.id}
            onPress={() => setTrackFilter(f.id)}
            theme={theme}
          >
            {f.label}
          </Pill>
        ))}
      </View>

      {onOpenPyqs ? (
        <Button
          title={lang === 'te' ? 'GDS→PA & PA→IP PYQ క్విజ్‌లు తెరవండి →' : 'Open GDS→PA & PA→IP PYQs & Paper-II →'}
          theme={theme}
          onPress={onOpenPyqs}
          style={{ marginBottom: 14 }}
        />
      ) : null}

      {tracks.map((tr) => (
        <View
          key={tr.id}
          style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <Text style={[styles.codeTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
            {tr.code}
          </Text>
          <Text style={[styles.title, { color: theme.text, fontSize: 17 * s }]}>
            {tr.title}
          </Text>
          {lang === 'te' && tr.titleTe ? (
            <Text style={[styles.teTitle, { color: theme.primaryBright, fontSize: 13 * s }]}>
              {tr.titleTe}
            </Text>
          ) : null}
          <Text style={[styles.summary, { color: theme.text, fontSize: 12 * s, lineHeight: 18 * s }]}>
            {lang === 'te' && tr.meritBasisTe ? tr.meritBasisTe : tr.meritBasis}
          </Text>
          <Text style={[styles.meta, { color: theme.primaryBright, fontSize: 11 * s }]}>
            Qualifying Standard: {tr.qualifyingMarks}
          </Text>
          <Text style={[styles.meta, { color: theme.textMuted, fontSize: 11 * s }]}>
            {tr.keyCircularNote}
          </Text>

          {tr.papers.map((pp, pIdx) => (
            <View key={pIdx} style={[styles.paperBox, { backgroundColor: theme.surfaceAlt }]}>
              <Text style={[styles.paperTitle, { color: theme.primary, fontSize: 13 * s }]}>
                {lang === 'te' && pp.paperTe ? pp.paperTe : pp.paper}
              </Text>
              {pp.topics.map((tp, tIdx) => (
                <Text
                  key={tIdx}
                  style={[styles.bullet, { color: theme.text, fontSize: 12 * s, lineHeight: 18 * s }]}
                >
                  • {tp}
                </Text>
              ))}
            </View>
          ))}

          <Text style={[styles.bookHeading, { color: theme.primaryBright, fontSize: 11 * s }]}>
            PRESCRIBED BOOKS & MANUALS ({tr.prescribedBooks.length})
          </Text>
          {tr.prescribedBooks.map((bk, bIdx) => (
            <Text key={bIdx} style={[styles.bullet, { color: theme.textMuted, fontSize: 12 * s }]}>
              ✓ {bk}
            </Text>
          ))}
        </View>
      ))}

      <SectionTitle
        title={
          lang === 'te'
            ? 'IP ఇండక్షన్ స్టడీ మెటీరియల్ — 7 భాగాలు (38 అధ్యాయాలు)'
            : 'PTC Vadodara IP Material — 7 Parts (38 Chapters · 30.06.2026)'
        }
        theme={theme}
      />

      {ipParts.map((pt) => {
        const open = openPartId === pt.id || Boolean(q);
        return (
          <View
            key={pt.id}
            style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => setOpenPartId(open && !q ? null : pt.id)}
              style={styles.rowBetween}
            >
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={[styles.codeTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                  {pt.part.toUpperCase()} · {pt.pages}
                </Text>
                <Text style={[styles.title, { color: theme.text, fontSize: 15 * s }]}>
                  {pt.title}
                </Text>
                {lang === 'te' && pt.titleTe ? (
                  <Text style={[styles.teTitle, { color: theme.primaryBright, fontSize: 12 * s }]}>
                    {pt.titleTe}
                  </Text>
                ) : null}
              </View>
              <Text style={[styles.chevron, { color: theme.textMuted, fontSize: 20 * s }]}>
                {open ? '−' : '+'}
              </Text>
            </TouchableOpacity>

            {open ? (
              <View style={[styles.bodyBox, { borderTopColor: theme.border }]}>
                {pt.chapters.map((ch, idx) => (
                  <Text
                    key={idx}
                    style={[styles.bullet, { color: theme.text, fontSize: 12 * s, lineHeight: 18 * s }]}
                  >
                    • {ch}
                  </Text>
                ))}
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 },
  card: { borderWidth: 1, borderRadius: 16, padding: 14, marginBottom: 11 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  codeTag: { fontWeight: '900', letterSpacing: 0.7 },
  saveTxt: { fontWeight: '800' },
  title: { fontWeight: '800', marginTop: 4 },
  teTitle: { fontWeight: '700', marginTop: 3 },
  meta: { marginTop: 4 },
  summary: { marginTop: 6 },
  examTag: { fontWeight: '700', marginTop: 6 },
  toggleBtn: { borderRadius: 10, paddingVertical: 8, paddingHorizontal: 12, marginTop: 10, alignSelf: 'flex-start' },
  toggleTxt: { fontWeight: '800' },
  bodyBox: { marginTop: 10, paddingTop: 10, borderTopWidth: 1 },
  bullet: { marginBottom: 6 },
  citation: { fontWeight: '700', marginTop: 4 },
  paperBox: { borderRadius: 12, padding: 10, marginTop: 10 },
  paperTitle: { fontWeight: '800', marginBottom: 6 },
  bookHeading: { fontWeight: '900', letterSpacing: 0.8, marginTop: 12, marginBottom: 6 },
  chevron: { fontWeight: '700', paddingLeft: 6 },
  empty: { textAlign: 'center', marginTop: 20 },
});
