import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Code2,
  Compass,
  Eye,
  EyeOff,
  Gamepad2,
  GraduationCap,
  Layers,
  Lightbulb,
  Network,
  RotateCcw,
  Sparkles,
  Table2,
  XCircle,
} from 'lucide-react';
import type { DecisionCodeExample, DecisionScenario, ReferenceTableEntry } from '../../types/curriculum';
import { buildTableMindMap, headerToRoleTag } from '../../utils/mindmap-builder';
import { AutoKeywordText } from './KeywordHighlight';
import { CodeBlock } from './CodeBlock';
import { InteractiveMindMap } from './InteractiveMindMap';

const CHOICE_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const DecisionCodeExampleDrawer: React.FC<{
  example: DecisionCodeExample;
  defaultOpen?: boolean;
  embedded?: boolean;
}> = ({ example, defaultOpen = false, embedded = false }) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      className={
        embedded
          ? 'rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden'
          : 'border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/45'
      }
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className={`w-full ${embedded ? 'px-4 py-2.5' : 'px-5 py-3'} flex flex-wrap items-center justify-between gap-2 text-left hover:bg-[var(--bg-subtle)]/55 transition-colors cursor-pointer`}
      >
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <Code2 className="w-4 h-4 text-[var(--accent-terracotta)] shrink-0" />
          <span className="text-xs font-semibold text-[var(--ink-primary)] truncate">
            Code Example · {example.title}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-subtle)] font-mono-code text-[10px] font-semibold uppercase text-[var(--ink-secondary)] shrink-0">
            {example.filename || example.language}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-terracotta)] shrink-0">
          {open ? 'Hide Code' : 'View Code'}
          {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
        </span>
      </button>

      {open && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`${embedded ? 'px-4 pb-3.5' : 'px-5 pb-4'} pt-2 border-t border-[var(--border-subtle)]/70 space-y-2`}
        >
          {example.caption && (
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              <AutoKeywordText text={example.caption} />
            </p>
          )}
          <CodeBlock
            code={example.code}
            language={example.language}
            filename={example.filename}
            compact
          />
        </div>
      )}
    </div>
  );
};

export const DecisionTableMindMapDrawer: React.FC<{
  table: ReferenceTableEntry;
  open?: boolean;
  onToggleOpen?: () => void;
  embedded?: boolean;
  onJumpToLesson?: (moduleId: string, screenId: string) => void;
}> = ({ table, open: controlledOpen, onToggleOpen, embedded = false, onJumpToLesson }) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const toggle = onToggleOpen ?? (() => setInternalOpen((v) => !v));
  const mindMap = useMemo(() => buildTableMindMap(table), [table]);

  return (
    <div
      className={
        embedded
          ? 'rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden'
          : 'border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/45'
      }
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          toggle();
        }}
        className={`w-full ${embedded ? 'px-4 py-2.5' : 'px-5 py-3'} flex flex-wrap items-center justify-between gap-2 text-left hover:bg-[var(--bg-subtle)]/55 transition-colors cursor-pointer`}
      >
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <Network className="w-4 h-4 text-[var(--accent-terracotta)] shrink-0" />
          <span className="text-xs font-semibold text-[var(--ink-primary)] truncate">
            Table Mind Map · Visual Branch Breakdown ({mindMap.branches.length} branches)
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-terracotta)] shrink-0">
          {isOpen ? 'Hide Mind Map' : 'View Mind Map'}
          {isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
        </span>
      </button>

      {isOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`${embedded ? 'p-3' : 'px-5 pb-4 pt-3'} border-t border-[var(--border-subtle)]/70`}
        >
          <InteractiveMindMap
            mindMap={mindMap}
            compact
            onJumpToLesson={onJumpToLesson}
          />
        </div>
      )}
    </div>
  );
};

export const DecisionScenarioPractice: React.FC<{
  scenarios: DecisionScenario[];
  defaultOpen?: boolean;
}> = ({ scenarios, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);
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

interface DecisionTableCardProps {
  table: ReferenceTableEntry;
  cardStatus?: 'mastered' | 'review';
  onToggleMastered?: () => void;
  onJumpToLesson?: (moduleId: string, screenId: string) => void;
  onPracticeFlashcards?: (table: ReferenceTableEntry) => void;
  onPracticeQuiz?: (table: ReferenceTableEntry) => void;
  onPracticeMatch?: (table: ReferenceTableEntry) => void;
  actionLabel?: string;
  anchorPrefix?: string;
  highlightBadge?: string;
}

const MODULE_TOP_BAR: Record<string, string> = {
  m1: 'bg-[#D97757]',
  m2: 'bg-[#0284C7]',
  m3: 'bg-[#7C3AED]',
  m4: 'bg-[#E11D48]',
  m5: 'bg-[#2F7D57]',
};

export const DecisionTableCard: React.FC<DecisionTableCardProps> = ({
  table,
  cardStatus,
  onToggleMastered,
  onJumpToLesson,
  onPracticeFlashcards,
  onPracticeQuiz,
  onPracticeMatch,
  actionLabel = 'View Decision Table',
  anchorPrefix = 'tbl-',
  highlightBadge,
}) => {
  const [maskMode, setMaskMode] = useState(false);
  const [revealedCells, setRevealedCells] = useState<Record<string, boolean>>({});
  const [viewMode, setViewMode] = useState<'table' | 'tree' | 'code'>('table');
  const tableMindMap = useMemo(() => buildTableMindMap(table), [table]);
  const isMastered = cardStatus === 'mastered';

  const totalMaskableCells = table.rows.length * Math.max(0, table.headers.length - 1);
  const revealedCount = Object.values(revealedCells).filter(Boolean).length;
  const canQuiz = (table.scenarios?.length ?? 0) > 0 || table.rows.length >= 3;

  const toggleMaskMode = () => {
    setMaskMode((prev) => {
      const next = !prev;
      if (next) setRevealedCells({});
      return next;
    });
  };

  const revealAllCells = () => {
    const all: Record<string, boolean> = {};
    table.rows.forEach((row, ri) => {
      row.forEach((_, ci) => {
        if (ci > 0) all[`${ri}-${ci}`] = true;
      });
    });
    setRevealedCells(all);
  };

  const colTags = useMemo(
    () => table.headers.map((h, ci) => (ci === 0 ? 'KEY' : headerToRoleTag(h))),
    [table.headers]
  );

  return (
    <div
      id={`${anchorPrefix}${table.id}`}
      className="scroll-mt-20 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden shadow-xs"
    >
      <div className={`h-1 w-full ${MODULE_TOP_BAR[table.moduleId] ?? 'bg-[#D97757]'}`} />

      <div className="px-5 py-3.5 bg-[var(--bg-subtle)]/65 border-b border-[var(--border-subtle)] space-y-2.5">
        {/* Row 1: Full-width Title + Mastered button (never squishes title vertically!) */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-[11px] font-mono-code text-[var(--accent-terracotta)] font-bold">
                {table.moduleId.toUpperCase()} · {table.topicCluster}
              </span>
              {table.isSupplemental && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] text-[10px] font-semibold">
                  <Sparkles className="w-2.5 h-2.5" />
                  Exam Cheat-Sheet
                </span>
              )}
              {isMastered && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--accent-sage-soft)] text-[var(--accent-sage)] text-[10px] font-semibold">
                  <CheckCircle2 className="w-2.5 h-2.5" />
                  Mastered
                </span>
              )}
              {highlightBadge && !isMastered && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--accent-sage-soft)] text-[var(--accent-sage)] text-[10px] font-semibold">
                  {highlightBadge}
                </span>
              )}
            </div>
            <h3 className="text-base sm:text-[17px] font-semibold text-[var(--ink-primary)] leading-snug">
              {table.title}
            </h3>
          </div>

          {onToggleMastered && (
            <button
              type="button"
              onClick={onToggleMastered}
              title={isMastered ? 'Marked Mastered — click to switch to Review' : 'Mark this Decision Table as Mastered'}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                isMastered
                  ? 'border-[var(--accent-sage)]/50 bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--accent-sage)]/60 hover:text-[var(--accent-sage)]'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {isMastered ? 'Mastered ✓' : 'Mark Done'}
            </button>
          )}
        </div>

        {/* Row 2: Clean View & Practice Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Unified View Switcher: Matrix | Card Tree | Code */}
            <div className="inline-flex rounded-lg p-0.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                title="Decision Matrix view"
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Table2 className="w-3 h-3" />
                Matrix
              </button>
              <button
                type="button"
                onClick={() => setViewMode('tree')}
                title="Interactive Card-Style Tree view"
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  viewMode === 'tree'
                    ? 'bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Network className="w-3 h-3" />
                Card Tree
              </button>
              {table.codeExample && (
                <button
                  type="button"
                  onClick={() => setViewMode('code')}
                  title={`Code pattern: ${table.codeExample.title}`}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                    viewMode === 'code'
                      ? 'bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Code2 className="w-3 h-3" />
                  Code
                </button>
              )}
            </div>

            {viewMode === 'table' && totalMaskableCells > 0 && (
              <button
                type="button"
                onClick={toggleMaskMode}
                title="Hide answer columns and click individual cells to self-test recall"
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                  maskMode
                    ? 'border-[var(--accent-terracotta)] bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] font-semibold'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {maskMode ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                {maskMode ? `Revealed ${revealedCount}/${totalMaskableCells}` : 'Hide Cells'}
              </button>
            )}

            {viewMode === 'table' && maskMode && revealedCount < totalMaskableCells && (
              <button
                type="button"
                onClick={revealAllCells}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                Reveal All
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Compact Practice Group */}
            {(onPracticeFlashcards || onPracticeQuiz || onPracticeMatch) && (
              <div className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-x divide-[var(--border-subtle)] overflow-hidden">
                {onPracticeFlashcards && table.rows.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onPracticeFlashcards(table)}
                    title="Drill this table as Flashcards"
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[var(--ink-secondary)] hover:bg-[var(--accent-clay-soft)]/50 hover:text-[var(--accent-terracotta)] transition-colors cursor-pointer"
                  >
                    <Layers className="w-3 h-3" />
                    Cards
                  </button>
                )}
                {onPracticeQuiz && canQuiz && (
                  <button
                    type="button"
                    onClick={() => onPracticeQuiz(table)}
                    title="Drill this table with Multiple-Choice Quiz"
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[var(--ink-secondary)] hover:bg-[var(--accent-clay-soft)]/50 hover:text-[var(--accent-terracotta)] transition-colors cursor-pointer"
                  >
                    <GraduationCap className="w-3 h-3" />
                    Quiz
                  </button>
                )}
                {onPracticeMatch && table.rows.length >= 2 && (
                  <button
                    type="button"
                    onClick={() => onPracticeMatch(table)}
                    title="Play Arrange & Match game on this table"
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[var(--ink-secondary)] hover:bg-[var(--accent-amber-soft)]/60 hover:text-[var(--accent-amber)] transition-colors cursor-pointer"
                  >
                    <Gamepad2 className="w-3 h-3" />
                    Match
                  </button>
                )}
              </div>
            )}

            {onJumpToLesson && (
              <button
                type="button"
                onClick={() => onJumpToLesson(table.moduleId, table.screenId)}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-[var(--accent-terracotta)] hover:underline cursor-pointer"
              >
                {actionLabel}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {viewMode === 'tree' ? (
        <div className="p-3 bg-[var(--bg-canvas)]/45 animate-[cardReveal_150ms_ease-out]">
          <InteractiveMindMap
            mindMap={tableMindMap}
            compact
            onJumpToLesson={onJumpToLesson}
          />
        </div>
      ) : viewMode === 'code' && table.codeExample ? (
        <div className="p-5 bg-[var(--bg-canvas)]/45 space-y-3 animate-[cardReveal_150ms_ease-out]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Code2 className="w-4 h-4 text-[var(--accent-terracotta)]" />
              <span className="text-sm font-semibold text-[var(--ink-primary)]">
                {table.codeExample.title}
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-subtle)] font-mono-code text-[11px] font-semibold text-[var(--ink-secondary)]">
              {table.codeExample.filename || table.codeExample.language}
            </span>
          </div>
          {table.codeExample.caption && (
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              <AutoKeywordText text={table.codeExample.caption} />
            </p>
          )}
          <CodeBlock
            code={table.codeExample.code}
            language={table.codeExample.language}
            filename={table.codeExample.filename}
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/75">
                {table.headers.map((h, i) => {
                  const tag = colTags[i];
                  const isTrapCol = tag === 'TRAP';
                  return (
                    <th
                      key={i}
                      className={`px-4 py-3 text-xs font-semibold text-[var(--ink-primary)] align-bottom ${
                        isTrapCol ? 'bg-[var(--accent-rose-soft)]/35' : i === 0 ? 'bg-[var(--bg-subtle)]/45' : ''
                      }`}
                    >
                      <div className="flex flex-col gap-1">
                        <span
                          className={`self-start font-mono-code text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                            isTrapCol
                              ? 'bg-[var(--accent-rose-soft)] text-[var(--accent-rose)]'
                              : i === 0
                                ? 'bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]'
                                : 'bg-[var(--bg-subtle)] text-[var(--ink-muted)]'
                          }`}
                        >
                          {tag}
                        </span>
                        <span>{h}</span>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {table.rows.map((row, ri) => (
                <tr key={ri} className="align-top hover:bg-[var(--bg-subtle)]/35 transition-colors">
                  {row.map((cell, ci) => {
                    const cellKey = `${ri}-${ci}`;
                    const isHidden = maskMode && ci > 0 && !revealedCells[cellKey];
                    const isTrapCol = colTags[ci] === 'TRAP';
                    return (
                      <td
                        key={ci}
                        className={`px-4 py-3.5 text-[12.5px] leading-relaxed ${
                          ci === 0
                            ? 'font-semibold text-[var(--ink-primary)] bg-[var(--bg-subtle)]/25 min-w-[165px]'
                            : isTrapCol
                              ? 'text-[var(--ink-secondary)] bg-[var(--accent-rose-soft)]/18'
                              : 'text-[var(--ink-secondary)]'
                        }`}
                      >
                        {isHidden ? (
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedCells((prev) => ({
                                ...prev,
                                [cellKey]: true,
                              }))
                            }
                            className="w-full text-left px-2.5 py-1.5 rounded-lg border border-dashed border-[var(--accent-terracotta)]/40 bg-[var(--accent-clay-soft)]/35 hover:bg-[var(--accent-clay-soft)]/70 text-[11px] font-medium text-[var(--accent-terracotta)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Eye className="w-3 h-3 shrink-0" />
                            <span>Click to reveal</span>
                          </button>
                        ) : (
                          <AutoKeywordText text={cell} />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {viewMode !== 'tree' && table.examTip && (
        <div className="px-5 py-3 bg-[var(--accent-amber-soft)]/45 border-t border-[var(--accent-amber)]/20 flex items-start gap-2 text-xs text-[var(--ink-primary)] leading-relaxed">
          <Lightbulb className="w-3.5 h-3.5 text-[var(--accent-terracotta)] shrink-0 mt-0.5" />
          <div>
            <strong className="font-semibold text-[var(--accent-terracotta)]">Exam Rule: </strong>
            <AutoKeywordText text={table.examTip} />
          </div>
        </div>
      )}
      {viewMode === 'table' && table.codeExample && (
        <DecisionCodeExampleDrawer example={table.codeExample} />
      )}
      {table.scenarios && table.scenarios.length > 0 && (
        <DecisionScenarioPractice scenarios={table.scenarios} />
      )}
    </div>
  );
};
