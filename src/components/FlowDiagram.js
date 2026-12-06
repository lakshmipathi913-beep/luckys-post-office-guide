import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Button, Pill } from './UiPrimitives';

export function FlowDiagram({ workflows, completedFlows, onToggleFlowComplete, theme }) {
  const [selectedId, setSelectedId] = useState(workflows[0] ? workflows[0].id : null);
  const s = theme.scale;

  const activeFlow = workflows.find((w) => w.id === selectedId) || workflows[0];
  if (!activeFlow) return null;

  const isDone = completedFlows.includes(activeFlow.id);

  return (
    <View>
      <View style={styles.selectorRow}>
        {workflows.map((wf) => (
          <Pill
            key={wf.id}
            active={wf.id === activeFlow.id}
            onPress={() => setSelectedId(wf.id)}
            theme={theme}
          >
            {wf.area}
          </Pill>
        ))}
      </View>

      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.headerRow}>
          <Text style={[styles.eyebrow, { color: theme.primaryBright, fontSize: 10 * s }]}>
            {activeFlow.area.toUpperCase()}
          </Text>
          {isDone ? (
            <Text style={[styles.doneBadge, { color: theme.primaryBright, fontSize: 10 * s }]}>
              ✓ REVIEWED
            </Text>
          ) : null}
        </View>
        <Text style={[styles.flowTitle, { color: theme.text, fontSize: 20 * s, lineHeight: 26 * s }]}>
          {activeFlow.title}
        </Text>
        <Text style={[styles.summary, { color: theme.textMuted, fontSize: 13 * s, lineHeight: 19 * s }]}>
          {activeFlow.summary}
        </Text>
        <Text style={[styles.citation, { color: theme.primaryBright, fontSize: 11 * s }]}>
          Source: {activeFlow.docCitation}
        </Text>
      </View>

      {activeFlow.steps.map((step, idx) => (
        <View key={step.num} style={styles.stepWrap}>
          <View style={styles.railCol}>
            <View style={[styles.nodeCircle, { backgroundColor: theme.primary }]}>
              <Text style={[styles.nodeNum, { fontSize: 11 * s }]}>{step.num}</Text>
            </View>
            {idx < activeFlow.steps.length - 1 ? (
              <View style={[styles.connectorLine, { backgroundColor: theme.border }]} />
            ) : (
              <View style={[styles.connectorLine, { backgroundColor: theme.dangerBorder }]} />
            )}
          </View>

          <View style={[styles.stepBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.actorTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
              {step.actor.toUpperCase()}
            </Text>
            <Text style={[styles.actionTitle, { color: theme.text, fontSize: 15 * s }]}>
              {step.action}
            </Text>
            {step.menus && step.menus.length ? (
              <View style={styles.chipRow}>
                {step.menus.map((m) => (
                  <View
                    key={m}
                    style={[styles.menuChip, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}
                  >
                    <Text style={[styles.menuText, { color: theme.primary, fontSize: 10 * s }]}>
                      {m}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}
            {step.branch ? (
              <View style={[styles.branchBox, { backgroundColor: theme.warnBg, borderColor: theme.warnBorder }]}>
                <Text style={[styles.branchLabel, { color: theme.warnText, fontSize: 10 * s }]}>
                  ◇ DECISION BRANCH
                </Text>
                <Text style={[styles.branchText, { color: theme.warnText, fontSize: 12 * s, lineHeight: 18 * s }]}>
                  {step.branch}
                </Text>
              </View>
            ) : null}
            {step.detail ? (
              <Text style={[styles.detailText, { color: theme.textMuted, fontSize: 12 * s, lineHeight: 18 * s }]}>
                {step.detail}
              </Text>
            ) : null}
          </View>
        </View>
      ))}

      <View style={[styles.stopBox, { backgroundColor: theme.dangerBg, borderColor: theme.dangerBorder }]}>
        <Text style={[styles.stopLabel, { color: theme.dangerText, fontSize: 11 * s }]}>
          ⛔ STOP & ESCALATE CHECKPOINT
        </Text>
        {activeFlow.stopEscalate.map((line, i) => (
          <Text
            key={i}
            style={[styles.stopText, { color: theme.dangerText, fontSize: 12 * s, lineHeight: 18 * s }]}
          >
            • {line}
          </Text>
        ))}
      </View>

      <Button
        title={isDone ? 'Workflow Marked Reviewed' : 'Mark Workflow Complete'}
        secondary={isDone}
        theme={theme}
        onPress={() => onToggleFlowComplete(activeFlow.id)}
      />

      <View style={styles.switchList}>
        <Text style={[styles.allHeading, { color: theme.textMuted, fontSize: 11 * s }]}>
          ALL PROCEDURAL DIAGRAMS ({workflows.length})
        </Text>
        {workflows.map((wf) => (
          <TouchableOpacity
            key={wf.id}
            accessibilityRole="button"
            onPress={() => setSelectedId(wf.id)}
            style={[
              styles.miniRow,
              {
                backgroundColor: wf.id === activeFlow.id ? theme.surfaceAlt : theme.surface,
                borderColor: wf.id === activeFlow.id ? theme.primary : theme.border,
              },
            ]}
          >
            <Text style={[styles.miniTitle, { color: theme.text, fontSize: 13 * s }]}>{wf.title}</Text>
            <Text style={[styles.miniArrow, { color: theme.primaryBright, fontSize: 14 * s }]}>
              {completedFlows.includes(wf.id) ? '✓' : '›'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  selectorRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 14 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { fontWeight: '900', letterSpacing: 1 },
  doneBadge: { fontWeight: '900' },
  flowTitle: { fontWeight: '800', marginTop: 6 },
  summary: { marginTop: 8 },
  citation: { fontWeight: '700', marginTop: 8 },
  stepWrap: { flexDirection: 'row', alignItems: 'stretch' },
  railCol: { width: 38, alignItems: 'center' },
  nodeCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeNum: { color: '#f1be72', fontWeight: '900' },
  connectorLine: { width: 2, flex: 1, marginVertical: 4 },
  stepBox: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 15,
    padding: 13,
    marginBottom: 10,
    marginLeft: 8,
  },
  actorTag: { fontWeight: '900', letterSpacing: 0.9 },
  actionTitle: { fontWeight: '800', marginTop: 4 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  menuChip: {
    borderWidth: 1,
    borderRadius: 7,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginRight: 6,
    marginBottom: 5,
  },
  menuText: { fontWeight: '800' },
  branchBox: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginTop: 6,
  },
  branchLabel: { fontWeight: '900', letterSpacing: 0.7 },
  branchText: { marginTop: 4, fontWeight: '600' },
  detailText: { marginTop: 6 },
  stopBox: {
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 14,
    marginTop: 4,
    marginBottom: 6,
  },
  stopLabel: { fontWeight: '900', letterSpacing: 0.9, marginBottom: 6 },
  stopText: { marginTop: 4, fontWeight: '600' },
  switchList: { marginTop: 18 },
  allHeading: { fontWeight: '900', letterSpacing: 1, marginBottom: 8 },
  miniRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 7,
  },
  miniTitle: { fontWeight: '700', flex: 1, paddingRight: 10 },
  miniArrow: { fontWeight: '900' },
});
