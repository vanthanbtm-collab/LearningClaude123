import React, { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookMarked,
  CheckCircle2,
  Gamepad2,
  GraduationCap,
  Layers,
  Network,
  Sparkles,
  Table2,
  Terminal,
} from 'lucide-react';
import type { CourseModule, ReferenceTableEntry } from '../../types/curriculum';
import type { CcdvfDomainId, QuizQuestion } from '../../types/quiz';
import type { PracticeLab } from '../../types/studio';
import type { UserProgressState } from '../../types/progress';
import type { CertificationTrack } from '../../data/tracks';
import { buildSectionMindMaps } from '../../utils/mindmap-builder';
import type { SmartFocusItem } from '../../utils/smart-queue';
import { TodayFocusCard } from '../shared/TodayFocusCard';
import { DomainHeatmapCard } from '../shared/DomainHeatmapCard';

export type ModuleServiceTab =
  | 'tables'
  | 'mindmaps'
  | 'flashcards'
  | 'match'
  | 'quiz'
  | 'studio'
  | 'glossary';

interface DashboardViewProps {
  track: CertificationTrack;
  modules: CourseModule[];
  questions: QuizQuestion[];
  labs: PracticeLab[];
  tables: ReferenceTableEntry[];
  glossaryCount: number;
  progress: UserProgressState;
  onBackToHub: () => void;
  onOpenModule: (moduleId: string, service?: ModuleServiceTab, targetId?: string) => void;
  onOpenAllTables: (mode?: 'browse' | 'flashcards' | 'quiz' | 'match') => void;
  onOpenAllMindMaps: () => void;
  onOpenAllGlossary: () => void;
  onOpenModuleQuiz: (moduleId: string, domainId?: CcdvfDomainId) => void;
  onOpenMockExam: () => void;
}

const ModuleArtwork: React.FC<{ moduleNumber: number }> = ({ moduleNumber }) => {
  switch (moduleNumber) {
    case 1:
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 text-[var(--ink-primary)]" fill="none" stroke="currentColor" strokeWidth="1.8">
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
        <svg viewBox="0 0 64 64" className="w-11 h-11 text-[var(--ink-primary)]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M12 36c0-9 7-15 16-15s16 6 16 15-7 15-16 15c-2.5 0-5-.6-7-1.6L13 52l2.2-6.8C13.2 42.6 12 39.5 12 36Z" />
          <circle cx="43" cy="21" r="11" fill="#0284C7" fillOpacity="0.2" />
          <path d="M39 22h8m-4-4v8" strokeLinecap="round" />
          <path d="M22 36h12m-12 5h8" strokeLinecap="round" />
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 text-[var(--ink-primary)]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="32" cy="32" r="19" strokeDasharray="3 3" opacity="0.45" />
          <circle cx="32" cy="32" r="7" fill="#7C3AED" fillOpacity="0.3" />
          <circle cx="17" cy="22" r="4" />
          <circle cx="47" cy="22" r="4" />
          <circle cx="19" cy="45" r="4" />
          <circle cx="45" cy="45" r="4" />
          <path d="M21 24l6 4M43 24l-6 4M22 42l5-5M42 42l-5-5" />
        </svg>
      );
    case 4:
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 text-[var(--ink-primary)]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="32" cy="32" r="20" fill="#E11D48" fillOpacity="0.14" />
          <path d="M24 22l12 20M40 22L28 42" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M22 36c3 4 17 4 20 0" stroke="#E11D48" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 text-[var(--ink-primary)]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="20" y="12" width="24" height="24" rx="4" fill="#2F7D57" fillOpacity="0.2" />
          <circle cx="32" cy="24" r="6" />
          <path d="M32 36v8M20 44h24" strokeLinecap="round" />
          <circle cx="20" cy="48" r="4" fill="#2F7D57" fillOpacity="0.35" />
          <circle cx="32" cy="48" r="4" />
          <circle cx="44" cy="48" r="4" />
        </svg>
      );
  }
};

const MODULE_ACCENTS = [
  { bar: 'bg-[#D97757]', soft: 'bg-[var(--accent-clay-soft)]', text: 'text-[var(--accent-terracotta)]', dot: 'bg-[#D97757]' },
  { bar: 'bg-[#0284C7]', soft: 'bg-[var(--accent-sky-soft)]', text: 'text-[var(--accent-sky)]', dot: 'bg-[#0284C7]' },
  { bar: 'bg-[#7C3AED]', soft: 'bg-violet-500/12 dark:bg-violet-500/20', text: 'text-violet-700 dark:text-violet-300', dot: 'bg-[#7C3AED]' },
  { bar: 'bg-[#E11D48]', soft: 'bg-[var(--accent-rose-soft)]', text: 'text-[var(--accent-rose)]', dot: 'bg-[#E11D48]' },
  { bar: 'bg-[#2F7D57]', soft: 'bg-[var(--accent-sage-soft)]', text: 'text-[var(--accent-sage)]', dot: 'bg-[#2F7D57]' },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  track,
  modules,
  questions,
  labs,
  tables,
  glossaryCount,
  progress,
  onBackToHub,
  onOpenModule,
  onOpenAllTables,
  onOpenAllMindMaps,
  onOpenAllGlossary,
  onOpenModuleQuiz,
  onOpenMockExam,
}) => {
  const sectionMindMaps = useMemo(
    () => buildSectionMindMaps(modules, tables),
    [modules, tables]
  );

  const cardStatusById = progress.decisionStudy?.cardStatusById ?? {};
  const totalTables = tables.length;
  const masteredTables = tables.filter((t) => cardStatusById[`tblfc-${t.id}`] === 'mastered').length;
  const totalQuestions = questions.length;
  const masteredQuestions = questions.filter(
    (q) => (progress.quizzes.byQuestionId[q.id]?.correctCount ?? 0) > 0
  ).length;
  const completedLabs = progress.labs.completedLabIds.length;
  const overallPct = Math.round(
    ((masteredTables / Math.max(1, totalTables) +
      masteredQuestions / Math.max(1, totalQuestions) +
      completedLabs / Math.max(1, labs.length)) /
      3) *
      100
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
      {/* Compact Exam Track Banner */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] bg-dot-grid p-5 sm:p-7 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onBackToHub}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-terracotta)]/50 hover:text-[var(--accent-terracotta)] text-xs font-semibold text-[var(--ink-secondary)] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                All Exams
              </button>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] text-xs font-bold">
                <Sparkles className="w-3 h-3" />
                {track.code} · {track.examSpec}
              </span>
            </div>

            <h1 className="font-serif-display text-3xl sm:text-4xl text-[var(--ink-primary)] tracking-[-0.02em] leading-tight">
              {track.name}
            </h1>
            <p className="text-sm text-[var(--ink-secondary)] max-w-2xl leading-relaxed">
              Select any module card below to open its dedicated full-service workspace — Decision Tables, Card-Style Mind Maps, Flashcards, Match Game, Quizzes, Code Studio &amp; Glossary.
            </p>
          </div>

          {/* Compact Live Progress Summary */}
          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-3.5 py-2.5 text-center">
              <div className="font-mono-code text-base font-bold text-[var(--accent-terracotta)]">
                {masteredTables}/{totalTables}
              </div>
              <div className="text-[10.5px] font-medium text-[var(--ink-muted)]">Tables</div>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-3.5 py-2.5 text-center">
              <div className="font-mono-code text-base font-bold text-[var(--accent-amber)]">
                {masteredQuestions}/{totalQuestions}
              </div>
              <div className="text-[10.5px] font-medium text-[var(--ink-muted)]">Exam Qs</div>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-3.5 py-2.5 text-center">
              <div className="font-mono-code text-base font-bold text-[var(--accent-sage)]">
                {completedLabs}/{labs.length}
              </div>
              <div className="text-[10.5px] font-medium text-[var(--ink-muted)]">Labs</div>
            </div>
          </div>
        </div>
      </section>

      {/* THE 6 BIG MODULE CARDS (3×2 Clean Bento Grid — Click Any Card for Full Service!) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            {track.code} Study Modules · Choose a Card to Enter Full Workspace ({modules.length + 1} Cards)
          </h2>
          <span className="font-mono-code text-xs font-semibold text-[var(--accent-terracotta)]">
            {overallPct}% Overall Ready
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Cards 1–5: M1 through M5 Big Module Cards */}
          {modules.map((mod, idx) => {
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
              <div
                key={mod.id}
                onClick={() => onOpenModule(mod.id, 'tables')}
                className="card-tree-node group rounded-3xl border border-[var(--border-subtle)] hover:border-[var(--border-strong)] bg-[var(--bg-surface)] overflow-hidden flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className={`h-1.5 w-full ${accent.bar}`} />

                  <div className="p-5 sm:p-6 space-y-4">
                    {/* Top Row: Emblem + Module Code + Readiness Pill */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-13 h-13 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
                        <ModuleArtwork moduleNumber={mod.number} />
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${
                          isComplete
                            ? 'bg-[var(--accent-sage-soft)] border-[var(--accent-sage)]/30 text-[var(--accent-sage)]'
                            : modPct > 0
                              ? 'bg-[var(--accent-clay-soft)] border-[var(--accent-terracotta)]/30 text-[var(--accent-terracotta)]'
                              : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
                        }`}
                      >
                        {isComplete && <CheckCircle2 className="w-3 h-3" />}
                        {isComplete ? 'Mastered' : `${modPct}% Ready`}
                      </span>
                    </div>

                    {/* Title & Description */}
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className={`font-mono-code text-[11px] font-bold px-2 py-0.5 rounded ${accent.soft} ${accent.text}`}>
                          {mod.shortLabel}
                        </span>
                        <span className="text-[11px] text-[var(--ink-muted)]">
                          Module {mod.number} of {modules.length}
                        </span>
                      </div>
                      <h3 className="font-serif-display text-2xl text-[var(--ink-primary)] group-hover:text-[var(--accent-terracotta)] transition-colors leading-snug">
                        {mod.title}
                      </h3>
                      <p className="text-xs text-[var(--ink-secondary)] leading-relaxed line-clamp-2">
                        {mod.subtitle}
                      </p>
                    </div>

                    {/* Topic Chips Preview */}
                    {modSectionMaps.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {modSectionMaps.slice(0, 4).map((sm) => (
                          <span
                            key={sm.id}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[10.5px] font-medium text-[var(--ink-secondary)]"
                          >
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${accent.dot}`} />
                            <span className="truncate max-w-[140px]">{sm.shortTitle}</span>
                          </span>
                        ))}
                        {modSectionMaps.length > 4 && (
                          <span className="px-2 py-0.5 rounded-md bg-[var(--bg-subtle)] text-[10.5px] font-mono-code text-[var(--ink-muted)]">
                            +{modSectionMaps.length - 4} more
                          </span>
                        )}
                      </div>
                    )}

                    {/* Included Full-Service Counts */}
                    <div className="grid grid-cols-2 gap-1.5 pt-1 text-[11px] text-[var(--ink-secondary)]">
                      <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]/80">
                        <Table2 className="w-3.5 h-3.5 text-[var(--accent-terracotta)] shrink-0" />
                        <span>
                          <strong className="text-[var(--ink-primary)]">{modTables.length}</strong> Tables
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]/80">
                        <Network className="w-3.5 h-3.5 text-[var(--accent-sky)] shrink-0" />
                        <span>
                          <strong className="text-[var(--ink-primary)]">{modSectionMaps.length}</strong> Card Trees
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]/80">
                        <GraduationCap className="w-3.5 h-3.5 text-[var(--accent-amber)] shrink-0" />
                        <span>
                          <strong className="text-[var(--ink-primary)]">{modQuestions.length}</strong> Quizzes
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]/80">
                        <Terminal className="w-3.5 h-3.5 text-[var(--accent-sage)] shrink-0" />
                        <span>
                          <strong className="text-[var(--ink-primary)]">{modLabsDone}/{modLabs.length}</strong> Labs
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer CTA */}
                <div className="px-5 sm:px-6 py-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono-code text-[var(--ink-muted)]">
                    Tables · Trees · Match · Quiz · Labs
                  </span>
                  <span className={`inline-flex items-center gap-1 text-xs font-bold ${accent.text} group-hover:translate-x-0.5 transition-transform`}>
                    Open {mod.shortLabel}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}

          {/* Card 6: Mock Exam & Cross-Module Global Center */}
          <div className="card-tree-node rounded-3xl border-2 border-[var(--accent-amber)]/40 hover:border-[var(--accent-amber)] bg-[var(--bg-surface)] overflow-hidden flex flex-col justify-between">
            <div>
              <div className="h-1.5 w-full bg-gradient-to-r from-[#18181B] via-[#D97757] to-[#D97706]" />
              <div className="p-5 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="w-13 h-13 rounded-2xl bg-[#18181B] text-[#F29D80] flex items-center justify-center shrink-0 shadow-xs">
                    <Award className="w-6 h-6" />
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] text-[10.5px] font-bold">
                    ALL M1–M5
                  </span>
                </div>

                <div className="space-y-1.5">
                  <span className="font-mono-code text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--ink-primary)]">
                    EXAM CENTER
                  </span>
                  <h3 className="font-serif-display text-2xl text-[var(--ink-primary)] leading-snug pt-0.5">
                    Mock Exam &amp; Global Drills
                  </h3>
                  <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                    Cross-module exam simulator, full-deck Flashcards, Match Game arcade, all {sectionMindMaps.length} Card Trees, and the Master Glossary.
                  </p>
                </div>

                {/* Direct Global Tool Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onOpenMockExam}
                    className="col-span-2 flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Award className="w-4 h-4" />
                      Launch Timed Mock Exam (53 Q)
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenAllTables('flashcards')}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent-terracotta)]/50 text-xs font-semibold text-[var(--ink-primary)] cursor-pointer"
                  >
                    <Layers className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
                    All Flashcards
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenAllTables('match')}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent-amber)]/60 text-xs font-semibold text-[var(--ink-primary)] cursor-pointer"
                  >
                    <Gamepad2 className="w-3.5 h-3.5 text-[var(--accent-amber)]" />
                    All Match
                  </button>

                  <button
                    type="button"
                    onClick={onOpenAllMindMaps}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent-sky)]/60 text-xs font-semibold text-[var(--ink-primary)] cursor-pointer"
                  >
                    <Network className="w-3.5 h-3.5 text-[var(--accent-sky)]" />
                    All Trees ({sectionMindMaps.length})
                  </button>

                  <button
                    type="button"
                    onClick={onOpenAllGlossary}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent-sage)]/60 text-xs font-semibold text-[var(--ink-primary)] cursor-pointer"
                  >
                    <BookMarked className="w-3.5 h-3.5 text-[var(--accent-sage)]" />
                    Glossary ({glossaryCount})
                  </button>
                </div>
              </div>
            </div>

            <div className="px-5 sm:px-6 py-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
              <span>
                {progress.quizzes.mockExams.length > 0
                  ? `Best Mock: ${Math.max(...progress.quizzes.mockExams.map((e) => e.scorePercent))}%`
                  : 'Pass mark: 720 / 1000'}
              </span>
              <button
                type="button"
                onClick={() => onOpenAllTables('browse')}
                className="font-semibold text-[var(--accent-terracotta)] hover:underline cursor-pointer"
              >
                All {totalTables} Tables →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Smart Daily Queue + Official 8-Domain Readiness Heatmap */}
      <TodayFocusCard
        tables={tables}
        questions={questions}
        progress={progress}
        onSelectItem={(item: SmartFocusItem) => {
          if (item.kind === 'review-table') {
            onOpenModule(item.moduleId, 'flashcards', item.targetId);
          } else if (item.kind === 'weak-quiz') {
            onOpenModule(item.moduleId, 'quiz');
          } else if (item.kind === 'match-speed') {
            onOpenModule(item.moduleId, 'match', item.targetId);
          } else {
            onOpenModule(item.moduleId, 'tables', item.targetId);
          }
        }}
      />

      {track.id === 'ccdv-f' && (
        <DomainHeatmapCard
          questions={questions}
          progress={progress}
          onPracticeDomain={(domId) => onOpenModuleQuiz('all', domId)}
        />
      )}
    </div>
  );
};
