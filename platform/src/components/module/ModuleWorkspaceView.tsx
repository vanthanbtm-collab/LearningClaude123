import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  CheckCircle2,
  Gamepad2,
  GraduationCap,
  Layers,
  LayoutList,
  Lightbulb,
  Maximize2,
  Network,
  Table2,
  Terminal,
} from 'lucide-react';
import type { CourseModule, GlossaryEntry, ReferenceTableEntry } from '../../types/curriculum';
import type { MockExamAttempt, QuizQuestion } from '../../types/quiz';
import type { PermissionMode, PracticeLab } from '../../types/studio';
import type { UserProgressState } from '../../types/progress';
import type { ChapterMindMap } from '../../data/mindmaps';
import type { ModuleServiceTab } from '../dashboard/DashboardView';
import { buildSectionMindMaps } from '../../utils/mindmap-builder';
import { getSimpleEnglishForTerm } from '../../utils/keywords';
import { DecisionTableCard } from '../shared/DecisionTableCard';
import { InteractiveMindMap } from '../shared/InteractiveMindMap';
import { MindMapCard } from '../shared/MindMapViewer';
import { DecisionTableTrainer } from '../shared/DecisionTableTrainer';
import { DecisionMatchGame } from '../shared/DecisionMatchGame';
import { AutoKeywordText } from '../shared/KeywordHighlight';

const QuizHubView = lazy(() =>
  import('../quiz/QuizHubView').then((m) => ({ default: m.QuizHubView }))
);
const StudioView = lazy(() =>
  import('../studio/StudioView').then((m) => ({ default: m.StudioView }))
);

interface ModuleWorkspaceViewProps {
  module: CourseModule;
  allModules: CourseModule[];
  tables: ReferenceTableEntry[];
  questions: QuizQuestion[];
  labs: PracticeLab[];
  glossary: GlossaryEntry[];
  posterMindMap?: ChapterMindMap;
  progress: UserProgressState;
  initialService?: ModuleServiceTab;
  initialTargetTableId?: string | null;
  liveApiEnabled: boolean;
  onBackToModules: () => void;
  onSwitchModule: (moduleId: string, service?: ModuleServiceTab) => void;
  onMarkDecisionCard: (cardId: string, status: 'mastered' | 'review') => void;
  onRecordDecisionDrill: (drillId: string, isCorrect: boolean, currentStreak: number) => void;
  onRecordDecisionMatchWin: (tableId: string, elapsedMs: number) => void;
  onRecordAnswer: (questionId: string, isCorrect: boolean) => void;
  onToggleFlag: (questionId: string) => void;
  onRecordModuleExam: (moduleId: string, scorePercent: number) => void;
  onRecordMockExam: (attempt: MockExamAttempt) => void;
  onSaveLabFiles: (labId: string, files: Record<string, string>) => void;
  onResetLabFiles: (labId: string) => void;
  onSetLabMode: (labId: string, mode: PermissionMode) => void;
  onMarkLabComplete: (labId: string) => void;
  onSetLiveApiEnabled: (enabled: boolean) => void;
}

const MODULE_ACCENTS: Record<string, { bar: string; soft: string; text: string }> = {
  m1: { bar: 'bg-[#D97757]', soft: 'bg-[var(--accent-clay-soft)]', text: 'text-[var(--accent-terracotta)]' },
  m2: { bar: 'bg-[#0284C7]', soft: 'bg-[var(--accent-sky-soft)]', text: 'text-[var(--accent-sky)]' },
  m3: { bar: 'bg-[#7C3AED]', soft: 'bg-violet-500/12 dark:bg-violet-500/20', text: 'text-violet-700 dark:text-violet-300' },
  m4: { bar: 'bg-[#E11D48]', soft: 'bg-[var(--accent-rose-soft)]', text: 'text-[var(--accent-rose)]' },
  m5: { bar: 'bg-[#2F7D57]', soft: 'bg-[var(--accent-sage-soft)]', text: 'text-[var(--accent-sage)]' },
};

const MiniFallback: React.FC = () => (
  <div className="py-16 text-center text-xs text-[var(--ink-muted)] animate-pulse">
    Loading module tool…
  </div>
);

export const ModuleWorkspaceView: React.FC<ModuleWorkspaceViewProps> = ({
  module,
  allModules,
  tables,
  questions,
  labs,
  glossary,
  posterMindMap,
  progress,
  initialService = 'tables',
  initialTargetTableId = null,
  liveApiEnabled,
  onBackToModules,
  onSwitchModule,
  onMarkDecisionCard,
  onRecordDecisionDrill,
  onRecordDecisionMatchWin,
  onRecordAnswer,
  onToggleFlag,
  onRecordModuleExam,
  onRecordMockExam,
  onSaveLabFiles,
  onResetLabFiles,
  onSetLabMode,
  onMarkLabComplete,
  onSetLiveApiEnabled,
}) => {
  const [service, setService] = useState<ModuleServiceTab>(initialService);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(
    initialTargetTableId ?? tables[0]?.id ?? null
  );
  const [tableDensity, setTableDensity] = useState<'focus' | 'all'>('focus');
  const [focusedDrillTable, setFocusedDrillTable] = useState<ReferenceTableEntry | null>(null);
  const [selectedMapIdx, setSelectedMapIdx] = useState<number>(0);
  const [showPoster, setShowPoster] = useState<boolean>(false);
  const [activeLabId, setActiveLabId] = useState<string>(labs[0]?.id ?? 'lab-01');

  useEffect(() => {
    setService(initialService);
  }, [initialService, module.id]);

  useEffect(() => {
    const valid = initialTargetTableId && tables.some((t) => t.id === initialTargetTableId);
    setSelectedTableId(valid ? initialTargetTableId : tables[0]?.id ?? null);
    setFocusedDrillTable(null);
    setSelectedMapIdx(0);
    setShowPoster(false);
    setActiveLabId(labs[0]?.id ?? 'lab-01');
  }, [module.id, initialTargetTableId, tables, labs]);

  const sectionMindMaps = useMemo(
    () => buildSectionMindMaps([module], tables),
    [module, tables]
  );

  const cardStatusById = progress.decisionStudy?.cardStatusById ?? {};
  const masteredTables = tables.filter((t) => cardStatusById[`tblfc-${t.id}`] === 'mastered').length;
  const masteredQs = questions.filter(
    (q) => (progress.quizzes.byQuestionId[q.id]?.correctCount ?? 0) > 0
  ).length;
  const doneLabs = labs.filter((l) => progress.labs.completedLabIds.includes(l.id)).length;

  const modIdx = allModules.findIndex((m) => m.id === module.id);
  const prevMod = modIdx > 0 ? allModules[modIdx - 1] : null;
  const nextMod = modIdx >= 0 && modIdx < allModules.length - 1 ? allModules[modIdx + 1] : null;

  const accent = MODULE_ACCENTS[module.id] ?? MODULE_ACCENTS.m1;

  const activeTableIdx = useMemo(() => {
    if (tables.length === 0) return -1;
    const i = tables.findIndex((t) => t.id === selectedTableId);
    return i >= 0 ? i : 0;
  }, [tables, selectedTableId]);

  const activeTable = activeTableIdx >= 0 ? tables[activeTableIdx] : null;

  const toggleTableMastered = (tbl: ReferenceTableEntry) => {
    const id = `tblfc-${tbl.id}`;
    const isMastered = cardStatusById[id] === 'mastered';
    onMarkDecisionCard(id, isMastered ? 'review' : 'mastered');
  };

  const serviceTabs: {
    id: ModuleServiceTab;
    label: string;
    count?: number;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'tables', label: 'Decision Tables', count: tables.length, icon: Table2 },
    { id: 'mindmaps', label: 'Card Trees', count: sectionMindMaps.length, icon: Network },
    { id: 'flashcards', label: 'Flashcards', count: tables.length, icon: Layers },
    { id: 'match', label: 'Match Game', count: tables.length, icon: Gamepad2 },
    { id: 'quiz', label: 'Quizzes', count: questions.length, icon: GraduationCap },
    ...(labs.length > 0 ? [{ id: 'studio' as const, label: 'Code Studio', count: labs.length, icon: Terminal }] : []),
    ...(glossary.length > 0 ? [{ id: 'glossary' as const, label: 'Glossary', count: glossary.length, icon: BookMarked }] : []),
  ];

  // Full-width container for Code Studio; spacious max-w-6xl for study tabs
  const containerClass =
    service === 'studio'
      ? 'w-full'
      : 'max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-5';

  return (
    <div className={containerClass}>
      {/* Clean Full-Width Module Header + 7-Service Bar */}
      <div className={service === 'studio' ? 'px-4 pt-3 pb-2 bg-[var(--bg-canvas)] border-b border-[var(--border-subtle)]' : ''}>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden shadow-xs">
          <div className={`h-1.5 w-full ${accent.bar}`} />

          <div className="px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={onBackToModules}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent-terracotta)]/50 hover:text-[var(--accent-terracotta)] text-xs font-semibold text-[var(--ink-secondary)] transition-colors cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                All Modules
              </button>

              <span className={`font-mono-code text-xs font-bold px-2 py-0.5 rounded ${accent.soft} ${accent.text} shrink-0`}>
                {module.shortLabel}
              </span>

              <h1 className="font-serif-display text-xl sm:text-2xl text-[var(--ink-primary)] truncate">
                {module.title}
              </h1>

              <span className="hidden md:inline-flex items-center gap-2 text-[11px] font-mono-code text-[var(--ink-muted)] pl-1">
                <span>{masteredTables}/{tables.length} tables</span>
                <span>·</span>
                <span>{masteredQs}/{questions.length} Qs</span>
                {labs.length > 0 && (
                  <>
                    <span>·</span>
                    <span>{doneLabs}/{labs.length} labs</span>
                  </>
                )}
              </span>
            </div>

            {/* Quick Prev / Next Module Switcher */}
            <div className="flex items-center gap-1.5 shrink-0">
              {prevMod && (
                <button
                  type="button"
                  onClick={() => onSwitchModule(prevMod.id, service)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  <ArrowLeft className="w-3 h-3" />
                  {prevMod.shortLabel}
                </button>
              )}
              {nextMod && (
                <button
                  type="button"
                  onClick={() => onSwitchModule(nextMod.id, service)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  {nextMod.shortLabel}
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Full-Service Tabs Strip for THIS Module */}
          <div className="px-4 sm:px-5 py-2 bg-[var(--bg-subtle)]/55 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-1.5">
            {serviceTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = service === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setService(tab.id);
                    if (tab.id !== 'flashcards' && tab.id !== 'match') {
                      setFocusedDrillTable(null);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? tab.id === 'studio'
                        ? 'bg-[#18181B] text-[#F29D80] shadow-xs'
                        : 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs ring-1 ring-[var(--border-subtle)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)]/70 hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span
                      className={`font-mono-code text-[10px] px-1.5 py-0.5 rounded ${
                        isActive
                          ? tab.id === 'studio'
                            ? 'bg-white/15 text-zinc-200'
                            : 'bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]'
                          : 'bg-[var(--bg-surface)]/80 text-[var(--ink-muted)]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* SERVICE 1: DECISION TABLES (Full Width, Zero Sidebar Squeezing!)  */}
      {/* ================================================================= */}
      {service === 'tables' && (
        <div className="space-y-4">
          {/* Clean Table Selector Pills + Focus/All Toggle */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2.5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                {module.shortLabel} Decision Tables ({masteredTables}/{tables.length} mastered)
              </span>
              <div className="inline-flex rounded-xl p-0.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setTableDensity('focus')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                    tableDensity === 'focus'
                      ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Maximize2 className="w-3 h-3" />
                  Focus 1
                </button>
                <button
                  type="button"
                  onClick={() => setTableDensity('all')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                    tableDensity === 'all'
                      ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <LayoutList className="w-3 h-3" />
                  All ({tables.length})
                </button>
              </div>
            </div>

            {tableDensity === 'focus' && (
              <div className="flex flex-wrap gap-1.5">
                {tables.map((tbl, idx) => {
                  const isSel = activeTable?.id === tbl.id;
                  const isDone = cardStatusById[`tblfc-${tbl.id}`] === 'mastered';
                  return (
                    <button
                      key={tbl.id}
                      type="button"
                      onClick={() => setSelectedTableId(tbl.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                        isSel
                          ? 'border-[var(--accent-terracotta)] bg-[var(--accent-clay-soft)]/70 text-[var(--accent-terracotta)] font-semibold shadow-xs'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-sage)] shrink-0" />
                      ) : (
                        <span className="font-mono-code text-[10px] opacity-70">{idx + 1}.</span>
                      )}
                      <span className="truncate max-w-[240px]">{tbl.title}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {tableDensity === 'focus' && activeTable ? (
            <div className="space-y-4">
              <DecisionTableCard
                key={activeTable.id}
                table={activeTable}
                cardStatus={cardStatusById[`tblfc-${activeTable.id}`]}
                onToggleMastered={() => toggleTableMastered(activeTable)}
                onPracticeFlashcards={(t) => {
                  setFocusedDrillTable(t);
                  setService('flashcards');
                }}
                onPracticeQuiz={() => setService('quiz')}
                onPracticeMatch={(t) => {
                  setFocusedDrillTable(t);
                  setService('match');
                }}
              />

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  disabled={activeTableIdx <= 0}
                  onClick={() => setSelectedTableId(tables[activeTableIdx - 1].id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] disabled:opacity-40 font-semibold text-[var(--ink-primary)] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Prev Table
                </button>
                <span className="font-mono-code text-[var(--ink-muted)]">
                  {module.shortLabel} · Table <strong className="text-[var(--ink-primary)]">{activeTableIdx + 1}</strong> of {tables.length}
                </span>
                <button
                  type="button"
                  disabled={activeTableIdx >= tables.length - 1}
                  onClick={() => setSelectedTableId(tables[activeTableIdx + 1].id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:opacity-90 disabled:opacity-40 font-semibold cursor-pointer"
                >
                  Next Table
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {tables.map((tbl) => (
                <DecisionTableCard
                  key={tbl.id}
                  table={tbl}
                  cardStatus={cardStatusById[`tblfc-${tbl.id}`]}
                  onToggleMastered={() => toggleTableMastered(tbl)}
                  onPracticeFlashcards={(t) => {
                    setFocusedDrillTable(t);
                    setService('flashcards');
                  }}
                  onPracticeQuiz={() => setService('quiz')}
                  onPracticeMatch={(t) => {
                    setFocusedDrillTable(t);
                    setService('match');
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* SERVICE 2: CARD-STYLE MIND MAPS (Scoped to This Module!)          */}
      {/* ================================================================= */}
      {service === 'mindmaps' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 flex flex-wrap items-center gap-1.5 shadow-xs">
            {sectionMindMaps.map((sm, idx) => (
              <button
                key={sm.id}
                type="button"
                onClick={() => {
                  setShowPoster(false);
                  setSelectedMapIdx(idx);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                  !showPoster && selectedMapIdx === idx
                    ? 'border-[var(--accent-terracotta)] bg-[var(--accent-clay-soft)]/70 text-[var(--accent-terracotta)] shadow-xs'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] text-[var(--ink-secondary)]'
                }`}
              >
                <Network className="w-3 h-3" />
                {sm.shortTitle}
              </button>
            ))}
            {posterMindMap && (
              <button
                type="button"
                onClick={() => setShowPoster(true)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                  showPoster
                    ? 'border-[var(--accent-terracotta)] bg-[var(--accent-clay-soft)]/70 text-[var(--accent-terracotta)] shadow-xs'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] text-[var(--ink-secondary)]'
                }`}
              >
                <Layers className="w-3 h-3" />
                {module.shortLabel} Overview Poster
              </button>
            )}
          </div>

          {showPoster && posterMindMap ? (
            <MindMapCard
              mindMap={posterMindMap}
              onJumpToModule={() => setService('tables')}
            />
          ) : sectionMindMaps[selectedMapIdx] ? (
            <InteractiveMindMap
              key={sectionMindMaps[selectedMapIdx].id}
              mindMap={sectionMindMaps[selectedMapIdx]}
              defaultExpandedLevel="top"
              onJumpToLesson={() => setService('tables')}
            />
          ) : null}
        </div>
      )}

      {/* ================================================================= */}
      {/* SERVICE 3: FLASHCARDS (Whole-Table & Row Cards of This Module!)   */}
      {/* ================================================================= */}
      {service === 'flashcards' && (
        <DecisionTableTrainer
          mode="flashcards"
          tables={tables}
          focusedTable={focusedDrillTable}
          onClearFocusTable={() => setFocusedDrillTable(null)}
          decisionStudy={progress.decisionStudy}
          onMarkCard={onMarkDecisionCard}
          onRecordDrill={onRecordDecisionDrill}
          onJumpToLesson={() => setService('tables')}
        />
      )}

      {/* ================================================================= */}
      {/* SERVICE 4: ARRANGE & MATCH GAME (Scoped to This Module!)          */}
      {/* ================================================================= */}
      {service === 'match' && (
        <DecisionMatchGame
          tables={tables}
          focusedTable={focusedDrillTable}
          onClearFocusTable={() => setFocusedDrillTable(null)}
          decisionStudy={progress.decisionStudy}
          onRecordMatchWin={onRecordDecisionMatchWin}
        />
      )}

      {/* ================================================================= */}
      {/* SERVICE 5: QUIZZES & DIAGNOSTIC (Scoped to This Module!)          */}
      {/* ================================================================= */}
      {service === 'quiz' && (
        <Suspense fallback={<MiniFallback />}>
          <QuizHubView
            modules={[module]}
            questions={questions}
            progress={progress}
            initialModuleFilter={module.id}
            onRecordAnswer={onRecordAnswer}
            onToggleFlag={onToggleFlag}
            onRecordModuleExam={onRecordModuleExam}
            onRecordMockExam={onRecordMockExam}
            onJumpToLesson={(_m, scrId) => {
              const found = tables.find((t) => t.screenId === scrId) ?? tables[0];
              if (found) setSelectedTableId(found.id);
              setService('tables');
            }}
            onLaunchLab={(labId) => {
              setActiveLabId(labId);
              setService('studio');
            }}
          />
        </Suspense>
      )}

      {/* ================================================================= */}
      {/* SERVICE 6: CODE STUDIO LABS (Scoped to This Module!)              */}
      {/* ================================================================= */}
      {service === 'studio' && labs.length > 0 && (
        <Suspense fallback={<MiniFallback />}>
          <StudioView
            labs={labs}
            activeLabId={activeLabId}
            completedLabIds={progress.labs.completedLabIds}
            savedFileOverrides={progress.labs.fileOverridesByLabId}
            savedModeByLab={progress.labs.lastModeByLabId}
            liveApiEnabled={liveApiEnabled}
            onSelectLab={setActiveLabId}
            onSaveLabFiles={onSaveLabFiles}
            onResetLabFiles={onResetLabFiles}
            onSetLabMode={onSetLabMode}
            onMarkLabComplete={onMarkLabComplete}
            onSetLiveApiEnabled={onSetLiveApiEnabled}
            onJumpToLesson={() => setService('tables')}
          />
        </Suspense>
      )}

      {/* ================================================================= */}
      {/* SERVICE 7: GLOSSARY (Plain-English Terms of This Module!)         */}
      {/* ================================================================= */}
      {service === 'glossary' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {glossary.map((entry) => (
            <div
              key={entry.id}
              className="card-tree-node rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden flex flex-col justify-between"
            >
              <div className={`h-1 w-full ${accent.bar}`} />
              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2.5">
                    <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                      {entry.term}
                    </h3>
                    <span className={`font-mono-code text-[10px] font-bold px-2 py-0.5 rounded ${accent.soft} ${accent.text} shrink-0`}>
                      {module.shortLabel}
                    </span>
                  </div>
                  <div className="rounded-xl bg-[var(--accent-amber-soft)]/55 border border-[var(--accent-amber)]/20 px-3 py-2 mb-2.5">
                    <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--accent-terracotta)] mb-0.5">
                      <Lightbulb className="w-3 h-3" />
                      In Simple English
                    </div>
                    <p className="text-[13px] text-[var(--ink-primary)] leading-snug">
                      <AutoKeywordText text={getSimpleEnglishForTerm(entry.term, entry.definition)} />
                    </p>
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                    <AutoKeywordText text={entry.definition} />
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const found = tables.find((t) => t.screenId === entry.screenId) ?? tables[0];
                    if (found) setSelectedTableId(found.id);
                    setService('tables');
                  }}
                  className="self-start inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-terracotta)] hover:underline cursor-pointer"
                >
                  Open Related {module.shortLabel} Table →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
