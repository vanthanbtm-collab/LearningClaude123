import React, { useMemo } from 'react';
import { ArrowUpRight, BarChart3, Target } from 'lucide-react';
import type { UserProgressState } from '../../types/progress';
import type { CcdvfDomainId, QuizQuestion } from '../../types/quiz';
import { computeDomainReadiness } from '../../utils/smart-queue';

interface DomainHeatmapCardProps {
  questions: QuizQuestion[];
  progress: UserProgressState;
  onPracticeDomain?: (domainId: CcdvfDomainId) => void;
}

export const DomainHeatmapCard: React.FC<DomainHeatmapCardProps> = ({
  questions,
  progress,
  onPracticeDomain,
}) => {
  const domains = useMemo(
    () => computeDomainReadiness(questions, progress),
    [questions, progress]
  );

  const weightedPct = useMemo(() => {
    const totalWeight = domains.reduce((s, d) => s + d.weightPercent, 0) || 100;
    const sum = domains.reduce((s, d) => s + d.readinessPct * d.weightPercent, 0);
    return Math.round(sum / totalWeight);
  }, [domains]);

  const projectedScaled = Math.round(300 + (weightedPct / 100) * 700);

  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--accent-sky-soft)] text-[var(--accent-sky)] text-[11px] font-bold uppercase tracking-wider">
            <BarChart3 className="w-3 h-3" />
            8-Domain Readiness Heatmap
          </span>
          <span className="text-xs text-[var(--ink-muted)] hidden sm:inline">
            Benchmarked against official 72% (720/1000) pass bar
          </span>
        </div>

        <div className="inline-flex items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 font-mono-code font-bold px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] text-[var(--ink-primary)] border border-[var(--border-subtle)]">
            <Target className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
            Est. {projectedScaled}/1000
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {domains.map((dom) => {
          const barColor =
            dom.status === 'strong'
              ? 'bg-[var(--accent-sage)]'
              : dom.status === 'building'
                ? 'bg-[var(--accent-amber)]'
                : dom.status === 'weak'
                  ? 'bg-[var(--accent-rose)]'
                  : 'bg-[var(--border-strong)]';
          const badgeClass =
            dom.status === 'strong'
              ? 'bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]'
              : dom.status === 'building'
                ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                : dom.status === 'weak'
                  ? 'bg-[var(--accent-rose-soft)] text-[var(--accent-rose)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--ink-muted)]';

          return (
            <button
              key={dom.id}
              type="button"
              onClick={() => onPracticeDomain?.(dom.id)}
              className="group text-left rounded-xl border border-[var(--border-subtle)] hover:border-[var(--border-strong)] bg-[var(--bg-canvas)]/70 hover:bg-[var(--bg-surface)] px-3.5 py-2.5 space-y-1.5 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="font-mono-code text-[10.5px] font-bold px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--ink-secondary)] shrink-0">
                    {dom.id}
                  </span>
                  <span className="font-medium text-[var(--ink-primary)] truncate group-hover:text-[var(--accent-terracotta)] transition-colors">
                    {dom.name}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10.5px] font-mono-code text-[var(--ink-muted)]">
                    {dom.weightPercent}% wt
                  </span>
                  <span className={`font-mono-code text-[10.5px] font-bold px-1.5 py-0.5 rounded ${badgeClass}`}>
                    {dom.readinessPct}%
                  </span>
                  <ArrowUpRight className="w-3 h-3 text-[var(--ink-muted)] group-hover:text-[var(--accent-terracotta)]" />
                </div>
              </div>

              {/* Progress Bar with 72% Pass Threshold Marker */}
              <div className="relative h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                  style={{ width: `${Math.max(dom.attempted > 0 ? 4 : 0, dom.readinessPct)}%` }}
                />
                <div
                  title="72% Passing Threshold (720/1000)"
                  className="absolute top-0 bottom-0 w-[1.5px] bg-[var(--ink-primary)]/45"
                  style={{ left: '72%' }}
                />
              </div>

              <div className="flex items-center justify-between text-[10.5px] text-[var(--ink-muted)]">
                <span>
                  {dom.mastered}/{dom.total} mastered
                </span>
                <span>
                  {dom.status === 'strong'
                    ? 'Exam Ready ✓'
                    : dom.status === 'building'
                      ? 'Building'
                      : dom.status === 'weak'
                        ? 'Priority Focus'
                        : 'Not started'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
