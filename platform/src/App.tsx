import React, { useEffect, useMemo, useState } from 'react';
import type { ReferenceTableEntry } from './types/curriculum';
import { COURSE_MODULES } from './data/modules';
import { ORIGINAL_GLOSSARY } from './data/glossary-original';
import { ALL_QUIZZES } from './data/quizzes';
import { ALL_LABS } from './data/labs';
import { ALL_DECISION_TABLES } from './data/decision-tables';
import { useProgressStore } from './store/useProgressStore';
import { TopNav, type NavTab } from './components/layout/TopNav';
import { CommandPalette } from './components/layout/CommandPalette';
import { DashboardView } from './components/dashboard/DashboardView';
import { QuizHubView } from './components/quiz/QuizHubView';
import { StudioView } from './components/studio/StudioView';
import { ReferenceLibraryView } from './components/reference/ReferenceLibraryView';
import { KeywordHighlightProvider } from './components/shared/KeywordHighlight';

const MODULE_ORDER: Record<string, number> = { m1: 1, m2: 2, m3: 3, m4: 4, m5: 5 };
const tables: ReferenceTableEntry[] = [...ALL_DECISION_TABLES].sort((a, b) => {
  return (MODULE_ORDER[a.moduleId] ?? 99) - (MODULE_ORDER[b.moduleId] ?? 99);
});

function normalizeSavedTab(rawTab: string | undefined): NavTab {
  if (
    rawTab === 'dashboard' ||
    rawTab === 'tables' ||
    rawTab === 'mindmaps' ||
    rawTab === 'quiz' ||
    rawTab === 'studio' ||
    rawTab === 'glossary'
  ) {
    return rawTab;
  }
  if (rawTab === 'study' || rawTab === 'reference') return 'tables';
  return 'dashboard';
}

function resolveBestTableForScreen(moduleId: string, screenId?: string): string | null {
  const modTables = tables.filter((t) => t.moduleId === moduleId);
  if (modTables.length === 0) return null;
  if (screenId) {
    const exactId = modTables.find((t) => t.id === screenId);
    if (exactId) return exactId.id;
    const exactScreen = modTables.find((t) => t.screenId === screenId);
    if (exactScreen) return exactScreen.id;
    const mod = COURSE_MODULES.find((m) => m.id === moduleId);
    const scr = mod?.screens.find((s) => s.id === screenId);
    if (scr) {
      const sameCluster = modTables.find(
        (t) => t.topicCluster.toLowerCase() === scr.topicCluster.toLowerCase()
      );
      if (sameCluster) return sameCluster.id;
    }
  }
  return modTables[0].id;
}

export function App() {
  const store = useProgressStore();
  const [activeTab, setActiveTab] = useState<NavTab>(normalizeSavedTab(store.state.lastRoute.tab));
  const [activeLabId, setActiveLabId] = useState<string>(store.state.lastRoute.labId ?? 'lab-01');
  const [quizModuleFilter, setQuizModuleFilter] = useState<string>('all');
  const [autoStartMock, setAutoStartMock] = useState<boolean>(false);
  const [autoStartDiagnosticModule, setAutoStartDiagnosticModule] = useState<string | null>(null);
  const [referenceSearch, setReferenceSearch] = useState<string>('');
  const [referenceModuleFilter, setReferenceModuleFilter] = useState<string>('all');
  const [tableStudyMode, setTableStudyMode] = useState<'browse' | 'flashcards' | 'quiz' | 'match'>('browse');
  const [targetTableId, setTargetTableId] = useState<string | null>(null);
  const [navTick, setNavTick] = useState<number>(0);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);

  // Global Ctrl+K / Cmd+K search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigateTab = (tab: NavTab) => {
    setAutoStartMock(false);
    setAutoStartDiagnosticModule(null);
    if (tab === 'tables' || tab === 'mindmaps' || tab === 'glossary') {
      setReferenceSearch('');
      setReferenceModuleFilter('all');
      setTargetTableId(null);
      setTableStudyMode('browse');
      setNavTick((n) => n + 1);
    }
    setActiveTab(tab);
    store.setLastRoute({ tab });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openModuleTables = (
    moduleId: string,
    mode: 'browse' | 'flashcards' | 'quiz' | 'match' = 'browse',
    screenOrTableId?: string
  ) => {
    setReferenceSearch('');
    setReferenceModuleFilter(moduleId);
    setTableStudyMode(mode);
    setTargetTableId(
      moduleId === 'all' ? null : resolveBestTableForScreen(moduleId, screenOrTableId)
    );
    setNavTick((n) => n + 1);
    setActiveTab('tables');
    store.setLastRoute({ tab: 'tables', moduleId });
    if (!screenOrTableId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openModuleMindMaps = (moduleId: string = 'all') => {
    setReferenceSearch('');
    setReferenceModuleFilter(moduleId);
    setTargetTableId(null);
    setNavTick((n) => n + 1);
    setActiveTab('mindmaps');
    store.setLastRoute({ tab: 'mindmaps', moduleId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openGlossaryTerm = (term: string) => {
    setReferenceModuleFilter('all');
    setReferenceSearch(term);
    setTargetTableId(null);
    setNavTick((n) => n + 1);
    setActiveTab('glossary');
    store.setLastRoute({ tab: 'glossary' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLab = (labId: string) => {
    setActiveLabId(labId);
    setActiveTab('studio');
    store.setLastRoute({ tab: 'studio', labId });
  };

  const openModuleQuiz = (moduleId: string) => {
    setQuizModuleFilter(moduleId);
    setAutoStartMock(false);
    setAutoStartDiagnosticModule(null);
    setActiveTab('quiz');
    store.setLastRoute({ tab: 'quiz', moduleId });
  };

  const openModuleDiagnostic = (moduleId: string) => {
    setQuizModuleFilter(moduleId);
    setAutoStartMock(false);
    setAutoStartDiagnosticModule(moduleId);
    setActiveTab('quiz');
    store.setLastRoute({ tab: 'quiz', moduleId });
  };

  const openMockExam = () => {
    setQuizModuleFilter('all');
    setAutoStartDiagnosticModule(null);
    setAutoStartMock(true);
    setActiveTab('quiz');
    store.setLastRoute({ tab: 'quiz' });
  };

  const overallCompletionPct = useMemo(() => {
    const cardStatus = store.state.decisionStudy?.cardStatusById ?? {};
    const masteredTables = tables.filter((t) => cardStatus[`tblfc-${t.id}`] === 'mastered').length;
    const tableRatio = masteredTables / Math.max(1, tables.length);
    const quizMastered = ALL_QUIZZES.filter(
      (q) => (store.state.quizzes.byQuestionId[q.id]?.correctCount ?? 0) > 0
    ).length;
    const quizRatio = quizMastered / Math.max(1, ALL_QUIZZES.length);
    const labRatio = store.state.labs.completedLabIds.length / Math.max(1, ALL_LABS.length);
    return Math.round(((tableRatio + quizRatio + labRatio) / 3) * 100);
  }, [store.state]);

  const autoHighlightKeywords = Boolean(store.state.reading.autoHighlightKeywords);
  const keywordHighlightDepth = store.state.reading.keywordHighlightDepth ?? 'all';

  return (
    <KeywordHighlightProvider
      enabled={autoHighlightKeywords}
      toggle={store.toggleAutoHighlightKeywords}
      depth={keywordHighlightDepth}
      setDepth={store.setKeywordHighlightDepth}
    >
      <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
        <TopNav
          activeTab={activeTab}
          onChangeTab={navigateTab}
          onOpenSearch={() => setSearchOpen(true)}
          theme={store.state.theme}
          onToggleTheme={store.toggleTheme}
          autoHighlightKeywords={autoHighlightKeywords}
          onToggleAutoHighlightKeywords={store.toggleAutoHighlightKeywords}
          overallCompletionPct={overallCompletionPct}
          onExportJson={store.exportProgressJson}
          onImportJson={store.importProgressJson}
          onResetProgress={store.resetAllProgress}
        />

        <div className="flex-1">
          {activeTab === 'dashboard' && (
            <DashboardView
              modules={COURSE_MODULES}
              questions={ALL_QUIZZES}
              labs={ALL_LABS}
              tables={tables}
              progress={store.state}
              onOpenModuleTables={(modId, mode) => openModuleTables(modId, mode)}
              onOpenModuleMindMaps={openModuleMindMaps}
              onOpenModuleDiagnostic={openModuleDiagnostic}
              onOpenModuleQuiz={openModuleQuiz}
              onOpenMockExam={openMockExam}
              onOpenStudioLab={openLab}
            />
          )}

          {activeTab === 'quiz' && (
            <QuizHubView
              modules={COURSE_MODULES}
              questions={ALL_QUIZZES}
              progress={store.state}
              initialModuleFilter={quizModuleFilter}
              autoStartMock={autoStartMock}
              autoStartDiagnosticModule={autoStartDiagnosticModule}
              onRecordAnswer={store.recordQuestionAttempt}
              onToggleFlag={store.toggleQuestionFlag}
              onRecordModuleExam={store.recordModuleExamScore}
              onRecordMockExam={store.recordMockExam}
              onJumpToLesson={(modId, scrId) => openModuleTables(modId, 'browse', scrId)}
              onLaunchLab={openLab}
            />
          )}

          {activeTab === 'studio' && (
            <StudioView
              labs={ALL_LABS}
              activeLabId={activeLabId}
              completedLabIds={store.state.labs.completedLabIds}
              savedFileOverrides={store.state.labs.fileOverridesByLabId}
              savedModeByLab={store.state.labs.lastModeByLabId}
              liveApiEnabled={store.state.studio.liveApiEnabled}
              onSelectLab={(id) => {
                setActiveLabId(id);
                store.setLastRoute({ labId: id });
              }}
              onSaveLabFiles={store.saveLabFiles}
              onResetLabFiles={store.resetLabFiles}
              onSetLabMode={store.setLabMode}
              onMarkLabComplete={store.markLabCompleted}
              onSetLiveApiEnabled={store.setLiveApiEnabled}
              onJumpToLesson={(modId, scrId) => openModuleTables(modId, 'browse', scrId)}
            />
          )}

          {(activeTab === 'tables' || activeTab === 'mindmaps' || activeTab === 'glossary') && (
            <ReferenceLibraryView
              activeSection={activeTab}
              modules={COURSE_MODULES}
              glossary={ORIGINAL_GLOSSARY}
              tables={tables}
              decisionStudy={store.state.decisionStudy}
              initialSearch={referenceSearch}
              initialModuleFilter={referenceModuleFilter}
              initialTableStudyMode={tableStudyMode}
              targetTableId={targetTableId}
              navigationTick={navTick}
              onMarkDecisionCard={store.markDecisionCard}
              onRecordDecisionDrill={store.recordDecisionDrillAttempt}
              onRecordDecisionMatchWin={store.recordDecisionMatchWin}
              onJumpToTable={(modId, scrId) => openModuleTables(modId, 'browse', scrId)}
            />
          )}
        </div>

        <CommandPalette
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          modules={COURSE_MODULES}
          tables={tables}
          glossary={ORIGINAL_GLOSSARY}
          labs={ALL_LABS}
          questions={ALL_QUIZZES}
          onSelectTable={(mId, tblId) => openModuleTables(mId, 'browse', tblId)}
          onSelectMindMap={openModuleMindMaps}
          onSelectLab={openLab}
          onSelectQuiz={openModuleQuiz}
          onSelectGlossary={openGlossaryTerm}
        />
      </div>
    </KeywordHighlightProvider>
  );
}

export default App;
