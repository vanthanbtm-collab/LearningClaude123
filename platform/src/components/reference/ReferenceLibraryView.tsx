import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookMarked,
  GraduationCap,
  Layers,
  Lightbulb,
  Network,
  Search,
  Table2,
} from 'lucide-react';
import type { GlossaryEntry, ReferenceTableEntry } from '../../types/curriculum';
import type { DecisionStudyProgress } from '../../types/progress';
import { CHAPTER_MINDMAPS } from '../../data/mindmaps';
import { getSimpleEnglishForTerm } from '../../utils/keywords';
import {
  buildDecisionFlashcards,
  buildMatrixDrillQuestions,
  buildScenarioDrillQuestions,
} from '../../utils/decision-study';
import { MindMapCard } from '../shared/MindMapViewer';
import { AutoKeywordText } from '../shared/KeywordHighlight';
import { DecisionTableCard } from '../shared/DecisionTableCard';
import { DecisionTableTrainer } from '../shared/DecisionTableTrainer';

interface ReferenceLibraryViewProps {
  glossary: GlossaryEntry[];
  tables: ReferenceTableEntry[];
  decisionStudy?: DecisionStudyProgress;
  initialSearch?: string;
  onMarkDecisionCard: (cardId: string, status: 'mastered' | 'review') => void;
  onRecordDecisionDrill: (drillId: string, isCorrect: boolean, currentStreak: number) => void;
  onJumpToLesson: (moduleId: string, screenId: string) => void;
}

const MODULE_META = [
  { id: 'm1', label: 'M1', name: 'MSO Foundations' },
  { id: 'm2', label: 'M2', name: 'Prompting & Agents' },
  { id: 'm3', label: 'M3', name: 'Claude Code & MCP' },
  { id: 'm4', label: 'M4', name: 'Evals & Security' },
  { id: 'm5', label: 'M5', name: 'Accelerators & IP' },
] as const;

export const ReferenceLibraryView: React.FC<ReferenceLibraryViewProps> = ({
  glossary,
  tables,
  decisionStudy,
  initialSearch = '',
  onMarkDecisionCard,
  onRecordDecisionDrill,
  onJumpToLesson,
}) => {
  const [tab, setTab] = useState<'glossary' | 'tables' | 'mindmaps'>(
    initialSearch ? 'glossary' : 'tables'
  );
  const [tableStudyMode, setTableStudyMode] = useState<'browse' | 'flashcards' | 'quiz'>('browse');
  const [focusedTable, setFocusedTable] = useState<ReferenceTableEntry | null>(null);
  const [query, setQuery] = useState(initialSearch);
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [tableSourceFilter, setTableSourceFilter] = useState<'all' | 'cheatsheet' | 'course'>('all');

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

  const supplementalCount = useMemo(
    () => tables.filter((t) => t.isSupplemental).length,
    [tables]
  );
  const totalScenarioCount = useMemo(
    () => tables.reduce((sum, t) => sum + (t.scenarios?.length ?? 0), 0),
    [tables]
  );
  const courseTableCount = tables.length - supplementalCount;

  const moduleCoverageStats = useMemo(
    () =>
      MODULE_META.map((mod) => {
        const modTables = tables.filter((t) => t.moduleId === mod.id);
        const modCheatSheets = modTables.filter((t) => t.isSupplemental).length;
        const modScenarios = modTables.reduce((sum, t) => sum + (t.scenarios?.length ?? 0), 0);
        return {
          ...mod,
          total: modTables.length,
          cheatSheets: modCheatSheets,
          scenarios: modScenarios,
        };
      }),
    [tables]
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
      if (tableSourceFilter === 'cheatsheet' && !tbl.isSupplemental) return false;
      if (tableSourceFilter === 'course' && tbl.isSupplemental) return false;
      if (!q) return true;
      const scenarioText = (tbl.scenarios ?? [])
        .map((sc) => `${sc.title} ${sc.situation} ${sc.question} ${sc.decision}`)
        .join(' ');
      const hay = `${tbl.title} ${tbl.screenTitle} ${tbl.topicCluster} ${tbl.examTip ?? ''} ${scenarioText} ${tbl.headers.join(' ')} ${tbl.rows.flat().join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [tables, query, moduleFilter, effectiveTopicFilter, tableSourceFilter]);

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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="font-serif-display text-3xl sm:text-4xl text-[var(--ink-primary)] mb-2">
          Reference Library &amp; Master Glossary
        </h1>
        <p className="text-sm text-[var(--ink-secondary)]">
          Every key term ({glossary.length}) and every engineering decision table ({tables.length} tables · {totalScenarioCount} interactive practice scenarios) across all 5 modules in one searchable exam cheat-sheet.
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
        <div className="inline-flex rounded-xl p-1 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] self-start">
          <button
            type="button"
            onClick={() => setTab('tables')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              tab === 'tables'
                ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Table2 className="w-3.5 h-3.5" />
            Decision Tables ({tables.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('glossary')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              tab === 'glossary'
                ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <BookMarked className="w-3.5 h-3.5" />
            Master Glossary ({glossary.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('mindmaps')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              tab === 'mindmaps'
                ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            Chapter Mind Maps ({CHAPTER_MINDMAPS.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Filter ${tab === 'glossary' ? 'terms' : tab === 'mindmaps' ? 'mind maps' : 'tables & scenarios'}…`}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-terracotta)]"
            />
          </div>

          <select
            value={moduleFilter}
            onChange={(e) => handleSelectModule(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--ink-primary)] focus:outline-none"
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

      {tab === 'mindmaps' ? (
        <div className="space-y-6">
          {filteredMindMaps.map((mm) => (
            <MindMapCard
              key={mm.moduleId}
              mindMap={mm}
              onJumpToModule={(modId) => onJumpToLesson(modId, `${modId}-s01`)}
            />
          ))}
        </div>
      ) : tab === 'glossary' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredGlossary.map((entry) => (
            <div
              key={entry.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="text-base font-semibold text-[var(--ink-primary)]">{entry.term}</h3>
                  <span className="font-mono-code text-[10px] font-semibold px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--ink-muted)] shrink-0">
                    {entry.moduleId.toUpperCase()}
                  </span>
                </div>
                <div className="rounded-xl bg-[var(--accent-amber-soft)]/55 border border-[var(--accent-amber)]/20 px-3 py-2 mb-2.5">
                  <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--accent-terracotta)] mb-0.5">
                    <Lightbulb className="w-3 h-3" />
                    In Simple English
                  </div>
                  <p className="text-[13px] text-[var(--ink-primary)] leading-snug">
                    {getSimpleEnglishForTerm(entry.term, entry.definition)}
                  </p>
                </div>
                <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                  <AutoKeywordText text={entry.definition} />
                </p>
              </div>
              <button
                type="button"
                onClick={() => onJumpToLesson(entry.moduleId, entry.screenId)}
                className="self-start inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-terracotta)] hover:underline cursor-pointer"
              >
                Read in {entry.moduleTitle}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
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
              <div className="text-xs font-semibold text-[var(--ink-primary)] mt-0.5">Full Course</div>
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
                    {mod.cheatSheets} sheets
                  </span>
                </div>
                <div className="text-xs font-semibold text-[var(--ink-primary)] truncate mt-0.5">{mod.name}</div>
                <div className="text-[11px] text-[var(--ink-muted)] mt-1">
                  {mod.total} tables · {mod.scenarios} Qs
                </div>
              </button>
            ))}
          </div>

          {/* Table Study Mode Bar + Source Filter + Topic Cluster Filter + Quick-Jump Index */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
            {/* Active-Recall Mode Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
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
                  Flashcards ({filteredFlashcardCount})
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
              </div>

              <span className="text-xs text-[var(--ink-muted)]">
                Showing <strong className="text-[var(--ink-primary)]">{filteredTables.length}</strong> decision table{filteredTables.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-xl p-0.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                  {(
                    [
                      ['all', `All Tables (${tables.length})`],
                      ['cheatsheet', `Cheat-Sheets + Scenarios (${supplementalCount} · ${totalScenarioCount} Qs)`],
                      ['course', `Course Tables (${courseTableCount})`],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setTableSourceFilter(key);
                        setFocusedTable(null);
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                        tableSourceFilter === key
                          ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs font-semibold'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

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
              </div>
            </div>

            {tableStudyMode === 'browse' && filteredTables.length > 0 && (
              <div className="pt-2 border-t border-[var(--border-subtle)]">
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-2">
                  Quick Jump ({filteredTables.length})
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
                  {filteredTables.map((tbl) => (
                    <a
                      key={tbl.id}
                      href={`#tbl-${tbl.id}`}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] transition-colors ${
                        tbl.isSupplemental
                          ? 'border-[var(--accent-terracotta)]/30 bg-[var(--accent-clay-soft)]/50 text-[var(--accent-terracotta)] hover:bg-[var(--accent-clay-soft)] font-medium'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      <span className="font-mono-code text-[10px] opacity-80">{tbl.moduleId.toUpperCase()}</span>
                      <span className="truncate max-w-[240px]">{tbl.title}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {tableStudyMode !== 'browse' ? (
            <DecisionTableTrainer
              mode={tableStudyMode}
              tables={filteredTables}
              focusedTable={focusedTable}
              onClearFocusTable={() => setFocusedTable(null)}
              decisionStudy={decisionStudy}
              onMarkCard={onMarkDecisionCard}
              onRecordDrill={onRecordDecisionDrill}
              onJumpToLesson={onJumpToLesson}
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
                onJumpToLesson={onJumpToLesson}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
};
