import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  Linking,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { FlowDiagram } from './src/components/FlowDiagram';
import { ActsAndManualsView, ExamStudyView } from './src/components/ActsAndExams';
import { AskManuals } from './src/components/AskManuals';
import { AdminApprovals, AuthGate } from './src/components/AuthGate';
import { ManualReader } from './src/components/ManualReader';
import { QuizDesk } from './src/components/QuizDesk';
import { StudyLibrary } from './src/components/StudyLibrary';
import {
  Button,
  Header,
  NoticeBox,
  Pill,
  SectionTitle,
  SourceCard,
  StatusBadge,
} from './src/components/UiPrimitives';
import { ACTS_AND_MANUALS } from './src/data/actsAndManuals';
import { DOCUMENT_CATALOG, OFFICIAL_SECTIONS } from './src/data/catalog';
import { CORE_EXAM_PYQS, EXAM_PYQ_BANK, EXAM_TRACKS, IP_MATERIAL_PARTS, IP_PAPER2_SPECIMENS } from './src/data/exams';
import { t } from './src/data/i18n';
import {
  DESK_LEARNING_PATHS,
  FINACLE_AND_FORMS_QUICK,
  PART1_CHAPTERS,
  PART2_APPENDICES,
} from './src/data/manualChapters';
import { CASE_SCENARIOS, CORE_RULE_QUIZZES, RULE_QUIZZES } from './src/data/practice';
import {
  DECEASED_CLAIM_MATRIX,
  SCHEMES,
  SERVICE_FEES,
  TDS_AND_NEFT_SUMMARY,
} from './src/data/schemes';
import { WORKFLOW_DIAGRAMS } from './src/data/workflows';
import { loadSavedSession, logoutAccount, verifyActiveSession } from './src/utils/authClient';
import {
  DEFAULT_PROGRESS,
  OFFLINE_BUNDLE_META,
  buildTheme,
  loadAppState,
  saveAppState,
} from './src/utils/storage';

const BASE_NAV = [
  { key: 'Home', icon: '⌂' },
  { key: 'Library', icon: '📖' },
  { key: 'Ask', icon: '🔎' },
  { key: 'Learn', icon: '▤' },
  { key: 'Scenarios', icon: '◇' },
  { key: 'Sources', icon: '↗' },
];

function toggleItem(list, id) {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

export default function App() {
  const initialState = useMemo(() => loadAppState(), []);
  const [prefs, setPrefs] = useState(initialState.prefs);
  const [progress, setProgress] = useState(initialState.progress);
  const [session, setSession] = useState(() => loadSavedSession());
  const [tab, setTab] = useState('Home');
  const [learnMode, setLearnMode] = useState('topics'); // topics | schemes | flows | manual
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [sourcesMode, setSourcesMode] = useState('catalog'); // catalog | offline | settings
  const [query, setQuery] = useState('');
  const [schemeSection, setSchemeSection] = useState('Schemes'); // Schemes | Fees | Claims | TDS & NEFT
  const [libraryTarget, setLibraryTarget] = useState(null);

  useEffect(() => {
    saveAppState({ prefs, progress });
  }, [prefs, progress]);

  useEffect(() => {
    const cur = loadSavedSession();
    if (cur) {
      verifyActiveSession(cur).then((valid) => {
        setSession(valid);
      });
    }
  }, []);

  const navItems = useMemo(
    () =>
      session?.user?.role === 'admin'
        ? [...BASE_NAV, { key: 'Admin', icon: '🛡' }]
        : BASE_NAV,
    [session]
  );

  const theme = useMemo(() => buildTheme(prefs), [prefs]);
  const copy = useMemo(() => t(prefs.lang), [prefs.lang]);
  const s = theme.scale;

  const q = query.trim().toLowerCase();

  const filteredTopics = useMemo(
    () =>
      DESK_LEARNING_PATHS.filter(
        (tp) =>
          !q ||
          [tp.title, tp.area, tp.subtitle, ...tp.steps.map((x) => `${x.title} ${x.text}`)]
            .join(' ')
            .toLowerCase()
            .includes(q)
      ),
    [q]
  );

  const filteredSchemes = useMemo(
    () =>
      SCHEMES.filter(
        (sc) =>
          !q ||
          [
            sc.code,
            sc.name,
            sc.rate,
            sc.eligibility,
            sc.withdrawalPmc,
            sc.menusAndForms,
            sc.citation,
          ]
            .join(' ')
            .toLowerCase()
            .includes(q)
      ),
    [q]
  );

  const filteredCatalog = useMemo(
    () =>
      DOCUMENT_CATALOG.filter(
        (doc) =>
          !q ||
          [doc.title, doc.docType, doc.scopeSummary, ...doc.topics]
            .join(' ')
            .toLowerCase()
            .includes(q)
      ),
    [q]
  );

  const totalTrackable =
    DESK_LEARNING_PATHS.length +
    WORKFLOW_DIAGRAMS.length +
    CASE_SCENARIOS.length +
    CORE_RULE_QUIZZES.length +
    CORE_EXAM_PYQS.length;
  const coreAnswered = Object.keys(progress.quizAnswers).filter(
    (id) => CORE_RULE_QUIZZES.some((q) => q.id === id) || CORE_EXAM_PYQS.some((q) => q.id === id)
  ).length;
  const completedCount =
    progress.completedTopics.length +
    progress.completedFlows.length +
    progress.reviewedScenarios.length +
    coreAnswered;
  const pct = Math.min(100, Math.round((completedCount / totalTrackable) * 100));

  const openUrl = (url) => Linking.openURL(url);

  const updatePrefs = (patch) => setPrefs((prev) => ({ ...prev, ...patch }));
  const updateProgress = (updater) => setProgress((prev) => updater(prev));

  const renderHome = () => (
    <View>
      <View style={[styles.hero, { backgroundColor: theme.primary }]}>
        <View style={styles.heroTop}>
          <Text style={[styles.heroEyebrow, { fontSize: 10 * s }]}>{copy.home.eyebrow}</Text>
          <Text style={[styles.heroMark, { fontSize: 11 * s }]}>30.06.2026</Text>
        </View>
        <Text style={[styles.heroTitle, { fontSize: 28 * s, lineHeight: 34 * s }]}>
          {copy.home.heroTitle}
        </Text>
        <Text style={[styles.heroBody, { fontSize: 14 * s, lineHeight: 21 * s }]}>
          {copy.home.heroBody}
        </Text>
        <Button
          title={copy.home.ctaLibrary || 'Open Study Library'}
          theme={theme}
          onPress={() => setTab('Library')}
        />
        <Button
          title={copy.home.ctaAsk || 'Ask the Manuals (Citations)'}
          secondary
          theme={theme}
          onPress={() => setTab('Ask')}
          style={{ alignSelf: 'stretch' }}
        />
        <Button
          title={copy.home.ctaLearn}
          secondary
          theme={theme}
          onPress={() => {
            setTab('Learn');
            setLearnMode('acts');
          }}
          style={{ alignSelf: 'stretch' }}
        />
        <Button
          title={copy.home.ctaExams}
          secondary
          theme={theme}
          onPress={() => {
            setTab('Learn');
            setLearnMode('exams');
          }}
          style={{ alignSelf: 'stretch' }}
        />
      </View>

      <View
        style={[
          styles.labelCard,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Image
          source={require('./assets/app-label.jpg')}
          style={styles.labelImage}
          resizeMode="contain"
          accessible
          accessibilityLabel="Lucky's Post Office Guide application label: Know the rule. Serve with confidence. Savings Schemes, PLI, RPLI."
        />
      </View>

      <View style={[styles.statsRow, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        {[
          { label: copy.home.statModules, value: String(PART1_CHAPTERS.length) },
          { label: copy.home.statActs, value: String(ACTS_AND_MANUALS.length) },
          { label: copy.home.statExams, value: '38' },
          { label: copy.home.statCompleted, value: `${pct}%` },
        ].map((item, idx) => (
          <View
            key={item.label}
            style={[
              styles.stat,
              idx === 3 && { borderRightWidth: 0 },
              { borderColor: theme.border },
            ]}
          >
            <Text style={[styles.statValue, { color: theme.primary, fontSize: 20 * s }]}>
              {item.value}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textMuted, fontSize: 8 * s }]}>
              {item.label}
            </Text>
          </View>
        ))}
      </View>

      <SectionTitle
        title="Desk Learning Paths"
        action="All modules"
        onAction={() => {
          setTab('Learn');
          setLearnMode('topics');
        }}
        theme={theme}
      />

      {DESK_LEARNING_PATHS.map((topic) => (
        <TouchableOpacity
          key={topic.id}
          accessibilityRole="button"
          accessibilityLabel={`Open ${topic.title}`}
          onPress={() => {
            setSelectedTopic(topic);
            setLearnMode('topics');
            setTab('Learn');
          }}
          style={[styles.topicCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <View style={[styles.iconBox, { backgroundColor: topic.tint }]}>
            <Text style={[styles.iconText, { fontSize: 21 * s }]}>{topic.icon}</Text>
          </View>
          <View style={styles.topicCopy}>
            <View style={styles.rowBetween}>
              <Text style={[styles.topicArea, { color: theme.primaryBright, fontSize: 9 * s }]}>
                {topic.area.toUpperCase()}
              </Text>
              {progress.completedTopics.includes(topic.id) ? (
                <Text style={[styles.doneBadge, { color: theme.primaryBright, fontSize: 9 * s }]}>
                  ✓ COMPLETED
                </Text>
              ) : null}
            </View>
            <Text style={[styles.topicTitle, { color: theme.text, fontSize: 15 * s }]}>
              {topic.title}
            </Text>
            <Text style={[styles.topicSubtitle, { color: theme.textMuted, fontSize: 12 * s, lineHeight: 17 * s }]}>
              {topic.subtitle}
            </Text>
          </View>
          <Text style={[styles.chevron, { color: theme.textMuted, fontSize: 24 * s }]}>›</Text>
        </TouchableOpacity>
      ))}

      <SectionTitle
        title="Quick Official Sources"
        action="Full catalog"
        onAction={() => {
          setTab('Sources');
          setSourcesMode('catalog');
        }}
        theme={theme}
      />
      {OFFICIAL_SECTIONS.slice(0, 3).map((src) => (
        <SourceCard key={src.id} source={src} onPress={() => openUrl(src.url)} theme={theme} />
      ))}

      <NoticeBox
        label={copy.home.disclaimerLabel}
        text={copy.home.disclaimerText}
        theme={theme}
      />
    </View>
  );

  const renderLearn = () => {
    if (selectedTopic && learnMode === 'topics') {
      const done = progress.completedTopics.includes(selectedTopic.id);
      return (
        <View>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Back to Desk Paths"
            onPress={() => setSelectedTopic(null)}
            style={styles.back}
          >
            <Text style={[styles.backText, { color: theme.primaryBright, fontSize: 11 * s }]}>
              ← BACK TO DESK PATHS
            </Text>
          </TouchableOpacity>

          <View style={[styles.detailBanner, { backgroundColor: selectedTopic.tint }]}>
            <Text style={[styles.detailIcon, { fontSize: 28 * s }]}>{selectedTopic.icon}</Text>
            <Text style={[styles.topicArea, { color: theme.primaryBright, fontSize: 10 * s }]}>
              {selectedTopic.area.toUpperCase()}
            </Text>
            <Text style={[styles.detailTitle, { color: theme.text, fontSize: 23 * s }]}>
              {selectedTopic.title}
            </Text>
          </View>

          <SectionTitle title="Step-by-step operational guide" theme={theme} />
          {selectedTopic.steps.map((step, i) => (
            <View
              key={step.title}
              style={[styles.step, { backgroundColor: theme.surface, borderColor: theme.border }]}
            >
              <View style={[styles.stepNumber, { backgroundColor: theme.surfaceAlt }]}>
                <Text style={[styles.stepNumberText, { color: theme.primaryBright, fontSize: 11 * s }]}>
                  0{i + 1}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.stepTitle, { color: theme.text, fontSize: 14 * s }]}>
                  {step.title}
                </Text>
                <Text style={[styles.stepText, { color: theme.textMuted, fontSize: 12 * s, lineHeight: 18 * s }]}>
                  {step.text}
                </Text>
              </View>
            </View>
          ))}

          <SectionTitle title="Cited Official Source" theme={theme} />
          <SourceCard
            source={{
              title: selectedTopic.sourceTitle,
              type: 'POSB CBS Manual-2026',
              url: selectedTopic.url,
            }}
            onPress={() => openUrl(selectedTopic.url)}
            theme={theme}
          />

          <Button
            title={done ? 'Completed ✓ (Tap to Unmark)' : 'Mark Path Complete'}
            secondary={done}
            theme={theme}
            onPress={() =>
              updateProgress((prev) => ({
                ...prev,
                completedTopics: toggleItem(prev.completedTopics, selectedTopic.id),
              }))
            }
          />
        </View>
      );
    }

    return (
      <View>
        <Header
          eyebrow={copy.learn.eyebrow}
          title={copy.learn.title}
          detail={copy.learn.detail}
          theme={theme}
        />

        <View style={styles.pillRow}>
          {[
            { id: 'topics', label: copy.learn.subTabs.topics },
            { id: 'schemes', label: copy.learn.subTabs.schemes },
            { id: 'flows', label: copy.learn.subTabs.flows },
            { id: 'manual', label: copy.learn.subTabs.manual },
            { id: 'acts', label: copy.learn.subTabs.acts },
            { id: 'exams', label: copy.learn.subTabs.exams },
          ].map((m) => (
            <Pill
              key={m.id}
              active={learnMode === m.id}
              onPress={() => {
                setLearnMode(m.id);
                setSelectedTopic(null);
              }}
              theme={theme}
            >
              {m.label}
            </Pill>
          ))}
        </View>

        {learnMode !== 'flows' ? (
          <TextInput
            accessibilityLabel="Search rules, forms, and Finacle menus"
            value={query}
            onChangeText={setQuery}
            placeholder={copy.learn.searchPlaceholder}
            placeholderTextColor={theme.textMuted}
            style={[
              styles.search,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                color: theme.text,
                fontSize: 13 * s,
              },
            ]}
          />
        ) : null}

        {learnMode === 'topics' ? (
          <View>
            {filteredTopics.map((topic) => (
              <TouchableOpacity
                key={topic.id}
                accessibilityRole="button"
                accessibilityLabel={`Open ${topic.title}`}
                onPress={() => setSelectedTopic(topic)}
                style={[styles.topicCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
              >
                <View style={[styles.iconBox, { backgroundColor: topic.tint }]}>
                  <Text style={[styles.iconText, { fontSize: 21 * s }]}>{topic.icon}</Text>
                </View>
                <View style={styles.topicCopy}>
                  <View style={styles.rowBetween}>
                    <Text style={[styles.topicArea, { color: theme.primaryBright, fontSize: 9 * s }]}>
                      {topic.area.toUpperCase()}
                    </Text>
                    {progress.completedTopics.includes(topic.id) ? (
                      <Text style={[styles.doneBadge, { color: theme.primaryBright, fontSize: 9 * s }]}>
                        ✓ COMPLETED
                      </Text>
                    ) : null}
                  </View>
                  <Text style={[styles.topicTitle, { color: theme.text, fontSize: 15 * s }]}>
                    {topic.title}
                  </Text>
                  <Text style={[styles.topicSubtitle, { color: theme.textMuted, fontSize: 12 * s, lineHeight: 17 * s }]}>
                    {topic.subtitle}
                  </Text>
                </View>
                <Text style={[styles.chevron, { color: theme.textMuted, fontSize: 24 * s }]}>›</Text>
              </TouchableOpacity>
            ))}
            {filteredTopics.length === 0 ? (
              <Text style={[styles.emptyText, { color: theme.textMuted, fontSize: 13 * s }]}>
                No desk learning path matched that search.
              </Text>
            ) : null}
          </View>
        ) : null}

        {learnMode === 'schemes' ? (
          <View>
            <View style={styles.pillRow}>
              {['Schemes', 'Service Fees', 'Deceased Claims', 'TDS & NEFT'].map((sec) => (
                <Pill
                  key={sec}
                  active={schemeSection === sec}
                  onPress={() => setSchemeSection(sec)}
                  theme={theme}
                >
                  {sec}
                </Pill>
              ))}
            </View>

            {schemeSection === 'Schemes' ? (
              <View>
                {filteredSchemes.map((sc) => (
                  <View
                    key={sc.id}
                    style={[styles.schemeCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
                  >
                    <View style={styles.rowBetween}>
                      <Text style={[styles.topicArea, { color: theme.primaryBright, fontSize: 10 * s }]}>
                        {sc.code.toUpperCase()}
                      </Text>
                      <StatusBadge
                        label={sc.reviewStatus}
                        verified={sc.reviewStatus === 'Reviewed & Ingested'}
                        theme={theme}
                      />
                    </View>
                    <Text style={[styles.schemeTitle, { color: theme.text, fontSize: 16 * s }]}>
                      {sc.name}
                    </Text>
                    <Text style={[styles.schemeRate, { color: theme.primaryBright, fontSize: 13 * s }]}>
                      {sc.rate}
                    </Text>
                    <Text style={[styles.schemeLine, { color: theme.textMuted, fontSize: 12 * s, lineHeight: 17 * s }]}>
                      <Text style={{ fontWeight: '800', color: theme.text }}>Compounding/Payout: </Text>
                      {sc.compounding}
                    </Text>
                    <Text style={[styles.schemeLine, { color: theme.textMuted, fontSize: 12 * s, lineHeight: 17 * s }]}>
                      <Text style={{ fontWeight: '800', color: theme.text }}>Limits: </Text>
                      Min {sc.minDeposit} · Max {sc.maxDeposit}
                    </Text>
                    <Text style={[styles.schemeLine, { color: theme.textMuted, fontSize: 12 * s, lineHeight: 17 * s }]}>
                      <Text style={{ fontWeight: '800', color: theme.text }}>Tenure & Eligibility: </Text>
                      {sc.tenure}. {sc.eligibility}
                    </Text>
                    <Text style={[styles.schemeLine, { color: theme.textMuted, fontSize: 12 * s, lineHeight: 17 * s }]}>
                      <Text style={{ fontWeight: '800', color: theme.text }}>Loan / PMC / Withdrawal: </Text>
                      {sc.withdrawalPmc}
                    </Text>
                    <Text style={[styles.schemeLine, { color: theme.textMuted, fontSize: 12 * s, lineHeight: 17 * s }]}>
                      <Text style={{ fontWeight: '800', color: theme.text }}>Tax & TDS: </Text>
                      {sc.taxTds}
                    </Text>
                    <Text style={[styles.schemeLine, { color: theme.primaryBright, fontSize: 11 * s, lineHeight: 16 * s }]}>
                      {sc.menusAndForms}
                    </Text>
                    <Text style={[styles.citationSmall, { color: theme.textMuted, fontSize: 11 * s }]}>
                      Citation: {sc.citation}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}

            {schemeSection === 'Service Fees' ? (
              <View>
                {SERVICE_FEES.map((row) => (
                  <View
                    key={row.item}
                    style={[styles.schemeCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
                  >
                    <Text style={[styles.schemeTitle, { color: theme.text, fontSize: 14 * s }]}>
                      {row.item}
                    </Text>
                    <Text style={[styles.schemeRate, { color: theme.primaryBright, fontSize: 13 * s }]}>
                      {row.fee}
                    </Text>
                    <Text style={[styles.schemeLine, { color: theme.textMuted, fontSize: 12 * s }]}>
                      Finacle / Rule: {row.code} · {row.citation}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}

            {schemeSection === 'Deceased Claims' ? (
              <View>
                {DECEASED_CLAIM_MATRIX.map((row) => (
                  <View
                    key={row.category}
                    style={[styles.schemeCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
                  >
                    <Text style={[styles.schemeTitle, { color: theme.text, fontSize: 15 * s }]}>
                      {row.category}
                    </Text>
                    <Text style={[styles.schemeRate, { color: theme.primaryBright, fontSize: 12 * s }]}>
                      Power/Cap: {row.limit} · SLA: {row.timeline}
                    </Text>
                    <Text style={[styles.schemeLine, { color: theme.textMuted, fontSize: 12 * s, lineHeight: 17 * s }]}>
                      {row.docs}
                    </Text>
                    <Text style={[styles.citationSmall, { color: theme.primaryBright, fontSize: 11 * s }]}>
                      {row.citation}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}

            {schemeSection === 'TDS & NEFT' ? (
              <View>
                {TDS_AND_NEFT_SUMMARY.map((row) => (
                  <View
                    key={row.title}
                    style={[styles.schemeCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
                  >
                    <Text style={[styles.schemeTitle, { color: theme.text, fontSize: 15 * s }]}>
                      {row.title}
                    </Text>
                    <Text style={[styles.schemeLine, { color: theme.textMuted, fontSize: 12 * s, lineHeight: 18 * s }]}>
                      {row.rule}
                    </Text>
                    <Text style={[styles.citationSmall, { color: theme.primaryBright, fontSize: 11 * s }]}>
                      {row.citation}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        ) : null}

        {learnMode === 'flows' ? (
          <FlowDiagram
            workflows={WORKFLOW_DIAGRAMS}
            completedFlows={progress.completedFlows}
            onToggleFlowComplete={(id) =>
              updateProgress((prev) => ({
                ...prev,
                completedFlows: toggleItem(prev.completedFlows, id),
              }))
            }
            theme={theme}
          />
        ) : null}

        {learnMode === 'manual' ? (
          <ManualReader
            chapters={PART1_CHAPTERS}
            appendices={PART2_APPENDICES}
            finacleQuick={FINACLE_AND_FORMS_QUICK}
            query={query}
            completedChapters={progress.completedChapters}
            bookmarks={progress.bookmarks}
            onToggleChapterComplete={(id) =>
              updateProgress((prev) => ({
                ...prev,
                completedChapters: toggleItem(prev.completedChapters, id),
              }))
            }
            onToggleBookmark={(id) =>
              updateProgress((prev) => ({
                ...prev,
                bookmarks: toggleItem(prev.bookmarks, id),
              }))
            }
            theme={theme}
          />
        ) : null}

        {learnMode === 'acts' ? (
          <ActsAndManualsView
            query={query}
            lang={prefs.lang}
            bookmarks={progress.bookmarks}
            onToggleBookmark={(id) =>
              updateProgress((prev) => ({
                ...prev,
                bookmarks: toggleItem(prev.bookmarks, id),
              }))
            }
            theme={theme}
          />
        ) : null}

        {learnMode === 'exams' ? (
          <ExamStudyView
            query={query}
            lang={prefs.lang}
            onOpenPyqs={() => setTab('Scenarios')}
            theme={theme}
          />
        ) : null}
      </View>
    );
  };

  const renderLibrary = () => (
    <View>
      <Header
        eyebrow={copy.library?.eyebrow || 'STUDY LIBRARY'}
        title={copy.library?.title || 'Study Library'}
        detail={copy.library?.detail}
        theme={theme}
      />
      <StudyLibrary
        lang={prefs.lang}
        copy={copy}
        targetLocation={libraryTarget}
        completedLibraryChunks={progress.completedLibraryChunks || []}
        libraryBookmarks={progress.libraryBookmarks || []}
        fontScale={prefs.fontScale}
        onSetFontScale={(fs) => updatePrefs({ fontScale: fs })}
        onToggleChunkComplete={(id) =>
          updateProgress((prev) => ({
            ...prev,
            completedLibraryChunks: toggleItem(prev.completedLibraryChunks || [], id),
          }))
        }
        onToggleBookmark={(id) =>
          updateProgress((prev) => ({
            ...prev,
            libraryBookmarks: toggleItem(prev.libraryBookmarks || [], id),
          }))
        }
        theme={theme}
      />
    </View>
  );

  const renderAsk = () => (
    <View>
      <Header
        eyebrow={copy.ask?.eyebrow || 'SOURCE-GROUNDED RAG'}
        title={copy.ask?.title || 'Ask the Manuals'}
        detail={copy.ask?.detail}
        theme={theme}
      />
      <AskManuals
        copy={copy}
        lang={prefs.lang}
        backendUrl={prefs.ragBackendUrl || ''}
        askHistory={progress.askHistory || []}
        onChangeBackendUrl={(url) => updatePrefs({ ragBackendUrl: url })}
        onSaveHistory={(qStr) =>
          updateProgress((prev) => {
            const old = prev.askHistory || [];
            return { ...prev, askHistory: [qStr, ...old.filter((x) => x !== qStr)].slice(0, 10) };
          })
        }
        onClearHistory={() => updateProgress((prev) => ({ ...prev, askHistory: [] }))}
        onOpenSourcePage={(docId, chunkIndex) => {
          setLibraryTarget({ docId, chunkIndex: chunkIndex || 1, nonce: Date.now() });
          setTab('Library');
        }}
        theme={theme}
      />
    </View>
  );

  const renderScenarios = () => (
    <View>
      <Header
        eyebrow={copy.scenarios.eyebrow}
        title={copy.scenarios.title}
        detail={copy.scenarios.detail}
        theme={theme}
      />
      <QuizDesk
        scenarios={CASE_SCENARIOS}
        quizzes={RULE_QUIZZES}
        pyqs={EXAM_PYQ_BANK}
        paper2Specimens={IP_PAPER2_SPECIMENS}
        lang={prefs.lang}
        subTabLabels={copy.scenarios.subTabs}
        reviewedScenarios={progress.reviewedScenarios}
        quizAnswers={progress.quizAnswers}
        onMarkScenarioReviewed={(id) =>
          updateProgress((prev) => ({
            ...prev,
            reviewedScenarios: prev.reviewedScenarios.includes(id)
              ? prev.reviewedScenarios
              : [...prev.reviewedScenarios, id],
          }))
        }
        onSelectQuizAnswer={(quizId, selectedIndex, correct) =>
          updateProgress((prev) => ({
            ...prev,
            quizAnswers: { ...prev.quizAnswers, [quizId]: { selectedIndex, correct } },
          }))
        }
        onResetQuizzes={() =>
          updateProgress((prev) => ({
            ...prev,
            quizAnswers: {},
          }))
        }
        theme={theme}
      />
    </View>
  );

  const renderSources = () => (
    <View>
      <Header
        eyebrow={copy.sources.eyebrow}
        title={copy.sources.title}
        detail={copy.sources.detail}
        theme={theme}
      />

      <View style={styles.pillRow}>
        {[
          { id: 'catalog', label: copy.sources.subTabs.catalog },
          { id: 'offline', label: copy.sources.subTabs.offline },
          { id: 'settings', label: copy.sources.subTabs.settings },
        ].map((m) => (
          <Pill
            key={m.id}
            active={sourcesMode === m.id}
            onPress={() => setSourcesMode(m.id)}
            theme={theme}
          >
            {m.label}
          </Pill>
        ))}
      </View>

      {sourcesMode === 'catalog' ? (
        <View>
          <TextInput
            accessibilityLabel="Filter official documents and circulars"
            value={query}
            onChangeText={setQuery}
            placeholder="Filter catalog (Manual, GSPR, SB Orders, PLI, SCWF, CEPT)…"
            placeholderTextColor={theme.textMuted}
            style={[
              styles.search,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                color: theme.text,
                fontSize: 13 * s,
              },
            ]}
          />

          <SectionTitle title="Ingested & Indexed Official Sources" theme={theme} />
          {filteredCatalog.map((doc) => (
            <TouchableOpacity
              key={doc.id}
              accessibilityRole="link"
              accessibilityLabel={`Open ${doc.title}`}
              onPress={() => openUrl(doc.url)}
              style={[styles.schemeCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
            >
              <View style={styles.rowBetween}>
                <Text style={[styles.topicArea, { color: theme.primaryBright, fontSize: 9 * s }]}>
                  {doc.docType.toUpperCase()}
                </Text>
                <Text style={[styles.topicArea, { color: theme.primaryBright, fontSize: 14 * s }]}>
                  ↗
                </Text>
              </View>
              <Text style={[styles.schemeTitle, { color: theme.text, fontSize: 15 * s }]}>
                {doc.title}
              </Text>
              <StatusBadge label={doc.reviewStatus} verified={doc.verified} theme={theme} />
              <Text style={[styles.schemeLine, { color: theme.textMuted, fontSize: 11 * s }]}>
                Version / Effective: {doc.versionDate} ({doc.effectiveRef})
              </Text>
              <Text style={[styles.schemeLine, { color: theme.text, fontSize: 12 * s, lineHeight: 17 * s }]}>
                {doc.scopeSummary}
              </Text>
              <Text style={[styles.citationSmall, { color: theme.primaryBright, fontSize: 11 * s }]}>
                {doc.url}
              </Text>
            </TouchableOpacity>
          ))}

          <SectionTitle title="Official India Post Portals" theme={theme} />
          {OFFICIAL_SECTIONS.map((src) => (
            <SourceCard key={src.id} source={src} onPress={() => openUrl(src.url)} theme={theme} />
          ))}
        </View>
      ) : null}

      {sourcesMode === 'offline' ? (
        <View>
          <View style={[styles.schemeCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.topicArea, { color: theme.primaryBright, fontSize: 10 * s }]}>
              OFFLINE MANUAL BUNDLE STATUS
            </Text>
            <Text style={[styles.schemeTitle, { color: theme.text, fontSize: 18 * s, marginTop: 6 }]}>
              {OFFLINE_BUNDLE_META.manualTitle}
            </Text>
            <StatusBadge label="Available Offline in App Bundle" verified theme={theme} />
            <Text style={[styles.schemeLine, { color: theme.textMuted, fontSize: 12 * s, lineHeight: 18 * s }]}>
              • Document Currency: Corrected up to {OFFLINE_BUNDLE_META.correctedUpTo}
            </Text>
            <Text style={[styles.schemeLine, { color: theme.textMuted, fontSize: 12 * s, lineHeight: 18 * s }]}>
              • Issuing Authority: {OFFLINE_BUNDLE_META.circulationOrder}
            </Text>
            <Text style={[styles.schemeLine, { color: theme.textMuted, fontSize: 12 * s, lineHeight: 18 * s }]}>
              • Last Ingest / Build Date: {OFFLINE_BUNDLE_META.lastIngestedDate}
            </Text>
            <Text style={[styles.schemeLine, { color: theme.textMuted, fontSize: 12 * s, lineHeight: 18 * s }]}>
              • Last Sync Check: {progress.lastSyncCheck} ({initialState.persistedBackend})
            </Text>
            <Text style={[styles.schemeLine, { color: theme.text, fontSize: 12 * s, lineHeight: 18 * s }]}>
              • Coverage: {OFFLINE_BUNDLE_META.ingestedParts}, {ACTS_AND_MANUALS.length} Acts/Manual volumes, {IP_MATERIAL_PARTS.length} IP Study Parts (38 chapters), {EXAM_TRACKS.length} LDCE exam tracks, 8 workflow diagrams, {SCHEMES.length} schemes, 9 case scenarios, {RULE_QUIZZES.length} POSB quizzes & {EXAM_PYQ_BANK.length} PYQs.
            </Text>
            <Button
              title="Open indiapost.gov.in to Check New SB Orders"
              theme={theme}
              onPress={() => {
                updateProgress((prev) => ({
                  ...prev,
                  lastSyncCheck: new Date().toISOString().slice(0, 10),
                }));
                openUrl('https://www.indiapost.gov.in/documents/ordersandnotices');
              }}
            />
          </View>

          <NoticeBox
            label="WHY SOME EXTERNAL DOCS SHOW 'NEEDS SUBJECT-MATTER REVIEW'"
            text="Only POSB (CBS) Manual-2026 Part-I & Part-II were attached as full official PDFs in this build. External 2026 circulars (SB Orders 11/2026 & 14/2026), Post Office Rules 2024 mail tariffs, and PLI/RPLI bonus circulars remain flagged for manual review via official www.indiapost.gov.in links."
            warn
            theme={theme}
          />

          <Button
            title="Reset Local Study Progress"
            secondary
            theme={theme}
            onPress={() => setProgress({ ...DEFAULT_PROGRESS })}
          />
        </View>
      ) : null}

      {sourcesMode === 'settings' ? (
        <View>
          <View style={[styles.schemeCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.topicArea, { color: theme.primaryBright, fontSize: 10 * s }]}>
              TEXT SIZE SCALING
            </Text>
            <Text style={[styles.schemeTitle, { color: theme.text, fontSize: 16 * s, marginBottom: 8 }]}>
              Reading Comfort
            </Text>
            <View style={styles.pillRow}>
              {[
                { id: 'normal', label: 'Normal (100%)' },
                { id: 'large', label: 'Large (112%)' },
                { id: 'xlarge', label: 'Extra Large (124%)' },
              ].map((opt) => (
                <Pill
                  key={opt.id}
                  active={prefs.fontScale === opt.id}
                  onPress={() => updatePrefs({ fontScale: opt.id })}
                  theme={theme}
                >
                  {opt.label}
                </Pill>
              ))}
            </View>
          </View>

          <View style={[styles.schemeCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.topicArea, { color: theme.primaryBright, fontSize: 10 * s }]}>
              DISPLAY CONTRAST
            </Text>
            <Text style={[styles.schemeTitle, { color: theme.text, fontSize: 16 * s, marginBottom: 8 }]}>
              High-Contrast Mode
            </Text>
            <View style={styles.pillRow}>
              <Pill
                active={!prefs.highContrast}
                onPress={() => updatePrefs({ highContrast: false })}
                theme={theme}
              >
                Editorial Warm Paper
              </Pill>
              <Pill
                active={prefs.highContrast}
                onPress={() => updatePrefs({ highContrast: true })}
                theme={theme}
              >
                High Contrast
              </Pill>
            </View>
          </View>

          <View style={[styles.schemeCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.topicArea, { color: theme.primaryBright, fontSize: 10 * s }]}>
              INTERFACE &amp; STUDY LANGUAGE
            </Text>
            <Text style={[styles.schemeTitle, { color: theme.text, fontSize: 16 * s, marginBottom: 8 }]}>
              {copy.sources.langHeading}
            </Text>
            <View style={styles.pillRow}>
              <Pill
                active={prefs.lang === 'en'}
                onPress={() => updatePrefs({ lang: 'en' })}
                theme={theme}
              >
                {copy.sources.langOptions.en}
              </Pill>
              <Pill
                active={prefs.lang === 'te'}
                onPress={() => updatePrefs({ lang: 'te' })}
                theme={theme}
              >
                {copy.sources.langOptions.te}
              </Pill>
            </View>
            <NoticeBox
              label="BILINGUAL LANGUAGE STATUS"
              text={copy.sources.teNotice}
              warn={prefs.lang === 'te'}
              theme={theme}
            />
          </View>
        </View>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={theme.bg}
      />

      <View
        style={[
          styles.topBar,
          { backgroundColor: theme.bg, borderBottomColor: theme.border },
        ]}
      >
        <View style={[styles.brandIcon, { backgroundColor: theme.primary }]}>
          <Text style={styles.brandIconText}>✳</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.brand, { color: theme.primary, fontSize: 11 * Math.min(s, 1.1) }]}>
            {copy.brandTitle}
          </Text>
          <Text style={[styles.brandSub, { color: theme.textMuted, fontSize: 9 * Math.min(s, 1.1) }]}>
            {copy.brandSub}
          </Text>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`Toggle English and Telugu language. Current language: ${prefs.lang.toUpperCase()}`}
          onPress={() => updatePrefs({ lang: prefs.lang === 'en' ? 'te' : 'en' })}
          style={[styles.langBtn, { borderColor: theme.border, backgroundColor: theme.surface }]}
        >
          <Text style={[styles.topRight, { color: theme.primary, fontSize: 11 * Math.min(s, 1.1) }]}>
            {copy.langToggleLabel}
          </Text>
        </TouchableOpacity>
        {session ? (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Sign out"
            onPress={async () => {
              await logoutAccount(session);
              setSession(null);
              setTab('Home');
            }}
            style={[styles.langBtn, { borderColor: theme.border, backgroundColor: theme.surfaceAlt, marginLeft: 6 }]}
          >
            <Text style={[styles.topRight, { color: theme.primaryBright, fontSize: 10 * Math.min(s, 1.1) }]}>
              @{session.user.username} · Out
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          Platform.OS === 'web' && styles.webContent,
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {!session ? (
          <AuthGate
            backendUrl={prefs.ragBackendUrl || ''}
            lang={prefs.lang}
            onChangeBackendUrl={(url) => updatePrefs({ ragBackendUrl: url })}
            onAuthenticated={(sess) => {
              setSession(sess);
              setTab(sess?.user?.role === 'admin' ? 'Admin' : 'Home');
            }}
            theme={theme}
          />
        ) : tab === 'Home' ? (
          renderHome()
        ) : tab === 'Library' ? (
          renderLibrary()
        ) : tab === 'Ask' ? (
          renderAsk()
        ) : tab === 'Learn' ? (
          renderLearn()
        ) : tab === 'Scenarios' ? (
          renderScenarios()
        ) : tab === 'Admin' && session.user.role === 'admin' ? (
          <AdminApprovals session={session} theme={theme} />
        ) : (
          renderSources()
        )}
      </ScrollView>

      {session ? (
        <View
          style={[
            styles.nav,
            { backgroundColor: theme.surface, borderTopColor: theme.border },
          ]}
        >
          {navItems.map((item) => {
          const selected = tab === item.key;
          return (
            <TouchableOpacity
              key={item.key}
              accessibilityRole="button"
              accessibilityLabel={copy.tabs[item.key]}
              accessibilityState={{ selected }}
              onPress={() => {
                setTab(item.key);
                if (item.key !== 'Learn') setSelectedTopic(null);
              }}
              style={styles.navItem}
            >
              <Text
                style={[
                  styles.navIcon,
                  { color: selected ? theme.primaryBright : theme.textMuted, fontSize: 18 },
                ]}
              >
                {item.icon}
              </Text>
              <Text
                style={[
                  styles.navText,
                  {
                    color: selected ? theme.primaryBright : theme.textMuted,
                    fontWeight: selected ? '900' : '700',
                    fontSize: 10,
                  },
                ]}
              >
                {copy.tabs[item.key]}
              </Text>
            </TouchableOpacity>
          );
        })}
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? 3 : 0,
  },
  topBar: {
    minHeight: 64,
    paddingHorizontal: 18,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  brandIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  brandIconText: { color: '#f1be72', fontSize: 21 },
  brand: { fontWeight: '900', letterSpacing: 1.0 },
  brandSub: { letterSpacing: 0.7, marginTop: 2 },
  langBtn: {
    minHeight: 38,
    paddingHorizontal: 10,
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 10,
  },
  topRight: { fontWeight: '800' },
  content: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 32 },
  webContent: { maxWidth: 920, width: '100%', alignSelf: 'center' },
  hero: { padding: 22, borderRadius: 22, marginBottom: 14 },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heroEyebrow: { color: '#b8d4c7', fontWeight: '800', letterSpacing: 1.1, flex: 1, paddingRight: 8 },
  heroMark: {
    color: '#f1be72',
    borderWidth: 1,
    borderColor: '#849c8f',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 9,
    fontWeight: '900',
  },
  heroTitle: { color: '#fffaf0', fontWeight: '800', marginTop: 18, letterSpacing: -0.6 },
  heroBody: { color: '#d0ded6', marginTop: 10, marginBottom: 8 },
  labelCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 10,
    marginBottom: 14,
    alignItems: 'center',
  },
  labelImage: {
    width: '100%',
    maxWidth: 340,
    aspectRatio: 682 / 1024,
    borderRadius: 12,
  },
  statsRow: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 16,
    marginBottom: 22,
    paddingVertical: 14,
  },
  stat: { flex: 1, alignItems: 'center', borderRightWidth: 1, paddingHorizontal: 4 },
  statValue: { fontWeight: '800' },
  statLabel: { letterSpacing: 0.6, marginTop: 4, textAlign: 'center', fontWeight: '700' },
  topicCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
    marginBottom: 10,
    minHeight: 92,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconText: { color: '#244739', fontWeight: '700' },
  topicCopy: { flex: 1 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' },
  topicArea: { fontWeight: '900', letterSpacing: 0.9 },
  doneBadge: { fontWeight: '900' },
  topicTitle: { fontWeight: '800', marginTop: 4 },
  topicSubtitle: { marginTop: 4, paddingRight: 4 },
  chevron: { paddingLeft: 8 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 },
  search: {
    borderWidth: 1,
    borderRadius: 12,
    minHeight: 48,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  back: { paddingVertical: 10, marginBottom: 6 },
  backText: { fontWeight: '900', letterSpacing: 1 },
  detailBanner: { padding: 18, borderRadius: 18, marginBottom: 18 },
  detailIcon: { color: '#264d3c', marginBottom: 8 },
  detailTitle: { fontWeight: '800', marginTop: 6 },
  step: {
    flexDirection: 'row',
    marginBottom: 10,
    padding: 14,
    borderRadius: 15,
    borderWidth: 1,
  },
  stepNumber: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
  },
  stepNumberText: { fontWeight: '900' },
  stepTitle: { fontWeight: '800' },
  stepText: { marginTop: 5 },
  schemeCard: { borderWidth: 1, borderRadius: 16, padding: 14, marginBottom: 10 },
  schemeTitle: { fontWeight: '800', marginTop: 5 },
  schemeRate: { fontWeight: '800', marginTop: 4, marginBottom: 6 },
  schemeLine: { marginTop: 4 },
  citationSmall: { marginTop: 7, fontWeight: '700' },
  emptyText: { paddingVertical: 20, textAlign: 'center' },
  nav: {
    height: 66,
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingBottom: Platform.OS === 'android' ? 4 : 0,
  },
  navItem: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  navIcon: {},
  navText: { marginTop: 2 },
});
