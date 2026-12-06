import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  RAG_DISCLAIMER,
  SUGGESTED_QUESTIONS,
  askManuals,
  getIngestionSummary,
} from '../utils/ragClient';
import { Button, NoticeBox, Pill, StatusBadge } from './UiPrimitives';

function reviewStatusTone(status) {
  if (status === 'Verified from source') return { bgKey: 'surfaceAlt', textKey: 'primaryBright' };
  if (status === 'ocr_review_required' || status === 'OCR review required') {
    return { bgKey: 'dangerBg', textKey: 'dangerText' };
  }
  return { bgKey: 'warnBg', textKey: 'warnText' };
}

export function AskManuals({
  copy,
  lang = 'en',
  backendUrl = '',
  askHistory = [],
  onChangeBackendUrl,
  onSaveHistory,
  onClearHistory,
  onOpenSourcePage,
  theme,
}) {
  const [subMode, setSubMode] = useState('ask'); // ask | status
  const [queryText, setQueryText] = useState('');
  const [docFilter, setDocFilter] = useState('ALL');
  const [showServerCfg, setShowServerCfg] = useState(false);
  const [draftBackendUrl, setDraftBackendUrl] = useState(backendUrl || '');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState(null);

  const s = theme.scale;
  const isTe = lang === 'te';
  const summary = useMemo(() => getIngestionSummary(), []);

  const topDocOptions = useMemo(() => {
    const preferred = [
      'posb-cbs-manual-2026-part-1',
      'posb-cbs-manual-2026-part-2',
      'ptc-vadodara-ip-material-2026',
      'ptc-mysuru-ready-reckoner-2026',
      'sb-orders-2026-and-it-rules',
      'sb-circular-ekyc-2025',
      'post-office-regulations-2024-gazette',
    ];
    return preferred
      .map((id) => summary.documents.find((d) => d.docId === id))
      .filter(Boolean);
  }, [summary]);

  const submitQuery = async (overrideQuery) => {
    const q = String(overrideQuery !== undefined ? overrideQuery : queryText).trim();
    if (!q) {
      setErrorMsg('Please enter an India Post rule question first.');
      return;
    }
    if (overrideQuery !== undefined) {
      setQueryText(q);
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await askManuals({ query: q, docFilter, backendUrl, topK: 5 });
      setResult(res);
      if (onSaveHistory) onSaveHistory(q);
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to retrieve manual passages.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View>
      <NoticeBox
        label={copy?.ask?.disclaimerLabel || 'INDEPENDENT LEARNING AID · NOT OFFICIAL INDIA POST ADVICE'}
        text={copy?.ask?.disclaimerText || RAG_DISCLAIMER}
        warn
        theme={theme}
      />

      <View style={styles.pillRow}>
        <Pill active={subMode === 'ask'} onPress={() => setSubMode('ask')} theme={theme}>
          {isTe ? 'మాన్యువల్స్ అడగండి' : `Ask & Search (${summary.totalChunks} Chunks)`}
        </Pill>
        <Pill active={subMode === 'status'} onPress={() => setSubMode('status')} theme={theme}>
          {isTe ? `సోర్స్ స్థితి (${summary.totalDocs})` : `Ingestion Status (${summary.totalDocs} Docs)`}
        </Pill>
        <Pill active={showServerCfg} onPress={() => setShowServerCfg((v) => !v)} theme={theme}>
          {backendUrl ? 'Gemini Backend: Connected' : 'Offline Lexical Mode'}
        </Pill>
      </View>

      {showServerCfg ? (
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.topicTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
            OPTIONAL GEMINI BACKEND URL (SERVER HOLDS GEMINI_API_KEY)
          </Text>
          <Text style={[styles.bodyText, { color: theme.textMuted, fontSize: 12 * s }]}>
            Run server/rag_server.py with GEMINI_API_KEY set on the server only. Leave blank on static GitHub Pages or offline devices to use built-in lexical retrieval across all {summary.totalChunks} chunks.
          </Text>
          <TextInput
            value={draftBackendUrl}
            onChangeText={setDraftBackendUrl}
            placeholder="http://127.0.0.1:8787"
            placeholderTextColor={theme.textMuted}
            autoCapitalize="none"
            style={[
              styles.input,
              { backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, fontSize: 13 * s, marginTop: 8 },
            ]}
          />
          <View style={styles.rowGap}>
            <Button
              title="Save Backend URL"
              theme={theme}
              onPress={() => {
                if (onChangeBackendUrl) onChangeBackendUrl(draftBackendUrl.trim());
                setShowServerCfg(false);
              }}
            />
            {backendUrl ? (
              <Button
                title="Use Offline Mode"
                secondary
                theme={theme}
                onPress={() => {
                  setDraftBackendUrl('');
                  if (onChangeBackendUrl) onChangeBackendUrl('');
                }}
              />
            ) : null}
          </View>
        </View>
      ) : null}

      {subMode === 'status' ? (
        <View>
          <View style={[styles.card, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}>
            <Text style={[styles.topicTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
              CORPUS INDEX COVERAGE & OCR AUDIT
            </Text>
            <Text style={[styles.cardTitle, { color: theme.text, fontSize: 17 * s }]}>
              {summary.totalDocs} Source Manuals · {summary.totalChunks} Grounded Retrieval Chunks
            </Text>
            <Text style={[styles.bodyText, { color: theme.textMuted, fontSize: 12 * s }]}>
              Last indexed: {summary.lastIndexedAt || '2026-12-07'} · Unreadable pages are preserved as ocr_review_required (never guessed).
            </Text>
          </View>

          {summary.documents.map((doc) => (
            <View
              key={doc.docId}
              style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
            >
              <View style={styles.rowBetween}>
                <Text style={[styles.topicTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                  {doc.sourceType.toUpperCase()} · {doc.chunksIndexed} CHUNKS
                </Text>
                <StatusBadge
                  text={doc.status === 'ocr_required' ? 'OCR REQUIRED' : `${doc.textPages}/${doc.totalPages} PP. TEXT`}
                  warn={doc.ocrPages > 0}
                  theme={theme}
                />
              </View>
              <Text style={[styles.cardTitle, { color: theme.text, fontSize: 15 * s }]}>
                {doc.documentTitle}
              </Text>
              <Text style={[styles.bodyText, { color: theme.textMuted, fontSize: 12 * s }]}>
                Version: {doc.versionOrDate || 'See source'} · Updated: {doc.updatedAt}
              </Text>
              {doc.ocrPages > 0 ? (
                <Text style={[styles.warnLine, { color: theme.dangerText, fontSize: 11 * s }]}>
                  OCR review required on {doc.ocrPages} page(s): {doc.ocrRanges}
                </Text>
              ) : null}
              <View style={{ marginTop: 8 }}>
                <Button
                  title="Open in Study Library →"
                  secondary
                  theme={theme}
                  onPress={() => onOpenSourcePage && onOpenSourcePage(doc.docId, 1, 1)}
                />
              </View>
            </View>
          ))}
        </View>
      ) : (
        <View>
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <TextInput
              value={queryText}
              onChangeText={setQueryText}
              onSubmitEditing={() => submitQuery()}
              multiline
              placeholder={copy?.ask?.searchPlaceholder || 'Ask a rule question from the manuals...'}
              placeholderTextColor={theme.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: theme.bg,
                  borderColor: theme.border,
                  color: theme.text,
                  fontSize: 14 * s,
                  minHeight: 72,
                },
              ]}
            />

            <View style={[styles.pillRow, { marginTop: 10 }]}>
              <Pill active={docFilter === 'ALL'} onPress={() => setDocFilter('ALL')} theme={theme}>
                All Manuals ({summary.totalDocs})
              </Pill>
              {topDocOptions.map((d) => (
                <Pill
                  key={d.docId}
                  active={docFilter === d.docId}
                  onPress={() => setDocFilter(d.docId)}
                  theme={theme}
                >
                  {d.documentTitle.split('(')[0].split('—')[0].trim().slice(0, 26)}
                </Pill>
              ))}
            </View>

            <Button
              title={loading ? 'Searching Sources...' : 'Ask & Cite Sources'}
              theme={theme}
              onPress={() => submitQuery()}
            />
          </View>

          {loading ? (
            <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border, alignItems: 'center' }]}>
              <ActivityIndicator color={theme.primary} />
              <Text style={[styles.bodyText, { color: theme.textMuted, fontSize: 13 * s, marginTop: 8 }]}>
                Retrieving grounded passages across {summary.totalChunks} chunks...
              </Text>
            </View>
          ) : null}

          {errorMsg ? (
            <View style={[styles.card, { backgroundColor: theme.dangerBg, borderColor: theme.dangerBorder }]}>
              <Text style={[styles.topicTag, { color: theme.dangerText, fontSize: 10 * s }]}>
                RETRIEVAL ERROR
              </Text>
              <Text style={[styles.bodyText, { color: theme.dangerText, fontSize: 13 * s }]}>
                {errorMsg}
              </Text>
              <View style={{ marginTop: 8 }}>
                <Button title="Retry Search" secondary theme={theme} onPress={() => submitQuery()} />
              </View>
            </View>
          ) : null}

          {result ? (
            <View>
              {result.backendWarning ? (
                <NoticeBox label="BACKEND FALLBACK" text={result.backendWarning} warn theme={theme} />
              ) : null}

              {result.conflictDetected ? (
                <NoticeBox
                  label="SUBJECT-MATTER REVIEW / EDITION CONFLICT"
                  text={result.conflictNote}
                  warn
                  theme={theme}
                />
              ) : null}

              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: result.insufficientEvidence ? theme.warnBg : theme.surfaceAlt,
                    borderColor: result.insufficientEvidence ? theme.warnBorder : theme.primaryBright,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.topicTag,
                    { color: result.insufficientEvidence ? theme.warnText : theme.primaryBright, fontSize: 10 * s },
                  ]}
                >
                  {(result.explanationLabel || 'AI STUDY EXPLANATION').toUpperCase()}
                </Text>
                <Text style={[styles.bodyText, { color: theme.text, fontSize: 14 * s, lineHeight: 21 * s, marginTop: 6 }]}>
                  {result.explanation}
                </Text>
                <Text style={[styles.metaNote, { color: theme.textMuted, fontSize: 11 * s }]}>
                  {result.disclaimer}
                </Text>
                {result.insufficientEvidence ? (
                  <View style={{ marginTop: 8 }}>
                    <Button
                      title="Open Official www.indiapost.gov.in ↗"
                      secondary
                      theme={theme}
                      onPress={() => Linking.openURL('https://www.indiapost.gov.in/documents/guidelines')}
                    />
                  </View>
                ) : null}
              </View>

              {result.excerpts && result.excerpts.length > 0 ? (
                <View>
                  <Text style={[styles.topicTag, { color: theme.primaryBright, fontSize: 11 * s, marginBottom: 8 }]}>
                    VERBATIM SOURCE EXCERPTS ({result.excerpts.length})
                  </Text>
                  {result.excerpts.map((ex) => {
                    const tone = reviewStatusTone(ex.reviewStatus);
                    const pageLabel =
                      ex.pdfPageStart === ex.pdfPageEnd
                        ? `PDF p.${ex.pdfPageStart}`
                        : `PDF pp.${ex.pdfPageStart}–${ex.pdfPageEnd}`;
                    return (
                      <View
                        key={ex.chunkId}
                        style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
                      >
                        <View style={styles.rowBetween}>
                          <Text style={[styles.topicTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                            EXCERPT {ex.index} · {pageLabel}
                          </Text>
                          <View style={[styles.badge, { backgroundColor: theme[tone.bgKey] }]}>
                            <Text style={[styles.badgeTxt, { color: theme[tone.textKey], fontSize: 10 * s }]}>
                              {ex.reviewStatus}
                            </Text>
                          </View>
                        </View>
                        <Text style={[styles.cardTitle, { color: theme.text, fontSize: 15 * s }]}>
                          {ex.documentTitle}
                        </Text>
                        <Text style={[styles.metaLine, { color: theme.textMuted, fontSize: 11 * s }]}>
                          {ex.versionOrDate || 'Uploaded Source'} · {ex.heading}
                          {ex.printedPage ? ` · ${ex.printedPage}` : ''}
                        </Text>
                        <Text style={[styles.quoteBox, { backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, fontSize: 12 * s, lineHeight: 18 * s }]}>
                          {ex.quote}
                        </Text>
                        <View style={styles.rowGap}>
                          <Button
                            title={`Open Source Page (Chunk #${ex.studyChunkIndex || 1}) →`}
                            theme={theme}
                            onPress={() =>
                              onOpenSourcePage &&
                              onOpenSourcePage(ex.docId, ex.studyChunkIndex || 1, ex.pdfPageStart || 1)
                            }
                          />
                          <Button
                            title="indiapost.gov.in ↗"
                            secondary
                            theme={theme}
                            onPress={() => Linking.openURL(ex.officialUrl || 'https://www.indiapost.gov.in')}
                          />
                        </View>
                      </View>
                    );
                  })}
                </View>
              ) : null}
            </View>
          ) : null}

          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.topicTag, { color: theme.primaryBright, fontSize: 10 * s, marginBottom: 8 }]}>
              SUGGESTED STAFF QUESTIONS
            </Text>
            {SUGGESTED_QUESTIONS.map((sq, idx) => (
              <TouchableOpacity
                key={idx}
                accessibilityRole="button"
                onPress={() => submitQuery(sq)}
                style={[styles.suggestBtn, { borderColor: theme.border, backgroundColor: theme.bg }]}
              >
                <Text style={[styles.suggestTxt, { color: theme.primary, fontSize: 13 * s }]}>
                  {sq}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {askHistory.length > 0 ? (
            <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <View style={styles.rowBetween}>
                <Text style={[styles.topicTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                  RECENT SEARCH HISTORY ({askHistory.length})
                </Text>
                <TouchableOpacity onPress={onClearHistory}>
                  <Text style={[styles.topicTag, { color: theme.dangerText, fontSize: 10 * s }]}>CLEAR</Text>
                </TouchableOpacity>
              </View>
              <View style={[styles.pillRow, { marginTop: 8, marginBottom: 0 }]}>
                {askHistory.map((hq, idx) => (
                  <Pill key={idx} active={false} onPress={() => submitQuery(hq)} theme={theme}>
                    {hq.slice(0, 42)}{hq.length > 42 ? '…' : ''}
                  </Pill>
                ))}
              </View>
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 },
  card: { borderWidth: 1, borderRadius: 16, padding: 14, marginBottom: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  rowGap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  topicTag: { fontWeight: '900', letterSpacing: 0.9 },
  cardTitle: { fontWeight: '800', marginTop: 6 },
  bodyText: { marginTop: 4 },
  metaNote: { marginTop: 8, fontStyle: 'italic' },
  metaLine: { marginTop: 4, fontWeight: '600' },
  warnLine: { marginTop: 6, fontWeight: '700' },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, textAlignVertical: 'top' },
  quoteBox: { borderWidth: 1, borderRadius: 10, padding: 10, marginTop: 8 },
  badge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  badgeTxt: { fontWeight: '800' },
  suggestBtn: { borderWidth: 1, borderRadius: 10, padding: 10, marginBottom: 7 },
  suggestTxt: { fontWeight: '600' },
});
