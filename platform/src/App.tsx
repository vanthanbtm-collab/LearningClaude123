import React, { useEffect, useMemo, useState } from 'react';
import { CERTIFICATION_TRACKS } from './data/tracks';
import { getTrackBundle } from './data/track-registry';
import { useProgressStore } from './store/useProgressStore';
import { TopNav, type NavTab } from './components/layout/TopNav';
import { CommandPalette } from './components/layout/CommandPalette';
import { HubHomeView } from './components/hub/HubHomeView';
import { DashboardView } from './components/dashboard/DashboardView';
import { QuizHubView } from './components/quiz/QuizHubView';
import { StudioView } from './components/studio/StudioView';
import { ReferenceLibraryView } from './components/reference/ReferenceLibraryView';
import { KeywordHighlightProvider } from './components/shared/KeywordHighlight';

function normalizeSavedTab(rawTab: string | undefined): NavTab {
  if (
    rawTab === 'hub' ||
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
  return 'hub';
}

export function App() {
  const store = useProgressStore();
  const [activeTrackId, setActiveTrackId] = useState<string>(store.state.lastRoute.trackId ?? 'ccdv-f');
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

  const activeBundle = useMemo(() => getTrackBundle(activeTrackId), [activeTrackId]);
  const { track: activeTrack, modules, tables, quizzes, labs, glossary } = activeBundle;

  const resolveBestTableForScreen = (moduleId: string, screenId?: string): string | null => {
    const modTables = tables.filter((t) => t.moduleId === moduleId);
    if (modTables.length === 0) return null;
    if (screenId) {
      const exactId = modTables.find((t) => t.id === screenId);
      if (exactId) return exactId.id;
      const exactScreen = modTables.find((t) => t.screenId === screenId);
      if (exactScreen) return exactScreen.id;
      const mod = modules.find((m) => m.id === moduleId);
      const scr = mod?.screens.find((s) => s.id === screenId);
      if (scr) {
        const sameCluster = modTables.find(
          (t) => t.topicCluster.toLowerCase() === scr.topicCluster.toLowerCase()
        );
        if (sameCluster) return sameCluster.id;
      }
    }
    return modTables[0].id;
  };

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
    store.setLastRoute({ tab, trackId: activeTrackId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openHubHome = () => {
    setAutoStartMock(false);
    setAutoStartDiagnosticModule(null);
    setActiveTab('hub');
    store.setLastRoute({ tab: 'hub', trackId: activeTrackId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const enterTrack = (
    trackId: string,
    tab: 'dashboard' | 'tables' | 'mindmaps' | 'quiz' | 'studio' | 'glossary' = 'dashboard',
    opts?: { moduleId?: string; tableMode?: 'browse' | 'flashcards' | 'quiz' | 'match'; startMock?: boolean }
  ) => {
    setActiveTrackId(trackId);
    setAutoStartMock(Boolean(opts?.startMock));
    setAutoStartDiagnosticModule(null);
    setReferenceSearch('');
    setReferenceModuleFilter(opts?.moduleId ?? 'all');
    setTableStudyMode(opts?.tableMode ?? 'browse');
    setTargetTableId(null);
    setQuizModuleFilter(opts?.moduleId ?? 'all');
    setNavTick((n) => n + 1);
    setActiveTab(tab);
    store.setLastRoute({ tab, trackId });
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
    store.setLastRoute({ tab: 'tables', trackId: activeTrackId, moduleId });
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
    store.setLastRoute({ tab: 'mindmaps', trackId: activeTrackId, moduleId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openGlossaryTerm = (term: string) => {
    setReferenceModuleFilter('all');
    setReferenceSearch(term);
    setTargetTableId(null);
    setNavTick((n) => n + 1);
    setActiveTab('glossary');
    store.setLastRoute({ tab: 'glossary', trackId: activeTrackId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLab = (labId: string) => {
    setActiveLabId(labId);
    setActiveTab('studio');
    store.setLastRoute({ tab: 'studio', trackId: activeTrackId, labId });
  };

  const openModuleQuiz = (moduleId: string) => {
    setQuizModuleFilter(moduleId);
    setAutoStartMock(false);
    setAutoStartDiagnosticModule(null);
    setActiveTab('quiz');
    store.setLastRoute({ tab: 'quiz', trackId: activeTrackId, moduleId });
  };

  const openModuleDiagnostic = (moduleId: string) => {
    setQuizModuleFilter(moduleId);
    setAutoStartMock(false);
    setAutoStartDiagnosticModule(moduleId);
    setActiveTab('quiz');
    store.setLastRoute({ tab: 'quiz', trackId: activeTrackId, moduleId });
  };

  const openMockExam = () => {
    setQuizModuleFilter('all');
    setAutoStartDiagnosticModule(null);
    setAutoStartMock(true);
    setActiveTab('quiz');
    store.setLastRoute({ tab: 'quiz', trackId: activeTrackId });
  };

  const overallCompletionPct = useMemo(() => {
    const cardStatus = store.state.decisionStudy?.cardStatusById ?? {};
    const masteredTables = tables.filter((t) => cardStatus[`tblfc-${t.id}`] === 'mastered').length;
    const tableRatio = masteredTables / Math.max(1, tables.length);
    const quizMastered = quizzes.filter(
      (q) => (store.state.quizzes.byQuestionId[q.id]?.correctCount ?? 0) > 0
    ).length;
    const quizRatio = quizMastered / Math.max(1, quizzes.length);
    const labRatio =
      labs.filter((l) => store.state.labs.completedLabIds.includes(l.id)).length /
      Math.max(1, labs.length);
    return Math.round(((tableRatio + quizRatio + labRatio) / 3) * 100);
  }, [store.state, tables, quizzes, labs]);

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
          activeTrack={activeTrack}
          tracks={CERTIFICATION_TRACKS}
          onChangeTab={navigateTab}
          onOpenHub={openHubHome}
          onSelectTrack={(trackId) => enterTrack(trackId, 'dashboard')}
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

        <main key={`${activeTrackId}-${activeTab}`} className="flex-1 animate-[cardReveal_180ms_ease-out]">
          {activeTab === 'hub' && (
            <HubHomeView
              tracks={CERTIFICATION_TRACKS}
              progress={store.state}
              onEnterTrack={enterTrack}
            />
          )}

          {activeTab === 'dashboard' && (
            <DashboardView
              track={activeTrack}
              modules={modules}
              questions={quizzes}
              labs={labs}
              tables={tables}
              progress={store.state}
              onBackToHub={openHubHome}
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
              modules={modules}
              questions={quizzes}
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
              labs={labs}
              activeLabId={activeLabId}
              completedLabIds={store.state.labs.completedLabIds}
              savedFileOverrides={store.state.labs.fileOverridesByLabId}
              savedModeByLab={store.state.labs.lastModeByLabId}
              liveApiEnabled={store.state.studio.liveApiEnabled}
              onSelectLab={(id) => {
                setActiveLabId(id);
                store.setLastRoute({ labId: id, trackId: activeTrackId });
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
              modules={modules}
              glossary={glossary}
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
        </main>

        {activeTab !== 'studio' && (
          <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 mt-10">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--ink-muted)]">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-[#D97757] text-white inline-flex items-center justify-center font-mono-code font-bold text-[10px]">
                  ✻
                </span>
                <span className="font-semibold text-[var(--ink-primary)]">Claude Cert Mastery</span>
                <span>·</span>
                <span>
                  {activeTab === 'hub'
                    ? `Multi-Exam Certification Hub (${CERTIFICATION_TRACKS.length} Tracks)`
                    : `${activeTrack.code} Active-Recall Suite (${tables.length} matrices · ${quizzes.length} Qs · ${labs.length} labs)`}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={openHubHome}
                  className="hover:text-[var(--accent-terracotta)] transition-colors cursor-pointer"
                >
                  All Certifications
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="inline-flex items-center gap-1.5 hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
                >
                  <kbd className="px-1.5 py-0.5 text-[10px] font-mono-code rounded bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                    Ctrl K
                  </kbd>
                  <span>Quick Search</span>
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => enterTrack(activeTrackId, 'mindmaps')}
                  className="hover:text-[var(--accent-terracotta)] transition-colors cursor-pointer"
                >
                  Card-Style Trees
                </button>
              </div>
            </div>
          </footer>
        )}

        <CommandPalette
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          modules={modules}
          tables={tables}
          glossary={glossary}
          labs={labs}
          questions={quizzes}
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
