import React from 'react';
import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export function Pill({ children, active, onPress, theme, accessibilityLabel }) {
  const s = theme.scale;
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || String(children)}
      accessibilityState={{ selected: Boolean(active) }}
      onPress={onPress}
      style={[
        base.pill,
        {
          backgroundColor: active ? theme.primary : theme.surface,
          borderColor: active ? theme.primary : theme.border,
          minHeight: 40 * Math.min(s, 1.15),
        },
      ]}
    >
      <Text
        style={[
          base.pillText,
          { color: active ? '#ffffff' : theme.textMuted, fontSize: 12 * s },
        ]}
      >
        {children}
      </Text>
    </TouchableOpacity>
  );
}

export function Button({ title, onPress, secondary = false, theme, style }) {
  const s = theme.scale;
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={[
        base.button,
        {
          backgroundColor: secondary ? theme.surfaceAlt : theme.accent,
          borderWidth: secondary && theme.highContrast ? 1 : 0,
          borderColor: theme.primary,
          minHeight: 48 * Math.min(s, 1.15),
          alignSelf: secondary ? 'flex-start' : 'stretch',
        },
        style,
      ]}
    >
      <Text
        style={[
          base.buttonText,
          { color: secondary ? theme.primary : theme.accentText, fontSize: 14 * s },
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

export function Header({ eyebrow, title, detail, theme }) {
  const s = theme.scale;
  return (
    <View style={base.header}>
      <Text style={[base.eyebrow, { color: theme.primaryBright, fontSize: 10 * s }]}>
        {eyebrow.toUpperCase()}
      </Text>
      <Text style={[base.title, { color: theme.text, fontSize: 27 * s, lineHeight: 33 * s }]}>
        {title}
      </Text>
      {detail ? (
        <Text style={[base.headerDetail, { color: theme.textMuted, fontSize: 13 * s, lineHeight: 19 * s }]}>
          {detail}
        </Text>
      ) : null}
    </View>
  );
}

export function SectionTitle({ title, action, onAction, theme }) {
  const s = theme.scale;
  return (
    <View style={base.sectionTitleRow}>
      <Text style={[base.sectionTitle, { color: theme.text, fontSize: 19 * s }]}>{title}</Text>
      {action ? (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={action}
          onPress={onAction}
          style={base.actionTouch}
        >
          <Text style={[base.sectionAction, { color: theme.primaryBright, fontSize: 12 * s }]}>
            {action} →
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function SourceCard({ source, onPress, theme }) {
  const s = theme.scale;
  return (
    <TouchableOpacity
      accessibilityRole="link"
      accessibilityLabel={`Open ${source.title}`}
      onPress={onPress || (() => Linking.openURL(source.url))}
      style={[base.sourceCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
    >
      <View style={base.sourceTop}>
        <Text style={[base.sourceType, { color: theme.primaryBright, fontSize: 9 * s }]}>
          {source.type.toUpperCase()}
        </Text>
        <Text style={[base.sourceArrow, { color: theme.primaryBright, fontSize: 16 * s }]}>↗</Text>
      </View>
      <Text style={[base.sourceTitle, { color: theme.text, fontSize: 14 * s }]}>{source.title}</Text>
      <Text style={[base.sourceUrl, { color: theme.textMuted, fontSize: 11 * s }]}>
        {source.url.replace('https://www.', '').replace('https://', '')}
      </Text>
    </TouchableOpacity>
  );
}

export function StatusBadge({ label, verified = true, theme }) {
  const s = theme.scale;
  return (
    <View
      style={[
        base.badge,
        {
          backgroundColor: verified ? theme.surfaceAlt : theme.warnBg,
          borderColor: verified ? theme.border : theme.warnBorder,
        },
      ]}
    >
      <Text
        style={[
          base.badgeText,
          { color: verified ? theme.primaryBright : theme.warnText, fontSize: 10 * s },
        ]}
      >
        {verified ? '✓ ' : '⚠ '}
        {label}
      </Text>
    </View>
  );
}

export function NoticeBox({ label, text, warn = false, theme }) {
  const s = theme.scale;
  return (
    <View
      style={[
        base.notice,
        {
          backgroundColor: warn ? theme.warnBg : theme.surfaceAlt,
          borderColor: warn ? theme.warnBorder : theme.border,
          borderWidth: 1,
        },
      ]}
    >
      <Text
        style={[
          base.noticeLabel,
          { color: warn ? theme.warnText : theme.primaryBright, fontSize: 10 * s },
        ]}
      >
        {label}
      </Text>
      <Text
        style={[
          base.noticeText,
          { color: warn ? theme.warnText : theme.text, fontSize: 12 * s, lineHeight: 18 * s },
        ]}
      >
        {text}
      </Text>
    </View>
  );
}

const base = StyleSheet.create({
  pill: {
    borderWidth: 1,
    borderRadius: 99,
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 7,
    marginBottom: 7,
  },
  pillText: { fontWeight: '700' },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    marginTop: 12,
  },
  buttonText: { fontWeight: '800' },
  header: { marginTop: 6, marginBottom: 14 },
  eyebrow: { fontWeight: '900', letterSpacing: 1.2 },
  title: { fontWeight: '800', letterSpacing: -0.6, marginTop: 6 },
  headerDetail: { marginTop: 7 },
  sectionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 10,
  },
  sectionTitle: { fontWeight: '800', letterSpacing: -0.3, flex: 1 },
  actionTouch: { minHeight: 40, justifyContent: 'center', paddingLeft: 10 },
  sectionAction: { fontWeight: '700' },
  sourceCard: {
    borderWidth: 1,
    padding: 14,
    borderRadius: 15,
    marginBottom: 10,
  },
  sourceTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sourceType: { fontWeight: '900', letterSpacing: 1 },
  sourceArrow: { fontWeight: '700' },
  sourceTitle: { fontWeight: '800', marginTop: 6 },
  sourceUrl: { marginTop: 4 },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 6,
  },
  badgeText: { fontWeight: '800' },
  notice: { borderRadius: 16, padding: 15, marginTop: 12, marginBottom: 10 },
  noticeLabel: { fontWeight: '900', letterSpacing: 0.9 },
  noticeText: { marginTop: 6 },
});
