import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { PDF_MANIFEST } from '../data/studyLibrary/manifest';
import { COMPLETED_CHAPTER_INDEXES } from '../data/studyLibrary/indexes';
import { loadStudyChunk } from '../data/studyLibrary/chunkLoader';
import { Button, NoticeBox, Pill, SectionTitle, StatusBadge } from './UiPrimitives';

function openOriginalPdf(filename, pageNum, officialUrl) {
  const safePage = Number(pageNum) || 1;
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const h = window.location ? window.location.hostname : '';
    const p = window.location ? window.location.protocol : '';
    if (p === 'file:' || h === 'localhost' || h === '127.0.0.1') {
      const encoded = encodeURIComponent(filename);
      window.open(`./pdfs/${encoded}#page=${safePage}`, '_blank', 'noopener,noreferrer');
      return;
    }
  }
  Linking.openURL(officialUrl || 'https://www.indiapost.gov.in/documents/guidelines');
}

export function StudyLibrary({
  lang = 'en',
  copy,
  targetLocation = null,
  completedLibraryChunks = [],
  libraryBookmarks = [],
  fontScale = 'normal',
  onSetFontScale,
  onToggleChunkComplete,
  onToggleBookmark,
  theme,
}) {
  const [filterMode, setFilterMode] = useState('all'); // all | ready | pending | bookmarks
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [selectedDocId, setSelectedDocId] = useState(null);
  const [activeChunkIndex, setActiveChunkIndex] = useState(null);
  const [chunkData, setChunkData] = useState(null);
  const [loadingChunk, setLoadingChunk] = useState(false);
  const [expandedSourceIds, setExpandedSourceIds] = useState({});

  const s = theme.scale;
  const isTe = lang === 'te';
  const q = query.trim().toLowerCase();

  const subjects = useMemo(() => {
    const list = Array.from(new Set(PDF_MANIFEST.files.map((f) => f.subject)));
    return ['all', ...list];
  }, []);

  const filteredFiles = useMemo(() => {
    return PDF_MANIFEST.files.filter((f) => {
      if (subjectFilter !== 'all' && f.subject !== subjectFilter) return false;
      if (filterMode === 'ready' && !['completed', 'paused', 'in_progress', 'ocr_required'].includes(f.processingStatus)) {
        return false;
      }
      if (filterMode === 'pending' && f.processingStatus !== 'pending') return false;
      if (filterMode === 'bookmarks' && !libraryBookmarks.some((b) => b.startsWith(f.docId))) return false;
      if (!q) return true;
      const chapIndex = COMPLETED_CHAPTER_INDEXES[f.docId];
      const chapText = chapIndex
        ? chapIndex.chapters.map((c) => `${c.chapterTitle} ${c.keyTerms.join(' ')}`).join(' ')
        : '';
      return [
        f.documentTitle,
        f.documentTitleTe || '',
        f.filename,
        f.subject,
        f.versionOrDate,
        chapText,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [subjectFilter, filterMode, libraryBookmarks, q]);

  const selectedDoc = useMemo(
    () => PDF_MANIFEST.files.find((f) => f.docId === selectedDocId) || null,
    [selectedDocId]
  );

  useEffect(() => {
    if (targetLocation && targetLocation.docId) {
      setSelectedDocId(targetLocation.docId);
      setActiveChunkIndex(targetLocation.chunkIndex || 1);
      setQuery('');
    }
  }, [targetLocation?.nonce]);

  useEffect(() => {
    let cancelled = false;
    if (!selectedDocId || !activeChunkIndex) {
      setChunkData(null);
      return;
    }
    setLoadingChunk(true);
    loadStudyChunk(selectedDocId, activeChunkIndex)
      .then((res) => {
        if (!cancelled) setChunkData(res);
      })
      .finally(() => {
        if (!cancelled) setLoadingChunk(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedDocId, activeChunkIndex]);

  const toggleSourceText = (sid) =>
    setExpandedSourceIds((prev) => ({ ...prev, [sid]: !prev[sid] }));

  // ------------------------------------------------------------------
  // VIEW 3: TEXTBOOK READER (Single Chunk / Chapter in Memory)
  // ------------------------------------------------------------------
  if (selectedDoc && activeChunkIndex) {
    const chunkKey = `${selectedDoc.docId}--chunk-${String(activeChunkIndex).padStart(4, '0')}`;
    const isRead = completedLibraryChunks.includes(chunkKey);
    const isBookmarked = libraryBookmarks.includes(chunkKey);
    const maxCompleted = selectedDoc.chunksCompleted || 0;

    const visibleSections = (chunkData?.sections || []).filter((sec) => {
      if (!q) return true;
      return [
        sec.sectionTitle,
        sec.chapter,
        sec.sourceText,
        sec.studyExplanation,
        sec.reviewStatus,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });

    return (
      <View>
        <View style={styles.readerNavRow}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Back to document outline"
            onPress={() => setActiveChunkIndex(null)}
            style={styles.backBtn}
          >
            <Text style={[styles.backTxt, { color: theme.primaryBright, fontSize: 12 * s }]}>
              ← {isTe ? 'పుస్తక విషయసూచిక' : 'BOOK OUTLINE'}
            </Text>
          </TouchableOpacity>
          {onSetFontScale ? (
            <View style={styles.scaleGroup}>
              {[
                { id: 'normal', lbl: 'A' },
                { id: 'large', lbl: 'A+' },
                { id: 'xlarge', lbl: 'A++' },
              ].map((sc) => (
                <TouchableOpacity
                  key={sc.id}
                  accessibilityRole="button"
                  onPress={() => onSetFontScale(sc.id)}
                  style={[
                    styles.scaleChip,
                    {
                      borderColor: fontScale === sc.id ? theme.primary : theme.border,
                      backgroundColor: fontScale === sc.id ? theme.primary : theme.surface,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: fontScale === sc.id ? '#fff' : theme.text,
                      fontWeight: '800',
                      fontSize: 11,
                    }}
                  >
                    {sc.lbl}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : null}
        </View>

        <View style={[styles.bookHeaderCard, { backgroundColor: '#fffdf7', borderColor: theme.border }]}>
          <Text style={[styles.metaTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
            {selectedDoc.subject.toUpperCase()} · CHUNK {activeChunkIndex} OF {maxCompleted} SAVED ({selectedDoc.totalChunks} EST. TOTAL)
          </Text>
          <Text style={[styles.bookTitle, { color: theme.text, fontSize: 19 * s, lineHeight: 26 * s }]}>
            {selectedDoc.documentTitle}
          </Text>
          <Text style={[styles.metaSub, { color: theme.textMuted, fontSize: 12 * s }]}>
            {selectedDoc.versionOrDate} · Source PDF: {selectedDoc.filename} ({selectedDoc.pageCount} pp.)
          </Text>
          {chunkData ? (
            <Text style={[styles.metaSub, { color: theme.primary, fontWeight: '800', fontSize: 12 * s, marginTop: 4 }]}>
              {isTe ? 'ప్రస్తుత పేజీలు:' : 'Current Page Range:'} PDF pp. {chunkData.startPage}–{chunkData.endPage}
            </Text>
          ) : null}

          <View style={styles.toolbarRow}>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => onToggleChunkComplete && onToggleChunkComplete(chunkKey)}
              style={[
                styles.toolBtn,
                {
                  backgroundColor: isRead ? theme.primary : theme.surfaceAlt,
                  borderColor: theme.border,
                },
              ]}
            >
              <Text style={{ color: isRead ? '#fff' : theme.primary, fontWeight: '800', fontSize: 12 * s }}>
                {isRead ? '✓ Read' : 'Mark Read'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => onToggleBookmark && onToggleBookmark(chunkKey)}
              style={[styles.toolBtn, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}
            >
              <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 12 * s }}>
                {isBookmarked ? '★ Saved' : '☆ Save'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() =>
                openOriginalPdf(
                  selectedDoc.filename,
                  chunkData ? chunkData.startPage : 1,
                  selectedDoc.officialUrl
                )
              }
              style={[styles.toolBtn, { backgroundColor: theme.warnBg, borderColor: theme.warnBorder }]}
            >
              <Text style={{ color: theme.warnText, fontWeight: '800', fontSize: 12 * s }}>
                View Original PDF (p.{chunkData ? chunkData.startPage : 1}) ↗
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <TextInput
          accessibilityLabel="Search inside current chunk"
          value={query}
          onChangeText={setQuery}
          placeholder={isTe ? 'ఈ భాగంలో నియమం లేదా పదం వెతకండి…' : 'Search inside current chunk…'}
          placeholderTextColor={theme.textMuted}
          style={[
            styles.search,
            { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text, fontSize: 13 * s },
          ]}
        />

        {loadingChunk ? (
          <View style={{ padding: 24, alignItems: 'center' }}>
            <ActivityIndicator color={theme.primary} />
            <Text style={{ color: theme.textMuted, marginTop: 8 }}>Loading chunk...</Text>
          </View>
        ) : null}

        {!loadingChunk &&
          visibleSections.map((sec) => {
            const isOcr = sec.reviewStatus === 'OCR review required';
            const isVerified = sec.reviewStatus === 'Verified from PDF';
            const srcExpanded = expandedSourceIds[sec.id] !== false; // visible by default for transparency
            return (
              <View
                key={sec.id}
                style={[styles.pageCard, { backgroundColor: '#fffdf8', borderColor: theme.border }]}
              >
                <View style={styles.metaRow}>
                  <Text style={[styles.metaTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                    {sec.chapter} · PDF P.{sec.pdfPage}
                  </Text>
                  <Text style={[styles.metaTag, { color: theme.textMuted, fontSize: 10 * s }]}>
                    {sec.printedPage}
                  </Text>
                </View>

                <Text style={[styles.secTitle, { color: theme.text, fontSize: 17 * s, lineHeight: 24 * s }]}>
                  {sec.sectionTitle}
                </Text>

                <StatusBadge label={sec.reviewStatus} verified={isVerified} theme={theme} />

                {sec.reviewNote ? (
                  <View
                    style={[
                      styles.alertBox,
                      {
                        backgroundColor: isOcr ? theme.dangerBg : theme.warnBg,
                        borderColor: isOcr ? theme.dangerBorder : theme.warnBorder,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: isOcr ? theme.dangerText : theme.warnText,
                        fontSize: 12 * s,
                        lineHeight: 18 * s,
                        fontWeight: '700',
                      }}
                    >
                      {sec.reviewNote}
                    </Text>
                  </View>
                ) : null}

                <View style={styles.proseBlock}>
                  <Text style={[styles.subLabel, { color: theme.primary, fontSize: 10 * s }]}>
                    {isTe ? 'అధ్యయన వివరణ (STUDY EXPLANATION)' : 'STUDY EXPLANATION'}
                  </Text>
                  <Text style={[styles.proseText, { color: theme.text, fontSize: 14 * s, lineHeight: 22 * s }]}>
                    {isTe && sec.studyExplanationTe ? sec.studyExplanationTe : sec.studyExplanation}
                  </Text>
                  {isTe ? (
                    <Text style={[styles.proseText, { color: theme.textMuted, fontSize: 13 * s, lineHeight: 20 * s, marginTop: 6 }]}>
                      {sec.studyExplanation}
                    </Text>
                  ) : null}
                </View>

                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={() => toggleSourceText(sec.id)}
                  style={styles.sourceToggle}
                >
                  <Text style={[styles.subLabel, { color: theme.primaryBright, fontSize: 10 * s }]}>
                    {srcExpanded
                      ? '▼ SOURCE TEXT (VERBATIM FROM PDF)'
                      : '▶ SHOW SOURCE TEXT (VERBATIM FROM PDF)'}
                  </Text>
                </TouchableOpacity>

                {srcExpanded ? (
                  <View style={[styles.sourceBox, { backgroundColor: theme.bg, borderColor: theme.border }]}>
                    <Text style={[styles.sourceText, { color: theme.text, fontSize: 12.5 * s, lineHeight: 19 * s }]}>
                      {sec.sourceText}
                    </Text>
                  </View>
                ) : null}

                <View style={styles.secFooter}>
                  <TouchableOpacity
                    accessibilityRole="link"
                    onPress={() => openOriginalPdf(sec.pdfFilename, sec.pdfPageStart || 1, sec.officialUrl)}
                  >
                    <Text style={[styles.linkTxt, { color: theme.primaryBright, fontSize: 12 * s }]}>
                      View Original PDF (p.{sec.pdfPageStart || 1}) ↗
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    accessibilityRole="link"
                    onPress={() => Linking.openURL(sec.officialUrl)}
                  >
                    <Text style={[styles.linkTxt, { color: theme.textMuted, fontSize: 11 * s }]}>
                      indiapost.gov.in ↗
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}

        {chunkData ? (
          <View style={[styles.recapCard, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}>
            <Text style={[styles.subLabel, { color: theme.primary, fontSize: 11 * s }]}>
              {isTe ? 'భాగం సారాంశం & పేజీ సూచనలు (QUICK RECAP)' : 'CHUNK RECAP & SOURCE PAGES'}
            </Text>
            <Text style={[styles.proseText, { color: theme.text, fontSize: 13 * s, lineHeight: 19 * s }]}>
              • Document: {selectedDoc.documentTitle} ({selectedDoc.versionOrDate})
            </Text>
            <Text style={[styles.proseText, { color: theme.text, fontSize: 13 * s, lineHeight: 19 * s }]}>
              • Source Pages: {selectedDoc.filename} — PDF pp. {chunkData.startPage}–{chunkData.endPage} ({chunkData.sections.length} sections)
            </Text>
            <Text style={[styles.proseText, { color: theme.textMuted, fontSize: 12 * s, marginTop: 4 }]}>
              • Disclaimer: Study aid only — verify official orders on www.indiapost.gov.in.
            </Text>
          </View>
        ) : null}

        <View style={styles.pagerRow}>
          <Button
            title="← Prev Chunk"
            secondary
            theme={theme}
            onPress={() => {
              if (activeChunkIndex > 1) setActiveChunkIndex(activeChunkIndex - 1);
            }}
            style={{ flex: 1, marginRight: 8, opacity: activeChunkIndex > 1 ? 1 : 0.45 }}
          />
          <Button
            title="Next Chunk →"
            secondary={activeChunkIndex >= maxCompleted}
            theme={theme}
            onPress={() => {
              if (activeChunkIndex < maxCompleted) setActiveChunkIndex(activeChunkIndex + 1);
            }}
            style={{ flex: 1, opacity: activeChunkIndex < maxCompleted ? 1 : 0.45 }}
          />
        </View>
      </View>
    );
  }

  // ------------------------------------------------------------------
  // VIEW 2: DOCUMENT OUTLINE / CHUNKS & CHAPTER INDEX
  // ------------------------------------------------------------------
  if (selectedDoc) {
    const chapIndex = COMPLETED_CHAPTER_INDEXES[selectedDoc.docId];
    const completedRanges = selectedDoc.completedPageRanges || [];
    const doneCount = completedRanges.filter((r) =>
      completedLibraryChunks.includes(`${selectedDoc.docId}--chunk-${String(r.chunkIndex).padStart(4, '0')}`)
    ).length;

    return (
      <View>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => setSelectedDocId(null)}
          style={styles.backBtn}
        >
          <Text style={[styles.backTxt, { color: theme.primaryBright, fontSize: 12 * s }]}>
            ← {isTe ? 'స్టడీ లైబ్రరీకి వెనుకకు' : 'BACK TO STUDY LIBRARY'}
          </Text>
        </TouchableOpacity>

        <View style={[styles.bookHeaderCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.metaTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
            {selectedDoc.subject.toUpperCase()} · {selectedDoc.processingStatus.toUpperCase()}
          </Text>
          <Text style={[styles.bookTitle, { color: theme.text, fontSize: 19 * s }]}>
            {selectedDoc.documentTitle}
          </Text>
          {isTe && selectedDoc.documentTitleTe ? (
            <Text style={[styles.metaSub, { color: theme.primaryBright, fontSize: 13 * s, fontWeight: '700' }]}>
              {selectedDoc.documentTitleTe}
            </Text>
          ) : null}
          <Text style={[styles.metaSub, { color: theme.textMuted, fontSize: 12 * s, marginTop: 4 }]}>
            File: {selectedDoc.filename} ({selectedDoc.sizeMB} MB · {selectedDoc.pageCount} pages)
          </Text>
          <Text style={[styles.metaSub, { color: theme.textMuted, fontSize: 12 * s }]}>
            Version / Date: {selectedDoc.versionOrDate}
          </Text>
          <Text style={[styles.metaSub, { color: theme.primary, fontSize: 12 * s, fontWeight: '800', marginTop: 4 }]}>
            Processed Chunks: {selectedDoc.chunksCompleted}/{selectedDoc.totalChunks} · Next Page: {selectedDoc.nextPage > selectedDoc.pageCount ? 'Completed' : `p.${selectedDoc.nextPage}`} · Read: {doneCount}/{completedRanges.length}
          </Text>

          <View style={styles.toolbarRow}>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => openOriginalPdf(selectedDoc.filename, 1, selectedDoc.officialUrl)}
              style={[styles.toolBtn, { backgroundColor: theme.warnBg, borderColor: theme.warnBorder }]}
            >
              <Text style={{ color: theme.warnText, fontWeight: '800', fontSize: 12 * s }}>
                View Original PDF ↗
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="link"
              onPress={() => Linking.openURL(selectedDoc.officialUrl)}
              style={[styles.toolBtn, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}
            >
              <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 12 * s }}>
                Official indiapost.gov.in ↗
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {chapIndex ? (
          <View>
            <SectionTitle title="Chapter Index (From Saved Metadata)" theme={theme} />
            {chapIndex.chapters.map((ch) => (
              <TouchableOpacity
                key={ch.id}
                accessibilityRole="button"
                onPress={() => setActiveChunkIndex(ch.chunkIndexes[0] || 1)}
                style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
              >
                <Text style={[styles.metaTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                  CHAPTER {ch.chapterOrder} · PDF PP. {ch.pdfPages}
                </Text>
                <Text style={[styles.secTitle, { color: theme.text, fontSize: 15 * s }]}>
                  {ch.chapterTitle}
                </Text>
                <StatusBadge label={ch.reviewStatus} verified={ch.reviewStatus === 'Verified from PDF'} theme={theme} />
                <Text style={[styles.metaSub, { color: theme.textMuted, fontSize: 12 * s, marginTop: 4 }]}>
                  {ch.sectionCount} sections · Tap to open Chunk {ch.chunkIndexes[0] || 1} →
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        <SectionTitle title="Processed Chunks (5–10 Page Batches)" theme={theme} />
        {completedRanges.length === 0 ? (
          <NoticeBox
            warn
            label="PENDING INCREMENTAL EXTRACTION"
            text={`This PDF (${selectedDoc.pageCount} pages) is queued in pdfs/manifest.json. Run: python scripts/process_pdf_chunk.py --doc ${selectedDoc.docId} --chunk-pages 8 --max-chunks 2 to extract its first chunks incrementally without overflowing context.`}
            theme={theme}
          />
        ) : (
          completedRanges.map((rg) => {
            const cKey = `${selectedDoc.docId}--chunk-${String(rg.chunkIndex).padStart(4, '0')}`;
            const isDone = completedLibraryChunks.includes(cKey);
            return (
              <TouchableOpacity
                key={rg.chunkIndex}
                accessibilityRole="button"
                onPress={() => setActiveChunkIndex(rg.chunkIndex)}
                style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
              >
                <View style={styles.metaRow}>
                  <Text style={[styles.metaTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                    CHUNK {rg.chunkIndex} · PDF PP. {rg.startPage}–{rg.endPage}
                  </Text>
                  <Text style={{ color: theme.primaryBright, fontWeight: '800', fontSize: 11 * s }}>
                    {isDone ? '✓ READ' : 'OPEN →'}
                  </Text>
                </View>
                <Text style={[styles.secTitle, { color: theme.text, fontSize: 14 * s }]}>
                  {rg.sectionCount ? `${rg.sectionCount} Study Sections · ` : ''}{rg.reviewStatus}
                </Text>
              </TouchableOpacity>
            );
          })
        )}
      </View>
    );
  }

  // ------------------------------------------------------------------
  // VIEW 1: STUDY LIBRARY SHELF & INCREMENTAL MANIFEST QUEUE
  // ------------------------------------------------------------------
  return (
    <View>
      <NoticeBox
        warn
        label={copy?.library?.disclaimerLabel || 'STUDY AID ONLY · NOT AN OFFICIAL PUBLICATION'}
        text={
          copy?.library?.disclaimerText ||
          'Built incrementally from ./pdfs/ (1 PDF per run, 5–10 page chunks, pause/resume tracked in manifest.json).'
        }
        theme={theme}
      />

      <View style={[styles.statsStrip, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.statsTitle, { color: theme.text, fontSize: 13 * s }]}>
          {PDF_MANIFEST.totalFiles} PDFs ({PDF_MANIFEST.totalPages} pages) · Ingested Books: {(PDF_MANIFEST.statusCounts.completed || 0) + (PDF_MANIFEST.statusCounts.paused || 0) + (PDF_MANIFEST.statusCounts.ocr_required || 0)} · PYQ Booklet: {PDF_MANIFEST.statusCounts.pending}
        </Text>
      </View>

      <TextInput
        accessibilityLabel="Search Study Library"
        value={query}
        onChangeText={setQuery}
        placeholder={copy?.library?.searchPlaceholder || 'Search PDFs by title, subject, or filename…'}
        placeholderTextColor={theme.textMuted}
        style={[
          styles.search,
          { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text, fontSize: 13 * s },
        ]}
      />

      <View style={styles.pillRow}>
        {[
          { id: 'all', lbl: isTe ? 'అన్నీ' : `All (${PDF_MANIFEST.totalFiles})` },
          { id: 'ready', lbl: isTe ? 'చదవడానికి సిద్ధం' : `Readable (${(PDF_MANIFEST.statusCounts.completed || 0) + (PDF_MANIFEST.statusCounts.paused || 0) + (PDF_MANIFEST.statusCounts.ocr_required || 0)})` },
          { id: 'pending', lbl: isTe ? 'PYQ బ్యాంక్' : `PYQ Booklet (${PDF_MANIFEST.statusCounts.pending})` },
          { id: 'bookmarks', lbl: isTe ? 'బుక్‌మార్క్‌లు' : 'Bookmarks' },
        ].map((f) => (
          <Pill key={f.id} active={filterMode === f.id} onPress={() => setFilterMode(f.id)} theme={theme}>
            {f.lbl}
          </Pill>
        ))}
      </View>

      <View style={styles.pillRow}>
        {subjects.slice(0, 6).map((sub) => (
          <Pill
            key={sub}
            active={subjectFilter === sub}
            onPress={() => setSubjectFilter(sub)}
            theme={theme}
          >
            {sub === 'all' ? (isTe ? 'అన్ని అంశాలు' : 'All Subjects') : sub}
          </Pill>
        ))}
      </View>

      {filteredFiles.map((f) => {
        const isReady = f.chunksCompleted > 0;
        return (
          <View key={f.docId} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.metaRow}>
              <Text style={[styles.metaTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                {f.subject.toUpperCase()} · {f.pageCount} PP. ({f.sizeMB} MB)
              </Text>
              <Text
                style={{
                  color: f.processingStatus === 'completed' ? theme.primaryBright : theme.warnText,
                  fontWeight: '900',
                  fontSize: 10 * s,
                }}
              >
                {f.processingStatus.toUpperCase()}
              </Text>
            </View>
            <Text style={[styles.bookCardTitle, { color: theme.text, fontSize: 15 * s }]}>
              {f.documentTitle}
            </Text>
            {isTe && f.documentTitleTe ? (
              <Text style={[styles.metaSub, { color: theme.primaryBright, fontSize: 12 * s, fontWeight: '700' }]}>
                {f.documentTitleTe}
              </Text>
            ) : null}
            <Text style={[styles.metaSub, { color: theme.textMuted, fontSize: 11.5 * s }]}>
              {f.versionOrDate} · File: {f.filename}
            </Text>
            <Text style={[styles.metaSub, { color: theme.primary, fontSize: 11.5 * s, fontWeight: '700', marginTop: 3 }]}>
              {isReady
                ? `Saved ${f.chunksCompleted}/${f.totalChunks} chunks (next: ${f.nextPage > f.pageCount ? 'Done' : 'p.' + f.nextPage})`
                : `Pending chunked ingestion (est. ${f.totalChunks} chunks of ${f.chunkSize} pages)`}
            </Text>
            <View style={styles.toolbarRow}>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => setSelectedDocId(f.docId)}
                style={[styles.toolBtn, { backgroundColor: theme.primary, borderColor: theme.primary }]}
              >
                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 12 * s }}>
                  {isReady ? 'Open Study Book →' : 'Inspect Outline & Queue →'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => openOriginalPdf(f.filename, 1, f.officialUrl)}
                style={[styles.toolBtn, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}
              >
                <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 12 * s }}>
                  View Original PDF ↗
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  statsStrip: { borderWidth: 1, borderRadius: 12, padding: 11, marginBottom: 10 },
  statsTitle: { fontWeight: '800' },
  search: { borderWidth: 1, borderRadius: 12, minHeight: 46, paddingHorizontal: 14, marginBottom: 10 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  card: { borderWidth: 1, borderRadius: 15, padding: 14, marginBottom: 10 },
  pageCard: { borderWidth: 1, borderRadius: 16, padding: 16, marginBottom: 14 },
  bookHeaderCard: { borderWidth: 1, borderRadius: 16, padding: 16, marginBottom: 12 },
  recapCard: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 12 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' },
  metaTag: { fontWeight: '900', letterSpacing: 0.7 },
  bookCardTitle: { fontWeight: '800', marginTop: 4 },
  bookTitle: { fontWeight: '800', marginTop: 4 },
  secTitle: { fontWeight: '800', marginTop: 4, marginBottom: 6 },
  metaSub: { marginTop: 2 },
  toolbarRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  toolBtn: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 11, paddingVertical: 8 },
  readerNavRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  backBtn: { paddingVertical: 6 },
  backTxt: { fontWeight: '900', letterSpacing: 0.8 },
  scaleGroup: { flexDirection: 'row', gap: 6 },
  scaleChip: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 9, paddingVertical: 5 },
  alertBox: { borderWidth: 1, borderRadius: 10, padding: 10, marginTop: 8 },
  proseBlock: { marginTop: 10 },
  subLabel: { fontWeight: '900', letterSpacing: 0.8, marginBottom: 4 },
  proseText: { fontWeight: '400' },
  sourceToggle: { marginTop: 12, paddingVertical: 4 },
  sourceBox: { borderWidth: 1, borderRadius: 10, padding: 11, marginTop: 4 },
  sourceText: { fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  secFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#e3e8e3' },
  linkTxt: { fontWeight: '800' },
  pagerRow: { flexDirection: 'row', marginTop: 4, marginBottom: 16 },
});
