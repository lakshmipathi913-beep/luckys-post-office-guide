import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import Pdf from 'react-native-pdf';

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
  const { width, height } = useWindowDimensions();
  const pdfRef = useRef(null);
  const [page, setPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(book?.totalPages || 1);
  const [scale, setScale] = useState(1);
  const [pageByPage, setPageByPage] = useState(true);
  const [error, setError] = useState('');
  const source = book ? { uri: `bundle-assets://${book.filename}` } : null;
  const columns = width < 600 ? 3 : 6;
  const controlWidth = Math.max(
    72,
    Math.min(150, (width - 16 - (columns - 1) * 6) / columns)
  );
  const compactHeader = width < 360 || height < 600;
  const headerHeight = compactHeader ? 42 : 48;
  const footerPaddingVertical = width < 360 ? 4 : 7;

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
      statusBarTranslucent={false}
      navigationBarTranslucent={false}
      supportedOrientations={['portrait', 'landscape']}
      presentationStyle="fullScreen"
    >
      <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
        <StatusBar barStyle="dark-content" backgroundColor={theme.bg} />
        <View
          style={[
            styles.header,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              minHeight: headerHeight,
              height: headerHeight,
              paddingHorizontal: width < 360 ? 6 : 10,
            },
          ]}
        >
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Close PDF reader"
            onPress={onClose}
            style={[styles.control, { borderColor: theme.border }]}
          >
            <Text style={[styles.controlText, { color: theme.primaryBright }]}>‹ Back</Text>
          </TouchableOpacity>
          <Text numberOfLines={1} style={[styles.title, { color: theme.text }]}>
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
              style={[styles.pdf, { backgroundColor: theme.bg }]}
              fitPolicy={0}
              minScale={0.75}
              maxScale={4}
              scale={scale}
              spacing={pageByPage ? 0 : 8}
              horizontal={pageByPage}
              enablePaging={pageByPage}
              enableAntialiasing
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

        <View
          style={[
            styles.footer,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              paddingHorizontal: 8,
              paddingVertical: footerPaddingVertical,
            },
          ]}
        >
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={isRead ? 'Page marked read' : 'Mark page read'}
            onPress={onToggleRead}
            style={[styles.control, { borderColor: theme.border, width: controlWidth }]}
          >
            <Text style={[styles.controlText, { color: theme.primaryBright }]}>{isRead ? '✓ Read' : 'Mark read'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={isBookmarked ? 'Remove page bookmark' : 'Bookmark page'}
            onPress={onToggleBookmark}
            style={[styles.control, { borderColor: theme.border, width: controlWidth }]}
          >
            <Text style={[styles.controlText, { color: theme.primaryBright }]}>{isBookmarked ? '★ Saved' : '☆ Save'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            disabled={page <= 1}
            onPress={() => goToPage(page - 1)}
            style={[styles.control, { borderColor: theme.border, width: controlWidth, opacity: page <= 1 ? 0.45 : 1 }]}
          >
            <Text style={[styles.controlText, { color: theme.primaryBright }]}>‹ Prev</Text>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => setPageByPage((v) => !v)}
            style={[styles.control, { borderColor: theme.border, width: controlWidth }]}
          >
            <Text style={[styles.controlText, { color: theme.primaryBright }]}>
              {pageByPage ? '📄 Page' : '📜 Scroll'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => setScale((value) => Math.max(0.75, value - 0.25))}
            style={[styles.control, { borderColor: theme.border, width: controlWidth }]}
          >
            <Text style={[styles.controlText, { color: theme.primaryBright }]}>− Zoom</Text>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => setScale((value) => Math.min(3, value + 0.25))}
            style={[styles.control, { borderColor: theme.border, width: controlWidth }]}
          >
            <Text style={[styles.controlText, { color: theme.primaryBright }]}>+ Zoom</Text>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            disabled={page >= totalPages}
            onPress={() => goToPage(page + 1)}
            style={[styles.control, { borderColor: theme.border, width: controlWidth, opacity: page >= totalPages ? 0.45 : 1 }]}
          >
            <Text style={[styles.controlText, { color: theme.primaryBright }]}>Next ›</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: '100%', alignSelf: 'stretch' },
  header: {
    minHeight: 48,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: { flex: 1, minWidth: 0, fontSize: 13, fontWeight: '700' },
  pageLabel: { fontSize: 11, fontVariant: ['tabular-nums'] },
  document: { flex: 1, minHeight: 0, width: '100%', alignSelf: 'stretch', overflow: 'hidden' },
  pdf: { flex: 1, width: '100%', height: '100%' },
  error: { position: 'absolute', top: 8, left: 8, right: 8, padding: 10, borderRadius: 8 },
  footer: {
    flexShrink: 0,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 7,
  },
  control: {
    minHeight: 38,
    minWidth: 0,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlText: { fontSize: 12, fontWeight: '700' },
});
