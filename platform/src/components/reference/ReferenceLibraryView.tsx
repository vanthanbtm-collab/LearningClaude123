import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Gamepad2,
  GraduationCap,
  Layers,
  Lightbulb,
  Network,
  Search,
  Table2,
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
  navigationTick?: number;
  onMarkDecisionCard: (cardId: string, status: 'mastered' | 'review') => void;
  onRecordDecisionDrill: (drillId: string, isCorrect: boolean, currentStreak: number) => void;
  onRecordDecisionMatchWin: (tableId: string, elapsedMs: number) => void;
  onJumpToTable: (moduleId: string, screenId: string) => void;
}

const MODULE_META = [
  { id: 'm1', label: 'M1', name: 'MSO Foundations' },
  { id: 'm2', label: 'M2', name: 'Prompting & Agents' },
  { id: 'm3', label: 'M3', name: 'Claude Code & MCP' },
  { id: 'm4', label: 'M4', name: 'Evals & Security' },
  { id: 'm5', label: 'M5', name: 'Accelerators & IP' },
] as const;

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
  navigationTick = 0,
  onMarkDecisionCard,
  onRecordDecisionDrill,
  onRecordDecisionMatchWin,
  onJumpToTable,
}) => {
  const [mindMapSubTab, setMindMapSubTab] = useState<'sections' | 'posters' | 'all'>('sections');
  const [tableStudyMode, setTableStudyMode] = useState<'browse' | 'flashcards' | 'quiz' | 'match'>(
    initialTableStudyMode
  );
  const [focusedTable, setFocusedTable] = useState<ReferenceTableEntry | null>(null);
  const [query, setQuery] = useState(initialSearch);
  const [moduleFilter, setModuleFilter] = useState<string>(initialModuleFilter);
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [quickJumpOpen, setQuickJumpOpen] = useState<boolean>(false);

  useEffect(() => {
    setModuleFilter(initialModuleFilter);
    setTopicFilter('all');
    setFocusedTable(null);
    if (activeSection === 'tables') {
      setTableStudyMode(initialTableStudyMode);
    }
    if (initialSearch) {
      setQuery(initialSearch);
    }
  }, [activeSection, initialModuleFilter, initialTableStudyMode, initialSearch, navigationTick]);

  // Smooth scroll directly to a targeted Decision Table when routed from Quiz / Lab / Glossary / Search
  useEffect(() => {
    if (activeSection !== 'tables' || tableStudyMode !== 'browse' || !targetTableId) return;
    const timer = setTimeout(() => {
      const el = document.getElementById(`tbl-${targetTableId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
    return () => clearTimeout(timer);
  }, [activeSection, tableStudyMode, targetTableId, navigationTick]);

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

  const filteredMindMaps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHAPTER_MINDMAPS.filter((mm) => {
      if (moduleFilter !== 'all' && mm.moduleId !== moduleFilter) return false;
      if (!q) return true;
      return `${mm.title} ${mm.subtitle} ${mm.keyBranches.join(' ')}`.toLowerCase().includes(q);
    });
  }, [query, moduleFilter]);

  const filteredGlossary = useMemo(() => {
    const q = query.trim().toLowerCase();
    return glossary.filter((item) => {
      if (moduleFilter !== 'all' && item.moduleId !== moduleFilter) return false;
      if (!q) return true;
      return item.term.toLowerCase().includes(q) || item.definition.toLowerCase().includes(q);
    });
  }, [glossary, query, moduleFilter]);

  const totalScenarioCount = useMemo(
    () => tables.reduce((sum, t) => sum + (t.scenarios?.length ?? 0), 0),
    [tables]
  );

  const moduleCoverageStats = useMemo(
    () =>
      MODULE_META.map((mod) => {
        const modTables = tables.filter((t) => t.moduleId === mod.id);
        const modScenarios = modTables.reduce((sum, t) => sum + (t.scenarios?.length ?? 0), 0);
        const modMastered = modTables.filter(
          (t) => decisionStudy?.cardStatusById[`tblfc-${t.id}`] === 'mastered'
        ).length;
        return {
          ...mod,
          total: modTables.length,
          mastered: modMastered,
          scenarios: modScenarios,
        };
      }),
    [tables, decisionStudy]
  );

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
      const scenarioText = (tbl.scenarios ?? [])
        .map((sc) => `${sc.title} ${sc.situation} ${sc.question} ${sc.decision}`)
        .join(' ');
      const codeText = tbl.codeExample
        ? `${tbl.codeExample.title} ${tbl.codeExample.filename ?? ''} ${tbl.codeExample.caption ?? ''}`
        : '';
      const hay = `${tbl.title} ${tbl.screenTitle} ${tbl.topicCluster} ${tbl.examTip ?? ''} ${scenarioText} ${codeText} ${tbl.headers.join(' ')} ${tbl.rows.flat().join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [tables, query, moduleFilter, effectiveTopicFilter]);

  const handleSelectModule = (modId: string) => {
    setModuleFilter(modId);
    setTopicFilter('all');
    setFocusedTable(null);
  };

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

  const sectionHeader =
    activeSection === 'tables'
      ? {
          title: 'Decision Tables & Active-Recall Studio',
          subtitle: `All ${tables.length} distilled engineering decision matrices with copyable code examples, visual table mind maps, Whole-Table & Row flashcards, and ${totalScenarioCount} real-world exam scenarios.`,
        }
      : activeSection === 'mindmaps'
        ? {
            title: 'Detailed Section & Module Mind Maps',
            subtitle: `Explore all ${allSectionMindMaps.length} deep section mind maps (decision matrices, exam rules, traps & labs) plus ${CHAPTER_MINDMAPS.length} module overview posters — exportable to Markdown or SVG.`,
          }
        : {
            title: 'Master Engineering Glossary',
            subtitle: `All ${glossary.length} core CCDV-F certification concepts explained in plain English and linked straight to their Decision Tables.`,
          };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Editorial Dot-Grid Page Header Banner */}
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] bg-dot-grid p-5 sm:p-7 mb-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif-display text-3xl sm:text-4xl text-[var(--ink-primary)] mb-1.5">
              {sectionHeader.title}
            </h1>
            <p className="text-sm text-[var(--ink-secondary)] max-w-3xl leading-relaxed">
              {sectionHeader.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Filter ${activeSection === 'glossary' ? 'terms' : activeSection === 'mindmaps' ? 'card trees' : 'tables, code & scenarios'}…`}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-terracotta)] shadow-xs"
              />
            </div>

            <select
              value={moduleFilter}
              onChange={(e) => handleSelectModule(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--ink-primary)] focus:outline-none shadow-xs"
            >
              <option value="all">All Modules</option>
              <option value="m1">M1: MSO Foundations</option>
              <option value="m2">M2: Prompting &amp; Agents</option>
              <option value="m3">M3: Claude Code &amp; MCP</option>
              <option value="m4">M4: Evals &amp; Security</option>
              <option value="m5">M5: Accelerators &amp; IP</option>
            </select>
          </div>
        </div>
      </div>

      {activeSection === 'mindmaps' ? (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-xl p-1 bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                {(
                  [
                    ['sections', `Detailed Section Mind Maps (${filteredSectionMindMaps.length})`],
                    ['posters', `Module Overview Posters (${filteredMindMaps.length})`],
                    ['all', `All Combined (${filteredSectionMindMaps.length + filteredMindMaps.length})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setMindMapSubTab(key)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      mindMapSubTab === key
                        ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <Network className="w-3.5 h-3.5" />
                    {label}
                  </button>
                ))}
              </div>
              <span className="text-xs text-[var(--ink-muted)]">
                Interactive <strong className="text-[var(--ink-primary)]">Card-Style Trees</strong> · Switch <strong className="text-[var(--ink-primary)]">Card Tree / Leaf Tree</strong> · Export <strong className="text-[var(--ink-primary)]">MD / SVG</strong>
              </span>
            </div>

            {mindMapSubTab !== 'posters' && filteredSectionMindMaps.length > 0 && (
              <div className="pt-2 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setQuickJumpOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)] hover:text-[var(--accent-terracotta)] transition-colors cursor-pointer"
                >
                  {quickJumpOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                  Quick Jump to Section Tree ({filteredSectionMindMaps.length})
                </button>
                {quickJumpOpen && (
                  <div className="mt-2 flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1 animate-[cardReveal_150ms_ease-out]">
                    {filteredSectionMindMaps.map((sm) => (
                      <a
                        key={sm.id}
                        href={`#${sm.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-[var(--accent-terracotta)]/30 bg-[var(--accent-clay-soft)]/45 hover:bg-[var(--accent-clay-soft)] text-[11px] font-medium text-[var(--accent-terracotta)] transition-colors"
                      >
                        <span>{sm.title}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {(mindMapSubTab === 'posters' || mindMapSubTab === 'all') && (
            <div className="space-y-5">
              {mindMapSubTab === 'all' && (
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  Module Overview Posters ({filteredMindMaps.length})
                </h2>
              )}
              {filteredMindMaps.map((mm) => (
                <MindMapCard
                  key={mm.moduleId}
                  mindMap={mm}
                  onJumpToModule={(modId) => onJumpToTable(modId, `${modId}-s02`)}
                />
              ))}
            </div>
          )}

          {(mindMapSubTab === 'sections' || mindMapSubTab === 'all') && (
            <div className="space-y-6">
              {mindMapSubTab === 'all' && (
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)] pt-2">
                  Detailed Section Mind Maps ({filteredSectionMindMaps.length})
                </h2>
              )}
              {filteredSectionMindMaps.length === 0 ? (
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--ink-muted)]">
                  No section mind maps match your filter.
                </div>
              ) : (
                filteredSectionMindMaps.map((sm) => (
                  <div key={sm.id} id={sm.id} className="scroll-mt-20">
                    <InteractiveMindMap
                      mindMap={sm}
                      defaultExpandedLevel="top"
                      onJumpToLesson={onJumpToTable}
                    />
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      ) : activeSection === 'glossary' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredGlossary.map((entry) => {
            const modBar: Record<string, string> = {
              m1: 'bg-[#D97757]',
              m2: 'bg-[#0284C7]',
              m3: 'bg-[#7C3AED]',
              m4: 'bg-[#E11D48]',
              m5: 'bg-[#2F7D57]',
            };
            return (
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
            );
          })}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Module Coverage Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <button
              type="button"
              onClick={() => handleSelectModule('all')}
              className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                moduleFilter === 'all'
                  ? 'border-[var(--accent-terracotta)] bg-[var(--accent-clay-soft)]/60 shadow-xs'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="text-[11px] font-mono-code font-bold text-[var(--accent-terracotta)]">ALL M1–M5</div>
              <div className="text-xs font-semibold text-[var(--ink-primary)] mt-0.5">Full Exam Track</div>
              <div className="text-[11px] text-[var(--ink-muted)] mt-1">
                {tables.length} tables · {totalScenarioCount} Qs
              </div>
            </button>
            {moduleCoverageStats.map((mod) => (
              <button
                key={mod.id}
                type="button"
                onClick={() => handleSelectModule(mod.id)}
                className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                  moduleFilter === mod.id
                    ? 'border-[var(--accent-terracotta)] bg-[var(--accent-clay-soft)]/60 shadow-xs'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono-code font-bold text-[var(--accent-terracotta)]">
                    {mod.label}
                  </span>
                  <span className="text-[10px] font-mono-code text-[var(--ink-muted)]">
                    {mod.mastered}/{mod.total} ✓
                  </span>
                </div>
                <div className="text-xs font-semibold text-[var(--ink-primary)] truncate mt-0.5">{mod.name}</div>
                <div className="text-[11px] text-[var(--ink-muted)] mt-1">
                  {mod.total} tables · {mod.scenarios} Qs
                </div>
              </button>
            ))}
          </div>

          {/* Active-Recall Mode Bar + Topic Filter + Quick Jump */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-xl p-1 bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => {
                    setTableStudyMode('browse');
                    setFocusedTable(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    tableStudyMode === 'browse'
                      ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Table2 className="w-3.5 h-3.5" />
                  Browse Tables ({filteredTables.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTableStudyMode('flashcards')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    tableStudyMode === 'flashcards'
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  Flashcards ({filteredTables.length} Tables · {filteredFlashcardCount} Rows)
                </button>
                <button
                  type="button"
                  onClick={() => setTableStudyMode('quiz')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    tableStudyMode === 'quiz'
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  Multiple-Choice Quiz ({filteredQuizCount})
                </button>
                <button
                  type="button"
                  onClick={() => setTableStudyMode('match')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    tableStudyMode === 'match'
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Gamepad2 className="w-3.5 h-3.5" />
                  Match Game ({filteredMatchCount})
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={effectiveTopicFilter}
                  onChange={(e) => {
                    setTopicFilter(e.target.value);
                    setFocusedTable(null);
                  }}
                  className="px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-terracotta)]"
                >
                  <option value="all">All Topics ({availableTopics.length})</option>
                  {availableTopics.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>

                <span className="text-xs text-[var(--ink-muted)]">
                  Showing <strong className="text-[var(--ink-primary)]">{filteredTables.length}</strong> table{filteredTables.length === 1 ? '' : 's'}
                </span>
              </div>
            </div>

            {tableStudyMode === 'browse' && filteredTables.length > 0 && (
              <div className="pt-2 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setQuickJumpOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)] hover:text-[var(--accent-terracotta)] transition-colors cursor-pointer"
                >
                  {quickJumpOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                  Quick Jump Index ({filteredTables.length} tables)
                </button>
                {quickJumpOpen && (
                  <div className="mt-2 flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1 animate-[cardReveal_150ms_ease-out]">
                    {filteredTables.map((tbl) => (
                      <a
                        key={tbl.id}
                        href={`#tbl-${tbl.id}`}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-[var(--accent-terracotta)]/30 bg-[var(--accent-clay-soft)]/45 text-[var(--accent-terracotta)] hover:bg-[var(--accent-clay-soft)] text-[11px] font-medium transition-colors"
                      >
                        <span className="font-mono-code text-[10px] opacity-80">{tbl.moduleId.toUpperCase()}</span>
                        <span className="truncate max-w-[240px]">{tbl.title}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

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
              No decision tables match your current search/filter.
            </div>
          ) : (
            filteredTables.map((tbl) => (
              <DecisionTableCard
                key={tbl.id}
                table={tbl}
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
            ))
          )}
        </div>
      )}
    </div>
  );
};
