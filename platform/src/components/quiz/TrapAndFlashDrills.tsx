import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Eye,
  Flame,
  Layers,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { CcdvfDomainId } from '../../types/quiz';
import {
  C1098_FLASHCARDS,
  C1098_TRAP_DRILLS,
  CCDVF_DOMAINS,
} from '../../data/c1098-blueprint';
import { AutoKeywordText } from '../shared/KeywordHighlight';

interface TrapAndFlashDrillsProps {
  onJumpToLesson: (moduleId: string, screenId: string) => void;
}

const FLASHCARD_STORAGE_KEY = 'ccdf_c1098_flashcards_v1';

function loadMasteredFlashcards(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(FLASHCARD_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, boolean>;
  } catch {
    return {};
  }
}

export const TrapAndFlashDrills: React.FC<TrapAndFlashDrillsProps> = ({ onJumpToLesson }) => {
  const [subMode, setSubMode] = useState<'traps' | 'flashcards'>('traps');
  const [domainFilter, setDomainFilter] = useState<'all' | CcdvfDomainId>('all');

  // Spot-the-Trap state
  const [trapIdx, setTrapIdx] = useState(0);
  const [trapPick, setTrapPick] = useState<Record<string, 'best' | 'tempting'>>({});
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  // Flashcards state
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [masteredCards, setMasteredCards] = useState<Record<string, boolean>>(() =>
    loadMasteredFlashcards()
  );

  const filteredTraps = useMemo(
    () =>
      domainFilter === 'all'
        ? C1098_TRAP_DRILLS
        : C1098_TRAP_DRILLS.filter((t) => t.domainId === domainFilter),
    [domainFilter]
  );

  const filteredCards = useMemo(
    () =>
      domainFilter === 'all'
        ? C1098_FLASHCARDS
        : C1098_FLASHCARDS.filter((c) => c.domainId === domainFilter),
    [domainFilter]
  );

  const activeTrap = filteredTraps[Math.min(trapIdx, Math.max(0, filteredTraps.length - 1))];
  const activeCard = filteredCards[Math.min(cardIdx, Math.max(0, filteredCards.length - 1))];

  // Deterministic pseudo-random A/B ordering per trap ID so correct choice isn't always Option A
  const trapOrder = useMemo(() => {
    if (!activeTrap) return ['best', 'tempting'] as const;
    let hash = 0;
    for (let i = 0; i < activeTrap.id.length; i++) {
      hash = (hash * 31 + activeTrap.id.charCodeAt(i)) % 997;
    }
    return hash % 2 === 0 ? (['best', 'tempting'] as const) : (['tempting', 'best'] as const);
  }, [activeTrap]);

  const handleTrapChoice = (choice: 'best' | 'tempting') => {
    if (!activeTrap || trapPick[activeTrap.id]) return;
    setTrapPick((prev) => ({ ...prev, [activeTrap.id]: choice }));
    if (choice === 'best') {
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
    } else {
      setStreak(0);
    }
  };

  const handleMarkFlashcard = (isMastered: boolean) => {
    if (!activeCard) return;
    const next = { ...masteredCards, [activeCard.id]: isMastered };
    setMasteredCards(next);
    try {
      localStorage.setItem(FLASHCARD_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    setFlipped(false);
    if (cardIdx < filteredCards.length - 1) {
      setCardIdx((i) => i + 1);
    }
  };

  const solvedTrapsCount = filteredTraps.filter((t) => trapPick[t.id] === 'best').length;
  const attemptedTrapsCount = filteredTraps.filter((t) => Boolean(trapPick[t.id])).length;
  const masteredCardCount = filteredCards.filter((c) => masteredCards[c.id]).length;

  return (
    <div className="space-y-5">
      {/* Header & Mode Switcher */}
      <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--accent-terracotta)] mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              C1098 CCDV-F Exam Instinct Trainer
            </div>
            <h2 className="font-serif-display text-xl text-[var(--ink-primary)]">
              Spot the Exam Trap &amp; Rapid-Fire Flashcards
            </h2>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              Train fast exam judgment across all 8 official CCDV-F domains with 90 “Best vs. Tempting Trap” drills and 50 active-recall flashcards.
            </p>
          </div>

          <div className="inline-flex items-center p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setSubMode('traps')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                subMode === 'traps'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              Spot the Trap ({C1098_TRAP_DRILLS.length})
            </button>
            <button
              type="button"
              onClick={() => setSubMode('flashcards')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                subMode === 'flashcards'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Self-Check Flashcards ({C1098_FLASHCARDS.length})
            </button>
          </div>
        </div>

        {/* 8-Domain Filter Bar */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => {
              setDomainFilter('all');
              setTrapIdx(0);
              setCardIdx(0);
              setFlipped(false);
            }}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
              domainFilter === 'all'
                ? 'border-[var(--accent-terracotta)] bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
            }`}
          >
            All 8 Domains
          </button>
          {CCDVF_DOMAINS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setDomainFilter(d.id);
                setTrapIdx(0);
                setCardIdx(0);
                setFlipped(false);
              }}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer transition-colors ${
                domainFilter === d.id
                  ? 'border-[var(--accent-terracotta)] bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] font-semibold'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {d.id} · {d.name.split(' ')[0].replace(/,$/, '')} ({d.weightPercent}%)
            </button>
          ))}
        </div>
      </div>

      {/* SUB-MODE 1: SPOT THE EXAM TRAP */}
      {subMode === 'traps' && activeTrap && (
        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-full bg-[var(--accent-sky-soft)] text-[var(--accent-sky)] font-mono-code text-[11px] font-bold">
                {activeTrap.domainId} · {activeTrap.domainName}
              </span>
              <span className="text-xs text-[var(--ink-muted)] font-mono-code">
                Drill {trapIdx + 1} / {filteredTraps.length}
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] font-semibold">
                <Flame className="w-3.5 h-3.5" />
                Streak: {streak} (Best: {bestStreak})
              </span>
              <span className="font-mono-code text-[var(--ink-secondary)]">
                {solvedTrapsCount}/{attemptedTrapsCount} sharp
              </span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--ink-muted)] mb-1">
              Exam Situation · {activeTrap.skill}
            </div>
            <p className="text-sm sm:text-[15px] font-semibold text-[var(--ink-primary)] leading-relaxed">
              <AutoKeywordText text={activeTrap.situation} />
            </p>
            <p className="text-xs text-[var(--ink-muted)] mt-1">
              Pick the <strong>Best Engineering Answer</strong> and reject the <strong>Tempting Exam Trap</strong>:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {trapOrder.map((kind, i) => {
              const label = i === 0 ? 'Option A' : 'Option B';
              const text = kind === 'best' ? activeTrap.bestAnswer : activeTrap.temptingAnswer;
              const picked = trapPick[activeTrap.id];
              const isRevealed = Boolean(picked);
              const isThisPicked = picked === kind;

              let borderCls =
                'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent-terracotta)] hover:bg-[var(--bg-subtle)]/60';
              if (isRevealed) {
                if (kind === 'best') {
                  borderCls = 'border-[var(--accent-sage)] bg-[var(--accent-sage-soft)]/55';
                } else if (isThisPicked) {
                  borderCls = 'border-[var(--accent-rose)] bg-[var(--accent-rose-soft)]/55';
                } else {
                  borderCls = 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] opacity-75';
                }
              }

              return (
                <button
                  key={kind}
                  type="button"
                  disabled={isRevealed}
                  onClick={() => handleTrapChoice(kind)}
                  className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer disabled:cursor-default space-y-2 ${borderCls}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-code text-[11px] font-bold uppercase text-[var(--ink-muted)]">
                      {label}
                    </span>
                    {isRevealed &&
                      (kind === 'best' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--accent-sage)]">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Best Answer
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--accent-rose)]">
                          <AlertTriangle className="w-3.5 h-3.5" /> Tempting Trap
                        </span>
                      ))}
                  </div>
                  <p className="text-[13px] text-[var(--ink-primary)] leading-relaxed">
                    <AutoKeywordText text={text} />
                  </p>
                </button>
              );
            })}
          </div>

          {trapPick[activeTrap.id] && (
            <div
              className={`p-4 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 ${
                trapPick[activeTrap.id] === 'best'
                  ? 'border-[var(--accent-sage)]/40 bg-[var(--accent-sage-soft)]/45 text-[var(--ink-primary)]'
                  : 'border-[var(--accent-rose)]/40 bg-[var(--accent-rose-soft)]/45 text-[var(--ink-primary)]'
              }`}
            >
              {trapPick[activeTrap.id] === 'best' ? (
                <CheckCircle2 className="w-4 h-4 text-[var(--accent-sage)] shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-4 h-4 text-[var(--accent-rose)] shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-bold mb-0.5">
                  {trapPick[activeTrap.id] === 'best'
                    ? 'Trap Avoided!'
                    : 'Watch Out — That’s the Classic Exam Distractor'}
                </div>
                <p>
                  <AutoKeywordText text={activeTrap.whyTrapFails} />
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={trapIdx === 0}
                onClick={() => setTrapIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--ink-primary)] disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={trapIdx >= filteredTraps.length - 1}
                onClick={() => setTrapIdx((i) => Math.min(filteredTraps.length - 1, i + 1))}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                Next Trap
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => onJumpToLesson(activeTrap.moduleId, activeTrap.screenId)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--accent-terracotta)] cursor-pointer"
            >
              Review Related Lesson
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* SUB-MODE 2: RAPID-FIRE SELF-CHECK FLASHCARDS */}
      {subMode === 'flashcards' && activeCard && (
        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-full bg-[var(--accent-sky-soft)] text-[var(--accent-sky)] font-mono-code text-[11px] font-bold">
                {activeCard.domainId} · {activeCard.skill}
              </span>
              <span className="text-xs text-[var(--ink-muted)] font-mono-code">
                Card {cardIdx + 1} / {filteredCards.length}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--accent-sage-soft)] text-[var(--accent-sage)] text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {masteredCardCount}/{filteredCards.length} Mastered
            </span>
          </div>

          <div className="min-h-[190px] p-6 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex flex-col justify-between gap-4">
            <div>
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--accent-terracotta)] mb-2">
                Self-Check Question
              </div>
              <p className="text-base sm:text-lg font-serif-display text-[var(--ink-primary)] leading-snug">
                <AutoKeywordText text={activeCard.question} />
              </p>
            </div>

            {flipped ? (
              <div className="p-4 rounded-xl bg-[var(--accent-sage-soft)]/55 border border-[var(--accent-sage)]/35 space-y-1">
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--accent-sage)]">
                  Model Answer
                </div>
                <p className="text-sm text-[var(--ink-primary)] leading-relaxed">
                  <AutoKeywordText text={activeCard.answer} />
                </p>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setFlipped(true)}
                className="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-semibold cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                Reveal Answer
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={cardIdx === 0}
                onClick={() => {
                  setCardIdx((i) => Math.max(0, i - 1));
                  setFlipped(false);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--ink-primary)] disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Prev
              </button>
              {flipped ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleMarkFlashcard(false)}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg border border-[var(--accent-rose)]/40 bg-[var(--accent-rose-soft)]/50 text-[var(--accent-rose)] text-xs font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Review Again
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMarkFlashcard(true)}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[var(--accent-sage)] hover:opacity-90 text-white text-xs font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Got It ✓
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={cardIdx >= filteredCards.length - 1}
                  onClick={() => {
                    setCardIdx((i) => Math.min(filteredCards.length - 1, i + 1));
                    setFlipped(false);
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
              onClick={() => onJumpToLesson(activeCard.moduleId, activeCard.screenId)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--accent-terracotta)] cursor-pointer"
            >
              Review Related Lesson
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
