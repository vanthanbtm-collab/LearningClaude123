import React, { useMemo } from 'react';
import { ArrowRight, Flame, Gamepad2, Layers, Sparkles, Table2 } from 'lucide-react';
import type { ReferenceTableEntry } from '../../types/curriculum';
import type { UserProgressState } from '../../types/progress';
import type { QuizQuestion } from '../../types/quiz';
import { buildSmartReviewQueue, type SmartFocusItem } from '../../utils/smart-queue';

interface TodayFocusCardProps {
  tables: ReferenceTableEntry[];
  questions: QuizQuestion[];
  progress: UserProgressState;
  onSelectItem: (item: SmartFocusItem) => void;
}

export const TodayFocusCard: React.FC<TodayFocusCardProps> = ({
  tables,
  questions,
  progress,
  onSelectItem,
}) => {
  const items = useMemo(
    () => buildSmartReviewQueue(tables, questions, progress),
    [tables, questions, progress]
  );

  if (items.length === 0) return null;

  const badgeMeta = (kind: SmartFocusItem['kind']) => {
    switch (kind) {
      case 'review-table':
        return {
          icon: Layers,
          pill: 'bg-[var(--accent-rose-soft)] text-[var(--accent-rose)]',
          dot: 'bg-[#E11D48]',
        };
      case 'weak-quiz':
        return {
          icon: Flame,
          pill: 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]',
          dot: 'bg-[#D97706]',
        };
      case 'match-speed':
        return {
          icon: Gamepad2,
          pill: 'bg-[var(--accent-sky-soft)] text-[var(--accent-sky)]',
          dot: 'bg-[#0284C7]',
        };
      default:
        return {
          icon: Table2,
          pill: 'bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]',
          dot: 'bg-[#D97757]',
        };
    }
  };

  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3.5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] text-[11px] font-bold uppercase tracking-wider">
            <Sparkles className="w-3 h-3" />
            Today&apos;s Smart Queue
          </span>
          <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
            Highest-Impact Next Drills
          </h2>
        </div>
        <span className="text-[11px] text-[var(--ink-muted)]">
          Auto-prioritized from review cards, weak quizzes &amp; Match PBs
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {items.map((item) => {
          const meta = badgeMeta(item.kind);
          const Icon = meta.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectItem(item)}
              className="card-tree-node group text-left rounded-xl border border-[var(--border-subtle)] hover:border-[var(--accent-terracotta)]/55 bg-[var(--bg-canvas)]/75 hover:bg-[var(--bg-surface)] p-3.5 flex flex-col justify-between gap-2.5 cursor-pointer"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 font-mono-code text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${meta.pill}`}
                  >
                    <Icon className="w-3 h-3" />
                    {item.badge}
                  </span>
                  <span className="font-mono-code text-[10px] font-bold text-[var(--ink-muted)]">
                    {item.moduleId.toUpperCase()}
                  </span>
                </div>
                <div className="text-xs font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-terracotta)] line-clamp-2 leading-snug transition-colors">
                  {item.title}
                </div>
                <div className="text-[11px] text-[var(--ink-muted)] line-clamp-1">
                  {item.subtitle}
                </div>
              </div>
              <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-terracotta)]">
                Start Drill
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
