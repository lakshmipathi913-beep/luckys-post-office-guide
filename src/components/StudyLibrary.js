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

function getOriginalPdfUrl(filename, pageNum = 1) {
  const cleanPage = Math.max(1, Number(pageNum) || 1);
  const encoded = encodeURIComponent(String(filename || ''));
  if (Platform.OS === 'web') {
    return `./pdfs/${encoded}#page=${cleanPage}`;
  }
  return `https://lakshmipathi913-beep.github.io/luckys-post-office-guide/pdfs/${encoded}#page=${cleanPage}`;
}
import { DIGITAL_CATALOG } from '../data/digitalLibrary/catalog';
import { loadDigitalBook } from '../data/digitalLibrary/bookLoader';
import { groupPagesByConcept } from '../data/digitalLibrary/conceptSections';
import { Button, NoticeBox, Pill, SectionTitle, StatusBadge } from './UiPrimitives';

function makeSnippet(text, qLower, maxLen = 200) {
  const src = String(text || '');
  const idx = src.toLowerCase().indexOf(qLower);
  if (idx === -1) return src.slice(0, maxLen);
  const start = Math.max(0, idx - 50);
  const end = Math.min(src.length, idx + maxLen - 50);
  return `${start > 0 ? '...' : ''}${src.slice(start, end).trim()}${end < src.length ? '...' : ''}`;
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
  const [filterMode, setFilterMode] = useState('all');
  const [subjectFacet, setSubjectFacet] = useState('all');
  const [typeFacet, setTypeFacet] = useState('all');
  const [query, setQuery] = useState('');

  const [selectedDocId, setSelectedDocId] = useState(null);
  const [selectedConceptId, setSelectedConceptId] = useState(null);
  const [activePageNum, setActivePageNum] = useState(null);
  const [gotoText, setGotoText] = useState('1');
  const [bookSearch, setBookSearch] = useState('');
  const [bookData, setBookData] = useState(null);
  const [loadingBook, setLoadingBook] = useState(false);

  const s = theme.scale;
  const isTe = lang === 'te';
  const q = query.trim().toLowerCase();

  useEffect(() => {
    if (targetLocation && targetLocation.docId) {
      const pNum = Math.max(1, Number(targetLocation.pageNumber || targetLocation.chunkIndex || 1));
      setSelectedDocId(targetLocation.docId);
      setSelectedConceptId(null);
      setActivePageNum(pNum);
      setGotoText(String(pNum));
      setBookSearch('');
    }
  }, [targetLocation?.nonce]);

  const selectedBookMeta = useMemo(
    () => DIGITAL_CATALOG.books.find((b) => b.docId === selectedDocId) || null,
    [selectedDocId]
  );
  const conceptSections = useMemo(
    () => (bookData?.meta?.docId === selectedDocId ? groupPagesByConcept(bookData.pages) : []),
    [bookData, selectedDocId]
  );
  const selectedConcept = conceptSections.find((section) => section.id === selectedConceptId) || null;

  useEffect(() => {
    let cancelled = false;
    if (!selectedDocId) {
      return;
    }
    if (bookData && bookData.meta?.docId === selectedDocId) return;
    setLoadingBook(true);
    setBookData(null);
    loadDigitalBook(selectedDocId)
      .then((res) => {
        if (!cancelled) setBookData(res);
      })
      .finally(() => {
        if (!cancelled) setLoadingBook(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedDocId, activePageNum]);

  const filteredBooks = useMemo(() => {
    return DIGITAL_CATALOG.books.filter((b) => {
      if (subjectFacet !== 'all' && b.subject !== subjectFacet) return false;
      if (typeFacet !== 'all' && b.itemType !== typeFacet) return false;
      if (filterMode === 'sborder' && !(b.docId.startsWith('sb-') || b.itemType === 'SB Orders Compendium')) return false;
      if (filterMode === 'readable' && b.status === 'ocr_required') return false;
      if (filterMode === 'ocr' && b.ocrPages === 0) return false;
      if (filterMode === 'bookmarks' && !libraryBookmarks.some((bm) => bm.startsWith(`${b.docId}--`))) {
        return false;
      }
      if (!q) return true;
      const tocStr = (b.toc || []).map((t) => t.title).join(' ');
      return [b.title, b.titleTe || '', b.creator, b.subject, b.itemType, b.editionOrDate, b.abstract, tocStr]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [subjectFacet, typeFacet, filterMode, libraryBookmarks, q]);

  const openBookAtPage = (docId, pNum) => {
    const safeP = Math.max(1, Number(pNum) || 1);
    setSelectedDocId(docId);
    setSelectedConceptId(null);
    setActivePageNum(safeP);
    setGotoText(String(safeP));
    setBookSearch('');
  };

  if (selectedBookMeta && selectedConcept) {
    return (
      <View>
        <TouchableOpacity onPress={() => setSelectedConceptId(null)} style={styles.backBtn}>
          <Text style={[styles.backTxt, { color: theme.primaryBright, fontSize: 12 * s }]}>
            ← {isTe ? 'భావనల వారీ విషయసూచిక' : 'Concept-wise Contents'}
          </Text>
        </TouchableOpacity>
        <View style={[styles.bookHeader, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.metaTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
            {isTe ? 'భావనల వారీ పాఠ్యం' : 'CONCEPT-WISE TEXT'} · PDF {isTe ? 'పేజీలు' : 'PAGES'} {selectedConcept.startPage}–{selectedConcept.endPage}
          </Text>
          <Text style={[styles.bookTitle, { color: theme.text, fontSize: 18 * s, lineHeight: 24 * s }]}>
            {selectedConcept.title}
          </Text>
          <Text style={[styles.subMeta, { color: theme.textMuted, fontSize: 12 * s }]}>
            {selectedConcept.pages.length} {isTe ? 'మూల PDF పేజీలు; అసలు పాఠ్యం, సమీక్ష గుర్తులు అలాగే ఉంటాయి.' : 'source PDF page(s); original text and review flags are retained.'}
          </Text>
          <Button
            title={`${isTe ? 'మూల PDF తెరవండి · పేజీ' : 'Open source PDF at page'} ${selectedConcept.startPage} ↗`}
            secondary
            theme={theme}
            onPress={() => Linking.openURL(getOriginalPdfUrl(selectedBookMeta.filename, selectedConcept.startPage))}
          />
        </View>
        {selectedConcept.pages.map((page) => (
          <View key={page.page} style={[styles.pageCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.metaRow}>
              <Text style={[styles.metaTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                {isTe ? 'PDF పేజీ' : 'PDF PAGE'} {page.page} · {page.reviewStatus}
              </Text>
              <Button
                title={`${isTe ? 'మూల PDF పేజీ' : 'Source PDF p.'}${page.page} ↗`}
                secondary
                theme={theme}
                onPress={() => Linking.openURL(getOriginalPdfUrl(selectedBookMeta.filename, page.page))}
              />
            </View>
            <Text style={[styles.secTitle, { color: theme.text, fontSize: 16 * s }]}>{page.heading}</Text>
            <Text selectable style={[styles.proseText, { color: theme.text, fontSize: 14 * s, lineHeight: 22 * s }]}>
              {page.text}
            </Text>
          </View>
        ))}
      </View>
    );
  }

  // ------------------------------------------------------------------
  // VIEW 3: FULL-BOOK DIGITAL PAGE READER & IN-BOOK SEARCH
  // ------------------------------------------------------------------
  if (selectedBookMeta && activePageNum) {
    const totalPages = bookData ? bookData.pages.length : selectedBookMeta.totalPages || 1;
    const curPage = Math.min(totalPages, Math.max(1, activePageNum));
    const pageObj = bookData ? bookData.pages[curPage - 1] : null;
    const pageKey = `${selectedBookMeta.docId}--p${curPage}`;
    const isRead = completedLibraryChunks.includes(pageKey);
    const isBookmarked = libraryBookmarks.includes(pageKey);

    const bq = bookSearch.trim().toLowerCase();
    const hits = [];
    if (bookData && bq) {
      for (const pg of bookData.pages) {
        if (`${pg.chapter || ''} ${pg.heading || ''} ${pg.text || ''}`.toLowerCase().includes(bq)) {
          hits.push({ page: pg.page, chapter: pg.chapter, heading: pg.heading, snippet: makeSnippet(pg.text, bq) });
        }
      }
    }

    return (
      <View>
        <View style={styles.topActions}>
          <View style={styles.pillRow}>
            <TouchableOpacity onPress={() => setActivePageNum(null)} style={styles.backBtn}>
              <Text style={[styles.backTxt, { color: theme.primaryBright, fontSize: 12 * s }]}>
                ← Book Contents
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setActivePageNum(null);
                setSelectedDocId(null);
              }}
              style={[styles.backBtn, { marginLeft: 12 }]}
            >
              <Text style={[styles.backTxt, { color: theme.textMuted, fontSize: 12 * s }]}>
                All Books
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.scaleRow}>
            {['normal', 'large', 'xlarge'].map((fs) => (
              <Pill key={fs} active={fontScale === fs} onPress={() => onSetFontScale && onSetFontScale(fs)} theme={theme}>
                {fs === 'normal' ? 'A' : fs === 'large' ? 'A+' : 'A++'}
              </Pill>
            ))}
          </View>
        </View>

        <View style={[styles.bookHeader, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.metaTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
            {selectedBookMeta.itemType.toUpperCase()} · PAGE {curPage} OF {totalPages}
          </Text>
          <Text style={[styles.bookTitle, { color: theme.text, fontSize: 18 * s, lineHeight: 24 * s }]}>
            {selectedBookMeta.title}
          </Text>
          <Text style={[styles.subMeta, { color: theme.textMuted, fontSize: 12 * s }]}>
            {selectedBookMeta.creator} · {selectedBookMeta.editionOrDate}
          </Text>
          <View style={[styles.progressTrack, { backgroundColor: theme.surfaceAlt }]}>
            <View
              style={[
                styles.progressFill,
                { backgroundColor: theme.primaryBright, width: `${Math.round((curPage / totalPages) * 100)}%` },
              ]}
            />
          </View>
          <View style={[styles.pillRow, { marginTop: 10, marginBottom: 0, alignItems: 'center' }]}>
            <Pill active={isRead} onPress={() => onToggleChunkComplete && onToggleChunkComplete(pageKey)} theme={theme}>
              {isRead ? '✓ Page Read' : 'Mark Read'}
            </Pill>
            <Pill active={isBookmarked} onPress={() => onToggleBookmark && onToggleBookmark(pageKey)} theme={theme}>
              {isBookmarked ? '★ Bookmarked' : '☆ Bookmark'}
            </Pill>
            <Pill
              active={false}
              onPress={() => Linking.openURL(getOriginalPdfUrl(selectedBookMeta.filename, curPage))}
              theme={theme}
            >
              📄 View Original PDF
            </Pill>
            <TextInput
              value={gotoText}
              onChangeText={setGotoText}
              keyboardType="numeric"
              style={[styles.gotoInput, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bg, fontSize: 12 * s }]}
            />
            <Pill active onPress={() => openBookAtPage(selectedBookMeta.docId, Number(gotoText) || 1)} theme={theme}>
              Go Page
            </Pill>
          </View>
        </View>

        <TextInput
          value={bookSearch}
          onChangeText={setBookSearch}
          placeholder={`Search inside all ${totalPages} pages of this digital book…`}
          placeholderTextColor={theme.textMuted}
          style={[styles.search, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text, fontSize: 13 * s }]}
        />

        {loadingBook ? (
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border, alignItems: 'center' }]}>
            <ActivityIndicator color={theme.primary} />
            <Text style={{ color: theme.textMuted, marginTop: 8, fontSize: 13 * s }}>
              Loading full digital book…
            </Text>
          </View>
        ) : bq ? (
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.metaTag, { color: theme.primaryBright, fontSize: 10 * s, marginBottom: 8 }]}>
              IN-BOOK SEARCH RESULTS ({hits.length} MATCHING PAGES)
            </Text>
            {hits.slice(0, 50).map((h) => (
              <TouchableOpacity
                key={h.page}
                onPress={() => openBookAtPage(selectedBookMeta.docId, h.page)}
                style={[styles.hitRow, { borderColor: theme.border }]}
              >
                <Text style={[styles.metaTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                  PAGE {h.page} · {h.chapter}
                </Text>
                <Text style={[styles.secTitle, { color: theme.text, fontSize: 14 * s }]}>{h.heading}</Text>
                <Text style={{ color: theme.textMuted, fontSize: 12 * s, marginTop: 3 }}>{h.snippet}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : pageObj ? (
          <View style={[styles.pageCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.metaRow}>
              <Text style={[styles.metaTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                PAGE {pageObj.page} · {pageObj.chapter}
              </Text>
              <StatusBadge text={pageObj.reviewStatus} warn={pageObj.reviewStatus !== 'Verified from PDF'} theme={theme} />
            </View>
            <Text style={[styles.secTitle, { color: theme.text, fontSize: 17 * s, lineHeight: 23 * s }]}>
              {pageObj.heading}
            </Text>
            {pageObj.printedPage ? (
              <Text style={[styles.subMeta, { color: theme.textMuted, fontSize: 11 * s }]}>
                {pageObj.printedPage} · Handle: {selectedBookMeta.ndliHandle}
              </Text>
            ) : null}
            {pageObj.reviewNote ? (
              <NoticeBox label={pageObj.reviewStatus.toUpperCase()} text={pageObj.reviewNote} warn theme={theme} />
            ) : null}
            <Text selectable style={[styles.proseText, { color: theme.text, fontSize: 14 * s, lineHeight: 22 * s, marginTop: 10 }]}>
              {pageObj.text}
            </Text>
          </View>
        ) : null}

        <View style={styles.pagerRow}>
          <Button
            title={`← Page ${Math.max(1, curPage - 1)}`}
            secondary
            theme={theme}
            onPress={() => curPage > 1 && openBookAtPage(selectedBookMeta.docId, curPage - 1)}
            style={{ flex: 1, marginRight: 8, opacity: curPage > 1 ? 1 : 0.45 }}
          />
          <Button
            title={`Page ${Math.min(totalPages, curPage + 1)} →`}
            secondary={curPage >= totalPages}
            theme={theme}
            onPress={() => curPage < totalPages && openBookAtPage(selectedBookMeta.docId, curPage + 1)}
            style={{ flex: 1, opacity: curPage < totalPages ? 1 : 0.45 }}
          />
        </View>
      </View>
    );
  }

  // ------------------------------------------------------------------
  // VIEW 2: NDLI BIBLIOGRAPHIC RECORD & TABLE OF CONTENTS
  // ------------------------------------------------------------------
  if (selectedBookMeta) {
    const toc = selectedBookMeta.toc || [];
    return (
      <View>
        <TouchableOpacity onPress={() => { setSelectedConceptId(null); setSelectedDocId(null); }} style={styles.backBtn}>
          <Text style={[styles.backTxt, { color: theme.primaryBright, fontSize: 12 * s }]}>
            ← {isTe ? 'డిజిటల్ లైబ్రరీకి వెనుకకు' : 'BACK TO DIGITAL LIBRARY'}
          </Text>
        </TouchableOpacity>

        <View style={[styles.bookHeader, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.metaTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
            NDLI DIGITAL RECORD · {selectedBookMeta.itemType.toUpperCase()}
          </Text>
          <Text style={[styles.bookTitle, { color: theme.text, fontSize: 20 * s, lineHeight: 26 * s }]}>
            {selectedBookMeta.title}
          </Text>
          <Text style={[styles.subMeta, { color: theme.textMuted, fontSize: 12 * s }]}>
            Authority: {selectedBookMeta.creator} · Edition: {selectedBookMeta.editionOrDate}
          </Text>
          <Text style={[styles.subMeta, { color: theme.textMuted, fontSize: 12 * s }]}>
            Subject: {selectedBookMeta.subject} · Language: {selectedBookMeta.language} · Level: {selectedBookMeta.learningLevel}
          </Text>
          <Text style={[styles.subMeta, { color: theme.text, fontSize: 12 * s, marginTop: 6 }]}>
            {selectedBookMeta.abstract}
          </Text>
          <View style={[styles.pillRow, { marginTop: 12, marginBottom: 0 }]}>
            <Button
              title={`Read Digital Book (Page 1 of ${selectedBookMeta.totalPages}) →`}
              theme={theme}
              onPress={() => openBookAtPage(selectedBookMeta.docId, 1)}
            />
            <Button
              title={`📄 View Original PDF (${selectedBookMeta.sizeMB} MB)`}
              secondary
              theme={theme}
              onPress={() => Linking.openURL(getOriginalPdfUrl(selectedBookMeta.filename, 1))}
            />
            <Button
              title="Official indiapost.gov.in ↗"
              secondary
              theme={theme}
              onPress={() => Linking.openURL(selectedBookMeta.officialUrl)}
            />
          </View>
        </View>

        <SectionTitle title={`${isTe ? 'భావనల వారీ పాఠ్యం' : 'Concept-wise Text'} (${conceptSections.length})`} theme={theme} />
        {loadingBook ? (
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <ActivityIndicator color={theme.primary} />
            <Text style={{ color: theme.textMuted, marginTop: 8, fontSize: 13 * s }}>
              {isTe ? 'భావనల వారీ పాఠ్యాన్ని లోడ్ చేస్తోంది…' : 'Loading extracted text concepts…'}
            </Text>
          </View>
        ) : conceptSections.length ? (
          conceptSections.map((section) => (
            <TouchableOpacity
              key={section.id}
              onPress={() => setSelectedConceptId(section.id)}
              style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
            >
              <View style={styles.metaRow}>
                <Text style={[styles.metaTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                  {isTe ? 'PDF పేజీలు' : 'PDF PAGES'} {section.startPage}–{section.endPage} · {section.pages.length} {isTe ? 'పేజీలు' : 'PAGE(S)'}
                </Text>
                <Text style={{ color: theme.primaryBright, fontWeight: '800', fontSize: 11 * s }}>
                  {isTe ? 'పాఠ్యం చదవండి →' : 'READ TEXT →'}
                </Text>
              </View>
              <Text style={[styles.secTitle, { color: theme.text, fontSize: 14 * s }]}>{section.title}</Text>
            </TouchableOpacity>
          ))
        ) : (
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={{ color: theme.textMuted, fontSize: 13 * s }}>
              {isTe ? 'ఈ PDF కోసం పాఠ్య భావనలు అందుబాటులో లేవు.' : 'Extracted concept text is not available for this PDF.'}
            </Text>
          </View>
        )}

        <SectionTitle title={`Table of Contents (${toc.length})`} theme={theme} />
        {toc.map((ch) => (
          <TouchableOpacity
            key={ch.order}
            onPress={() => openBookAtPage(selectedBookMeta.docId, ch.startPage)}
            style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <View style={styles.metaRow}>
              <Text style={[styles.metaTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                SECTION {ch.order} · PAGES {ch.startPage}–{ch.endPage}
              </Text>
              <Text style={{ color: theme.primaryBright, fontWeight: '800', fontSize: 11 * s }}>OPEN P.{ch.startPage} →</Text>
            </View>
            <Text style={[styles.secTitle, { color: theme.text, fontSize: 14 * s }]}>{ch.title}</Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  }

  // ------------------------------------------------------------------
  // VIEW 1: NDLI FACETED DIGITAL REPOSITORY SHELF
  // ------------------------------------------------------------------
  const facets = DIGITAL_CATALOG.facets || {};
  return (
    <View>
      <NoticeBox
        warn
        label={copy?.library?.disclaimerLabel || 'NDLI-STYLE DIGITAL ARCHIVE'}
        text={`${copy?.library?.disclaimerText || ''} Metadata & full-text discovery modeled after ndl.gov.in.`}
        theme={theme}
      />

      <View style={[styles.statsStrip, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.statsTitle, { color: theme.text, fontSize: 13 * s }]}>
          {DIGITAL_CATALOG.totalBooks} Digital Books · {DIGITAL_CATALOG.totalPages} Pages ({DIGITAL_CATALOG.totalReadablePages} Full-Text · {DIGITAL_CATALOG.totalOcrPages} OCR-Flagged)
        </Text>
      </View>

      <TextInput
        accessibilityLabel="Search Digital Library"
        value={query}
        onChangeText={setQuery}
        placeholder={copy?.library?.searchPlaceholder || 'Search books by title, authority, subject, chapter…'}
        placeholderTextColor={theme.textMuted}
        style={[styles.search, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text, fontSize: 13 * s }]}
      />

      <View style={styles.pillRow}>
        {[
          { id: 'all', lbl: `All Books (${DIGITAL_CATALOG.totalBooks})` },
          { id: 'sborder', lbl: 'SB Orders PDFs (5)' },
          { id: 'readable', lbl: 'Full-Text Readable (29)' },
          { id: 'ocr', lbl: 'Contains Scanned Pages' },
          { id: 'bookmarks', lbl: 'Bookmarked Pages' },
        ].map((f) => (
          <Pill key={f.id} active={filterMode === f.id} onPress={() => setFilterMode(f.id)} theme={theme}>
            {f.lbl}
          </Pill>
        ))}
      </View>

      <View style={styles.pillRow}>
        {['all', ...(facets.subjects || [])].map((sub) => (
          <Pill key={sub} active={subjectFacet === sub} onPress={() => setSubjectFacet(sub)} theme={theme}>
            {sub === 'all' ? 'All Subjects' : sub}
          </Pill>
        ))}
      </View>

      <View style={styles.pillRow}>
        {['all', ...(facets.itemTypes || [])].map((tp) => (
          <Pill key={tp} active={typeFacet === tp} onPress={() => setTypeFacet(tp)} theme={theme}>
            {tp === 'all' ? 'All Types' : tp}
          </Pill>
        ))}
      </View>

      {filteredBooks.map((b) => (
        <View key={b.docId} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.metaRow}>
            <Text style={[styles.metaTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
              {b.itemType.toUpperCase()} · {b.totalPages} PP.
            </Text>
            <StatusBadge text={b.status === 'ocr_required' ? 'OCR REQUIRED' : `${b.readablePages}/${b.totalPages} PP. TEXT`} warn={b.ocrPages > 0} theme={theme} />
          </View>
          <Text style={[styles.bookTitle, { color: theme.text, fontSize: 16 * s, lineHeight: 22 * s, marginTop: 6 }]}>
            {b.title}
          </Text>
          <Text style={[styles.subMeta, { color: theme.textMuted, fontSize: 12 * s }]}>
            {b.creator} · {b.editionOrDate} · {b.language}
          </Text>
          <View style={[styles.pillRow, { marginTop: 10, marginBottom: 0 }]}>
            <Button title="Open Digital Book →" theme={theme} onPress={() => openBookAtPage(b.docId, 1)} />
            <Button
              title={`📄 Original PDF (${b.sizeMB} MB)`}
              secondary
              theme={theme}
              onPress={() => Linking.openURL(getOriginalPdfUrl(b.filename, 1))}
            />
            <Button title={`Contents (${b.tocCount})`} secondary theme={theme} onPress={() => { setSelectedConceptId(null); setSelectedDocId(b.docId); setActivePageNum(null); }} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  topActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', marginBottom: 10 },
  scaleRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  backBtn: { paddingVertical: 8 },
  backTxt: { fontWeight: '800', letterSpacing: 0.7 },
  bookHeader: { borderWidth: 1, borderRadius: 16, padding: 15, marginBottom: 12 },
  bookTitle: { fontWeight: '800', marginTop: 6 },
  subMeta: { marginTop: 4 },
  progressTrack: { height: 6, borderRadius: 4, marginTop: 10, overflow: 'hidden' },
  progressFill: { height: '100%' },
  statsStrip: { borderWidth: 1, borderRadius: 12, padding: 11, marginBottom: 10 },
  statsTitle: { fontWeight: '800' },
  search: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, marginBottom: 10 },
  gotoInput: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, width: 58, textAlign: 'center', minHeight: 34 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  card: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 10 },
  pageCard: { borderWidth: 1, borderRadius: 16, padding: 16, marginBottom: 12 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  metaTag: { fontWeight: '900', letterSpacing: 0.8 },
  secTitle: { fontWeight: '800', marginTop: 6 },
  proseText: { marginTop: 6 },
  hitRow: { borderTopWidth: 1, paddingVertical: 10 },
  pagerRow: { flexDirection: 'row', marginTop: 6, marginBottom: 14 },
});
