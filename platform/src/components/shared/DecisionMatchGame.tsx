import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  Gamepad2,
  GripVertical,
  Lightbulb,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import type { ReferenceTableEntry } from '../../types/curriculum';
import type { DecisionStudyProgress } from '../../types/progress';
import {
  buildMatchRoundForTable,
  type DecisionMatchPair,
  type DecisionMatchRound,
} from '../../utils/decision-study';
import { AutoKeywordText } from './KeywordHighlight';
import { CelebrationBurst } from './CelebrationBurst';

function shuffleList<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function formatMs(ms: number): string {
  const sec = ms / 1000;
  if (sec < 60) return `${sec.toFixed(1)}s`;
  const mins = Math.floor(sec / 60);
  const rem = (sec % 60).toFixed(1).padStart(4, '0');
  return `${mins}m ${rem}s`;
}

interface DecisionMatchGameProps {
  tables: ReferenceTableEntry[];
  focusedTable?: ReferenceTableEntry | null;
  onClearFocusTable?: () => void;
  decisionStudy?: DecisionStudyProgress;
  onRecordMatchWin: (tableId: string, elapsedMs: number) => void;
}

export const DecisionMatchGame: React.FC<DecisionMatchGameProps> = ({
  tables,
  focusedTable,
  onClearFocusTable,
  decisionStudy,
  onRecordMatchWin,
}) => {
  const playableTables = useMemo(() => {
    const base = focusedTable ? [focusedTable] : tables;
    return base.filter((t) => buildMatchRoundForTable(t) !== null);
  }, [tables, focusedTable]);

  const [tableIdx, setTableIdx] = useState(0);
  const [selectedColIdx, setSelectedColIdx] = useState<number | undefined>(undefined);
  const [playStyle, setPlayStyle] = useState<'instant' | 'arrange'>('instant');
  const [roundNonce, setRoundNonce] = useState(0);

  // Instant Match (Arcade) state
  const [selectedKeyId, setSelectedKeyId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Record<string, boolean>>({});
  const [wrongFlash, setWrongFlash] = useState<{ keyId: string; defId: string } | null>(null);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [score, setScore] = useState(0);

  // Arrange & Check state: maps definitionPairId -> placedKeyPairId
  const [placedByDefId, setPlacedByDefId] = useState<Record<string, string>>({});
  const [arrangeChecked, setArrangeChecked] = useState(false);

  // Drag state
  const [draggingKeyId, setDraggingKeyId] = useState<string | null>(null);
  const [dragOverDefId, setDragOverDefId] = useState<string | null>(null);

  // Live timer
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [completedMs, setCompletedMs] = useState<number | null>(null);
  const [isNewPersonalBest, setIsNewPersonalBest] = useState(false);
  const winRecordedRef = useRef(false);

  useEffect(() => {
    setTableIdx(0);
    setSelectedColIdx(undefined);
  }, [focusedTable?.id, tables.length]);

  const safeTableIdx = Math.min(tableIdx, Math.max(0, playableTables.length - 1));
  const activeTable = playableTables[safeTableIdx];

  const round: DecisionMatchRound | null = useMemo(() => {
    if (!activeTable) return null;
    return buildMatchRoundForTable(activeTable, selectedColIdx);
  }, [activeTable, selectedColIdx]);

  // Shuffled left keys and right definitions per round
  const shuffledKeys = useMemo<DecisionMatchPair[]>(() => {
    if (!round) return [];
    return shuffleList(round.pairs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round?.tableId, round?.columnIndex, roundNonce]);

  const shuffledDefs = useMemo<DecisionMatchPair[]>(() => {
    if (!round) return [];
    return shuffleList(round.pairs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round?.tableId, round?.columnIndex, roundNonce]);

  // Reset round state whenever table, column, mode, or replay changes
  useEffect(() => {
    setSelectedKeyId(null);
    setMatchedIds({});
    setWrongFlash(null);
    setCombo(0);
    setBestCombo(0);
    setMistakes(0);
    setScore(0);
    setPlacedByDefId({});
    setArrangeChecked(false);
    setDraggingKeyId(null);
    setDragOverDefId(null);
    setStartedAt(null);
    setElapsedMs(0);
    setCompletedMs(null);
    setIsNewPersonalBest(false);
    winRecordedRef.current = false;
  }, [round?.tableId, round?.columnIndex, playStyle, roundNonce]);

  // Tick timer while active
  useEffect(() => {
    if (startedAt === null || completedMs !== null) return;
    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - startedAt);
    }, 100);
    return () => window.clearInterval(id);
  }, [startedAt, completedMs]);

  const ensureTimerStarted = () => {
    if (startedAt === null) {
      setStartedAt(Date.now());
    }
  };

  const finalizeWin = (finalTableId: string) => {
    if (winRecordedRef.current) return;
    winRecordedRef.current = true;
    const ms = startedAt ? Math.max(200, Date.now() - startedAt) : 500;
    const prevBest = decisionStudy?.matchBestTimeMsByTableId?.[finalTableId];
    setIsNewPersonalBest(prevBest === undefined || ms < prevBest);
    setElapsedMs(ms);
    setCompletedMs(ms);
    onRecordMatchWin(finalTableId, ms);
  };

  // Handle pairing a key card onto a definition card (works for both click and drop!)
  const handlePairAttempt = (keyId: string, defId: string) => {
    if (!round || completedMs !== null) return;
    ensureTimerStarted();

    if (playStyle === 'instant') {
      if (matchedIds[keyId] || matchedIds[defId]) return;

      if (keyId === defId) {
        const nextMatched = { ...matchedIds, [keyId]: true };
        const nextCombo = combo + 1;
        setMatchedIds(nextMatched);
        setSelectedKeyId(null);
        setWrongFlash(null);
        setCombo(nextCombo);
        setBestCombo((b) => Math.max(b, nextCombo));
        setScore((s) => s + 100 * nextCombo);

        if (Object.keys(nextMatched).length === round.pairs.length) {
          finalizeWin(round.tableId);
        }
      } else {
        setMistakes((m) => m + 1);
        setCombo(0);
        setScore((s) => Math.max(0, s - 25));
        setWrongFlash({ keyId, defId });
        setTimeout(() => {
          setWrongFlash((cur) => (cur?.keyId === keyId && cur?.defId === defId ? null : cur));
        }, 650);
      }
    } else {
      // Arrange & Check mode: place/move keyId into defId slot (removing from any prior slot)
      setArrangeChecked(false);
      setPlacedByDefId((prev) => {
        const next: Record<string, string> = {};
        for (const [d, k] of Object.entries(prev)) {
          if (k !== keyId && d !== defId) next[d] = k;
        }
        next[defId] = keyId;
        return next;
      });
      setSelectedKeyId(null);
    }
  };

  const handleCheckArrangement = () => {
    if (!round) return;
    ensureTimerStarted();
    setArrangeChecked(true);
    let right = 0;
    for (const pair of round.pairs) {
      if (placedByDefId[pair.id] === pair.id) right++;
    }
    if (right === round.pairs.length) {
      setScore(right * 150);
      setBestCombo(right);
      finalizeWin(round.tableId);
    } else {
      setMistakes((m) => m + (round.pairs.length - right));
    }
  };

  const handleClearWrongArrange = () => {
    if (!round) return;
    setPlacedByDefId((prev) => {
      const kept: Record<string, string> = {};
      for (const [d, k] of Object.entries(prev)) {
        if (d === k) kept[d] = k;
      }
      return kept;
    });
    setArrangeChecked(false);
  };

  const handleRandomTable = () => {
    if (playableTables.length <= 1) {
      setRoundNonce((n) => n + 1);
      return;
    }
    let next = Math.floor(Math.random() * playableTables.length);
    if (next === safeTableIdx) next = (next + 1) % playableTables.length;
    setTableIdx(next);
    setSelectedColIdx(undefined);
    setRoundNonce((n) => n + 1);
  };

  if (!round || !activeTable) {
    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--ink-muted)]">
        No multi-row Decision Tables match your current filter. Try selecting All Modules.
      </div>
    );
  }

  const bestTimeMs = decisionStudy?.matchBestTimeMsByTableId?.[round.tableId];
  const matchedCount =
    playStyle === 'instant'
      ? Object.keys(matchedIds).length
      : round.pairs.filter((p) => arrangeChecked && placedByDefId[p.id] === p.id).length;

  const placedKeyIds = new Set(Object.values(placedByDefId));
  const allSlotsFilled = Object.keys(placedByDefId).length === round.pairs.length;
  const pairById = new Map(round.pairs.map((p) => [p.id, p]));
  const totalAttempts =
    playStyle === 'instant' ? matchedCount + mistakes : round.pairs.length + mistakes;
  const accuracyPct =
    totalAttempts > 0 ? Math.max(0, Math.round((round.pairs.length / totalAttempts) * 100)) : 100;

  return (
    <div className="space-y-4">
      {/* Game HUD & Controls */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--accent-terracotta)] mb-1">
              <Gamepad2 className="w-3.5 h-3.5" />
              Arrange &amp; Match Game · Table {safeTableIdx + 1} / {playableTables.length}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-semibold text-[var(--ink-primary)]">
                {round.tableTitle}
              </h2>
              {focusedTable && onClearFocusTable && (
                <button
                  type="button"
                  onClick={onClearFocusTable}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] text-[11px] font-semibold cursor-pointer"
                >
                  Single Table
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              Drag any <strong className="text-[var(--ink-primary)]">{round.keyHeader}</strong> card onto its matching{' '}
              <strong className="text-[var(--ink-primary)]">{round.definitionHeader}</strong> — or tap left then tap right to pair quickly.
            </p>
          </div>

          {/* Live Telemetry Pills */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--bg-subtle)] text-[var(--ink-primary)] font-mono-code font-semibold">
              <Clock className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
              {formatMs(elapsedMs)}
            </span>
            {bestTimeMs !== undefined && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] font-mono-code font-semibold">
                <Trophy className="w-3.5 h-3.5" />
                Best: {formatMs(bestTimeMs)}
              </span>
            )}
            {playStyle === 'instant' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] font-semibold">
                <Flame className="w-3.5 h-3.5" />
                Combo ×{Math.max(1, combo)} · {score} pts
              </span>
            )}
          </div>
        </div>

        {/* Mode, Column Switcher & Round Nav */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center gap-2">
            {/* Play Style Toggle */}
            <div className="inline-flex rounded-xl p-0.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setPlayStyle('instant')}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                  playStyle === 'instant'
                    ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs font-semibold'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Instant Match (Arcade)
              </button>
              <button
                type="button"
                onClick={() => setPlayStyle('arrange')}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                  playStyle === 'arrange'
                    ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs font-semibold'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Arrange &amp; Check All
              </button>
            </div>

            {/* Definition Column Picker (replay same table with different columns!) */}
            {round.availableColumns.length > 1 && (
              <div className="inline-flex items-center gap-1.5 text-xs">
                <span className="text-[var(--ink-muted)] text-[11px]">Match against:</span>
                <select
                  value={round.columnIndex}
                  onChange={(e) => setSelectedColIdx(Number(e.target.value))}
                  className="px-2.5 py-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-terracotta)]"
                >
                  {round.availableColumns.map((col) => (
                    <option key={col.index} value={col.index}>
                      {col.header}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setRoundNonce((n) => n + 1)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reshuffle
            </button>
            {playableTables.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handleRandomTable}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent-terracotta)]/50 text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
                >
                  <Shuffle className="w-3 h-3 text-[var(--accent-terracotta)]" />
                  Random Table
                </button>
                <button
                  type="button"
                  disabled={safeTableIdx === 0}
                  onClick={() => {
                    setTableIdx((i) => Math.max(0, i - 1));
                    setSelectedColIdx(undefined);
                  }}
                  className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] disabled:opacity-40 cursor-pointer"
                  title="Previous Table"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={safeTableIdx >= playableTables.length - 1}
                  onClick={() => {
                    setTableIdx((i) => Math.min(playableTables.length - 1, i + 1));
                    setSelectedColIdx(undefined);
                  }}
                  className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] disabled:opacity-40 cursor-pointer"
                  title="Next Table"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Victory Banner */}
      {completedMs !== null ? (
        <div className="relative overflow-hidden rounded-2xl border border-[var(--accent-sage)]/45 bg-[var(--bg-surface)] p-6 space-y-5 shadow-xs animate-[matchPop_280ms_ease-out]">
          <CelebrationBurst active={true} />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[var(--accent-sage-soft)] text-[var(--accent-sage)] flex items-center justify-center shrink-0">
                <Trophy className="w-6 h-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-serif-display text-2xl text-[var(--ink-primary)]">
                    Table Matched!
                  </h3>
                  {isNewPersonalBest && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] text-[11px] font-bold">
                      <Sparkles className="w-3 h-3" /> New Best Time!
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-0.5">
                  Cleared <strong>{round.pairs.length}/{round.pairs.length}</strong> pairs in{' '}
                  <strong className="font-mono-code text-[var(--ink-primary)]">{formatMs(completedMs)}</strong> ·{' '}
                  Accuracy: <strong>{accuracyPct}%</strong> · Best Combo: <strong>×{Math.max(1, bestCombo)}</strong> ·{' '}
                  Score: <strong>{score} pts</strong>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setRoundNonce((n) => n + 1)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-xs font-semibold text-[var(--ink-primary)] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Play Again
              </button>
              {round.availableColumns.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const curPos = round.availableColumns.findIndex((c) => c.index === round.columnIndex);
                    const nextCol = round.availableColumns[(curPos + 1) % round.availableColumns.length];
                    setSelectedColIdx(nextCol.index);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--accent-terracotta)]/40 bg-[var(--accent-clay-soft)]/60 text-xs font-semibold text-[var(--accent-terracotta)] cursor-pointer"
                >
                  Try Another Column
                </button>
              )}
              {playableTables.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setTableIdx((i) => (i + 1) % playableTables.length);
                    setSelectedColIdx(undefined);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-semibold cursor-pointer"
                >
                  Next Decision Table
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Verified Pairs Recap */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden divide-y divide-[var(--border-subtle)]">
            {round.pairs.map((p) => (
              <div key={p.id} className="px-4 py-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <div className="font-semibold text-[var(--ink-primary)] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-sage)] shrink-0" />
                  <AutoKeywordText text={p.keyText} />
                </div>
                <div className="sm:col-span-2 text-[var(--ink-secondary)] leading-relaxed">
                  <AutoKeywordText text={p.definitionText} />
                </div>
              </div>
            ))}
          </div>

          {round.examTip && (
            <div className="p-3.5 rounded-xl bg-[var(--accent-amber-soft)]/50 border border-[var(--accent-amber)]/25 flex items-start gap-2 text-xs text-[var(--ink-primary)] leading-relaxed">
              <Lightbulb className="w-4 h-4 text-[var(--accent-terracotta)] shrink-0 mt-0.5" />
              <div>
                <strong className="font-semibold text-[var(--accent-terracotta)]">Exam Rule: </strong>
                <AutoKeywordText text={round.examTip} />
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Interactive 2-Column Match & Arrange Board */
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-dot-grid p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* LEFT: Row Keys (Draggable & Clickable) */}
            <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-4 space-y-2.5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-terracotta)]">
                  1. {round.keyHeader} ({round.pairs.length})
                </span>
                <span className="text-[11px] text-[var(--ink-muted)]">Drag or click</span>
              </div>

              <div className="space-y-2">
                {shuffledKeys.map((item, idx) => {
                  const isMatchedInstant = playStyle === 'instant' && Boolean(matchedIds[item.id]);
                  const isPlacedArrange = playStyle === 'arrange' && placedKeyIds.has(item.id);
                  const isSelected = selectedKeyId === item.id;
                  const isWrong = wrongFlash?.keyId === item.id;
                  const accentDots = ['bg-[#D97757]', 'bg-[#0284C7]', 'bg-[#2F7D57]', 'bg-[#D97706]', 'bg-[#7C3AED]', 'bg-[#E11D48]'];

                  return (
                    <button
                      key={item.id}
                      type="button"
                      draggable={!isMatchedInstant}
                      disabled={isMatchedInstant}
                      onDragStart={(e) => {
                        ensureTimerStarted();
                        setDraggingKeyId(item.id);
                        setSelectedKeyId(item.id);
                        e.dataTransfer.setData('text/plain', item.id);
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragEnd={() => {
                        setDraggingKeyId(null);
                        setDragOverDefId(null);
                      }}
                      onClick={() => {
                        ensureTimerStarted();
                        setSelectedKeyId((cur) => (cur === item.id ? null : item.id));
                      }}
                      className={`card-tree-node w-full text-left px-3.5 py-3 rounded-xl border-2 transition-all flex items-center gap-2.5 text-xs sm:text-[13px] font-semibold ${
                        isMatchedInstant
                          ? 'animate-[matchPop_260ms_ease-out] border-[var(--accent-sage)]/45 bg-[var(--accent-sage-soft)]/50 text-[var(--accent-sage)] opacity-70 cursor-default'
                          : isWrong
                            ? 'animate-[wrongShake_320ms_ease-in-out] border-[var(--accent-rose)] bg-[var(--accent-rose-soft)]/60 text-[var(--ink-primary)] cursor-pointer'
                            : isSelected
                              ? 'border-[var(--accent-terracotta)] bg-[var(--accent-clay-soft)]/70 text-[var(--accent-terracotta)] ring-2 ring-[var(--accent-terracotta)]/25 cursor-pointer'
                              : isPlacedArrange
                                ? 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 text-[var(--ink-muted)] hover:border-[var(--border-strong)] cursor-grab'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-terracotta)]/60 text-[var(--ink-primary)] cursor-grab active:cursor-grabbing'
                      }`}
                    >
                      {isMatchedInstant ? (
                        <CheckCircle2 className="w-4 h-4 text-[var(--accent-sage)] shrink-0" />
                      ) : (
                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          <GripVertical className="w-4 h-4 text-[var(--ink-muted)]" />
                          <span className={`w-2 h-2 rounded-full ${accentDots[idx % accentDots.length]}`} />
                        </span>
                      )}
                      <span className="flex-1 leading-snug">
                        <AutoKeywordText text={item.keyText} />
                      </span>
                      {isPlacedArrange && (
                        <span className="text-[10px] font-mono-code px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-[var(--ink-muted)]">
                          Placed
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RIGHT: Definitions / Target Slots (Drop Targets & Clickable) */}
            <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-4 space-y-2.5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-primary)]">
                  2. {round.definitionHeader}
                </span>
                <span className="text-[11px] font-mono-code text-[var(--ink-muted)]">
                  {playStyle === 'instant'
                    ? `${matchedCount}/${round.pairs.length} matched`
                    : `${Object.keys(placedByDefId).length}/${round.pairs.length} placed`}
                </span>
              </div>

              <div className="space-y-2.5">
                {shuffledDefs.map((defItem) => {
                  const isMatchedInstant = playStyle === 'instant' && Boolean(matchedIds[defItem.id]);
                  const placedKeyId = playStyle === 'arrange' ? placedByDefId[defItem.id] : undefined;
                  const placedPair = placedKeyId ? pairById.get(placedKeyId) : undefined;
                  const isArrangeRight = arrangeChecked && placedKeyId === defItem.id;
                  const isArrangeWrong = arrangeChecked && placedKeyId !== undefined && placedKeyId !== defItem.id;
                  const isWrongFlash = wrongFlash?.defId === defItem.id;
                  const isDropTarget = dragOverDefId === defItem.id;

                  return (
                    <div
                      key={defItem.id}
                      onDragOver={(e) => {
                        if (isMatchedInstant) return;
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                        setDragOverDefId(defItem.id);
                      }}
                      onDragLeave={() => {
                        if (dragOverDefId === defItem.id) setDragOverDefId(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const droppedKeyId = e.dataTransfer.getData('text/plain') || draggingKeyId;
                        setDragOverDefId(null);
                        setDraggingKeyId(null);
                        if (droppedKeyId) {
                          handlePairAttempt(droppedKeyId, defItem.id);
                        }
                      }}
                      onClick={() => {
                        if (isMatchedInstant) return;
                        if (selectedKeyId) {
                          handlePairAttempt(selectedKeyId, defItem.id);
                        }
                      }}
                      className={`card-tree-node rounded-xl border-2 p-3.5 transition-all space-y-2 ${
                        isMatchedInstant || isArrangeRight
                          ? 'animate-[matchPop_260ms_ease-out] border-[var(--accent-sage)] bg-[var(--accent-sage-soft)]/50'
                          : isWrongFlash || isArrangeWrong
                            ? 'animate-[wrongShake_320ms_ease-in-out] border-[var(--accent-rose)] bg-[var(--accent-rose-soft)]/50'
                            : isDropTarget
                              ? 'border-[var(--accent-terracotta)] bg-[var(--accent-clay-soft)]/55 ring-2 ring-[var(--accent-terracotta)]/25 scale-[1.01]'
                              : selectedKeyId
                                ? 'border-dashed border-[var(--accent-terracotta)]/55 bg-[var(--bg-surface)] hover:bg-[var(--accent-clay-soft)]/25 cursor-pointer'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                      }`}
                    >
                      {/* Slot Header Chip */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {isMatchedInstant ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-[var(--accent-sage)] text-white text-[11px] font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {defItem.keyText}
                          </span>
                        ) : placedPair ? (
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-semibold ${
                                isArrangeRight
                                  ? 'bg-[var(--accent-sage)] text-white'
                                  : isArrangeWrong
                                    ? 'bg-[var(--accent-rose)] text-white'
                                    : 'bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]'
                              }`}
                            >
                              {isArrangeRight && <CheckCircle2 className="w-3 h-3" />}
                              {isArrangeWrong && <XCircle className="w-3 h-3" />}
                              {placedPair.keyText}
                            </span>
                            {!isArrangeRight && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPlacedByDefId((prev) => {
                                    const copy = { ...prev };
                                    delete copy[defItem.id];
                                    return copy;
                                  });
                                  setArrangeChecked(false);
                                }}
                                title="Remove from slot"
                                className="p-0.5 rounded text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-dashed border-[var(--border-strong)] text-[10.5px] font-medium text-[var(--ink-muted)]">
                            {selectedKeyId ? 'Click here to pair selected item' : `Drop ${round.keyHeader} here`}
                          </span>
                        )}

                        {isWrongFlash && (
                          <span className="text-[11px] font-semibold text-[var(--accent-rose)]">
                            Not a match — try again!
                          </span>
                        )}
                      </div>

                      {/* Definition Content */}
                      <p className="text-xs sm:text-[13px] text-[var(--ink-primary)] leading-relaxed">
                        <AutoKeywordText text={defItem.definitionText} />
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Arrange & Check Action Bar */}
          {playStyle === 'arrange' && (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[var(--ink-secondary)]">
                {arrangeChecked ? (
                  <span>
                    Result: <strong className="text-[var(--accent-sage)]">{matchedCount}/{round.pairs.length}</strong>{' '}
                    correct — fix the red slots and check again!
                  </span>
                ) : (
                  <span>
                    Placed <strong className="text-[var(--ink-primary)]">{Object.keys(placedByDefId).length}/{round.pairs.length}</strong> rows. Fill every slot then check your arrangement.
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {arrangeChecked && matchedCount < round.pairs.length && (
                  <button
                    type="button"
                    onClick={handleClearWrongArrange}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[var(--accent-rose)]/40 bg-[var(--accent-rose-soft)]/50 text-xs font-semibold text-[var(--accent-rose)] cursor-pointer"
                  >
                    Clear Wrong Slots
                  </button>
                )}
                <button
                  type="button"
                  disabled={!allSlotsFilled}
                  onClick={handleCheckArrangement}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] disabled:opacity-45 text-white text-xs font-semibold cursor-pointer disabled:cursor-not-allowed"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Check Arrangement
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
