import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Minimize2 } from 'lucide-react';
import type { CcdvfDomainId } from './types/quiz';
import { CERTIFICATION_TRACKS } from './data/tracks';
import { getTrackBundle } from './data/track-registry';
import { getTrackScopedProgress, useProgressStore } from './store/useProgressStore';
import { buildHashUrl, parseHashUrl } from './utils/url-route';
import { TopNav, type BreadcrumbItem, type NavTab } from './components/layout/TopNav';
import { CommandPalette } from './components/layout/CommandPalette';
import { KeyboardShortcutsModal } from './components/layout/KeyboardShortcutsModal';
import { HubHomeView } from './components/hub/HubHomeView';
import { DashboardView, type ModuleServiceTab } from './components/dashboard/DashboardView';
import { ModuleWorkspaceView } from './components/module/ModuleWorkspaceView';
import { KeywordHighlightProvider } from './components/shared/KeywordHighlight';

// Route-level code splitting so heavy views load cleanly on demand
const QuizHubView = lazy(() =>
  import('./components/quiz/QuizHubView').then((m) => ({ default: m.QuizHubView }))
);
const StudioView = lazy(() =>
  import('./components/studio/StudioView').then((m) => ({ default: m.StudioView }))
);
const ReferenceLibraryView = lazy(() =>
  import('./components/reference/ReferenceLibraryView').then((m) => ({
    default: m.ReferenceLibraryView,
  }))
);

function normalizeSavedTab(rawTab: string | undefined): NavTab {
  if (
    rawTab === 'hub' ||
    rawTab === 'dashboard' ||
    rawTab === 'module' ||
    rawTab === 'tables' ||
    rawTab === 'mindmaps' ||
    rawTab === 'quiz' ||
    rawTab === 'studio' ||
    rawTab === 'glossary'
  ) {
    return rawTab;
  }
  if (rawTab === 'study' || rawTab === 'reference') return 'dashboard';
  return 'hub';
}

function isTypingElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

const LazyFallback: React.FC = () => (
  <div className="max-w-5xl mx-auto px-6 py-16 flex flex-col items-center justify-center gap-3 text-xs text-[var(--ink-muted)]">
    <div className="w-8 h-8 rounded-xl bg-[#D97757]/15 text-[#D97757] flex items-center justify-center font-mono-code font-bold animate-pulse">
      ✻
    </div>
    <span>Loading workspace module…</span>
  </div>
);

export function App() {
  const store = useProgressStore();
  const initialHash = useMemo(
    () => (typeof window !== 'undefined' ? parseHashUrl(window.location.hash) : null),
    []
  );

  const [activeTrackId, setActiveTrackId] = useState<string>(
    initialHash?.trackId ?? store.state.lastRoute.trackId ?? 'ccdv-f'
  );
  const [activeTab, setActiveTab] = useState<NavTab>(
    initialHash?.tab ?? normalizeSavedTab(store.state.lastRoute.tab)
  );
  const [activeModuleId, setActiveModuleId] = useState<string>(
    initialHash?.tab === 'module' && initialHash.targetId
      ? initialHash.targetId
      : store.state.lastRoute.moduleId ?? 'm1'
  );
  const [activeModuleService, setActiveModuleService] = useState<ModuleServiceTab>('tables');
  const [activeLabId, setActiveLabId] = useState<string>(
    initialHash?.tab === 'studio' && initialHash.targetId
      ? initialHash.targetId
      : store.state.lastRoute.labId ?? 'lab-01'
  );
  const [quizModuleFilter, setQuizModuleFilter] = useState<string>('all');
  const [quizDomainFilter, setQuizDomainFilter] = useState<'all' | CcdvfDomainId>('all');
  const [autoStartMock, setAutoStartMock] = useState<boolean>(false);
  const [referenceSearch, setReferenceSearch] = useState<string>('');
  const [referenceModuleFilter, setReferenceModuleFilter] = useState<string>('all');
  const [tableStudyMode, setTableStudyMode] = useState<'browse' | 'flashcards' | 'quiz' | 'match'>('browse');
  const [targetTableId, setTargetTableId] = useState<string | null>(
    initialHash?.tab === 'tables' && initialHash.targetId ? initialHash.targetId : null
  );
  const [activeMindMapId, setActiveMindMapId] = useState<string | null>(
    initialHash?.tab === 'mindmaps' && initialHash.targetId ? initialHash.targetId : null
  );
  const [navTick, setNavTick] = useState<number>(0);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [shortcutsOpen, setShortcutsOpen] = useState<boolean>(false);
  const [zenMode, setZenMode] = useState<boolean>(false);

  const activeBundle = useMemo(() => getTrackBundle(activeTrackId), [activeTrackId]);
  const { track: activeTrack, modules, tables, quizzes, labs, glossary, mindMaps: posterMindMaps } =
    activeBundle;

  const scopedProgress = useMemo(
    () => getTrackScopedProgress(store.state, activeTrackId),
    [store.state, activeTrackId]
  );

  const activeModule = useMemo(
    () => modules.find((m) => m.id === activeModuleId) ?? modules[0],
    [modules, activeModuleId]
  );

  // Sync URL hash for bookmarking and browser Back/Forward
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const target =
      activeTab === 'module'
        ? activeModuleId
        : activeTab === 'tables'
          ? targetTableId
          : activeTab === 'mindmaps'
            ? activeMindMapId
            : activeTab === 'studio'
              ? activeLabId
              : null;
    const nextHash = buildHashUrl(activeTab, activeTrackId, target);
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
  }, [activeTab, activeTrackId, activeModuleId, targetTableId, activeMindMapId, activeLabId]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashUrl(window.location.hash);
      if (!parsed) return;
      setActiveTrackId(parsed.trackId);
      setActiveTab(parsed.tab);
      if (parsed.tab === 'module' && parsed.targetId) setActiveModuleId(parsed.targetId);
      if (parsed.tab === 'tables') setTargetTableId(parsed.targetId ?? null);
      if (parsed.tab === 'mindmaps') setActiveMindMapId(parsed.targetId ?? null);
      if (parsed.tab === 'studio' && parsed.targetId) setActiveLabId(parsed.targetId);
      setNavTick((n) => n + 1);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Global keyboard shortcuts: Ctrl+K Search, ? Shortcuts, Z Zen Mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
        return;
      }
      if (isTypingElement(e.target)) return;
      if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
      } else if (e.key.toLowerCase() === 'z' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (activeTab !== 'hub') {
          e.preventDefault();
          setZenMode((prev) => !prev);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab]);

  const openHubHome = () => {
    setAutoStartMock(false);
    setZenMode(false);
    setActiveTab('hub');
    store.setLastRoute({ tab: 'hub', trackId: activeTrackId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openExamDashboard = () => {
    setAutoStartMock(false);
    setActiveTab('dashboard');
    store.setLastRoute({ tab: 'dashboard', trackId: activeTrackId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openModule = (
    moduleId: string,
    service: ModuleServiceTab = 'tables',
    targetId?: string
  ) => {
    setActiveModuleId(moduleId);
    setActiveModuleService(service);
    setTargetTableId(targetId ?? null);
    setActiveTab('module');
    setNavTick((n) => n + 1);
    store.setLastRoute({ tab: 'module', trackId: activeTrackId, moduleId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const enterTrack = (
    trackId: string,
    tab: 'dashboard' | 'tables' | 'mindmaps' | 'quiz' | 'studio' | 'glossary' = 'dashboard',
    opts?: { moduleId?: string; tableMode?: 'browse' | 'flashcards' | 'quiz' | 'match'; startMock?: boolean }
  ) => {
    setActiveTrackId(trackId);
    if (opts?.moduleId && opts.moduleId !== 'all') {
      const svc: ModuleServiceTab =
        tab === 'mindmaps'
          ? 'mindmaps'
          : tab === 'quiz'
            ? 'quiz'
            : tab === 'studio'
              ? 'studio'
              : opts.tableMode === 'flashcards'
                ? 'flashcards'
                : opts.tableMode === 'match'
                  ? 'match'
                  : 'tables';
      setActiveModuleId(opts.moduleId);
      setActiveModuleService(svc);
      setActiveTab('module');
      store.setLastRoute({ tab: 'module', trackId, moduleId: opts.moduleId });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setAutoStartMock(Boolean(opts?.startMock));
    setQuizDomainFilter('all');
    setReferenceSearch('');
    setReferenceModuleFilter('all');
    setTableStudyMode(opts?.tableMode ?? 'browse');
    setTargetTableId(null);
    setQuizModuleFilter('all');
    setNavTick((n) => n + 1);
    setActiveTab(tab);
    store.setLastRoute({ tab, trackId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAllTables = (mode: 'browse' | 'flashcards' | 'quiz' | 'match' = 'browse') => {
    setReferenceSearch('');
    setReferenceModuleFilter('all');
    setTableStudyMode(mode);
    setTargetTableId(tables[0]?.id ?? null);
    setNavTick((n) => n + 1);
    setActiveTab('tables');
    store.setLastRoute({ tab: 'tables', trackId: activeTrackId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAllMindMaps = () => {
    setReferenceSearch('');
    setReferenceModuleFilter('all');
    setActiveMindMapId(null);
    setNavTick((n) => n + 1);
    setActiveTab('mindmaps');
    store.setLastRoute({ tab: 'mindmaps', trackId: activeTrackId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAllGlossary = (search = '') => {
    setReferenceModuleFilter('all');
    setReferenceSearch(search);
    setNavTick((n) => n + 1);
    setActiveTab('glossary');
    store.setLastRoute({ tab: 'glossary', trackId: activeTrackId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openModuleQuiz = (moduleId: string, domainId?: CcdvfDomainId) => {
    if (moduleId !== 'all' && !domainId) {
      openModule(moduleId, 'quiz');
      return;
    }
    setQuizModuleFilter(moduleId);
    setQuizDomainFilter(domainId ?? 'all');
    setAutoStartMock(false);
    setActiveTab('quiz');
    store.setLastRoute({ tab: 'quiz', trackId: activeTrackId, moduleId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openMockExam = () => {
    setQuizModuleFilter('all');
    setQuizDomainFilter('all');
    setAutoStartMock(true);
    setActiveTab('quiz');
    store.setLastRoute({ tab: 'quiz', trackId: activeTrackId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLabDirect = (labId: string) => {
    const lab = labs.find((l) => l.id === labId);
    if (lab) {
      openModule(lab.moduleId, 'studio');
      setActiveLabId(labId);
      return;
    }
    setActiveLabId(labId);
    setActiveTab('studio');
    store.setLastRoute({ tab: 'studio', trackId: activeTrackId, labId });
  };

  const overallCompletionPct = useMemo(() => {
    const cardStatus = scopedProgress.decisionStudy?.cardStatusById ?? {};
    const masteredTables = tables.filter((t) => cardStatus[`tblfc-${t.id}`] === 'mastered').length;
    const tableRatio = masteredTables / Math.max(1, tables.length);
    const quizMastered = quizzes.filter(
      (q) => (scopedProgress.quizzes.byQuestionId[q.id]?.correctCount ?? 0) > 0
    ).length;
    const quizRatio = quizMastered / Math.max(1, quizzes.length);
    const labRatio =
      labs.filter((l) => scopedProgress.labs.completedLabIds.includes(l.id)).length /
      Math.max(1, labs.length);
    return Math.round(((tableRatio + quizRatio + labRatio) / 3) * 100);
  }, [scopedProgress, tables, quizzes, labs]);

  // Clean 3-Level Breadcrumb Trail
  const breadcrumbs = useMemo<BreadcrumbItem[]>(() => {
    if (activeTab === 'hub' || activeTab === 'dashboard') return [];
    if (activeTab === 'module' && activeModule) {
      return [{ label: `${activeModule.shortLabel} · ${activeModule.title}` }];
    }
    if (activeTab === 'tables') return [{ label: 'All Decision Tables' }];
    if (activeTab === 'mindmaps') return [{ label: 'All Card-Style Mind Maps' }];
    if (activeTab === 'quiz') return [{ label: 'Mock Exam & Quiz Center' }];
    if (activeTab === 'studio') return [{ label: 'Code Studio' }];
    return [{ label: 'Master Glossary' }];
  }, [activeTab, activeModule]);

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
        {!zenMode ? (
          <TopNav
            activeTab={activeTab}
            activeTrack={activeTrack}
            tracks={CERTIFICATION_TRACKS}
            breadcrumbs={breadcrumbs}
            onOpenHub={openHubHome}
            onOpenExamDashboard={openExamDashboard}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenShortcuts={() => setShortcutsOpen(true)}
            onToggleZenMode={() => setZenMode(true)}
            theme={store.state.theme}
            onToggleTheme={store.toggleTheme}
            autoHighlightKeywords={autoHighlightKeywords}
            onToggleAutoHighlightKeywords={store.toggleAutoHighlightKeywords}
            overallCompletionPct={overallCompletionPct}
            onExportJson={store.exportProgressJson}
            onImportJson={store.importProgressJson}
            onResetProgress={store.resetAllProgress}
          />
        ) : (
          <button
            type="button"
            onClick={() => setZenMode(false)}
            title="Exit Zen Focus Mode (Z)"
            className="fixed top-3 right-3 z-50 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/92 backdrop-blur-xs shadow-lg text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--accent-terracotta)] hover:text-[var(--accent-terracotta)] transition-colors cursor-pointer"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            Exit Zen (Z)
          </button>
        )}

        <main
          key={`${activeTrackId}-${activeTab}-${activeTab === 'module' ? activeModuleId : ''}`}
          className="flex-1 animate-[cardReveal_160ms_ease-out]"
        >
          {/* LEVEL 1: CERTIFICATION HUB (4 Big Exam Cards) */}
          {activeTab === 'hub' && (
            <HubHomeView
              tracks={CERTIFICATION_TRACKS}
              progress={store.state}
              onEnterTrack={enterTrack}
            />
          )}

          {/* LEVEL 2: EXAM MODULE HUB (6 Big Module Cards in 3×2 Grid) */}
          {activeTab === 'dashboard' && (
            <DashboardView
              track={activeTrack}
              modules={modules}
              questions={quizzes}
              labs={labs}
              tables={tables}
              glossaryCount={glossary.length}
              progress={scopedProgress}
              onBackToHub={openHubHome}
              onOpenModule={openModule}
              onOpenAllTables={openAllTables}
              onOpenAllMindMaps={openAllMindMaps}
              onOpenAllGlossary={() => openAllGlossary('')}
              onOpenModuleQuiz={openModuleQuiz}
              onOpenMockExam={openMockExam}
            />
          )}

          {/* LEVEL 3: FULL-SERVICE DEDICATED MODULE WORKSPACE (Zero Sidebar!) */}
          {activeTab === 'module' && activeModule && (
            <ModuleWorkspaceView
              module={activeModule}
              allModules={modules}
              tables={tables.filter((t) => t.moduleId === activeModule.id)}
              questions={quizzes.filter((q) => q.moduleId === activeModule.id)}
              labs={labs.filter((l) => l.moduleId === activeModule.id)}
              glossary={glossary.filter((g) => g.moduleId === activeModule.id)}
              posterMindMap={posterMindMaps.find((p) => p.moduleId === activeModule.id)}
              progress={scopedProgress}
              initialService={activeModuleService}
              initialTargetTableId={targetTableId}
              liveApiEnabled={store.state.studio.liveApiEnabled}
              onBackToModules={openExamDashboard}
              onSwitchModule={(modId, svc) => openModule(modId, svc ?? 'tables')}
              onMarkDecisionCard={store.markDecisionCard}
              onRecordDecisionDrill={store.recordDecisionDrillAttempt}
              onRecordDecisionMatchWin={store.recordDecisionMatchWin}
              onRecordAnswer={store.recordQuestionAttempt}
              onToggleFlag={store.toggleQuestionFlag}
              onRecordModuleExam={store.recordModuleExamScore}
              onRecordMockExam={store.recordMockExam}
              onSaveLabFiles={store.saveLabFiles}
              onResetLabFiles={store.resetLabFiles}
              onSetLabMode={store.setLabMode}
              onMarkLabComplete={store.markLabCompleted}
              onSetLiveApiEnabled={store.setLiveApiEnabled}
            />
          )}

          {/* GLOBAL EXAM CENTER VIEWS (Launched from Card 6) */}
          {activeTab === 'quiz' && (
            <Suspense fallback={<LazyFallback />}>
              <QuizHubView
                modules={modules}
                questions={quizzes}
                progress={scopedProgress}
                initialModuleFilter={quizModuleFilter}
                initialDomainFilter={quizDomainFilter}
                autoStartMock={autoStartMock}
                onRecordAnswer={store.recordQuestionAttempt}
                onToggleFlag={store.toggleQuestionFlag}
                onRecordModuleExam={store.recordModuleExamScore}
                onRecordMockExam={store.recordMockExam}
                onJumpToLesson={(modId, scrId) => {
                  const found = tables.find((t) => t.moduleId === modId && t.screenId === scrId);
                  openModule(modId, 'tables', found?.id);
                }}
                onLaunchLab={openLabDirect}
              />
            </Suspense>
          )}

          {activeTab === 'studio' && (
            <Suspense fallback={<LazyFallback />}>
              <StudioView
                labs={labs}
                activeLabId={activeLabId}
                completedLabIds={scopedProgress.labs.completedLabIds}
                savedFileOverrides={scopedProgress.labs.fileOverridesByLabId}
                savedModeByLab={scopedProgress.labs.lastModeByLabId}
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
                onJumpToLesson={(modId, scrId) => {
                  const found = tables.find((t) => t.moduleId === modId && t.screenId === scrId);
                  openModule(modId, 'tables', found?.id);
                }}
              />
            </Suspense>
          )}

          {(activeTab === 'tables' || activeTab === 'mindmaps' || activeTab === 'glossary') && (
            <Suspense fallback={<LazyFallback />}>
              <ReferenceLibraryView
                activeSection={activeTab}
                modules={modules}
                glossary={glossary}
                tables={tables}
                decisionStudy={scopedProgress.decisionStudy}
                initialSearch={referenceSearch}
                initialModuleFilter={referenceModuleFilter}
                initialTableStudyMode={tableStudyMode}
                targetTableId={targetTableId}
                activeMindMapId={activeMindMapId}
                navigationTick={navTick}
                onSelectActiveTable={(_modId, tblId) => setTargetTableId(tblId)}
                onSelectActiveMindMap={(mmId) => setActiveMindMapId(mmId)}
                onMarkDecisionCard={store.markDecisionCard}
                onRecordDecisionDrill={store.recordDecisionDrillAttempt}
                onRecordDecisionMatchWin={store.recordDecisionMatchWin}
                onJumpToTable={(modId, scrId) => {
                  const found = tables.find((t) => t.moduleId === modId && t.screenId === scrId);
                  openModule(modId, 'tables', found?.id);
                }}
              />
            </Suspense>
          )}
        </main>

        {!zenMode && activeTab !== 'studio' && (
          <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 mt-10">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--ink-muted)]">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-[#D97757] text-white inline-flex items-center justify-center font-mono-code font-bold text-[10px]">
                  ✻
                </span>
                <span className="font-semibold text-[var(--ink-primary)]">Claude Cert Mastery</span>
                <span>·</span>
                <span>
                  {activeTab === 'hub'
                    ? `Multi-Exam Certification Hub (${CERTIFICATION_TRACKS.length} Tracks)`
                    : `${activeTrack.code} · ${modules.length} Modules · ${tables.length} Matrices · ${quizzes.length} Qs`}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={openHubHome}
                  className="hover:text-[var(--accent-terracotta)] transition-colors cursor-pointer"
                >
                  All Exams
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={openExamDashboard}
                  className="hover:text-[var(--accent-terracotta)] transition-colors cursor-pointer"
                >
                  {activeTrack.code} Modules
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
                  <span>Search</span>
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => setShortcutsOpen(true)}
                  className="inline-flex items-center gap-1.5 hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
                >
                  <kbd className="px-1.5 py-0.5 text-[10px] font-mono-code rounded bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                    ?
                  </kbd>
                  <span>Shortcuts</span>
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
          onSelectTable={(mId, tblId) => openModule(mId, 'tables', tblId)}
          onSelectMindMap={(mId) => openModule(mId, 'mindmaps')}
          onSelectLab={openLabDirect}
          onSelectQuiz={(mId) => openModule(mId, 'quiz')}
          onSelectGlossary={(term) => openAllGlossary(term)}
        />

        <KeyboardShortcutsModal
          open={shortcutsOpen}
          onClose={() => setShortcutsOpen(false)}
        />
      </div>
    </KeywordHighlightProvider>
  );
}

export default App;
