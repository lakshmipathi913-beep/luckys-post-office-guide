import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Pdf from 'react-native-pdf';
import { PDF_ASSETS } from '../data/digitalLibrary/pdfAssets';

export default function PdfDocumentViewer({
  visible,
  book,
  initialPage = 1,
  onClose,
  onPageChange,
  theme,
  isRead = false,
  isBookmarked = false,
  onToggleRead,
  onToggleBookmark,
}) {
  const pdfRef = useRef(null);
  const [page, setPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(book?.totalPages || 1);
  const [scale, setScale] = useState(1);
  const [error, setError] = useState('');
  const source = book ? PDF_ASSETS[book.docId] : null;

  useEffect(() => {
    if (!visible) return;
    setPage(Math.max(1, Number(initialPage) || 1));
    setTotalPages(book?.totalPages || 1);
    setScale(1);
    setError('');
  }, [visible, book?.docId, initialPage, book?.totalPages]);

  const goToPage = (nextPage) => {
    const safePage = Math.max(1, Math.min(totalPages, nextPage));
    setPage(safePage);
    pdfRef.current?.setPage(safePage);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
      supportedOrientations={['portrait', 'landscape']}
    >
      <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
        <View style={[styles.header, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Close PDF reader"
            onPress={onClose}
            style={[styles.control, { borderColor: theme.border }]}
          >
            <Text style={[styles.controlText, { color: theme.primaryBright }]}>‹ Back</Text>
          </TouchableOpacity>
          <Text numberOfLines={2} style={[styles.title, { color: theme.text }]}>
            {book?.title || 'Study PDF'}
          </Text>
          <Text style={[styles.pageLabel, { color: theme.textMuted }]}>
            {page} / {totalPages}
          </Text>
        </View>

        <View style={styles.document}>
          {source ? (
            <Pdf
              ref={pdfRef}
              source={source}
              page={page}
              style={styles.pdf}
              fitPolicy={0}
              minScale={0.75}
              maxScale={4}
              scale={scale}
              horizontal={false}
              enablePaging={false}
              enableDoubleTapZoom
              onLoadComplete={(count) => setTotalPages(count)}
              onPageChanged={(nextPage, count) => {
                setPage(nextPage);
                setTotalPages(count);
                onPageChange?.(nextPage);
              }}
              onError={(err) => setError(err?.message || 'Unable to open this PDF.')}
            />
          ) : (
            <Text style={{ color: theme.dangerText, padding: 16 }}>This PDF is not available in the offline library.</Text>
          )}
          {error ? (
            <View style={[styles.error, { backgroundColor: theme.dangerBg }]}>
              <Text style={{ color: theme.dangerText }}>{error}</Text>
            </View>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={[styles.footer, { backgroundColor: theme.surface, borderColor: theme.border }]}
          contentContainerStyle={styles.footerContent}
        >
          <TouchableOpacity
            accessibilityRole="button"
            onPress={onToggleRead}
            style={[styles.control, { borderColor: theme.border }]}
          >
            <Text style={[styles.controlText, { color: theme.primaryBright }]}>{isRead ? '✓ Read' : 'Mark read'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={onToggleBookmark}
            style={[styles.control, { borderColor: theme.border }]}
          >
            <Text style={[styles.controlText, { color: theme.primaryBright }]}>{isBookmarked ? '★ Saved' : '☆ Save'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            disabled={page <= 1}
            onPress={() => goToPage(page - 1)}
            style={[styles.control, { borderColor: theme.border, opacity: page <= 1 ? 0.45 : 1 }]}
          >
            <Text style={[styles.controlText, { color: theme.primaryBright }]}>‹ Prev</Text>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => setScale((value) => Math.max(0.75, value - 0.25))}
            style={[styles.control, { borderColor: theme.border }]}
          >
            <Text style={[styles.controlText, { color: theme.primaryBright }]}>− Zoom</Text>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => setScale((value) => Math.min(3, value + 0.25))}
            style={[styles.control, { borderColor: theme.border }]}
          >
            <Text style={[styles.controlText, { color: theme.primaryBright }]}>+ Zoom</Text>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            disabled={page >= totalPages}
            onPress={() => goToPage(page + 1)}
            style={[styles.control, { borderColor: theme.border, opacity: page >= totalPages ? 0.45 : 1 }]}
          >
            <Text style={[styles.controlText, { color: theme.primaryBright }]}>Next ›</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    minHeight: 54,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 8,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: { flex: 1, fontSize: 13, fontWeight: '700' },
  pageLabel: { fontSize: 11, fontVariant: ['tabular-nums'] },
  document: { flex: 1, overflow: 'hidden' },
  pdf: { flex: 1, width: '100%' },
  error: { position: 'absolute', top: 8, left: 8, right: 8, padding: 10, borderRadius: 8 },
  footer: {
    minHeight: 52,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  footerContent: {
    minWidth: '100%',
    flexGrow: 1,
    paddingHorizontal: 8,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  control: {
    minHeight: 40,
    minWidth: 56,
    paddingHorizontal: 9,
    borderWidth: 1,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlText: { fontSize: 12, fontWeight: '700' },
});
