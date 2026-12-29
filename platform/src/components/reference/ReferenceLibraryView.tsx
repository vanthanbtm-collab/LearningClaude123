import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Gamepad2,
  GraduationCap,
  Layers,
  LayoutList,
  Lightbulb,
  Maximize2,
  Network,
  Search,
  Table2,
  X,
} from 'lucide-react';
import type { CourseModule, GlossaryEntry, ReferenceTableEntry } from '../../types/curriculum';
import type { DecisionStudyProgress } from '../../types/progress';
import { CHAPTER_MINDMAPS } from '../../data/mindmaps';
import { getSimpleEnglishForTerm } from '../../utils/keywords';
import {
  buildDecisionFlashcards,
  buildMatchRounds,
  buildMatrixDrillQuestions,
  buildScenarioDrillQuestions,
} from '../../utils/decision-study';
import { buildSectionMindMaps } from '../../utils/mindmap-builder';
import { MindMapCard } from '../shared/MindMapViewer';
import { InteractiveMindMap } from '../shared/InteractiveMindMap';
import { AutoKeywordText } from '../shared/KeywordHighlight';
import { DecisionTableCard } from '../shared/DecisionTableCard';
import { DecisionTableTrainer } from '../shared/DecisionTableTrainer';
import { DecisionMatchGame } from '../shared/DecisionMatchGame';

interface ReferenceLibraryViewProps {
  activeSection: 'tables' | 'mindmaps' | 'glossary';
  modules: CourseModule[];
  glossary: GlossaryEntry[];
  tables: ReferenceTableEntry[];
  decisionStudy?: DecisionStudyProgress;
  initialSearch?: string;
  initialModuleFilter?: string;
  initialTableStudyMode?: 'browse' | 'flashcards' | 'quiz' | 'match';
  targetTableId?: string | null;
  activeMindMapId?: string | null;
  navigationTick?: number;
  onSelectActiveTable?: (moduleId: string, tableId: string) => void;
  onSelectActiveMindMap?: (mindMapId: string, kind: 'section' | 'poster') => void;
  onMarkDecisionCard: (cardId: string, status: 'mastered' | 'review') => void;
  onRecordDecisionDrill: (drillId: string, isCorrect: boolean, currentStreak: number) => void;
  onRecordDecisionMatchWin: (tableId: string, elapsedMs: number) => void;
  onJumpToTable: (moduleId: string, screenId: string) => void;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

export const ReferenceLibraryView: React.FC<ReferenceLibraryViewProps> = ({
  activeSection,
  modules,
  glossary,
  tables,
  decisionStudy,
  initialSearch = '',
  initialModuleFilter = 'all',
  initialTableStudyMode = 'browse',
  targetTableId = null,
  activeMindMapId = null,
  navigationTick = 0,
  onSelectActiveTable,
  onSelectActiveMindMap,
  onMarkDecisionCard,
  onRecordDecisionDrill,
  onRecordDecisionMatchWin,
  onJumpToTable,
}) => {
  const [mindMapSubTab, setMindMapSubTab] = useState<'sections' | 'posters'>('sections');
  const [mindMapDensity, setMindMapDensity] = useState<'focus' | 'all'>('focus');
  const [browseDensity, setBrowseDensity] = useState<'focus' | 'all'>('focus');
  const [tableStudyMode, setTableStudyMode] = useState<'browse' | 'flashcards' | 'quiz' | 'match'>(
    initialTableStudyMode
  );
  const [focusedTable, setFocusedTable] = useState<ReferenceTableEntry | null>(null);
  const [query, setQuery] = useState(initialSearch);
  const [moduleFilter, setModuleFilter] = useState<string>(initialModuleFilter);
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [glossaryLetter, setGlossaryLetter] = useState<string>('ALL');

  const cardStatusById = decisionStudy?.cardStatusById ?? {};

  useEffect(() => {
    setModuleFilter(initialModuleFilter);
    setTopicFilter('all');
    setFocusedTable(null);
    if (activeSection === 'tables') {
      setTableStudyMode(initialTableStudyMode);
    }
    if (activeSection === 'mindmaps' && activeMindMapId?.startsWith('poster-')) {
      setMindMapSubTab('posters');
    } else if (activeSection === 'mindmaps' && activeMindMapId) {
      setMindMapSubTab('sections');
    }
    if (initialSearch) {
      setQuery(initialSearch);
    }
  }, [activeSection, initialModuleFilter, initialTableStudyMode, initialSearch, activeMindMapId, navigationTick]);

  const allSectionMindMaps = useMemo(
    () => buildSectionMindMaps(modules, tables),
    [modules, tables]
  );

  const filteredSectionMindMaps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allSectionMindMaps.filter((mm) => {
      if (moduleFilter !== 'all' && mm.moduleId !== moduleFilter) return false;
      if (!q) return true;
      const branchText = mm.branches
        .map(
          (b) =>
            `${b.title} ${b.leaves.map((l) => l.text).join(' ')} ${(b.children ?? [])
              .map((c) => c.title)
              .join(' ')}`
        )
        .join(' ');
      return `${mm.title} ${mm.subtitle} ${mm.topicCluster} ${branchText}`.toLowerCase().includes(q);
    });
  }, [allSectionMindMaps, query, moduleFilter]);

  const filteredPosters = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHAPTER_MINDMAPS.filter((mm) => {
      if (moduleFilter !== 'all' && mm.moduleId !== moduleFilter) return false;
      if (!q) return true;
      return `${mm.title} ${mm.subtitle} ${mm.keyBranches.join(' ')}`.toLowerCase().includes(q);
    });
  }, [query, moduleFilter]);

  const availableTopics = useMemo(() => {
    const set = new Set<string>();
    for (const tbl of tables) {
      if (moduleFilter !== 'all' && tbl.moduleId !== moduleFilter) continue;
      set.add(tbl.topicCluster);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [tables, moduleFilter]);

  const effectiveTopicFilter = availableTopics.includes(topicFilter) ? topicFilter : 'all';

  const filteredTables = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tables.filter((tbl) => {
      if (moduleFilter !== 'all' && tbl.moduleId !== moduleFilter) return false;
      if (effectiveTopicFilter !== 'all' && tbl.topicCluster !== effectiveTopicFilter) return false;
      if (!q) return true;
      const hay = `${tbl.title} ${tbl.topicCluster} ${tbl.moduleTitle} ${tbl.examTip ?? ''} ${tbl.headers.join(' ')} ${tbl.rows.flat().join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [tables, moduleFilter, effectiveTopicFilter, query]);

  // Active focused Decision Table in Master-Detail mode
  const activeTableIndex = useMemo(() => {
    if (filteredTables.length === 0) return -1;
    if (targetTableId) {
      const idx = filteredTables.findIndex((t) => t.id === targetTableId);
      if (idx !== -1) return idx;
    }
    return 0;
  }, [filteredTables, targetTableId]);

  const activeSingleTable = activeTableIndex >= 0 ? filteredTables[activeTableIndex] : null;

  // Active focused Mind Map in Master-Detail mode
  const activeSectionIdx = useMemo(() => {
    if (filteredSectionMindMaps.length === 0) return -1;
    if (activeMindMapId && !activeMindMapId.startsWith('poster-')) {
      const idx = filteredSectionMindMaps.findIndex((m) => m.id === activeMindMapId);
      if (idx !== -1) return idx;
    }
    return 0;
  }, [filteredSectionMindMaps, activeMindMapId]);

  const activeSingleSectionMap =
    activeSectionIdx >= 0 ? filteredSectionMindMaps[activeSectionIdx] : null;

  const activePosterIdx = useMemo(() => {
    if (filteredPosters.length === 0) return -1;
    if (activeMindMapId?.startsWith('poster-')) {
      const modId = activeMindMapId.replace(/^poster-/, '');
      const idx = filteredPosters.findIndex((p) => p.moduleId === modId);
      if (idx !== -1) return idx;
    }
    return 0;
  }, [filteredPosters, activeMindMapId]);

  const activeSinglePoster = activePosterIdx >= 0 ? filteredPosters[activePosterIdx] : null;

  // Keyboard ArrowLeft / ArrowRight navigation in Focused Single-Item Stage
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (activeSection === 'tables' && tableStudyMode === 'browse' && browseDensity === 'focus') {
        if (e.key === 'ArrowRight' && activeTableIndex >= 0 && activeTableIndex < filteredTables.length - 1) {
          const next = filteredTables[activeTableIndex + 1];
          onSelectActiveTable?.(next.moduleId, next.id);
        } else if (e.key === 'ArrowLeft' && activeTableIndex > 0) {
          const prev = filteredTables[activeTableIndex - 1];
          onSelectActiveTable?.(prev.moduleId, prev.id);
        }
      } else if (activeSection === 'mindmaps' && mindMapDensity === 'focus' && mindMapSubTab === 'sections') {
        if (
          e.key === 'ArrowRight' &&
          activeSectionIdx >= 0 &&
          activeSectionIdx < filteredSectionMindMaps.length - 1
        ) {
          onSelectActiveMindMap?.(filteredSectionMindMaps[activeSectionIdx + 1].id, 'section');
        } else if (e.key === 'ArrowLeft' && activeSectionIdx > 0) {
          onSelectActiveMindMap?.(filteredSectionMindMaps[activeSectionIdx - 1].id, 'section');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    activeSection,
    tableStudyMode,
    browseDensity,
    activeTableIndex,
    filteredTables,
    onSelectActiveTable,
    mindMapDensity,
    mindMapSubTab,
    activeSectionIdx,
    filteredSectionMindMaps,
    onSelectActiveMindMap,
  ]);

  const filteredFlashcardCount = useMemo(
    () => buildDecisionFlashcards(filteredTables).length,
    [filteredTables]
  );

  const filteredQuizCount = useMemo(
    () =>
      buildScenarioDrillQuestions(filteredTables).length +
      buildMatrixDrillQuestions(filteredTables, 'reverse').length,
    [filteredTables]
  );

  const filteredMatchCount = useMemo(
    () => buildMatchRounds(filteredTables).length,
    [filteredTables]
  );

  // Glossary filtering + A-Z letters
  const glossaryLetters = useMemo(() => {
    const set = new Set<string>();
    for (const item of glossary) {
      if (moduleFilter !== 'all' && item.moduleId !== moduleFilter) continue;
      const first = item.term.trim().charAt(0).toUpperCase();
      if (/[A-Z]/.test(first)) set.add(first);
    }
    return Array.from(set).sort();
  }, [glossary, moduleFilter]);

  const filteredGlossary = useMemo(() => {
    const q = query.trim().toLowerCase();
    return glossary.filter((item) => {
      if (moduleFilter !== 'all' && item.moduleId !== moduleFilter) return false;
      if (glossaryLetter !== 'ALL' && item.term.trim().charAt(0).toUpperCase() !== glossaryLetter) {
        return false;
      }
      if (!q) return true;
      return item.term.toLowerCase().includes(q) || item.definition.toLowerCase().includes(q);
    });
  }, [glossary, query, moduleFilter, glossaryLetter]);

  const toggleTableMastered = (tbl: ReferenceTableEntry) => {
    const id = `tblfc-${tbl.id}`;
    const isMastered = cardStatusById[id] === 'mastered';
    onMarkDecisionCard(id, isMastered ? 'review' : 'mastered');
  };

  // =========================================================================
  // MIND MAPS — MASTER-DETAIL FOCUS STAGE
  // =========================================================================
  if (activeSection === 'mindmaps') {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 space-y-4">
        {/* Compact 1-Row Control Bar */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shadow-xs">
          <div className="inline-flex rounded-xl p-1 bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setMindMapSubTab('sections')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                mindMapSubTab === 'sections'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              Section Trees ({filteredSectionMindMaps.length})
            </button>
            <button
              type="button"
              onClick={() => setMindMapSubTab('posters')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                mindMapSubTab === 'posters'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Module Posters ({filteredPosters.length})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--ink-primary)] focus:outline-none"
            >
              <option value="all">All M1–M5</option>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.shortLabel}: {m.title}
                </option>
              ))}
            </select>

            <div className="inline-flex rounded-xl p-0.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setMindMapDensity('focus')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  mindMapDensity === 'focus'
                    ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Maximize2 className="w-3 h-3" />
                Focus 1
              </button>
              <button
                type="button"
                onClick={() => setMindMapDensity('all')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  mindMapDensity === 'all'
                    ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <LayoutList className="w-3 h-3" />
                Show All
              </button>
            </div>
          </div>
        </div>

        {/* Active Mind Map Content */}
        {mindMapSubTab === 'posters' ? (
          mindMapDensity === 'focus' && activeSinglePoster ? (
            <div className="space-y-4">
              <MindMapCard
                mindMap={activeSinglePoster}
                onJumpToModule={(modId) => onJumpToTable(modId, `${modId}-s02`)}
              />
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  disabled={activePosterIdx <= 0}
                  onClick={() =>
                    onSelectActiveMindMap?.(
                      `poster-${filteredPosters[activePosterIdx - 1].moduleId}`,
                      'poster'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] disabled:opacity-40 font-semibold text-[var(--ink-primary)] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Prev Poster
                </button>
                <span className="font-mono-code text-[var(--ink-muted)]">
                  Poster {activePosterIdx + 1} / {filteredPosters.length}
                </span>
                <button
                  type="button"
                  disabled={activePosterIdx >= filteredPosters.length - 1}
                  onClick={() =>
                    onSelectActiveMindMap?.(
                      `poster-${filteredPosters[activePosterIdx + 1].moduleId}`,
                      'poster'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] disabled:opacity-40 font-semibold text-[var(--ink-primary)] cursor-pointer"
                >
                  Next Poster
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {filteredPosters.map((mm) => (
                <MindMapCard
                  key={mm.moduleId}
                  mindMap={mm}
                  onJumpToModule={(modId) => onJumpToTable(modId, `${modId}-s02`)}
                />
              ))}
            </div>
          )
        ) : filteredSectionMindMaps.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--ink-muted)]">
            No section mind maps match your filter.
          </div>
        ) : mindMapDensity === 'focus' && activeSingleSectionMap ? (
          <div className="space-y-4">
            <InteractiveMindMap
              key={activeSingleSectionMap.id}
              mindMap={activeSingleSectionMap}
              defaultExpandedLevel="top"
              onJumpToLesson={onJumpToTable}
            />
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <button
                type="button"
                disabled={activeSectionIdx <= 0}
                onClick={() =>
                  onSelectActiveMindMap?.(filteredSectionMindMaps[activeSectionIdx - 1].id, 'section')
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] disabled:opacity-40 font-semibold text-[var(--ink-primary)] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Prev Section
              </button>
              <span className="font-mono-code text-[var(--ink-muted)]">
                {activeSingleSectionMap.moduleId.toUpperCase()} · Section {activeSectionIdx + 1} of{' '}
                {filteredSectionMindMaps.length} (←/→)
              </span>
              <button
                type="button"
                disabled={activeSectionIdx >= filteredSectionMindMaps.length - 1}
                onClick={() =>
                  onSelectActiveMindMap?.(filteredSectionMindMaps[activeSectionIdx + 1].id, 'section')
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:opacity-90 disabled:opacity-40 font-semibold cursor-pointer"
              >
                Next Section
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredSectionMindMaps.map((sm) => (
              <div key={sm.id} id={sm.id} className="scroll-mt-20">
                <InteractiveMindMap
                  mindMap={sm}
                  defaultExpandedLevel="top"
                  onJumpToLesson={onJumpToTable}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // GLOSSARY — COMPACT A–Z JUMP RIBBON + CONCEPT CARDS
  // =========================================================================
  if (activeSection === 'glossary') {
    const modBar: Record<string, string> = {
      m1: 'bg-[#D97757]',
      m2: 'bg-[#0284C7]',
      m3: 'bg-[#7C3AED]',
      m4: 'bg-[#E11D48]',
      m5: 'bg-[#2F7D57]',
    };
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 space-y-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-3 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search glossary terms & plain-English explanations…"
                className="w-full pl-9 pr-7 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-terracotta)]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={moduleFilter}
                onChange={(e) => {
                  setModuleFilter(e.target.value);
                  setGlossaryLetter('ALL');
                }}
                className="px-2.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--ink-primary)] focus:outline-none"
              >
                <option value="all">All Modules ({glossary.length})</option>
                {modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.shortLabel}: {m.title}
                  </option>
                ))}
              </select>
              <span className="text-xs text-[var(--ink-muted)] font-mono-code">
                {filteredGlossary.length} terms
              </span>
            </div>
          </div>

          {/* Compact A–Z Quick Jump Ribbon */}
          <div className="flex flex-wrap items-center gap-1 pt-2 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setGlossaryLetter('ALL')}
              className={`px-2 py-0.5 rounded-md text-[11px] font-mono-code font-bold cursor-pointer transition-colors ${
                glossaryLetter === 'ALL'
                  ? 'bg-[var(--accent-terracotta)] text-white'
                  : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              ALL
            </button>
            {glossaryLetters.map((letter) => (
              <button
                key={letter}
                type="button"
                onClick={() => setGlossaryLetter(letter)}
                className={`w-6 h-6 rounded-md text-[11px] font-mono-code font-bold cursor-pointer transition-colors ${
                  glossaryLetter === letter
                    ? 'bg-[var(--accent-terracotta)] text-white'
                    : 'bg-[var(--bg-subtle)]/70 text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {letter}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredGlossary.map((entry) => (
            <div
              key={entry.id}
              className="card-tree-node rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden flex flex-col justify-between"
            >
              <div className={`h-1 w-full ${modBar[entry.moduleId] ?? 'bg-[#D97757]'}`} />
              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2.5">
                    <h3 className="text-base font-semibold text-[var(--ink-primary)]">{entry.term}</h3>
                    <span className="font-mono-code text-[10px] font-bold px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--ink-secondary)] shrink-0">
                      {entry.moduleId.toUpperCase()}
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
                  onClick={() => onJumpToTable(entry.moduleId, entry.screenId)}
                  className="self-start inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-terracotta)] hover:underline cursor-pointer"
                >
                  View Decision Table ({entry.moduleId.toUpperCase()})
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // =========================================================================
  // DECISION TABLES — SLIM 1-ROW BAR + MASTER-DETAIL FOCUS STAGE
  // =========================================================================
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 space-y-4">
      {/* Slim 1-Row Workspace Control Bar (replaces 4 stacked boxes!) */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shadow-xs">
        {/* Study Mode Switcher */}
        <div className="inline-flex flex-wrap rounded-xl p-1 bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => {
              setTableStudyMode('browse');
              setFocusedTable(null);
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              tableStudyMode === 'browse'
                ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Table2 className="w-3.5 h-3.5" />
            Study ({filteredTables.length})
          </button>
          <button
            type="button"
            onClick={() => setTableStudyMode('flashcards')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              tableStudyMode === 'flashcards'
                ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Flashcards ({filteredTables.length}·{filteredFlashcardCount})
          </button>
          <button
            type="button"
            onClick={() => setTableStudyMode('quiz')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              tableStudyMode === 'quiz'
                ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            Quiz ({filteredQuizCount})
          </button>
          <button
            type="button"
            onClick={() => setTableStudyMode('match')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              tableStudyMode === 'match'
                ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            Match ({filteredMatchCount})
          </button>
        </div>

        {/* Right Controls: Module Scope + Focus/All Toggle + Topic Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={moduleFilter}
            onChange={(e) => {
              setModuleFilter(e.target.value);
              setTopicFilter('all');
              setFocusedTable(null);
            }}
            className="px-2.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--ink-primary)] focus:outline-none"
          >
            <option value="all">All M1–M5 ({tables.length})</option>
            {modules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.shortLabel}: {m.title}
              </option>
            ))}
          </select>

          {availableTopics.length > 1 && (
            <select
              value={effectiveTopicFilter}
              onChange={(e) => {
                setTopicFilter(e.target.value);
                setFocusedTable(null);
              }}
              className="hidden xl:block px-2.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs text-[var(--ink-primary)] focus:outline-none max-w-[175px] truncate shrink-0"
            >
              <option value="all">All Topics ({availableTopics.length})</option>
              {availableTopics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          )}

          {tableStudyMode === 'browse' && (
            <div className="inline-flex rounded-xl p-0.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setBrowseDensity('focus')}
                title="Focus one Decision Table cleanly at a time"
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  browseDensity === 'focus'
                    ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Maximize2 className="w-3 h-3" />
                Focus 1
              </button>
              <button
                type="button"
                onClick={() => setBrowseDensity('all')}
                title="Show all tables in the current scope vertically"
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  browseDensity === 'all'
                    ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <LayoutList className="w-3 h-3" />
                All ({filteredTables.length})
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Stage */}
      {tableStudyMode === 'match' ? (
        <DecisionMatchGame
          tables={filteredTables}
          focusedTable={focusedTable}
          onClearFocusTable={() => setFocusedTable(null)}
          decisionStudy={decisionStudy}
          onRecordMatchWin={onRecordDecisionMatchWin}
        />
      ) : tableStudyMode !== 'browse' ? (
        <DecisionTableTrainer
          mode={tableStudyMode}
          tables={filteredTables}
          focusedTable={focusedTable}
          onClearFocusTable={() => setFocusedTable(null)}
          decisionStudy={decisionStudy}
          onMarkCard={onMarkDecisionCard}
          onRecordDrill={onRecordDecisionDrill}
          onJumpToLesson={onJumpToTable}
        />
      ) : filteredTables.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--ink-muted)]">
          No decision tables match your current filter.
        </div>
      ) : browseDensity === 'focus' && activeSingleTable ? (
        /* FOCUSED SINGLE-TABLE MASTER-DETAIL STAGE */
        <div className="space-y-4">
          <DecisionTableCard
            key={activeSingleTable.id}
            table={activeSingleTable}
            cardStatus={cardStatusById[`tblfc-${activeSingleTable.id}`]}
            onToggleMastered={() => toggleTableMastered(activeSingleTable)}
            onPracticeFlashcards={(t) => {
              setFocusedTable(t);
              setTableStudyMode('flashcards');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onPracticeQuiz={(t) => {
              setFocusedTable(t);
              setTableStudyMode('quiz');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onPracticeMatch={(t) => {
              setFocusedTable(t);
              setTableStudyMode('match');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />

          {/* Bottom Table Pager & Quick Mastery Bar */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs shadow-xs">
            <button
              type="button"
              disabled={activeTableIndex <= 0}
              onClick={() => {
                const prev = filteredTables[activeTableIndex - 1];
                if (prev) onSelectActiveTable?.(prev.moduleId, prev.id);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] disabled:opacity-40 font-semibold text-[var(--ink-primary)] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Prev Table
            </button>

            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono-code text-[var(--ink-muted)]">
                {activeSingleTable.moduleId.toUpperCase()} · Table{' '}
                <strong className="text-[var(--ink-primary)]">{activeTableIndex + 1}</strong> of{' '}
                {filteredTables.length}
              </span>

              <button
                type="button"
                onClick={() => toggleTableMastered(activeSingleTable)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  cardStatusById[`tblfc-${activeSingleTable.id}`] === 'mastered'
                    ? 'border-[var(--accent-sage)]/50 bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent-sage)] text-[var(--ink-secondary)] hover:text-[var(--accent-sage)]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {cardStatusById[`tblfc-${activeSingleTable.id}`] === 'mastered'
                  ? 'Mastered ✓'
                  : 'Mark Mastered'}
              </button>
            </div>

            <button
              type="button"
              disabled={activeTableIndex >= filteredTables.length - 1}
              onClick={() => {
                const next = filteredTables[activeTableIndex + 1];
                if (next) onSelectActiveTable?.(next.moduleId, next.id);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:opacity-90 disabled:opacity-40 font-semibold cursor-pointer"
            >
              Next Table
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        /* SHOW ALL TABLES IN SCOPE */
        <div className="space-y-5">
          {filteredTables.map((tbl) => (
            <DecisionTableCard
              key={tbl.id}
              table={tbl}
              cardStatus={cardStatusById[`tblfc-${tbl.id}`]}
              onToggleMastered={() => toggleTableMastered(tbl)}
              highlightBadge={targetTableId === tbl.id ? 'Selected' : undefined}
              onPracticeFlashcards={(t) => {
                setFocusedTable(t);
                setTableStudyMode('flashcards');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onPracticeQuiz={(t) => {
                setFocusedTable(t);
                setTableStudyMode('quiz');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onPracticeMatch={(t) => {
                setFocusedTable(t);
                setTableStudyMode('match');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};
