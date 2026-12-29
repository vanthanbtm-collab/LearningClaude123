import React, { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Gamepad2,
  GraduationCap,
  Layers,
  Network,
  Sparkles,
  Table2,
  Terminal,
} from 'lucide-react';
import type { CourseModule, ReferenceTableEntry } from '../../types/curriculum';
import type { QuizQuestion } from '../../types/quiz';
import type { PracticeLab } from '../../types/studio';
import type { UserProgressState } from '../../types/progress';
import type { CertificationTrack } from '../../data/tracks';
import { buildSectionMindMaps } from '../../utils/mindmap-builder';
import { AutoKeywordText } from '../shared/KeywordHighlight';

interface DashboardViewProps {
  track: CertificationTrack;
  modules: CourseModule[];
  questions: QuizQuestion[];
  labs: PracticeLab[];
  tables: ReferenceTableEntry[];
  progress: UserProgressState;
  onBackToHub: () => void;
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
  track,
  modules,
  questions,
  labs,
  tables,
  progress,
  onBackToHub,
  onOpenModuleTables,
  onOpenModuleMindMaps,
  onOpenModuleDiagnostic,
  onOpenModuleQuiz,
  onOpenMockExam,
  onOpenStudioLab,
}) => {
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
      {/* Clean Certification Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBackToHub}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-terracotta)]/50 hover:text-[var(--accent-terracotta)] font-semibold text-[var(--ink-secondary)] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Certifications
          </button>
          <span className="text-[var(--ink-muted)]">/</span>
          <span className="font-mono-code font-bold text-[var(--accent-terracotta)]">
            {track.code}
          </span>
          <span className="font-medium text-[var(--ink-primary)] truncate">
            {track.shortName}
          </span>
        </div>

        <span className="text-[11px] font-mono-code text-[var(--ink-muted)]">
          {track.examSpec}
        </span>
      </div>

      {/* Active Track Editorial Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] bg-dot-grid p-6 sm:p-10 shadow-xs">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #D97757 0%, transparent 70%)' }}
        />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-clay-soft)] border border-[var(--accent-terracotta)]/20 text-[var(--accent-terracotta)] text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            {track.code} · {track.name} ({track.examSpec})
          </div>

          <h1 className="font-serif-display text-4xl sm:text-5xl text-[var(--ink-primary)] tracking-[-0.02em] leading-[1.08] max-w-3xl mb-4">
            Master Claude engineering through card trees, matrices &amp; labs.
          </h1>

          <p className="text-base sm:text-lg text-[var(--ink-secondary)] max-w-2xl leading-relaxed mb-7">
            Zero-fluff active-recall prep: <strong className="text-[var(--ink-primary)]">{totalTables} Decision Tables</strong> with inline card trees &amp; flashcards,{' '}
            <strong className="text-[var(--ink-primary)]">{sectionMindMaps.length} Interactive Section Trees</strong>,{' '}
            <strong className="text-[var(--ink-primary)]">{totalQuestions} Exam Questions</strong>, and{' '}
            <strong className="text-[var(--ink-primary)]">{labs.length} Claude Code Studio Labs</strong>.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 mb-8">
            <button
              type="button"
              onClick={() => onOpenModuleTables('all', 'browse')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-sm font-semibold shadow-sm transition-all cursor-pointer"
            >
              <Table2 className="w-4 h-4" />
              Study Decision Tables ({totalTables})
            </button>

            <button
              type="button"
              onClick={() => onOpenModuleMindMaps('all')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent-terracotta)]/50 hover:text-[var(--accent-terracotta)] text-[var(--ink-primary)] text-sm font-semibold shadow-xs transition-all cursor-pointer"
            >
              <Network className="w-4 h-4 text-[var(--accent-terracotta)]" />
              Card-Tree Mind Maps
            </button>

            <button
              type="button"
              onClick={() => onOpenModuleTables('all', 'flashcards')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 hover:bg-[var(--bg-subtle)] text-[var(--ink-primary)] text-sm font-medium transition-colors cursor-pointer"
            >
              <Layers className="w-4 h-4 text-[var(--accent-terracotta)]" />
              Flashcards
            </button>

            <button
              type="button"
              onClick={() => onOpenModuleTables('all', 'match')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--accent-amber)]/35 bg-[var(--accent-amber-soft)]/55 hover:bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] text-sm font-semibold transition-colors cursor-pointer"
            >
              <Gamepad2 className="w-4 h-4" />
              Match Game
            </button>

            <button
              type="button"
              onClick={() => onOpenStudioLab(progress.lastRoute.labId || 'lab-01')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#18181B] hover:bg-[#27272A] text-[#F4F3EE] text-sm font-semibold border border-zinc-700 transition-colors cursor-pointer"
            >
              <Terminal className="w-4 h-4 text-[#F29D80]" />
              Code Studio
            </button>

            <button
              type="button"
              onClick={onOpenMockExam}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--ink-primary)] text-sm font-medium transition-colors cursor-pointer"
            >
              <Award className="w-4 h-4 text-[var(--accent-amber)]" />
              Mock Exam
            </button>
          </div>

          {/* 3-Pillar Active-Recall Readiness Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="card-tree-node rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-4">
              <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)] mb-2">
                <span className="inline-flex items-center gap-1.5 font-medium truncate">
                  <Table2 className="w-3.5 h-3.5 text-[var(--accent-terracotta)] shrink-0" />
                  Tables Mastered
                </span>
                <span className="font-mono-code font-semibold text-[var(--ink-primary)] shrink-0">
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
                {totalScenarios} scenario drills · {sectionMindMaps.length} section trees
              </div>
            </div>

            <div className="card-tree-node rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-4">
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

            <div className="card-tree-node rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-4">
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
        </div>
      </section>

      {/* 5-Module Visual Card-Style Skill Tree Roadmap */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#18181B] text-[#F29D80] font-mono-code text-[11px] font-bold">
              <Network className="w-3.5 h-3.5" />
              {track.code} SKILL TREE
            </span>
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              5 Core Exam Modules
            </h2>
          </div>
          <span className="text-xs text-[var(--ink-muted)]">
            {totalTables} decision matrices · {sectionMindMaps.length} section trees · {labs.length} labs
          </span>
        </div>

        <div className="relative pl-0 md:pl-10 space-y-5">
          {/* Vertical Skill-Tree Spine (desktop) */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute left-4 top-6 bottom-6 w-[2px] rounded-full bg-gradient-to-b from-[#D97757] via-[#0284C7] via-[#7C3AED] to-[#2F7D57] opacity-40"
          />

          {modules.map((mod, idx) => {
            const MODULE_ACCENTS = [
              { bar: 'bg-[#D97757]', node: 'border-[#D97757] text-[#D97757]', dot: 'bg-[#D97757]' },
              { bar: 'bg-[#0284C7]', node: 'border-[#0284C7] text-[#0284C7]', dot: 'bg-[#0284C7]' },
              { bar: 'bg-[#7C3AED]', node: 'border-[#7C3AED] text-[#7C3AED]', dot: 'bg-[#7C3AED]' },
              { bar: 'bg-[#E11D48]', node: 'border-[#E11D48] text-[#E11D48]', dot: 'bg-[#E11D48]' },
              { bar: 'bg-[#2F7D57]', node: 'border-[#2F7D57] text-[#2F7D57]', dot: 'bg-[#2F7D57]' },
            ];
            const accent = MODULE_ACCENTS[idx % MODULE_ACCENTS.length];
            const modTables = tables.filter((t) => t.moduleId === mod.id);
            const modTablesMastered = modTables.filter(
              (t) => cardStatusById[`tblfc-${t.id}`] === 'mastered'
            ).length;
            const modSectionMaps = sectionMindMaps.filter((sm) => sm.moduleId === mod.id);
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
              <div key={mod.id} className="relative">
                {/* Tree Node Indicator + Horizontal Stem on Desktop */}
                <div
                  aria-hidden="true"
                  className="hidden md:flex items-center absolute -left-10 top-8 w-10"
                >
                  <div
                    className={`w-8 h-8 rounded-full border-2 bg-[var(--bg-surface)] flex items-center justify-center font-mono-code text-[11px] font-bold shadow-xs shrink-0 ${
                      isComplete
                        ? 'border-[var(--accent-sage)] bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]'
                        : accent.node
                    }`}
                  >
                    {isComplete ? <CheckCircle2 className="w-4 h-4" /> : mod.shortLabel}
                  </div>
                  <div className="h-[2px] flex-1 bg-[var(--border-strong)]/70" />
                </div>

                {/* Elevated Heptabase Module Tree Card */}
                <div className="card-tree-node group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] overflow-hidden">
                  <div className={`h-1 w-full ${accent.bar}`} />
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-start gap-5">
                      <div className="shrink-0 w-15 h-15 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-center">
                        <ModuleArtwork moduleNumber={mod.number} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-code text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--ink-secondary)]">
                              {mod.shortLabel}
                            </span>
                            <h3 className="text-lg font-semibold text-[var(--ink-primary)]">
                              {mod.title}
                            </h3>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="hidden sm:inline font-mono-code text-[11px] text-[var(--ink-muted)]">
                              {modTablesMastered}/{modTables.length} tables · {modQCorrect}/{modQuestions.length} Qs
                            </span>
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
                        </div>

                        <p className="text-sm text-[var(--ink-secondary)] leading-relaxed mb-3.5">
                          <AutoKeywordText text={mod.subtitle} />
                        </p>

                        {/* Branch Topic Chips — Visual Tree Children inside each Module Card */}
                        {modSectionMaps.length > 0 && (
                          <div className="mb-4 p-3 rounded-xl bg-[var(--bg-canvas)]/80 border border-[var(--border-subtle)]/80">
                            <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--ink-muted)] mb-2">
                              Topic Branches ({modSectionMaps.length} Card Trees)
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {modSectionMaps.map((sm) => (
                                <button
                                  key={sm.id}
                                  type="button"
                                  onClick={() => onOpenModuleMindMaps(mod.id)}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] hover:text-[var(--accent-terracotta)] text-[11.5px] font-medium text-[var(--ink-secondary)] transition-all cursor-pointer shadow-[0_1px_1px_rgba(0,0,0,0.02)]"
                                >
                                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${accent.dot}`} />
                                  <span>{sm.shortTitle}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Clean 2-Tier Action Strip */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onOpenModuleTables(mod.id, 'browse')}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:opacity-90 text-xs font-semibold transition-opacity cursor-pointer"
                            >
                              <Table2 className="w-3.5 h-3.5" />
                              Tables ({modTables.length})
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => onOpenModuleMindMaps(mod.id)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <Network className="w-3.5 h-3.5" />
                              Card Trees ({modSectionMaps.length})
                            </button>

                            <button
                              type="button"
                              onClick={() => onOpenModuleTables(mod.id, 'match')}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[var(--accent-amber)]/35 bg-[var(--accent-amber-soft)]/55 hover:bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <Gamepad2 className="w-3.5 h-3.5" />
                              Match Game
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onOpenModuleTables(mod.id, 'flashcards')}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 hover:bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] text-[11.5px] font-medium transition-colors cursor-pointer"
                            >
                              <Layers className="w-3 h-3 text-[var(--accent-terracotta)]" />
                              Flashcards
                            </button>

                            <button
                              type="button"
                              onClick={() => onOpenModuleQuiz(mod.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 hover:bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] text-[11.5px] font-medium transition-colors cursor-pointer"
                            >
                              <GraduationCap className="w-3 h-3 text-[var(--accent-amber)]" />
                              Quiz ({modQuestions.length})
                            </button>

                            {modLabs.length > 0 && (
                              <button
                                type="button"
                                onClick={() => onOpenStudioLab(modLabs[0].id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 hover:bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] text-[11.5px] font-medium transition-colors cursor-pointer"
                              >
                                <Terminal className="w-3 h-3 text-[var(--accent-terracotta)]" />
                                Labs ({modLabsDone}/{modLabs.length})
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => onOpenModuleDiagnostic(mod.id)}
                              title="Practice-First: take a 5-question diagnostic to pinpoint weak decision tables"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--accent-sage)]/30 bg-[var(--accent-sage-soft)]/55 hover:bg-[var(--accent-sage-soft)] text-[var(--accent-sage)] text-[11.5px] font-semibold transition-colors cursor-pointer"
                            >
                              <Compass className="w-3 h-3" />
                              5Q Check
                            </button>
                          </div>
                        </div>
                      </div>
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
