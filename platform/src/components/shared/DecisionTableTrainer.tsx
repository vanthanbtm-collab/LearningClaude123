import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Eye,
  Flame,
  GraduationCap,
  Layers,
  Lightbulb,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trophy,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import type { ReferenceTableEntry } from '../../types/curriculum';
import type { DecisionStudyProgress } from '../../types/progress';
import {
  buildDecisionFlashcards,
  buildMatrixDrillQuestions,
  buildScenarioDrillQuestions,
  type DecisionDrillQuestion,
  type DecisionFlashcard,
} from '../../utils/decision-study';
import { AutoKeywordText } from './KeywordHighlight';

const CHOICE_LETTERS = ['A', 'B', 'C', 'D'] as const;

function randomShuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

interface DecisionTableTrainerProps {
  mode: 'flashcards' | 'quiz';
  tables: ReferenceTableEntry[];
  focusedTable?: ReferenceTableEntry | null;
  onClearFocusTable?: () => void;
  decisionStudy?: DecisionStudyProgress;
  onMarkCard: (cardId: string, status: 'mastered' | 'review') => void;
  onRecordDrill: (drillId: string, isCorrect: boolean, currentStreak: number) => void;
  onJumpToLesson: (moduleId: string, screenId: string) => void;
}

export const DecisionTableTrainer: React.FC<DecisionTableTrainerProps> = ({
  mode,
  tables,
  focusedTable,
  onClearFocusTable,
  decisionStudy,
  onMarkCard,
  onRecordDrill,
  onJumpToLesson,
}) => {
  const activeTables = useMemo(
    () => (focusedTable ? [focusedTable] : tables),
    [focusedTable, tables]
  );

  const cardStatusById = decisionStudy?.cardStatusById ?? {};
  const drillById = decisionStudy?.drillById ?? {};
  const savedBestStreak = decisionStudy?.bestStreak ?? 0;

  // =========================================================================
  // FLASHCARD STATE
  // =========================================================================
  const [fcDirection, setFcDirection] = useState<'forward' | 'reverse'>('forward');
  const [fcStatusFilter, setFcStatusFilter] = useState<'all' | 'unmastered' | 'review' | 'mastered'>('all');
  const [fcShuffleSeed, setFcShuffleSeed] = useState(0);
  const [fcIdx, setFcIdx] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);
  const [fcDone, setFcDone] = useState(false);

  const allFlashcards = useMemo(() => buildDecisionFlashcards(activeTables), [activeTables]);

  const filteredFlashcards = useMemo(() => {
    const base = allFlashcards.filter((c) => {
      const st = cardStatusById[c.id];
      if (fcStatusFilter === 'unmastered') return st !== 'mastered';
      if (fcStatusFilter === 'review') return st === 'review';
      if (fcStatusFilter === 'mastered') return st === 'mastered';
      return true;
    });
    return fcShuffleSeed > 0 ? randomShuffle(base) : base;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allFlashcards, fcStatusFilter, fcShuffleSeed]);

  const safeFcIdx = Math.min(fcIdx, Math.max(0, filteredFlashcards.length - 1));
  const currentCard: DecisionFlashcard | undefined = filteredFlashcards[safeFcIdx];

  const masteredCardsInDeck = useMemo(
    () => allFlashcards.filter((c) => cardStatusById[c.id] === 'mastered').length,
    [allFlashcards, cardStatusById]
  );
  const reviewCardsInDeck = useMemo(
    () => allFlashcards.filter((c) => cardStatusById[c.id] === 'review').length,
    [allFlashcards, cardStatusById]
  );

  // Reset cursor when table scope changes
  useEffect(() => {
    setFcIdx(0);
    setFcFlipped(false);
    setFcDone(false);
  }, [focusedTable?.id, tables.length, fcStatusFilter, fcShuffleSeed]);

  const handleGradeCard = useCallback(
    (status: 'mastered' | 'review') => {
      if (!currentCard) return;
      onMarkCard(currentCard.id, status);
      setFcFlipped(false);
      if (safeFcIdx < filteredFlashcards.length - 1) {
        setFcIdx(safeFcIdx + 1);
      } else {
        setFcDone(true);
      }
    },
    [currentCard, onMarkCard, safeFcIdx, filteredFlashcards.length]
  );

  // =========================================================================
  // MULTIPLE-CHOICE QUIZ STATE
  // =========================================================================
  const [quizSource, setQuizSource] = useState<'all' | 'scenarios' | 'matrix'>('all');
  const [matrixDirection, setMatrixDirection] = useState<'reverse' | 'forward'>('reverse');
  const [quizPreset, setQuizPreset] = useState<'full' | 'sprint10' | 'missed'>('full');
  const [quizShuffleSeed, setQuizShuffleSeed] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [sessionPicks, setSessionPicks] = useState<Record<string, number>>({});
  const [streak, setStreak] = useState(0);
  const [sessionBestStreak, setSessionBestStreak] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const scenarioPool = useMemo(() => buildScenarioDrillQuestions(activeTables), [activeTables]);
  const matrixPool = useMemo(
    () => buildMatrixDrillQuestions(activeTables, matrixDirection),
    [activeTables, matrixDirection]
  );

  const rawQuizPool = useMemo(() => {
    if (quizSource === 'scenarios') return scenarioPool;
    if (quizSource === 'matrix') return matrixPool;
    return [...scenarioPool, ...matrixPool];
  }, [quizSource, scenarioPool, matrixPool]);

  const quizDeck = useMemo(() => {
    let base = rawQuizPool;
    if (quizPreset === 'missed') {
      base = base.filter((q) => {
        const rec = drillById[q.id];
        return rec && !rec.lastCorrect;
      });
    }
    const ordered = quizShuffleSeed > 0 || quizPreset === 'sprint10' ? randomShuffle(base) : base;
    if (quizPreset === 'sprint10') {
      return ordered.slice(0, 10);
    }
    return ordered;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawQuizPool, quizPreset, quizShuffleSeed]);

  useEffect(() => {
    setQuizIdx(0);
    setSessionPicks({});
    setQuizFinished(false);
  }, [focusedTable?.id, tables.length, quizSource, matrixDirection, quizPreset, quizShuffleSeed]);

  const safeQuizIdx = Math.min(quizIdx, Math.max(0, quizDeck.length - 1));
  const currentQ: DecisionDrillQuestion | undefined = quizDeck[safeQuizIdx];
  const currentPick = currentQ ? sessionPicks[currentQ.id] : undefined;
  const isQAnswered = currentPick !== undefined;
  const isQRight = currentQ !== undefined && currentPick === currentQ.correctIndex;

  const sessionAnsweredCount = useMemo(
    () => quizDeck.filter((q) => sessionPicks[q.id] !== undefined).length,
    [quizDeck, sessionPicks]
  );
  const sessionCorrectCount = useMemo(
    () => quizDeck.filter((q) => sessionPicks[q.id] === q.correctIndex).length,
    [quizDeck, sessionPicks]
  );

  const handleSelectQuizChoice = useCallback(
    (choiceIdx: number) => {
      if (!currentQ || sessionPicks[currentQ.id] !== undefined) return;
      const correct = choiceIdx === currentQ.correctIndex;
      setSessionPicks((prev) => ({ ...prev, [currentQ.id]: choiceIdx }));
      const nextStreak = correct ? streak + 1 : 0;
      setStreak(nextStreak);
      setSessionBestStreak((prev) => Math.max(prev, nextStreak));
      onRecordDrill(currentQ.id, correct, nextStreak);
    },
    [currentQ, sessionPicks, streak, onRecordDrill]
  );

  const handleAdvanceQuiz = useCallback(() => {
    if (safeQuizIdx < quizDeck.length - 1) {
      setQuizIdx(safeQuizIdx + 1);
    } else {
      setQuizFinished(true);
    }
  }, [safeQuizIdx, quizDeck.length]);

  // =========================================================================
  // KEYBOARD SHORTCUTS (Space / 1 / 2 / A-D / Enter / Arrows)
  // =========================================================================
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isTypingTarget(e.target)) return;

      if (mode === 'flashcards' && !fcDone && currentCard) {
        if (e.code === 'Space') {
          e.preventDefault();
          setFcFlipped((v) => !v);
        } else if (e.key === '1' && fcFlipped) {
          e.preventDefault();
          handleGradeCard('review');
        } else if (e.key === '2' && fcFlipped) {
          e.preventDefault();
          handleGradeCard('mastered');
        } else if (e.key === 'ArrowLeft' && safeFcIdx > 0) {
          e.preventDefault();
          setFcIdx(safeFcIdx - 1);
          setFcFlipped(false);
        } else if (e.key === 'ArrowRight' && safeFcIdx < filteredFlashcards.length - 1) {
          e.preventDefault();
          setFcIdx(safeFcIdx + 1);
          setFcFlipped(false);
        }
      } else if (mode === 'quiz' && !quizFinished && currentQ) {
        const upper = e.key.toUpperCase();
        const letterIdx = CHOICE_LETTERS.indexOf(upper as (typeof CHOICE_LETTERS)[number]);
        if (letterIdx >= 0 && letterIdx < currentQ.choices.length && !isQAnswered) {
          e.preventDefault();
          handleSelectQuizChoice(letterIdx);
        } else if (e.key === 'Enter' && isQAnswered) {
          e.preventDefault();
          handleAdvanceQuiz();
        } else if (e.key === 'ArrowLeft' && safeQuizIdx > 0) {
          e.preventDefault();
          setQuizIdx(safeQuizIdx - 1);
        } else if (e.key === 'ArrowRight' && safeQuizIdx < quizDeck.length - 1) {
          e.preventDefault();
          setQuizIdx(safeQuizIdx + 1);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    mode,
    fcDone,
    currentCard,
    fcFlipped,
    safeFcIdx,
    filteredFlashcards.length,
    handleGradeCard,
    quizFinished,
    currentQ,
    isQAnswered,
    safeQuizIdx,
    quizDeck.length,
    handleSelectQuizChoice,
    handleAdvanceQuiz,
  ]);

  const effectiveBestStreak = Math.max(savedBestStreak, sessionBestStreak);

  // =========================================================================
  // RENDER: FLASHCARD DECK MODE
  // =========================================================================
  if (mode === 'flashcards') {
    const masteryPct =
      allFlashcards.length > 0 ? Math.round((masteredCardsInDeck / allFlashcards.length) * 100) : 0;

    return (
      <div className="space-y-4">
        {/* Flashcard Controls Header */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--accent-terracotta)] mb-1">
                <Layers className="w-3.5 h-3.5" />
                Decision Table Flashcards · Active Recall
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-semibold text-[var(--ink-primary)]">
                  {focusedTable ? focusedTable.title : `All Filtered Decision Tables (${activeTables.length})`}
                </h2>
                {focusedTable && onClearFocusTable && (
                  <button
                    type="button"
                    onClick={onClearFocusTable}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] text-[11px] font-semibold hover:opacity-85 cursor-pointer"
                  >
                    Single Table
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--accent-sage-soft)] text-[var(--accent-sage)] text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {masteredCardsInDeck}/{allFlashcards.length} Mastered ({masteryPct}%)
              </span>
              {reviewCardsInDeck > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--accent-rose-soft)] text-[var(--accent-rose)] text-xs font-semibold">
                  {reviewCardsInDeck} Review
                </span>
              )}
            </div>
          </div>

          {/* Mastery Bar */}
          <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent-sage)] transition-all duration-300"
              style={{ width: `${masteryPct}%` }}
            />
          </div>

          {/* Filter & Direction Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl p-0.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => {
                    setFcDirection('forward');
                    setFcFlipped(false);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    fcDirection === 'forward'
                      ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs font-semibold'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  Concept → Details
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFcDirection('reverse');
                    setFcFlipped(false);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    fcDirection === 'reverse'
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs font-semibold'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  Cue → Name It (Reverse)
                </button>
              </div>

              <div className="inline-flex rounded-xl p-0.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                {(
                  [
                    ['all', `All (${allFlashcards.length})`],
                    ['unmastered', `To Study (${allFlashcards.length - masteredCardsInDeck})`],
                    ['review', `Review (${reviewCardsInDeck})`],
                    ['mastered', `Mastered (${masteredCardsInDeck})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFcStatusFilter(key)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer transition-colors ${
                      fcStatusFilter === key
                        ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs font-semibold'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setFcShuffleSeed((s) => s + 1)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent-terracotta)]/50 text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
              Shuffle
            </button>
          </div>
        </div>

        {/* Empty or Deck Complete State */}
        {filteredFlashcards.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center space-y-3">
            <CheckCircle2 className="w-8 h-8 text-[var(--accent-sage)] mx-auto" />
            <div className="text-sm font-semibold text-[var(--ink-primary)]">
              No flashcards in this filter!
            </div>
            <p className="text-xs text-[var(--ink-muted)]">
              {fcStatusFilter === 'review'
                ? 'Zero cards currently marked for review in this deck.'
                : fcStatusFilter === 'unmastered'
                  ? 'You have mastered every single card in this filtered deck!'
                  : 'Try broadening your module or topic filter.'}
            </p>
            {fcStatusFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setFcStatusFilter('all')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--ink-primary)] text-[var(--bg-canvas)] text-xs font-semibold cursor-pointer"
              >
                Show All Cards
              </button>
            )}
          </div>
        ) : fcDone ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center space-y-4">
            <Trophy className="w-9 h-9 text-[var(--accent-amber)] mx-auto" />
            <div>
              <h3 className="font-serif-display text-2xl text-[var(--ink-primary)]">Deck Pass Complete!</h3>
              <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-1">
                You have mastered <strong className="text-[var(--accent-sage)]">{masteredCardsInDeck}</strong> of{' '}
                <strong>{allFlashcards.length}</strong> cards
                {reviewCardsInDeck > 0 ? ` (${reviewCardsInDeck} flagged for another pass)` : ''}.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {reviewCardsInDeck > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setFcStatusFilter('review');
                    setFcIdx(0);
                    setFcDone(false);
                    setFcFlipped(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Loop Missed Cards ({reviewCardsInDeck})
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setFcIdx(0);
                  setFcDone(false);
                  setFcFlipped(false);
                  setFcShuffleSeed((s) => s + 1);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] text-xs font-semibold cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Shuffle &amp; Restart Deck
              </button>
            </div>
          </div>
        ) : currentCard ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5 shadow-xs">
            {/* Card Header Metadata */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] font-mono-code text-[11px] font-bold">
                  {currentCard.moduleId.toUpperCase()} · {currentCard.topicCluster}
                </span>
                <span className="text-xs font-mono-code text-[var(--ink-muted)]">
                  Card {safeFcIdx + 1} / {filteredFlashcards.length}
                </span>
                {cardStatusById[currentCard.id] === 'mastered' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--accent-sage-soft)] text-[var(--accent-sage)] text-[10.5px] font-semibold">
                    <CheckCircle2 className="w-3 h-3" /> Mastered
                  </span>
                )}
                {cardStatusById[currentCard.id] === 'review' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--accent-rose-soft)] text-[var(--accent-rose)] text-[10.5px] font-semibold">
                    <RotateCcw className="w-3 h-3" /> Needs Review
                  </span>
                )}
              </div>
              <span className="text-[11px] text-[var(--ink-muted)]">
                Keys: <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] font-mono-code text-[10px]">Space</kbd> flip ·{' '}
                <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] font-mono-code text-[10px]">1</kbd> again ·{' '}
                <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] font-mono-code text-[10px]">2</kbd> got it
              </span>
            </div>

            {/* Front / Back Stage */}
            <div
              onClick={() => !fcFlipped && setFcFlipped(true)}
              className={`min-h-[240px] rounded-2xl border p-5 sm:p-6 flex flex-col justify-between gap-4 transition-colors ${
                fcFlipped
                  ? 'border-[var(--accent-sage)]/40 bg-[var(--bg-canvas)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-canvas)] hover:border-[var(--accent-terracotta)]/60 cursor-pointer'
              }`}
            >
              <div className="space-y-2.5">
                <div className="text-[11px] font-semibold text-[var(--ink-muted)]">
                  From Table: <span className="text-[var(--ink-primary)]">{currentCard.tableTitle}</span>
                </div>

                {fcDirection === 'forward' ? (
                  <div>
                    <div className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--accent-terracotta)] mb-1">
                      {currentCard.keyHeader}
                    </div>
                    <p className="font-serif-display text-xl sm:text-2xl text-[var(--ink-primary)] leading-snug">
                      <AutoKeywordText text={currentCard.keyValue} />
                    </p>
                    {!fcFlipped && (
                      <p className="text-xs text-[var(--ink-muted)] mt-2">
                        Recall: {currentCard.details.map((d) => d.label).join(' · ')}
                      </p>
                    )}
                  </div>
                ) : (
                  <div>
                    <div className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--accent-terracotta)] mb-1">
                      Reverse Recall · {currentCard.cueHeader}
                    </div>
                    <p className="text-base sm:text-lg font-medium text-[var(--ink-primary)] leading-relaxed">
                      <AutoKeywordText text={currentCard.cueValue} />
                    </p>
                    {!fcFlipped && (
                      <p className="text-xs text-[var(--ink-muted)] mt-2">
                        Which <strong>{currentCard.keyHeader}</strong> in this decision table matches this?
                      </p>
                    )}
                  </div>
                )}
              </div>

              {fcFlipped ? (
                <div className="space-y-3 pt-3 border-t border-[var(--border-subtle)]">
                  {fcDirection === 'reverse' && (
                    <div className="p-3.5 rounded-xl bg-[var(--accent-sage-soft)]/55 border border-[var(--accent-sage)]/35">
                      <div className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--accent-sage)] mb-0.5">
                        Answer · {currentCard.keyHeader}
                      </div>
                      <p className="text-base font-semibold text-[var(--ink-primary)]">
                        <AutoKeywordText text={currentCard.keyValue} />
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {currentCard.details.map((d, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                      >
                        <div className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--ink-muted)] mb-1">
                          {d.label}
                        </div>
                        <p className="text-xs sm:text-[13px] text-[var(--ink-primary)] leading-relaxed">
                          <AutoKeywordText text={d.value} />
                        </p>
                      </div>
                    ))}
                  </div>

                  {currentCard.examTip && (
                    <div className="p-3 rounded-xl bg-[var(--accent-amber-soft)]/50 border border-[var(--accent-amber)]/25 flex items-start gap-2 text-xs text-[var(--ink-primary)] leading-relaxed">
                      <Lightbulb className="w-3.5 h-3.5 text-[var(--accent-terracotta)] shrink-0 mt-0.5" />
                      <div>
                        <strong className="font-semibold text-[var(--accent-terracotta)]">Exam Rule: </strong>
                        <AutoKeywordText text={currentCard.examTip} />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFcFlipped(true);
                  }}
                  className="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-semibold cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Reveal Answer (Space)
                </button>
              )}
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={safeFcIdx === 0}
                  onClick={() => {
                    setFcIdx(Math.max(0, safeFcIdx - 1));
                    setFcFlipped(false);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--ink-primary)] disabled:opacity-40 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Prev
                </button>

                {fcFlipped ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleGradeCard('review')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[var(--accent-rose)]/40 bg-[var(--accent-rose-soft)]/50 text-[var(--accent-rose)] text-xs font-semibold cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Review Again (1)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleGradeCard('mastered')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--accent-sage)] hover:opacity-90 text-white text-xs font-semibold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Got It ✓ (2)
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={safeFcIdx >= filteredFlashcards.length - 1}
                    onClick={() => {
                      setFcIdx(Math.min(filteredFlashcards.length - 1, safeFcIdx + 1));
                      setFcFlipped(false);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--ink-primary)] disabled:opacity-40 cursor-pointer"
                  >
                    Skip
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => onJumpToLesson(currentCard.moduleId, currentCard.screenId)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--accent-terracotta)] cursor-pointer"
              >
                Open Lesson
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  // =========================================================================
  // RENDER: MULTIPLE-CHOICE QUIZ MODE
  // =========================================================================
  const missedTotalCount = rawQuizPool.filter((q) => {
    const rec = drillById[q.id];
    return rec && !rec.lastCorrect;
  }).length;

  const accuracyPct =
    sessionAnsweredCount > 0 ? Math.round((sessionCorrectCount / sessionAnsweredCount) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Quiz Controls Header */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--accent-terracotta)] mb-1">
              <GraduationCap className="w-3.5 h-3.5" />
              Decision Table Multiple-Choice Quiz
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-semibold text-[var(--ink-primary)]">
                {focusedTable ? focusedTable.title : `Unified Decision Drill (${activeTables.length} tables)`}
              </h2>
              {focusedTable && onClearFocusTable && (
                <button
                  type="button"
                  onClick={onClearFocusTable}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] text-[11px] font-semibold hover:opacity-85 cursor-pointer"
                >
                  Single Table
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] font-semibold">
              <Flame className="w-3.5 h-3.5" />
              Streak: {streak} (Best: {effectiveBestStreak})
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[var(--bg-subtle)] text-[var(--ink-primary)] font-mono-code font-semibold">
              {sessionCorrectCount}/{sessionAnsweredCount} ({accuracyPct}%)
            </span>
          </div>
        </div>

        {/* Source & Preset Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center gap-2">
            {/* Source Toggle */}
            <div className="inline-flex rounded-xl p-0.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
              {(
                [
                  ['all', `All (${scenarioPool.length + matrixPool.length})`],
                  ['scenarios', `Real Scenarios (${scenarioPool.length})`],
                  ['matrix', `Matrix Row Drills (${matrixPool.length})`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setQuizSource(key)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    quizSource === key
                      ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs font-semibold'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Matrix Direction Toggle (visible when Matrix questions are included) */}
            {quizSource !== 'scenarios' && (
              <div className="inline-flex rounded-xl p-0.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setMatrixDirection('reverse')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer transition-colors ${
                    matrixDirection === 'reverse'
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs font-semibold'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  Reverse (Cue → Option)
                </button>
                <button
                  type="button"
                  onClick={() => setMatrixDirection('forward')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer transition-colors ${
                    matrixDirection === 'forward'
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs font-semibold'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  Forward (Option → Rule)
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setQuizPreset('full')}
              className={`px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                quizPreset === 'full'
                  ? 'border-[var(--accent-terracotta)] bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] font-semibold'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]'
              }`}
            >
              Full Deck
            </button>
            <button
              type="button"
              onClick={() => {
                setQuizPreset('sprint10');
                setQuizShuffleSeed((s) => s + 1);
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                quizPreset === 'sprint10'
                  ? 'border-[var(--accent-terracotta)] bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] font-semibold'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]'
              }`}
            >
              <Zap className="w-3 h-3" />
              10-Q Sprint
            </button>
            <button
              type="button"
              onClick={() => setQuizPreset('missed')}
              className={`px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                quizPreset === 'missed'
                  ? 'border-[var(--accent-rose)] bg-[var(--accent-rose-soft)] text-[var(--accent-rose)] font-semibold'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]'
              }`}
            >
              Missed Only ({missedTotalCount})
            </button>
            <button
              type="button"
              onClick={() => setQuizShuffleSeed((s) => s + 1)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent-terracotta)]/50 text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
            >
              <Shuffle className="w-3 h-3 text-[var(--accent-terracotta)]" />
              Shuffle
            </button>
          </div>
        </div>
      </div>

      {/* Empty or Finished Quiz State */}
      {quizDeck.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center space-y-3">
          <CheckCircle2 className="w-8 h-8 text-[var(--accent-sage)] mx-auto" />
          <div className="text-sm font-semibold text-[var(--ink-primary)]">
            {quizPreset === 'missed'
              ? 'Zero missed questions to review!'
              : 'No quiz questions available for this filter.'}
          </div>
          <p className="text-xs text-[var(--ink-muted)]">
            {quizPreset === 'missed'
              ? 'Great job — switch back to Full Deck or 10-Q Sprint to keep sharpening.'
              : 'Tables need at least 3 distinct rows for Matrix Row Drills, or curated scenarios for Scenario mode.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuizPreset('full');
              setQuizSource('all');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--ink-primary)] text-[var(--bg-canvas)] text-xs font-semibold cursor-pointer"
          >
            Reset Quiz Filters
          </button>
        </div>
      ) : quizFinished ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center space-y-4">
          <Trophy className="w-10 h-10 text-[var(--accent-amber)] mx-auto" />
          <div>
            <h3 className="font-serif-display text-2xl text-[var(--ink-primary)]">
              Session Complete — {accuracyPct}% Accuracy
            </h3>
            <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-1">
              Scored <strong className="text-[var(--accent-sage)]">{sessionCorrectCount}</strong> /{' '}
              <strong>{quizDeck.length}</strong> · Best Streak: <strong>{effectiveBestStreak}</strong>
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {sessionCorrectCount < sessionAnsweredCount && (
              <button
                type="button"
                onClick={() => {
                  setQuizPreset('missed');
                  setQuizFinished(false);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retry Missed Questions
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setQuizShuffleSeed((s) => s + 1);
                setSessionPicks({});
                setQuizIdx(0);
                setQuizFinished(false);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] text-xs font-semibold cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              New Shuffled Session
            </button>
          </div>
        </div>
      ) : currentQ ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4 shadow-xs">
          {/* Question Progress Bar */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] font-mono-code text-[11px] font-bold">
                  {currentQ.moduleId.toUpperCase()} · {currentQ.topicCluster}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${
                    currentQ.kind === 'scenario'
                      ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {currentQ.kind === 'scenario' ? (
                    <>
                      <Sparkles className="w-2.5 h-2.5" /> Real Scenario
                    </>
                  ) : currentQ.kind === 'matrix-reverse' ? (
                    'Matrix Reverse Recall'
                  ) : (
                    'Matrix Forward Recall'
                  )}
                </span>
                <span className="text-xs font-mono-code text-[var(--ink-muted)]">
                  Q {safeQuizIdx + 1} / {quizDeck.length}
                </span>
              </div>

              <span className="text-[11px] text-[var(--ink-muted)]">
                Keys: <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] font-mono-code text-[10px]">A–D</kbd> answer ·{' '}
                <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] font-mono-code text-[10px]">Enter</kbd> next
              </span>
            </div>

            <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent-terracotta)] transition-all duration-300"
                style={{ width: `${Math.round(((safeQuizIdx + 1) / quizDeck.length) * 100)}%` }}
              />
            </div>
          </div>

          {/* Prompt Card */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-2">
            <div className="text-[11px] font-semibold text-[var(--ink-muted)]">
              {currentQ.promptTitle}
            </div>
            <p className="text-[13.5px] text-[var(--ink-secondary)] leading-relaxed">
              <AutoKeywordText text={currentQ.contextText} />
            </p>
            <p className="text-sm sm:text-[15px] font-semibold text-[var(--ink-primary)] pt-1">
              <AutoKeywordText text={currentQ.question} />
            </p>
          </div>

          {/* Choices */}
          <div className="space-y-2">
            {currentQ.choices.map((choice, cIdx) => {
              const picked = currentPick === cIdx;
              const correctChoice = cIdx === currentQ.correctIndex;

              let btnClass =
                'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 hover:border-[var(--accent-terracotta)]/60 text-[var(--ink-primary)]';
              if (isQAnswered) {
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
                  disabled={isQAnswered}
                  onClick={() => handleSelectQuizChoice(cIdx)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-2.5 text-xs sm:text-[13px] leading-relaxed cursor-pointer disabled:cursor-default ${btnClass}`}
                >
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-md font-mono-code text-[11px] font-bold flex items-center justify-center shrink-0 border ${
                      isQAnswered && correctChoice
                        ? 'bg-[var(--accent-sage)] text-white border-transparent'
                        : isQAnswered && picked && !correctChoice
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

          {/* Instant Feedback */}
          {isQAnswered && (
            <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
              <div
                className={`p-3.5 rounded-xl border space-y-1.5 ${
                  isQRight
                    ? 'border-[var(--accent-sage)]/40 bg-[var(--accent-sage-soft)]/45'
                    : 'border-[var(--accent-rose)]/40 bg-[var(--accent-rose-soft)]/40'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${
                      isQRight ? 'text-[var(--accent-sage)]' : 'text-[var(--accent-rose)]'
                    }`}
                  >
                    {isQRight ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" /> Correct Decision!
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" /> Not Quite — Study the Table Rule
                      </>
                    )}
                  </div>
                  <span className="text-[11px] font-mono-code font-semibold px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-primary)] max-w-full truncate">
                    Best: {currentQ.answerLabel}
                  </span>
                </div>
                <p className="text-xs sm:text-[13px] text-[var(--ink-primary)] leading-relaxed">
                  <strong className="font-semibold">
                    {currentQ.kind === 'scenario' ? 'How to use the table: ' : 'Complete table row: '}
                  </strong>
                  <AutoKeywordText text={currentQ.explanation} />
                </p>
              </div>

              {currentQ.examTrap && (
                <div className="p-3 rounded-xl border border-[var(--accent-amber)]/30 bg-[var(--accent-amber-soft)]/45 flex items-start gap-2 text-xs text-[var(--ink-primary)] leading-relaxed">
                  <AlertTriangle className="w-3.5 h-3.5 text-[var(--accent-amber)] shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-semibold text-[var(--accent-amber)]">Watch-Out / Exam Rule: </strong>
                    <AutoKeywordText text={currentQ.examTrap} />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Footer Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safeQuizIdx === 0}
                onClick={() => setQuizIdx(Math.max(0, safeQuizIdx - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--ink-primary)] disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Prev
              </button>

              {isQAnswered ? (
                <button
                  type="button"
                  onClick={handleAdvanceQuiz}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-semibold cursor-pointer"
                >
                  {safeQuizIdx < quizDeck.length - 1 ? 'Next Question (Enter)' : 'Finish Session'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={safeQuizIdx >= quizDeck.length - 1}
                  onClick={() => setQuizIdx(Math.min(quizDeck.length - 1, safeQuizIdx + 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--ink-primary)] disabled:opacity-40 cursor-pointer"
                >
                  Skip
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => onJumpToLesson(currentQ.moduleId, currentQ.screenId)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--accent-terracotta)] cursor-pointer"
            >
              Open Lesson
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};
