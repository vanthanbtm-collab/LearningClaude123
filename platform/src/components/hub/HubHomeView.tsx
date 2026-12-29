import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Gamepad2,
  GraduationCap,
  Layers,
  Lock,
  Network,
  Sparkles,
  Table2,
  Terminal,
  X,
} from 'lucide-react';
import type { CertificationTrack, TrackAccent } from '../../data/tracks';
import { getTrackBundle, hasTrackBundle } from '../../data/track-registry';
import { getTrackScopedProgress } from '../../store/useProgressStore';
import { buildSectionMindMaps } from '../../utils/mindmap-builder';
import type { UserProgressState } from '../../types/progress';

interface HubHomeViewProps {
  tracks: CertificationTrack[];
  progress: UserProgressState;
  onEnterTrack: (
    trackId: string,
    tab?: 'dashboard' | 'tables' | 'mindmaps' | 'quiz' | 'studio' | 'glossary',
    opts?: { moduleId?: string; tableMode?: 'browse' | 'flashcards' | 'quiz' | 'match'; startMock?: boolean }
  ) => void;
}

const ACCENT_META: Record<
  TrackAccent,
  {
    bar: string;
    softBg: string;
    text: string;
    dot: string;
    border: string;
    glow: string;
  }
> = {
  terracotta: {
    bar: 'bg-[#D97757]',
    softBg: 'bg-[var(--accent-clay-soft)]',
    text: 'text-[var(--accent-terracotta)]',
    dot: 'bg-[#D97757]',
    border: 'border-[#D97757]/35',
    glow: '#D97757',
  },
  sky: {
    bar: 'bg-[#0284C7]',
    softBg: 'bg-[var(--accent-sky-soft)]',
    text: 'text-[var(--accent-sky)]',
    dot: 'bg-[#0284C7]',
    border: 'border-[#0284C7]/35',
    glow: '#0284C7',
  },
  sage: {
    bar: 'bg-[#2F7D57]',
    softBg: 'bg-[var(--accent-sage-soft)]',
    text: 'text-[var(--accent-sage)]',
    dot: 'bg-[#2F7D57]',
    border: 'border-[#2F7D57]/35',
    glow: '#2F7D57',
  },
  violet: {
    bar: 'bg-[#7C3AED]',
    softBg: 'bg-violet-500/12 dark:bg-violet-500/20',
    text: 'text-violet-700 dark:text-violet-300',
    dot: 'bg-[#7C3AED]',
    border: 'border-violet-500/35',
    glow: '#7C3AED',
  },
  amber: {
    bar: 'bg-[#D97706]',
    softBg: 'bg-[var(--accent-amber-soft)]',
    text: 'text-[var(--accent-amber)]',
    dot: 'bg-[#D97706]',
    border: 'border-[#D97706]/35',
    glow: '#D97706',
  },
};

const TrackEmblem: React.FC<{ trackId: string; accent: TrackAccent }> = ({ trackId, accent }) => {
  const strokeHex = ACCENT_META[accent].glow;
  switch (trackId) {
    case 'ccdv-f':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 text-[var(--ink-primary)]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="10" y="12" width="44" height="40" rx="8" fill={strokeHex} fillOpacity="0.12" />
          <path d="M23 26l-6 6 6 6M41 26l6 6-6 6M35 22l-6 20" stroke={strokeHex} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'cca':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 text-[var(--ink-primary)]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="32" cy="18" r="7" fill={strokeHex} fillOpacity="0.2" stroke={strokeHex} strokeWidth="2" />
          <circle cx="16" cy="46" r="6" />
          <circle cx="32" cy="46" r="6" />
          <circle cx="48" cy="46" r="6" />
          <path d="M29 24l-10 16M32 25v15M35 24l10 16" strokeLinecap="round" />
        </svg>
      );
    case 'ccf':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 text-[var(--ink-primary)]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <polygon points="32,10 52,22 32,34 12,22" fill={strokeHex} fillOpacity="0.18" stroke={strokeHex} strokeWidth="2" strokeLinejoin="round" />
          <path d="M12 32l20 12 20-12M12 42l20 12 20-12" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 text-[var(--ink-primary)]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="12" y="14" width="40" height="36" rx="8" fill={strokeHex} fillOpacity="0.14" />
          <path d="M20 26l6 6-6 6M30 38h14" stroke={strokeHex} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="44" cy="24" r="3" fill={strokeHex} stroke="none" />
        </svg>
      );
  }
};

export const HubHomeView: React.FC<HubHomeViewProps> = ({ tracks, progress, onEnterTrack }) => {
  const [filter, setFilter] = useState<'all' | 'active' | 'coming-soon'>('all');
  const [blueprintTrack, setBlueprintTrack] = useState<CertificationTrack | null>(null);

  useEffect(() => {
    if (!blueprintTrack) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBlueprintTrack(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [blueprintTrack]);

  const activeTracks = useMemo(() => tracks.filter((t) => t.status === 'active'), [tracks]);
  const plannedTracks = useMemo(() => tracks.filter((t) => t.status === 'coming-soon'), [tracks]);

  const visibleActive = filter === 'coming-soon' ? [] : activeTracks;
  const visiblePlanned = filter === 'active' ? [] : plannedTracks;

  const cardStatusById = progress.decisionStudy?.cardStatusById ?? {};

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Certification Hub Editorial Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] bg-dot-grid p-6 sm:p-9 shadow-xs">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-20 w-80 h-80 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #D97757 0%, transparent 70%)' }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-clay-soft)] border border-[var(--accent-terracotta)]/20 text-[var(--accent-terracotta)] text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Claude Certification Hub · Scalable Multi-Exam Platform
            </div>

            <h1 className="font-serif-display text-4xl sm:text-5xl text-[var(--ink-primary)] tracking-[-0.02em] leading-[1.08]">
              Choose your Claude certification track.
            </h1>

            <p className="text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed">
              Every certification card opens a dedicated active-recall workspace powered by the same format —{' '}
              <strong className="text-[var(--ink-primary)]">Skill Tree</strong>,{' '}
              <strong className="text-[var(--ink-primary)]">Decision Tables</strong>,{' '}
              <strong className="text-[var(--ink-primary)]">Card-Style Mind Maps</strong>,{' '}
              <strong className="text-[var(--ink-primary)]">Match Games</strong>,{' '}
              <strong className="text-[var(--ink-primary)]">Mock Exams</strong> &amp;{' '}
              <strong className="text-[var(--ink-primary)]">Code Studio</strong>.
            </p>
          </div>

          {/* Hub Filter Pills */}
          <div className="inline-flex self-start lg:self-end rounded-xl p-1 bg-[var(--bg-subtle)]/85 border border-[var(--border-subtle)] shrink-0">
            {(
              [
                ['all', `All Exams (${tracks.length})`],
                ['active', `Available (${activeTracks.length})`],
                ['coming-soon', `Upcoming (${plannedTracks.length})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  filter === key
                    ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs ring-1 ring-[var(--border-subtle)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Certification Career Path Progression Strip */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            Claude Certification Progression Path
          </span>
          <span className="text-[11px] text-[var(--ink-muted)]">
            Foundations → Developer → Professional → Architect
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['ccf', 'ccdv-f', 'ccp', 'cca'] as const).map((tid, idx) => {
            const tr = tracks.find((t) => t.id === tid);
            if (!tr) return null;
            const accent = ACCENT_META[tr.accentColor];
            const isActive = tr.status === 'active';
            return (
              <React.Fragment key={tr.id}>
                <button
                  type="button"
                  onClick={() =>
                    isActive ? onEnterTrack(tr.id, 'dashboard') : setBlueprintTrack(tr)
                  }
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'border-[var(--accent-terracotta)] bg-[var(--accent-clay-soft)]/70 text-[var(--ink-primary)] shadow-xs'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 hover:border-[var(--border-strong)] text-[var(--ink-secondary)]'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${accent.dot}`} />
                  <span className={`font-mono-code text-[10.5px] font-bold ${accent.text}`}>
                    {tr.code}
                  </span>
                  <span>{tr.shortName}</span>
                  {isActive && (
                    <span className="px-1.5 py-0.5 rounded-full bg-[var(--accent-sage-soft)] text-[var(--accent-sage)] text-[9px] font-bold uppercase">
                      Live
                    </span>
                  )}
                </button>
                {idx < 3 && (
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--ink-muted)] hidden sm:block shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </section>

      {/* Active Big Certification Cards (Featured Full-Width Bento Cards) */}
      {visibleActive.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Active Certification Track{visibleActive.length > 1 ? 's' : ''}
            </h2>
            <span className="text-xs text-[var(--ink-muted)]">
              Click any card to enter its full study workspace
            </span>
          </div>

          <div className="space-y-5">
            {visibleActive.map((track) => {
              const accent = ACCENT_META[track.accentColor];
              const bundle = getTrackBundle(track.id);
              const scopedProgress = getTrackScopedProgress(progress, track.id);
              const scopedCardStatus = scopedProgress.decisionStudy?.cardStatusById ?? cardStatusById;
              const sectionMaps = buildSectionMindMaps(bundle.modules, bundle.tables);
              const masteredTables = bundle.tables.filter(
                (t) => scopedCardStatus[`tblfc-${t.id}`] === 'mastered'
              ).length;
              const masteredQs = bundle.quizzes.filter(
                (q) => (scopedProgress.quizzes.byQuestionId[q.id]?.correctCount ?? 0) > 0
              ).length;
              const doneLabs = bundle.labs.filter((l) =>
                scopedProgress.labs.completedLabIds.includes(l.id)
              ).length;
              const overallPct = Math.round(
                ((masteredTables / Math.max(1, bundle.tables.length) +
                  masteredQs / Math.max(1, bundle.quizzes.length) +
                  doneLabs / Math.max(1, bundle.labs.length)) /
                  3) *
                  100
              );

              return (
                <div
                  key={track.id}
                  onClick={() => onEnterTrack(track.id, 'dashboard')}
                  className="card-tree-node group relative overflow-hidden rounded-3xl border-2 border-[var(--accent-terracotta)]/45 hover:border-[var(--accent-terracotta)] bg-[var(--bg-surface)] cursor-pointer"
                >
                  {/* 4px Accent Top Bar */}
                  <div className={`h-1.5 w-full ${accent.bar}`} />

                  <div className="p-6 sm:p-8 space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      {/* Left: Identity & Modules */}
                      <div className="lg:col-span-7 space-y-4">
                        <div className="flex items-start gap-4">
                          <div className="shrink-0 w-16 h-16 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-center">
                            <TrackEmblem trackId={track.id} accent={track.accentColor} />
                          </div>

                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`font-mono-code text-xs font-bold px-2.5 py-0.5 rounded-md ${accent.softBg} ${accent.text}`}>
                                {track.code}
                              </span>
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--accent-sage-soft)] text-[var(--accent-sage)] text-[10.5px] font-bold uppercase tracking-wider">
                                <CheckCircle2 className="w-3 h-3" />
                                Active Track
                              </span>
                              <span className="text-xs font-medium text-[var(--ink-muted)]">
                                {track.level}
                              </span>
                            </div>

                            <h3 className="font-serif-display text-2xl sm:text-3xl text-[var(--ink-primary)] group-hover:text-[var(--accent-terracotta)] transition-colors leading-tight">
                              {track.name}
                            </h3>

                            <div className="text-xs font-mono-code text-[var(--ink-muted)]">
                              {track.examSpec}
                            </div>
                          </div>
                        </div>

                        <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                          {track.tagline}
                        </p>

                        {/* Module Quick-Jump Pills */}
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="p-3.5 rounded-2xl bg-[var(--bg-canvas)]/80 border border-[var(--border-subtle)] space-y-2"
                        >
                          <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                            {bundle.modules.length} Core Modules · Jump Straight In
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {bundle.modules.map((mod) => (
                              <button
                                key={mod.id}
                                type="button"
                                onClick={() =>
                                  onEnterTrack(track.id, 'tables', {
                                    moduleId: mod.id,
                                    tableMode: 'browse',
                                  })
                                }
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-terracotta)]/60 hover:text-[var(--accent-terracotta)] text-[11.5px] font-medium text-[var(--ink-secondary)] transition-colors cursor-pointer"
                              >
                                <span className={`font-mono-code text-[10px] font-bold ${accent.text}`}>
                                  {mod.shortLabel}
                                </span>
                                <span>{mod.title}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Right: Live Readiness Metrics Panel */}
                      <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/75 p-5 space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                            Your Readiness
                          </span>
                          <span className="font-mono-code text-sm font-bold px-2.5 py-0.5 rounded-full bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]">
                            {overallPct}% Ready
                          </span>
                        </div>

                        <div className="space-y-3">
                          <div>
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)] font-medium">
                                <Table2 className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
                                Decision Tables
                              </span>
                              <span className="font-mono-code font-semibold text-[var(--ink-primary)]">
                                {masteredTables}/{bundle.tables.length}
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[var(--accent-terracotta)]"
                                style={{
                                  width: `${Math.round((masteredTables / Math.max(1, bundle.tables.length)) * 100)}%`,
                                }}
                              />
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)] font-medium">
                                <GraduationCap className="w-3.5 h-3.5 text-[var(--accent-amber)]" />
                                Exam Questions
                              </span>
                              <span className="font-mono-code font-semibold text-[var(--ink-primary)]">
                                {masteredQs}/{bundle.quizzes.length}
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[var(--accent-amber)]"
                                style={{
                                  width: `${Math.round((masteredQs / Math.max(1, bundle.quizzes.length)) * 100)}%`,
                                }}
                              />
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)] font-medium">
                                <Terminal className="w-3.5 h-3.5 text-[var(--accent-sage)]" />
                                Code Studio Labs
                              </span>
                              <span className="font-mono-code font-semibold text-[var(--ink-primary)]">
                                {doneLabs}/{bundle.labs.length}
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[var(--accent-sage)]"
                                style={{
                                  width: `${Math.round((doneLabs / Math.max(1, bundle.labs.length)) * 100)}%`,
                                }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--ink-muted)]">
                          <span>{sectionMaps.length} Card-Style Trees</span>
                          <span>·</span>
                          <span>{bundle.glossary.length} Glossary Terms</span>
                          <span>·</span>
                          <span>{bundle.tables.length} Code Examples</span>
                        </div>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => onEnterTrack(track.id, 'dashboard')}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
                      >
                        Enter {track.code} Workspace
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onEnterTrack(track.id, 'tables', { tableMode: 'browse' })
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] text-xs font-semibold text-[var(--ink-primary)] cursor-pointer"
                        >
                          <Table2 className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
                          Tables ({bundle.tables.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => onEnterTrack(track.id, 'mindmaps')}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] text-xs font-semibold text-[var(--ink-primary)] cursor-pointer"
                        >
                          <Network className="w-3.5 h-3.5 text-[var(--accent-sky)]" />
                          Card Trees
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onEnterTrack(track.id, 'tables', { tableMode: 'flashcards' })
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] text-xs font-semibold text-[var(--ink-primary)] cursor-pointer"
                        >
                          <Layers className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
                          Flashcards
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onEnterTrack(track.id, 'tables', { tableMode: 'match' })
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--accent-amber)]/35 bg-[var(--accent-amber-soft)]/50 hover:bg-[var(--accent-amber-soft)] text-xs font-semibold text-[var(--accent-amber)] cursor-pointer"
                        >
                          <Gamepad2 className="w-3.5 h-3.5" />
                          Match Game
                        </button>
                        <button
                          type="button"
                          onClick={() => onEnterTrack(track.id, 'quiz', { startMock: true })}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] text-xs font-semibold text-[var(--ink-primary)] cursor-pointer"
                        >
                          <Award className="w-3.5 h-3.5 text-[var(--accent-amber)]" />
                          Mock Exam
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Upcoming Uniform Sibling Exam Cards (Architect · Foundations · Professional) */}
      {visiblePlanned.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Upcoming Certification Tracks · Same Plug-In Format ({visiblePlanned.length})
            </h2>
            <span className="text-xs text-[var(--ink-muted)]">
              Ready to plug into <code className="font-mono-code text-[11px] px-1.5 py-0.5 rounded bg-[var(--bg-subtle)]">TRACK_BUNDLES</code> with zero UI changes
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {visiblePlanned.map((track) => {
              const accent = ACCENT_META[track.accentColor];
              const isPlugged = hasTrackBundle(track.id);

              return (
                <div
                  key={track.id}
                  onClick={() => (isPlugged ? onEnterTrack(track.id, 'dashboard') : setBlueprintTrack(track))}
                  className="card-tree-node group rounded-3xl border border-[var(--border-subtle)] hover:border-[var(--border-strong)] bg-[var(--bg-surface)] overflow-hidden flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    {/* Uniform 4px Colored Top Bar */}
                    <div className={`h-1.5 w-full ${accent.bar}`} />

                    <div className="p-5 sm:p-6 space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="w-13 h-13 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
                          <TrackEmblem trackId={track.id} accent={track.accentColor} />
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--ink-muted)] text-[10px] font-semibold uppercase tracking-wider">
                          <Lock className="w-2.5 h-2.5" />
                          Coming Soon
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`font-mono-code text-[11px] font-bold px-2 py-0.5 rounded ${accent.softBg} ${accent.text}`}>
                            {track.code}
                          </span>
                          <span className="text-[11px] font-medium text-[var(--ink-muted)]">
                            {track.level}
                          </span>
                        </div>
                        <h3 className="font-serif-display text-2xl text-[var(--ink-primary)] group-hover:text-[var(--accent-terracotta)] transition-colors leading-snug">
                          {track.name}
                        </h3>
                        <p className="text-xs text-[var(--ink-secondary)] leading-relaxed pt-1">
                          {track.tagline}
                        </p>
                      </div>

                      {/* Planned Domain Chips */}
                      <div className="p-3 rounded-2xl bg-[var(--bg-canvas)]/80 border border-[var(--border-subtle)]/80 space-y-2">
                        <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                          Planned Syllabus ({track.plannedDomains.length} Domains)
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {track.plannedDomains.map((domain) => (
                            <span
                              key={domain}
                              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-medium text-[var(--ink-secondary)]"
                            >
                              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${accent.dot}`} />
                              {domain}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="px-5 sm:px-6 py-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-[var(--ink-muted)] font-mono-code">
                      {track.moduleCount} modules · Plug-in slot
                    </span>
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold ${accent.text} group-hover:underline`}>
                      Preview Blueprint
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Interactive Track Blueprint Preview Modal */}
      {blueprintTrack &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
            onClick={() => setBlueprintTrack(null)}
          >
            <div
              className="w-full max-w-xl rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden animate-[cardReveal_160ms_ease-out]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className={`h-1.5 w-full ${ACCENT_META[blueprintTrack.accentColor].bar}`} />
              <div className="p-6 space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="w-13 h-13 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
                      <TrackEmblem
                        trackId={blueprintTrack.id}
                        accent={blueprintTrack.accentColor}
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span
                          className={`font-mono-code text-xs font-bold px-2 py-0.5 rounded ${ACCENT_META[blueprintTrack.accentColor].softBg} ${ACCENT_META[blueprintTrack.accentColor].text}`}
                        >
                          {blueprintTrack.code}
                        </span>
                        <span className="text-xs text-[var(--ink-muted)]">
                          {blueprintTrack.level}
                        </span>
                      </div>
                      <h3 className="font-serif-display text-2xl text-[var(--ink-primary)]">
                        {blueprintTrack.name}
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBlueprintTrack(null)}
                    className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                    aria-label="Close blueprint"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                  {blueprintTrack.tagline}
                </p>

                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-2.5">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                    Planned Syllabus Domains ({blueprintTrack.plannedDomains.length})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {blueprintTrack.plannedDomains.map((dom, idx) => (
                      <div
                        key={dom}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--ink-primary)]"
                      >
                        <span
                          className={`font-mono-code text-[10px] font-bold ${ACCENT_META[blueprintTrack.accentColor].text}`}
                        >
                          M{idx + 1}
                        </span>
                        <span>{dom}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 p-4 space-y-2 text-xs text-[var(--ink-secondary)]">
                  <div className="font-semibold text-[var(--ink-primary)]">
                    Auto-Enabled Workspace Tools (Same Format as CCDV-F)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'Module Skill Tree',
                      'Decision Tables',
                      'Card-Style Mind Maps',
                      'Whole-Table Flashcards',
                      'Arrange & Match Game',
                      'Timed Mock Exam',
                      'Code Studio Labs',
                      'Glossary & Ctrl+K',
                    ].map((tool) => (
                      <span
                        key={tool}
                        className="px-2 py-0.5 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[11px] text-[var(--ink-primary)]"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-[var(--ink-muted)] pt-1">
                    Ready to scale: register bundle <code className="font-mono-code text-[var(--ink-primary)]">TRACK_BUNDLES[&apos;{blueprintTrack.id}&apos;]</code> in{' '}
                    <code className="font-mono-code text-[var(--ink-primary)]">track-registry.ts</code> and set{' '}
                    <code className="font-mono-code text-[var(--ink-primary)]">status: &apos;active&apos;</code>.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setBlueprintTrack(null)}
                    className="px-4 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-xs font-semibold text-[var(--ink-primary)] cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBlueprintTrack(null);
                      onEnterTrack('ccdv-f', 'dashboard');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-semibold cursor-pointer"
                  >
                    Study Active CCDV-F Track
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
