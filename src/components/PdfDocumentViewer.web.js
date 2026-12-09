import React, { useEffect, useState } from 'react';
import { Modal, SafeAreaView, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';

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
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(initialPage);
  useEffect(() => {
    if (visible) setPage(Math.max(1, Number(initialPage) || 1));
  }, [visible, book?.docId, initialPage]);
  if (!book) return null;

  const source = `./pdfs/${encodeURIComponent(book.filename)}#page=${Math.max(1, page)}`;
  const compact = width < 420;
  const columns = compact ? 2 : 4;
  const controlWidth = compact
    ? Math.max(136, (width - 24 - 6) / 2)
    : Math.max(100, (width - 24 - (columns - 1) * 6) / columns);
  const navigatePage = (nextPage) => {
    const safePage = Math.max(1, Math.min(book.totalPages, nextPage));
    setPage(safePage);
    onPageChange?.(safePage);
  };
  const Control = ({ label, onPress, disabled = false }) => (
    <TouchableOpacity
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={{ minHeight: 38, width: controlWidth, paddingHorizontal: 8, borderWidth: 1, borderColor: theme.border, borderRadius: 8, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.45 : 1 }}
    >
      <Text style={{ color: theme.primaryBright, fontSize: 12, fontWeight: '700' }}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, width: '100%', backgroundColor: theme.bg }}>
        <View style={{ minHeight: compact ? 42 : 46, paddingHorizontal: compact ? 6 : 8, paddingVertical: 5, flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: theme.surface }}>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={onClose}
            style={{ minHeight: 38, minWidth: 70, paddingHorizontal: 8, borderWidth: 1, borderColor: theme.border, borderRadius: 8, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ color: theme.primaryBright, fontSize: 12, fontWeight: '700' }}>‹ Back</Text>
          </TouchableOpacity>
          <Text numberOfLines={1} style={{ flex: 1, minWidth: 0, color: theme.text, fontSize: 13, fontWeight: '700' }}>{book.title}</Text>
          <Text style={{ color: theme.textMuted, fontSize: 11 }}>{page}/{book.totalPages}</Text>
        </View>
        {React.createElement('iframe', {
          title: `${book.title} PDF`,
          src: source,
          style: { flex: 1, width: '100%', minHeight: 0, border: 0, background: '#555' },
        })}
        <View style={{ flexShrink: 0, padding: 6, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: theme.surface }}>
          <Control label="‹ Prev" disabled={page <= 1} onPress={() => navigatePage(page - 1)} />
          <Control label={isRead ? '✓ Read' : 'Mark read'} onPress={onToggleRead} />
          <Control label={isBookmarked ? '★ Saved' : '☆ Save'} onPress={onToggleBookmark} />
          <Control label="Next ›" disabled={page >= book.totalPages} onPress={() => navigatePage(page + 1)} />
        </View>
      </SafeAreaView>
    </Modal>
  );
}
