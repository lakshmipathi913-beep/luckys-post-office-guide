import React, { useEffect, useState } from 'react';
import { Modal, SafeAreaView, Text, TouchableOpacity, View } from 'react-native';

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
  const [page, setPage] = useState(initialPage);
  useEffect(() => {
    if (visible) setPage(Math.max(1, Number(initialPage) || 1));
  }, [visible, book?.docId, initialPage]);
  if (!book) return null;

  const source = `./pdfs/${encodeURIComponent(book.filename)}#page=${Math.max(1, page)}`;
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
      style={{ minHeight: 40, paddingHorizontal: 10, borderWidth: 1, borderColor: theme.border, borderRadius: 8, justifyContent: 'center', opacity: disabled ? 0.45 : 1 }}
    >
      <Text style={{ color: theme.primaryBright, fontSize: 12, fontWeight: '700' }}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
        <View style={{ minHeight: 48, paddingHorizontal: 8, paddingVertical: 5, flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: theme.surface }}>
          <Control label="‹ Back" onPress={onClose} />
          <Text numberOfLines={1} style={{ flex: 1, color: theme.text, fontSize: 13, fontWeight: '700' }}>{book.title}</Text>
          <Text style={{ color: theme.textMuted, fontSize: 11 }}>{page}/{book.totalPages}</Text>
        </View>
        {React.createElement('iframe', {
          title: `${book.title} PDF`,
          src: source,
          style: { flex: 1, width: '100%', minHeight: 0, border: 0, background: '#555' },
        })}
        <View style={{ minHeight: 48, padding: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 5, backgroundColor: theme.surface }}>
          <Control label="‹ Prev" disabled={page <= 1} onPress={() => navigatePage(page - 1)} />
          <Control label={isRead ? '✓ Read' : 'Mark read'} onPress={onToggleRead} />
          <Control label={isBookmarked ? '★ Saved' : '☆ Save'} onPress={onToggleBookmark} />
          <Control label="Next ›" disabled={page >= book.totalPages} onPress={() => navigatePage(page + 1)} />
        </View>
      </SafeAreaView>
    </Modal>
  );
}
