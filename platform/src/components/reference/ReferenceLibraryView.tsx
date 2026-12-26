import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookMarked,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Compass,
  Lightbulb,
  Network,
  RotateCcw,
  Search,
  Sparkles,
  Table2,
  XCircle,
} from 'lucide-react';
import type { DecisionScenario, GlossaryEntry, ReferenceTableEntry } from '../../types/curriculum';
import { CHAPTER_MINDMAPS } from '../../data/mindmaps';
import { getSimpleEnglishForTerm } from '../../utils/keywords';
import { MindMapCard } from '../shared/MindMapViewer';
import { AutoKeywordText } from '../shared/KeywordHighlight';

const CHOICE_LETTERS = ['A', 'B', 'C', 'D'] as const;

const DecisionScenarioPractice: React.FC<{ scenarios: DecisionScenario[] }> = ({ scenarios }) => {
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedById, setSelectedById] = useState<Record<string, number>>({});

  if (scenarios.length === 0) return null;

  const solvedCount = scenarios.filter((sc) => selectedById[sc.id] === sc.correctIndex).length;
  const current = scenarios[activeIdx] ?? scenarios[0];
  const chosenIdx = selectedById[current.id];
  const answered = chosenIdx !== undefined;
  const isRight = answered && chosenIdx === current.correctIndex;

  return (
    <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-left hover:bg-[var(--bg-subtle)]/55 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-[var(--accent-terracotta)] shrink-0" />
          <span className="text-xs font-semibold text-[var(--ink-primary)]">
            Apply This Table · Practice Real Scenarios ({scenarios.length})
          </span>
          {solvedCount > 0 && (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${
                solvedCount === scenarios.length
                  ? 'bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]'
                  : 'bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]'
              }`}
            >
              <CheckCircle2 className="w-3 h-3" />
              {solvedCount}/{scenarios.length} Solved
            </span>
          )}
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-terracotta)]">
          {open ? 'Hide Scenarios' : 'Practice Now'}
          {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
        </span>
      </button>

      {open && (
        <div className="px-5 pb-5 pt-2 space-y-4 border-t border-[var(--border-subtle)]/70">
          {/* Scenario Switcher Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {scenarios.map((sc, idx) => {
              const scChosen = selectedById[sc.id];
              const scCorrect = scChosen === sc.correctIndex;
              const isActive = idx === activeIdx;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'border-[var(--accent-terracotta)] bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] font-semibold'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {scChosen !== undefined &&
                    (scCorrect ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-sage)] shrink-0" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-[var(--accent-rose)] shrink-0" />
                    ))}
                  <span>
                    Scenario {idx + 1}: {sc.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Scenario Card */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3.5">
            <div className="space-y-1.5">
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--accent-terracotta)]">
                Real-World Production / Exam Scenario
              </div>
              <p className="text-[13.5px] text-[var(--ink-secondary)] leading-relaxed">
                <AutoKeywordText text={current.situation} />
              </p>
              <p className="text-sm font-semibold text-[var(--ink-primary)] pt-1">
                <AutoKeywordText text={current.question} />
              </p>
            </div>

            {/* Interactive Choices */}
            <div className="space-y-2">
              {current.choices.map((choice, cIdx) => {
                const picked = chosenIdx === cIdx;
                const correctChoice = cIdx === current.correctIndex;

                let btnClass =
                  'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 hover:border-[var(--accent-terracotta)]/60 text-[var(--ink-primary)]';
                if (answered) {
                  if (correctChoice) {
                    btnClass =
                      'border-[var(--accent-sage)] bg-[var(--accent-sage-soft)]/60 text-[var(--ink-primary)]';
                  } else if (picked && !correctChoice) {
                    btnClass =
                      'border-[var(--accent-rose)] bg-[var(--accent-rose-soft)]/55 text-[var(--ink-primary)]';
                  } else {
                    btnClass =
                      'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/40 text-[var(--ink-muted)]';
                  }
                }

                return (
                  <button
                    key={cIdx}
                    type="button"
                    onClick={() =>
                      setSelectedById((prev) => ({
                        ...prev,
                        [current.id]: cIdx,
                      }))
                    }
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-2.5 text-xs sm:text-[13px] leading-relaxed cursor-pointer ${btnClass}`}
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-md font-mono-code text-[11px] font-bold flex items-center justify-center shrink-0 border ${
                        answered && correctChoice
                          ? 'bg-[var(--accent-sage)] text-white border-transparent'
                          : answered && picked && !correctChoice
                            ? 'bg-[var(--accent-rose)] text-white border-transparent'
                            : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-strong)]'
                      }`}
                    >
                      {CHOICE_LETTERS[cIdx] ?? cIdx + 1}
                    </span>
                    <span className="flex-1">
                      <AutoKeywordText text={choice} />
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Instant Walkthrough & Exam Trap Feedback */}
            {answered && (
              <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
                <div
                  className={`p-3.5 rounded-xl border space-y-1.5 ${
                    isRight
                      ? 'border-[var(--accent-sage)]/40 bg-[var(--accent-sage-soft)]/45'
                      : 'border-[var(--accent-rose)]/40 bg-[var(--accent-rose-soft)]/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div
                      className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${
                        isRight ? 'text-[var(--accent-sage)]' : 'text-[var(--accent-rose)]'
                      }`}
                    >
                      {isRight ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          Correct Decision!
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" />
                          Review the Table Row Above
                        </>
                      )}
                    </div>
                    <span className="text-[11px] font-mono-code font-semibold px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-primary)]">
                      Best Choice: {current.decision}
                    </span>
                  </div>

                  <p className="text-xs sm:text-[13px] text-[var(--ink-primary)] leading-relaxed">
                    <strong className="font-semibold">How to use the table: </strong>
                    <AutoKeywordText text={current.walkthrough} />
                  </p>
                </div>

                <div className="p-3 rounded-xl border border-[var(--accent-amber)]/30 bg-[var(--accent-amber-soft)]/45 flex items-start gap-2 text-xs text-[var(--ink-primary)] leading-relaxed">
                  <AlertTriangle className="w-3.5 h-3.5 text-[var(--accent-amber)] shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-semibold text-[var(--accent-amber)]">Common Exam Trap: </strong>
                    <AutoKeywordText text={current.examTrap} />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedById((prev) => {
                        const next = { ...prev };
                        delete next[current.id];
                        return next;
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset Scenario
                  </button>

                  {activeIdx < scenarios.length - 1 && (
                    <button
                      type="button"
                      onClick={() => setActiveIdx(activeIdx + 1)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--ink-primary)] text-[var(--bg-canvas)] text-xs font-semibold cursor-pointer"
                    >
                      Next Scenario
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface ReferenceLibraryViewProps {
  glossary: GlossaryEntry[];
  tables: ReferenceTableEntry[];
  initialSearch?: string;
  onJumpToLesson: (moduleId: string, screenId: string) => void;
}

export const ReferenceLibraryView: React.FC<ReferenceLibraryViewProps> = ({
  glossary,
  tables,
  initialSearch = '',
  onJumpToLesson,
}) => {
  const [tab, setTab] = useState<'glossary' | 'tables' | 'mindmaps'>('glossary');
  const [query, setQuery] = useState(initialSearch);
  const [moduleFilter, setModuleFilter] = useState<string>('all');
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

  const filteredTables = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tables.filter((tbl) => {
      if (moduleFilter !== 'all' && tbl.moduleId !== moduleFilter) return false;
      if (tableSourceFilter === 'cheatsheet' && !tbl.isSupplemental) return false;
      if (tableSourceFilter === 'course' && tbl.isSupplemental) return false;
      if (!q) return true;
      const scenarioText = (tbl.scenarios ?? [])
        .map((sc) => `${sc.title} ${sc.situation} ${sc.question} ${sc.decision}`)
        .join(' ');
      const hay = `${tbl.title} ${tbl.screenTitle} ${tbl.topicCluster} ${tbl.examTip ?? ''} ${scenarioText} ${tbl.headers.join(' ')} ${tbl.rows.flat().join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [tables, query, moduleFilter, tableSourceFilter]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="font-serif-display text-3xl sm:text-4xl text-[var(--ink-primary)] mb-2">
          Reference Library &amp; Master Glossary
        </h1>
        <p className="text-sm text-[var(--ink-secondary)]">
          Every key term ({glossary.length}) and every engineering decision table ({tables.length}) across all 5 modules in one searchable exam cheat-sheet.
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
        <div className="inline-flex rounded-xl p-1 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] self-start">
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
            onClick={() => setTab('tables')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              tab === 'tables'
                ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Table2 className="w-3.5 h-3.5" />
            Decision Tables ({tables.length})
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
              placeholder={`Filter ${tab === 'glossary' ? 'terms' : 'tables'}…`}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-terracotta)]"
            />
          </div>

          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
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
          {/* Table Source Filter + Quick-Jump Index */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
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
                    onClick={() => setTableSourceFilter(key)}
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

              <span className="text-xs text-[var(--ink-muted)]">
                Showing <strong className="text-[var(--ink-primary)]">{filteredTables.length}</strong> decision table{filteredTables.length === 1 ? '' : 's'}
              </span>
            </div>

            {filteredTables.length > 0 && (
              <div className="pt-2 border-t border-[var(--border-subtle)]">
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-2">
                  Quick Jump ({filteredTables.length})
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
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

          {filteredTables.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--ink-muted)]">
              No decision tables match your current search/filter.
            </div>
          ) : (
            filteredTables.map((tbl) => (
              <div
                key={tbl.id}
                id={`tbl-${tbl.id}`}
                className="scroll-mt-20 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden shadow-xs"
              >
                <div className="px-5 py-3.5 bg-[var(--bg-subtle)]/70 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-0.5">
                      <span className="text-[11px] font-mono-code text-[var(--accent-terracotta)] font-semibold">
                        {tbl.moduleId.toUpperCase()} · {tbl.topicCluster}
                      </span>
                      {tbl.isSupplemental && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] text-[10px] font-semibold">
                          <Sparkles className="w-2.5 h-2.5" />
                          Exam Cheat-Sheet
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-[var(--ink-primary)]">{tbl.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onJumpToLesson(tbl.moduleId, tbl.screenId)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-terracotta)] hover:underline cursor-pointer"
                  >
                    Open Lesson
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60">
                        {tbl.headers.map((h, i) => (
                          <th key={i} className="px-4 py-2.5 text-xs font-semibold text-[var(--ink-primary)]">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {tbl.rows.map((row, ri) => (
                        <tr key={ri} className="align-top hover:bg-[var(--bg-subtle)]/40">
                          {row.map((cell, ci) => (
                            <td
                              key={ci}
                              className={`px-4 py-2.5 text-xs leading-relaxed ${
                                ci === 0 ? 'font-medium text-[var(--ink-primary)]' : 'text-[var(--ink-secondary)]'
                              }`}
                            >
                              <AutoKeywordText text={cell} />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {tbl.examTip && (
                  <div className="px-5 py-3 bg-[var(--accent-amber-soft)]/45 border-t border-[var(--accent-amber)]/20 flex items-start gap-2 text-xs text-[var(--ink-primary)] leading-relaxed">
                    <Lightbulb className="w-3.5 h-3.5 text-[var(--accent-terracotta)] shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-semibold text-[var(--accent-terracotta)]">Exam Rule: </strong>
                      <AutoKeywordText text={tbl.examTip} />
                    </div>
                  </div>
                )}
                {tbl.scenarios && tbl.scenarios.length > 0 && (
                  <DecisionScenarioPractice scenarios={tbl.scenarios} />
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
