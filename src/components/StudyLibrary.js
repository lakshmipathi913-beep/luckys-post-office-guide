import React, { useEffect, useMemo, useState } from 'react';
import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { DIGITAL_CATALOG } from '../data/digitalLibrary/catalog';
import PdfDocumentViewer from './PdfDocumentViewer';
import { Button, NoticeBox, Pill, SectionTitle, StatusBadge } from './UiPrimitives';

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
  const [pdfOpen, setPdfOpen] = useState(false);
  const [pdfPage, setPdfPage] = useState(1);

  const s = theme.scale;
  const isTe = lang === 'te';
  const search = query.trim().toLowerCase();
  const selectedBook = useMemo(
    () => DIGITAL_CATALOG.books.find((book) => book.docId === selectedDocId) || null,
    [selectedDocId]
  );

  useEffect(() => {
    if (!targetLocation?.docId) return;
    const page = Math.max(1, Number(targetLocation.pageNumber || targetLocation.chunkIndex || 1));
    setSelectedDocId(targetLocation.docId);
    setPdfPage(page);
    setPdfOpen(true);
  }, [targetLocation?.nonce]);

  const filteredBooks = useMemo(
    () =>
      DIGITAL_CATALOG.books.filter((book) => {
        if (subjectFacet !== 'all' && book.subject !== subjectFacet) return false;
        if (typeFacet !== 'all' && book.itemType !== typeFacet) return false;
        if (filterMode === 'sborder' && !(book.docId.startsWith('sb-') || book.itemType === 'SB Orders Compendium')) return false;
        if (filterMode === 'ocr' && book.ocrPages === 0) return false;
        if (filterMode === 'bookmarks' && !libraryBookmarks.some((mark) => mark.startsWith(`${book.docId}--`))) return false;
        if (!search) return true;
        return [
          book.title,
          book.titleTe || '',
          book.creator,
          book.subject,
          book.itemType,
          book.editionOrDate,
          ...(book.toc || []).map((section) => section.title),
        ]
          .join(' ')
          .toLowerCase()
          .includes(search);
      }),
    [filterMode, libraryBookmarks, search, subjectFacet, typeFacet]
  );

  const openPdf = (book, page = 1) => {
    setSelectedDocId(book.docId);
    setPdfPage(Math.max(1, Math.min(book.totalPages || 1, Number(page) || 1)));
    setPdfOpen(true);
  };

  const markPageRead = () => {
    if (!selectedBook) return;
    onToggleChunkComplete?.(`${selectedBook.docId}--p${pdfPage}`);
  };

  const togglePageBookmark = () => {
    if (!selectedBook) return;
    onToggleBookmark?.(`${selectedBook.docId}--p${pdfPage}`);
  };

  if (selectedBook) {
    const pageKey = `${selectedBook.docId}--p${pdfPage}`;
    const isRead = completedLibraryChunks.includes(pageKey);
    const isBookmarked = libraryBookmarks.includes(pageKey);
    const toc = selectedBook.toc || [];

    return (
      <>
        <View style={styles.screen}>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => setSelectedDocId(null)}
            style={styles.back}
          >
            <Text style={[styles.backText, { color: theme.primaryBright, fontSize: 13 * s }]}>
              ‹ {isTe ? 'అన్ని PDF అధ్యయన సామగ్రి' : 'All PDF study materials'}
            </Text>
          </TouchableOpacity>

          <View style={[styles.bookHeader, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.meta, { color: theme.primaryBright, fontSize: 10 * s }]}>
              {selectedBook.itemType.toUpperCase()} · {selectedBook.totalPages} PDF PAGES
            </Text>
            <Text style={[styles.title, { color: theme.text, fontSize: 19 * s, lineHeight: 25 * s }]}>
              {selectedBook.title}
            </Text>
            <Text style={[styles.metaLine, { color: theme.textMuted, fontSize: 12 * s }]}>
              {selectedBook.creator} · {selectedBook.editionOrDate}
            </Text>
            <Text style={[styles.metaLine, { color: theme.textMuted, fontSize: 12 * s }]}>
              {selectedBook.subject} · {selectedBook.language} · {selectedBook.learningLevel}
            </Text>
            {selectedBook.ocrPages > 0 ? (
              <NoticeBox
                warn
                label="SCANNED PAGES"
                text={`${selectedBook.ocrPages} page(s) need OCR review: ${selectedBook.ocrRanges || 'see source PDF'}.`}
                theme={theme}
              />
            ) : null}
            <View style={styles.actionRow}>
              <Button
                title={isTe ? 'PDF అధ్యయనం ప్రారంభించండి' : 'Study embedded PDF'}
                theme={theme}
                onPress={() => openPdf(selectedBook)}
              />
              <Button
                title={isTe ? 'అధికారిక మూలం ↗' : 'Official source ↗'}
                secondary
                theme={theme}
                onPress={() => Linking.openURL(selectedBook.officialUrl)}
              />
            </View>
          </View>

          <SectionTitle title={`${isTe ? 'PDF విషయసూచిక' : 'PDF contents'} (${toc.length})`} theme={theme} />
          {toc.map((section) => (
            <TouchableOpacity
              key={`${selectedBook.docId}-${section.order}`}
              accessibilityRole="button"
              onPress={() => openPdf(selectedBook, section.startPage)}
              style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
            >
              <View style={styles.sectionCopy}>
                <Text style={[styles.meta, { color: theme.primaryBright, fontSize: 10 * s }]}>
                  {section.reviewStatus} · P. {section.startPage}–{section.endPage}
                </Text>
                <Text style={[styles.sectionTitle, { color: theme.text, fontSize: 14 * s }]}>
                  {section.title}
                </Text>
              </View>
              <Text style={[styles.openLabel, { color: theme.primaryBright }]}>OPEN ›</Text>
            </TouchableOpacity>
          ))}
        </View>

        <PdfDocumentViewer
          visible={pdfOpen}
          book={selectedBook}
          initialPage={pdfPage}
          onClose={() => setPdfOpen(false)}
          onPageChange={setPdfPage}
          theme={theme}
          isRead={isRead}
          isBookmarked={isBookmarked}
          onToggleRead={markPageRead}
          onToggleBookmark={togglePageBookmark}
        />
      </>
    );
  }

  return (
    <View style={styles.screen}>
      <NoticeBox
        warn
        label={copy?.library?.disclaimerLabel || 'OFFLINE PDF STUDY LIBRARY'}
        text={copy?.library?.disclaimerText || 'Study directly from the original PDFs embedded in this app.'}
        theme={theme}
      />
      <View style={[styles.stats, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.statsText, { color: theme.text, fontSize: 12 * s }]}>
          {DIGITAL_CATALOG.totalBooks} embedded PDFs · {DIGITAL_CATALOG.totalPages.toLocaleString()} pages · {DIGITAL_CATALOG.totalOcrPages} scanned pages flagged for review
        </Text>
      </View>
      <TextInput
        accessibilityLabel="Search PDF study materials"
        value={query}
        onChangeText={setQuery}
        placeholder={copy?.library?.searchPlaceholder || 'Search PDF titles, chapters, or subjects'}
        placeholderTextColor={theme.textMuted}
        style={[styles.search, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text, fontSize: 14 * s }]}
      />
      <View style={styles.filterRow}>
        {[
          { id: 'all', label: `All PDFs (${DIGITAL_CATALOG.books.length})` },
          { id: 'sborder', label: 'SB orders' },
          { id: 'ocr', label: 'OCR review' },
          { id: 'bookmarks', label: 'Saved pages' },
        ].map((item) => (
          <Pill key={item.id} active={filterMode === item.id} onPress={() => setFilterMode(item.id)} theme={theme}>
            {item.label}
          </Pill>
        ))}
      </View>
      <View style={styles.filterRow}>
        {['all', ...(DIGITAL_CATALOG.facets?.subjects || [])].map((subject) => (
          <Pill key={subject} active={subjectFacet === subject} onPress={() => setSubjectFacet(subject)} theme={theme}>
            {subject === 'all' ? 'All subjects' : subject}
          </Pill>
        ))}
      </View>
      <View style={styles.filterRow}>
        {['all', ...(DIGITAL_CATALOG.facets?.itemTypes || [])].map((type) => (
          <Pill key={type} active={typeFacet === type} onPress={() => setTypeFacet(type)} theme={theme}>
            {type === 'all' ? 'All types' : type}
          </Pill>
        ))}
      </View>
      {filteredBooks.map((book) => (
        <View key={book.docId} style={[styles.bookCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.metaRow}>
            <Text style={[styles.meta, { color: theme.primaryBright, fontSize: 10 * s }]}>
              PDF · {book.totalPages} pages · {book.sizeMB} MB
            </Text>
            <StatusBadge
              label={book.ocrPages ? `${book.ocrPages} OCR` : 'Offline PDF'}
              verified={book.ocrPages === 0}
              theme={theme}
            />
          </View>
          <Text style={[styles.bookTitle, { color: theme.text, fontSize: 15 * s, lineHeight: 21 * s }]}>
            {book.title}
          </Text>
          <Text style={[styles.metaLine, { color: theme.textMuted, fontSize: 11 * s }]}>
            {book.subject} · {book.editionOrDate}
          </Text>
          <View style={styles.actionRow}>
            <Button title="Study PDF ›" theme={theme} onPress={() => openPdf(book)} />
            <Button title={`Contents (${book.tocCount})`} secondary theme={theme} onPress={() => setSelectedDocId(book.docId)} />
          </View>
        </View>
      ))}
      {filteredBooks.length === 0 ? (
        <Text style={[styles.empty, { color: theme.textMuted }]}>No PDFs match these filters.</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { paddingBottom: 8 },
  back: { minHeight: 40, justifyContent: 'center', marginBottom: 6 },
  backText: { fontWeight: '800' },
  bookHeader: { borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 12 },
  title: { fontWeight: '800', marginTop: 6 },
  meta: { fontWeight: '800' },
  metaLine: { marginTop: 4, lineHeight: 17 },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  sectionCard: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 11, paddingVertical: 9, marginBottom: 7, flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionCopy: { flex: 1 },
  sectionTitle: { fontWeight: '700', marginTop: 3 },
  openLabel: { fontSize: 11, fontWeight: '900' },
  stats: { borderWidth: 1, borderRadius: 10, padding: 9, marginBottom: 8 },
  statsText: { fontWeight: '700' },
  search: { borderWidth: 1, borderRadius: 10, minHeight: 42, paddingHorizontal: 11, paddingVertical: 8, marginBottom: 8 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginBottom: 6 },
  bookCard: { borderWidth: 1, borderRadius: 12, padding: 11, marginBottom: 8 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 5 },
  bookTitle: { fontWeight: '800', marginTop: 5 },
  empty: { textAlign: 'center', padding: 18 },
});
