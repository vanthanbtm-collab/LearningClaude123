import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Gamepad2,
  GraduationCap,
  Layers,
  Lock,
  Network,
  Sparkles,
  Table2,
  Terminal,
} from 'lucide-react';
import type { CourseModule, ReferenceTableEntry } from '../../types/curriculum';
import type { QuizQuestion } from '../../types/quiz';
import type { PracticeLab } from '../../types/studio';
import type { UserProgressState } from '../../types/progress';
import { ACTIVE_TRACK, CERTIFICATION_TRACKS, type CertificationTrack } from '../../data/tracks';
import { buildSectionMindMaps } from '../../utils/mindmap-builder';
import { AutoKeywordText } from '../shared/KeywordHighlight';

interface DashboardViewProps {
  modules: CourseModule[];
  questions: QuizQuestion[];
  labs: PracticeLab[];
  tables: ReferenceTableEntry[];
  progress: UserProgressState;
  onOpenModuleTables: (moduleId: string, mode?: 'browse' | 'flashcards' | 'quiz' | 'match') => void;
  onOpenModuleMindMaps: (moduleId: string) => void;
  onOpenModuleDiagnostic: (moduleId: string) => void;
  onOpenModuleQuiz: (moduleId: string) => void;
  onOpenMockExam: () => void;
  onOpenStudioLab: (labId: string) => void;
}

const ModuleArtwork: React.FC<{ moduleNumber: number }> = ({ moduleNumber }) => {
  switch (moduleNumber) {
    case 1:
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 text-[var(--ink-primary)]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="24" y="10" width="16" height="14" rx="1.5" fill="#D5D2C6" fillOpacity="0.45" />
          <rect x="16" y="24" width="16" height="14" rx="1.5" />
          <rect x="32" y="24" width="16" height="14" rx="1.5" fill="#D5D2C6" fillOpacity="0.35" />
          <rect x="8" y="38" width="16" height="14" rx="1.5" />
          <rect x="24" y="38" width="16" height="14" rx="1.5" />
          <rect x="40" y="38" width="16" height="14" rx="1.5" fill="#D97757" fillOpacity="0.28" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 text-[var(--ink-primary)]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M12 36c0-9 7-15 16-15s16 6 16 15-7 15-16 15c-2.5 0-5-.6-7-1.6L13 52l2.2-6.8C13.2 42.6 12 39.5 12 36Z" />
          <circle cx="43" cy="21" r="11" fill="#D97757" fillOpacity="0.2" />
          <path d="M39 22h8m-4-4v8" strokeLinecap="round" />
          <path d="M22 36h12m-12 5h8" strokeLinecap="round" />
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 text-[var(--ink-primary)]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="32" cy="32" r="19" strokeDasharray="3 3" opacity="0.45" />
          <circle cx="32" cy="32" r="7" fill="#D97757" fillOpacity="0.3" />
          <circle cx="17" cy="22" r="4" />
          <circle cx="47" cy="22" r="4" />
          <circle cx="19" cy="45" r="4" />
          <circle cx="45" cy="45" r="4" />
          <path d="M21 24l6 4M43 24l-6 4M22 42l5-5M42 42l-5-5" />
        </svg>
      );
    case 4:
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 text-[var(--ink-primary)]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="32" cy="32" r="20" fill="#D5D2C6" fillOpacity="0.35" />
          <path d="M24 22l12 20M40 22L28 42" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M22 36c3 4 17 4 20 0" stroke="#D97757" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 text-[var(--ink-primary)]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="20" y="12" width="24" height="24" rx="4" fill="#D5D2C6" fillOpacity="0.4" />
          <circle cx="32" cy="24" r="6" />
          <path d="M32 36v8M20 44h24" strokeLinecap="round" />
          <circle cx="20" cy="48" r="4" fill="#D97757" fillOpacity="0.35" />
          <circle cx="32" cy="48" r="4" />
          <circle cx="44" cy="48" r="4" />
        </svg>
      );
  }
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  modules,
  questions,
  labs,
  tables,
  progress,
  onOpenModuleTables,
  onOpenModuleMindMaps,
  onOpenModuleDiagnostic,
  onOpenModuleQuiz,
  onOpenMockExam,
  onOpenStudioLab,
}) => {
  const [selectedPreviewTrack, setSelectedPreviewTrack] = useState<CertificationTrack | null>(null);

  const sectionMindMaps = useMemo(
    () => buildSectionMindMaps(modules, tables),
    [modules, tables]
  );

  const cardStatusById = progress.decisionStudy?.cardStatusById ?? {};
  const totalTables = tables.length;
  const masteredTables = tables.filter((t) => cardStatusById[`tblfc-${t.id}`] === 'mastered').length;
  const totalScenarios = tables.reduce((sum, t) => sum + (t.scenarios?.length ?? 0), 0);

  const totalQuestions = questions.length;
  const masteredQuestions = questions.filter(
    (q) => (progress.quizzes.byQuestionId[q.id]?.correctCount ?? 0) > 0
  ).length;
  const completedLabs = progress.labs.completedLabIds.length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      {/* Multi-Exam Track Switcher Strip */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
            Claude Certification Tracks · Multi-Exam Suite ({CERTIFICATION_TRACKS.length} Tracks)
          </div>
          <span className="text-[11px] text-[var(--ink-muted)]">
            Track 1 active · 4 additional Claude exams ready to plug in
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {CERTIFICATION_TRACKS.map((track) => {
            const isActive = track.status === 'active';
            const isPreviewed = selectedPreviewTrack?.id === track.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => setSelectedPreviewTrack(isActive ? null : isPreviewed ? null : track)}
                className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                  isActive
                    ? 'border-[var(--accent-terracotta)] bg-[var(--accent-clay-soft)]/55 shadow-xs'
                    : isPreviewed
                      ? 'border-[var(--border-strong)] bg-[var(--bg-subtle)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 hover:border-[var(--border-strong)] opacity-85 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span
                    className={`font-mono-code text-[10.5px] font-bold ${
                      isActive ? 'text-[var(--accent-terracotta)]' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {track.code}
                  </span>
                  {isActive ? (
                    <span className="px-1.5 py-0.5 rounded-full bg-[var(--accent-sage-soft)] text-[var(--accent-sage)] text-[9.5px] font-bold uppercase">
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[var(--bg-subtle)] text-[var(--ink-muted)] text-[9.5px] font-semibold">
                      <Lock className="w-2.5 h-2.5" />
                      Planned
                    </span>
                  )}
                </div>
                <div className="text-xs font-semibold text-[var(--ink-primary)] line-clamp-1">
                  {track.shortName}
                </div>
              </button>
            );
          })}
        </div>

        {selectedPreviewTrack && (
          <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <span className="font-mono-code font-bold text-[var(--accent-terracotta)] mr-2">
                {selectedPreviewTrack.code}
              </span>
              <strong className="text-[var(--ink-primary)]">{selectedPreviewTrack.name}</strong>
              <p className="text-[var(--ink-secondary)] mt-0.5">{selectedPreviewTrack.tagline}</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[var(--bg-subtle)] text-[var(--ink-muted)] text-[11px] font-medium shrink-0">
              Upcoming Exam Track Slot
            </span>
          </div>
        )}
      </section>

      {/* Active Track Editorial Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10 shadow-xs">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full opacity-25 blur-3xl"
          style={{ background: 'radial-gradient(circle, #D97757 0%, transparent 70%)' }}
        />

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] text-xs font-semibold mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          {ACTIVE_TRACK.code} · {ACTIVE_TRACK.name} ({ACTIVE_TRACK.examSpec})
        </div>

        <h1 className="font-serif-display text-4xl sm:text-5xl text-[var(--ink-primary)] tracking-[-0.02em] leading-[1.08] max-w-3xl mb-4">
          Master Claude engineering through matrices, mind maps &amp; labs.
        </h1>

        <p className="text-base sm:text-lg text-[var(--ink-secondary)] max-w-2xl leading-relaxed mb-7">
          Zero-fluff active-recall prep: <strong className="text-[var(--ink-primary)]">{totalTables} Decision Tables</strong> with code examples &amp; flashcards,{' '}
          <strong className="text-[var(--ink-primary)]">{sectionMindMaps.length} Detailed Section Mind Maps</strong>,{' '}
          <strong className="text-[var(--ink-primary)]">{totalQuestions} Exam Questions</strong>, and{' '}
          <strong className="text-[var(--ink-primary)]">{labs.length} Claude Code Studio Labs</strong>.
        </p>

        <div className="flex flex-wrap items-center gap-3 mb-8">
          <button
            type="button"
            onClick={() => onOpenModuleTables('all', 'browse')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-sm font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <Table2 className="w-4 h-4" />
            Study Decision Tables ({totalTables})
          </button>

          <button
            type="button"
            onClick={() => onOpenModuleTables('all', 'flashcards')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--accent-terracotta)]/40 bg-[var(--accent-clay-soft)]/60 hover:bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] text-sm font-semibold transition-colors cursor-pointer"
          >
            <Layers className="w-4 h-4" />
            Whole-Table Flashcards
          </button>

          <button
            type="button"
            onClick={() => onOpenModuleTables('all', 'match')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--accent-amber)]/40 bg-[var(--accent-amber-soft)]/65 hover:bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] text-sm font-semibold transition-colors cursor-pointer"
          >
            <Gamepad2 className="w-4 h-4" />
            Play Match Game
          </button>

          <button
            type="button"
            onClick={() => onOpenStudioLab(progress.lastRoute.labId || 'lab-01')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#18181B] hover:bg-[#27272A] text-[#F4F3EE] text-sm font-semibold border border-zinc-700 transition-colors cursor-pointer"
          >
            <Terminal className="w-4 h-4 text-[#F29D80]" />
            Launch Code Studio
          </button>

          <button
            type="button"
            onClick={onOpenMockExam}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--ink-primary)] text-sm font-medium transition-colors cursor-pointer"
          >
            <Award className="w-4 h-4 text-[var(--accent-amber)]" />
            Mock Exam (53Q / 60Q)
          </button>
        </div>

        {/* 3-Pillar Active-Recall Readiness Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 p-4">
            <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] mb-2">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Table2 className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
                Decision Tables Mastered
              </span>
              <span className="font-mono-code font-semibold text-[var(--ink-primary)]">
                {masteredTables}/{totalTables}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent-terracotta)] transition-all duration-500"
                style={{ width: `${Math.round((masteredTables / Math.max(1, totalTables)) * 100)}%` }}
              />
            </div>
            <div className="mt-2 text-[11px] text-[var(--ink-muted)]">
              {totalScenarios} scenario drills · {sectionMindMaps.length} section mind maps
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 p-4">
            <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] mb-2">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <GraduationCap className="w-3.5 h-3.5 text-[var(--accent-amber)]" />
                Exam Quiz Mastery
              </span>
              <span className="font-mono-code font-semibold text-[var(--ink-primary)]">
                {masteredQuestions}/{totalQuestions}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent-amber)] transition-all duration-500"
                style={{ width: `${Math.round((masteredQuestions / Math.max(1, totalQuestions)) * 100)}%` }}
              />
            </div>
            <div className="mt-2 text-[11px] text-[var(--ink-muted)]">
              {progress.quizzes.mockExams.length > 0
                ? `Best Mock Exam: ${Math.max(...progress.quizzes.mockExams.map((e) => e.scorePercent))}%`
                : 'No timed mock exam attempted yet'}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 p-4">
            <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] mb-2">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Terminal className="w-3.5 h-3.5 text-[var(--accent-sage)]" />
                Hands-On Studio Labs
              </span>
              <span className="font-mono-code font-semibold text-[var(--ink-primary)]">
                {completedLabs}/{labs.length}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent-sage)] transition-all duration-500"
                style={{ width: `${Math.round((completedLabs / Math.max(1, labs.length)) * 100)}%` }}
              />
            </div>
            <div className="mt-2 text-[11px] text-[var(--ink-muted)]">
              Interactive Claude Code terminal, hooks &amp; config verifier
            </div>
          </div>
        </div>
      </section>

      {/* 5-Module Exam Path Cards */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
            {ACTIVE_TRACK.code} Syllabus · 5 Core Modules
          </h2>
          <span className="text-xs text-[var(--ink-muted)]">
            {totalTables} decision matrices · {sectionMindMaps.length} section mind maps · {labs.length} labs
          </span>
        </div>

        <div className="space-y-4">
          {modules.map((mod) => {
            const modTables = tables.filter((t) => t.moduleId === mod.id);
            const modTablesMastered = modTables.filter(
              (t) => cardStatusById[`tblfc-${t.id}`] === 'mastered'
            ).length;
            const modSectionMaps = sectionMindMaps.filter((sm) => sm.moduleId === mod.id).length;
            const modQuestions = questions.filter((q) => q.moduleId === mod.id);
            const modQCorrect = modQuestions.filter(
              (q) => (progress.quizzes.byQuestionId[q.id]?.correctCount ?? 0) > 0
            ).length;
            const modLabs = labs.filter((l) => l.moduleId === mod.id);
            const modLabsDone = modLabs.filter((l) => progress.labs.completedLabIds.includes(l.id)).length;
            const modPct = Math.round(
              ((modTablesMastered / Math.max(1, modTables.length) +
                modQCorrect / Math.max(1, modQuestions.length)) /
                2) *
                100
            );
            const isComplete = modPct === 100;

            return (
              <div
                key={mod.id}
                className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] p-5 sm:p-6 transition-all shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:shadow-md"
              >
                <div className="flex flex-col sm:flex-row sm:items-start gap-5">
                  <div className="shrink-0 w-16 h-16 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-center">
                    <ModuleArtwork moduleNumber={mod.number} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-code text-[11px] font-semibold px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--ink-secondary)]">
                          {mod.shortLabel}
                        </span>
                        <h3 className="text-lg font-semibold text-[var(--ink-primary)]">
                          {mod.title}
                        </h3>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full border ${
                          isComplete
                            ? 'bg-[var(--accent-sage-soft)] border-[var(--accent-sage)]/30 text-[var(--accent-sage)]'
                            : modPct > 0
                              ? 'bg-[var(--accent-clay-soft)] border-[var(--accent-terracotta)]/30 text-[var(--accent-terracotta)]'
                              : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
                        }`}
                      >
                        {isComplete && <CheckCircle2 className="w-3 h-3" />}
                        {isComplete ? 'Mastered' : modPct > 0 ? `${modPct}% Ready` : 'Ready'}
                      </span>
                    </div>

                    <p className="text-sm text-[var(--ink-secondary)] leading-relaxed mb-4">
                      <AutoKeywordText text={mod.subtitle} />
                    </p>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--ink-muted)] mb-4">
                      <span>
                        <strong className="text-[var(--ink-primary)]">{modTablesMastered}/{modTables.length}</strong> tables mastered
                      </span>
                      <span>
                        <strong className="text-[var(--ink-primary)]">{modSectionMaps}</strong> section mind maps
                      </span>
                      <span>
                        <strong className="text-[var(--ink-primary)]">{modQCorrect}/{modQuestions.length}</strong> MCQs mastered
                      </span>
                      <span>
                        <strong className="text-[var(--ink-primary)]">{modLabsDone}/{modLabs.length}</strong> Studio labs
                      </span>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onOpenModuleTables(mod.id, 'browse')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:opacity-90 text-xs font-semibold transition-opacity cursor-pointer"
                      >
                        <Table2 className="w-3.5 h-3.5" />
                        Decision Tables ({modTables.length})
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenModuleTables(mod.id, 'flashcards')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[var(--accent-terracotta)]/30 bg-[var(--accent-clay-soft)]/50 hover:bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        Flashcards
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenModuleTables(mod.id, 'match')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[var(--accent-amber)]/35 bg-[var(--accent-amber-soft)]/60 hover:bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Gamepad2 className="w-3.5 h-3.5" />
                        Match Game
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenModuleMindMaps(mod.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Network className="w-3.5 h-3.5" />
                        Mind Maps ({modSectionMaps})
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenModuleQuiz(mod.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--ink-primary)] text-xs font-medium transition-colors cursor-pointer"
                      >
                        <GraduationCap className="w-3.5 h-3.5 text-[var(--accent-amber)]" />
                        Quiz ({modQuestions.length} Qs)
                      </button>

                      {modLabs.length > 0 && (
                        <button
                          type="button"
                          onClick={() => onOpenStudioLab(modLabs[0].id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] hover:border-[var(--accent-terracotta)]/40 text-[var(--ink-primary)] text-xs font-medium transition-colors cursor-pointer"
                        >
                          <Terminal className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
                          Studio Labs ({modLabs.length})
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpenModuleDiagnostic(mod.id)}
                        title="Practice-First: take a 5-question diagnostic to pinpoint weak decision tables"
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[var(--accent-sage)]/35 bg-[var(--accent-sage-soft)]/60 hover:bg-[var(--accent-sage-soft)] text-[var(--accent-sage)] text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Compass className="w-3.5 h-3.5" />
                        Test First (5Q)
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
