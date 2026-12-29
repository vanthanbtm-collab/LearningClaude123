import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Filter,
  Flame,
  GraduationCap,
  Layers,
  List,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { CourseModule } from '../../types/curriculum';
import type { CcdvfDomainId, MockExamAttempt, QuizQuestion } from '../../types/quiz';
import type { UserProgressState } from '../../types/progress';
import {
  buildDiagnosticStudyPlan,
  computeScaledScore,
  evaluateExamSummary,
  inferCcdvfDomain,
  pickCcdvfBlueprintExam,
  pickModuleDiagnosticQuestions,
  pickSmartSprintQuestions,
  type SavedQuestionSelection,
} from '../../utils/practice';
import {
  C1098_FLASHCARDS,
  C1098_TRAP_DRILLS,
  CCDVF_DOMAINS,
  CCDVF_EXAM_SPEC,
} from '../../data/c1098-blueprint';
import { QuestionCard } from './QuestionCard';
import { TrapAndFlashDrills } from './TrapAndFlashDrills';
import { CelebrationBurst } from '../shared/CelebrationBurst';

interface QuizHubViewProps {
  modules: CourseModule[];
  questions: QuizQuestion[];
  progress: UserProgressState;
  initialModuleFilter?: string;
  initialDomainFilter?: 'all' | CcdvfDomainId;
  autoStartMock?: boolean;
  autoStartDiagnosticModule?: string | null;
  onRecordAnswer: (questionId: string, isCorrect: boolean) => void;
  onToggleFlag: (questionId: string) => void;
  onRecordModuleExam: (moduleId: string, scorePercent: number) => void;
  onRecordMockExam: (attempt: MockExamAttempt) => void;
  onJumpToLesson: (moduleId: string, screenId: string) => void;
  onLaunchLab: (labId: string) => void;
}

type QuizViewMode = 'browse' | 'traps-flash' | 'diagnostic' | 'sprint' | 'module-test' | 'mock-exam' | 'weak-review';
type StatusFilter = 'all' | 'unanswered' | 'missed' | 'mastered';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const QuizHubView: React.FC<QuizHubViewProps> = ({
  modules,
  questions,
  progress,
  initialModuleFilter = 'all',
  initialDomainFilter = 'all',
  autoStartMock = false,
  autoStartDiagnosticModule = null,
  onRecordAnswer,
  onToggleFlag,
  onRecordModuleExam,
  onRecordMockExam,
  onJumpToLesson,
  onLaunchLab,
}) => {
  const [mode, setMode] = useState<QuizViewMode>(
    autoStartDiagnosticModule ? 'diagnostic' : autoStartMock ? 'mock-exam' : 'browse'
  );
  const [moduleFilter, setModuleFilter] = useState<string>(initialModuleFilter);
  const [domainFilter, setDomainFilter] = useState<'all' | CcdvfDomainId>(initialDomainFilter);

  useEffect(() => {
    setDomainFilter(initialDomainFilter);
    setFocusIdx(0);
  }, [initialDomainFilter]);
  const [clusterFilter, setClusterFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | QuizQuestion['difficulty']>('all');
  const [onlyNative, setOnlyNative] = useState(false);
  const [onlyC1098, setOnlyC1098] = useState(false);
  const [browseLayout, setBrowseLayout] = useState<'focus' | 'list'>('focus');
  const [focusIdx, setFocusIdx] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  // Timed Mock / Module Exam state (with preserved selections + ref-safe timer grading)
  const [examQuestions, setExamQuestions] = useState<QuizQuestion[]>([]);
  const [examIdx, setExamIdx] = useState(0);
  const [examResults, setExamResults] = useState<Record<string, boolean>>({});
  const [examSelections, setExamSelections] = useState<Record<string, SavedQuestionSelection>>({});
  const [examActive, setExamActive] = useState(false);
  const [examFinished, setExamFinished] = useState(false);
  const [examTargetModule, setExamTargetModule] = useState<string | null>(null);
  const [examVariant, setExamVariant] = useState<'ccdvf-53' | 'course-60'>('ccdvf-53');
  const [examTotalDurationSec, setExamTotalDurationSec] = useState(120 * 60);
  const [secondsLeft, setSecondsLeft] = useState(120 * 60);
  const [examStartedAt, setExamStartedAt] = useState<string>('');

  // Quick 10-Q Sprint state
  const [sprintQuestions, setSprintQuestions] = useState<QuizQuestion[]>([]);
  const [sprintIdx, setSprintIdx] = useState(0);
  const [sprintResults, setSprintResults] = useState<Record<string, boolean>>({});
  const [sprintSelections, setSprintSelections] = useState<Record<string, SavedQuestionSelection>>({});
  const [sprintFinished, setSprintFinished] = useState(false);

  // Practice-First ("Inverted") 5-Q Module Diagnostic state
  const [diagModuleId, setDiagModuleId] = useState<string | null>(null);
  const [diagQuestions, setDiagQuestions] = useState<QuizQuestion[]>([]);
  const [diagIdx, setDiagIdx] = useState(0);
  const [diagResults, setDiagResults] = useState<Record<string, boolean>>({});
  const [diagSelections, setDiagSelections] = useState<Record<string, SavedQuestionSelection>>({});
  const [diagFinished, setDiagFinished] = useState(false);

  // Refs prevent stale closures when the countdown timer auto-submits at 00:00
  const examResultsRef = useRef(examResults);
  examResultsRef.current = examResults;
  const examQuestionsRef = useRef(examQuestions);
  examQuestionsRef.current = examQuestions;
  const examTargetModuleRef = useRef(examTargetModule);
  examTargetModuleRef.current = examTargetModule;
  const examVariantRef = useRef(examVariant);
  examVariantRef.current = examVariant;
  const examTotalDurationRef = useRef(examTotalDurationSec);
  examTotalDurationRef.current = examTotalDurationSec;
  const examStartedAtRef = useRef(examStartedAt);
  examStartedAtRef.current = examStartedAt;
  const secondsLeftRef = useRef(secondsLeft);
  secondsLeftRef.current = secondsLeft;

  const finishExam = useCallback(() => {
    setExamFinished(true);
    setExamActive(false);

    const qs = examQuestionsRef.current;
    if (qs.length === 0) return;

    const summary = evaluateExamSummary(
      qs,
      examResultsRef.current,
      examTotalDurationRef.current,
      secondsLeftRef.current
    );

    if (examTargetModuleRef.current) {
      onRecordModuleExam(examTargetModuleRef.current, summary.scorePercent);
    } else {
      onRecordMockExam({
        id: `mock-${Date.now()}`,
        startedAt: examStartedAtRef.current,
        completedAt: new Date().toISOString(),
        totalQuestions: summary.total,
        correctCount: summary.correct,
        scorePercent: summary.scorePercent,
        durationSec: summary.durationSec,
        byModule: summary.byModule,
        missedQuestionIds: summary.missedQuestionIds,
        examMode: examVariantRef.current,
        scaledScore: summary.scaledScore,
        byDomain: summary.byDomain,
      });
    }
  }, [onRecordMockExam, onRecordModuleExam]);

  const startCcdvfBlueprintMock = useCallback(() => {
    const picked = pickCcdvfBlueprintExam(questions);
    setMode('mock-exam');
    setExamTargetModule(null);
    setExamVariant('ccdvf-53');
    setExamQuestions(picked);
    setExamIdx(0);
    setExamResults({});
    setExamSelections({});
    setExamTotalDurationSec(CCDVF_EXAM_SPEC.durationMinutes * 60);
    setSecondsLeft(CCDVF_EXAM_SPEC.durationMinutes * 60);
    setExamStartedAt(new Date().toISOString());
    setExamFinished(false);
    setExamActive(true);
  }, [questions]);

  const startCertificationMock = useCallback(() => {
    const weights: [string, number][] = [
      ['m1', 6],
      ['m2', 15],
      ['m3', 12],
      ['m4', 15],
      ['m5', 12],
    ];
    const picked: QuizQuestion[] = [];
    for (const [modId, count] of weights) {
      const pool = shuffle(questions.filter((q) => q.moduleId === modId));
      picked.push(...pool.slice(0, Math.min(count, pool.length)));
    }
    setMode('mock-exam');
    setExamTargetModule(null);
    setExamVariant('course-60');
    setExamQuestions(shuffle(picked));
    setExamIdx(0);
    setExamResults({});
    setExamSelections({});
    setExamTotalDurationSec(90 * 60);
    setSecondsLeft(90 * 60);
    setExamStartedAt(new Date().toISOString());
    setExamFinished(false);
    setExamActive(true);
  }, [questions]);

  const startModuleMasteryTest = useCallback(
    (modId: string) => {
      const pool = shuffle(questions.filter((q) => q.moduleId === modId)).slice(0, 18);
      setMode('module-test');
      setExamTargetModule(modId);
      setExamQuestions(pool);
      setExamIdx(0);
      setExamResults({});
      setExamSelections({});
      setExamTotalDurationSec(25 * 60);
      setSecondsLeft(25 * 60);
      setExamStartedAt(new Date().toISOString());
      setExamFinished(false);
      setExamActive(true);
    },
    [questions]
  );

  const startSmartSprint = useCallback(() => {
    const picked = pickSmartSprintQuestions(questions, progress.quizzes.byQuestionId, 10, moduleFilter);
    setMode('sprint');
    setExamActive(false);
    setSprintQuestions(picked);
    setSprintIdx(0);
    setSprintResults({});
    setSprintSelections({});
    setSprintFinished(false);
  }, [questions, progress.quizzes.byQuestionId, moduleFilter]);

  const startModuleDiagnostic = useCallback(
    (modId: string) => {
      const picked = pickModuleDiagnosticQuestions(questions, modId, 5);
      setMode('diagnostic');
      setExamActive(false);
      setDiagModuleId(modId);
      setDiagQuestions(picked);
      setDiagIdx(0);
      setDiagResults({});
      setDiagSelections({});
      setDiagFinished(false);
    },
    [questions]
  );

  useEffect(() => {
    setModuleFilter(initialModuleFilter);
    setClusterFilter('all');
    setFocusIdx(0);
  }, [initialModuleFilter]);

  useEffect(() => {
    if (autoStartMock) {
      startCcdvfBlueprintMock();
    }
  }, [autoStartMock, startCcdvfBlueprintMock]);

  useEffect(() => {
    if (autoStartDiagnosticModule) {
      startModuleDiagnostic(autoStartDiagnosticModule);
    }
  }, [autoStartDiagnosticModule, startModuleDiagnostic]);

  // Countdown timer with safe ref-backed finishExam
  useEffect(() => {
    if (!examActive || examFinished) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          finishExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [examActive, examFinished, finishExam]);

  const clustersForModule = useMemo(() => {
    const filtered = moduleFilter === 'all' ? questions : questions.filter((q) => q.moduleId === moduleFilter);
    return Array.from(new Set(filtered.map((q) => q.topicCluster)));
  }, [questions, moduleFilter]);

  const browsedQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (moduleFilter !== 'all' && q.moduleId !== moduleFilter) return false;
      if (domainFilter !== 'all' && inferCcdvfDomain(q) !== domainFilter) return false;
      if (clusterFilter !== 'all' && q.topicCluster !== clusterFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      if (onlyNative && !q.isNativeCourseItem) return false;
      if (onlyC1098 && q.source !== 'c1098') return false;
      if (statusFilter !== 'all') {
        const p = progress.quizzes.byQuestionId[q.id];
        if (statusFilter === 'unanswered' && p && p.attempts > 0) return false;
        if (statusFilter === 'missed' && (!p || p.attempts === 0 || p.consecutiveCorrect >= 2)) return false;
        if (statusFilter === 'mastered' && (!p || p.correctCount === 0)) return false;
      }
      return true;
    });
  }, [questions, moduleFilter, domainFilter, clusterFilter, difficultyFilter, onlyNative, onlyC1098, statusFilter, progress.quizzes.byQuestionId]);

  // Keep Focus Drill index in bounds when filters narrow results
  useEffect(() => {
    setFocusIdx((prev) => (browsedQuestions.length === 0 ? 0 : Math.min(prev, browsedQuestions.length - 1)));
  }, [browsedQuestions.length]);

  const weakQuestions = useMemo(() => {
    return questions.filter((q) => {
      const p = progress.quizzes.byQuestionId[q.id];
      if (!p) return false;
      return p.flagged || (p.attempts > 0 && p.consecutiveCorrect < 2);
    });
  }, [questions, progress.quizzes.byQuestionId]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const masteredCount = questions.filter(
    (q) => (progress.quizzes.byQuestionId[q.id]?.correctCount ?? 0) > 0
  ).length;

  const diagModule = useMemo(
    () => (diagModuleId ? modules.find((m) => m.id === diagModuleId) ?? null : null),
    [diagModuleId, modules]
  );

  const diagPlan = useMemo(() => {
    if (!diagFinished || !diagModule) return null;
    return buildDiagnosticStudyPlan(diagQuestions, diagResults, diagModule);
  }, [diagFinished, diagModule, diagQuestions, diagResults]);

  const activeFilterCount =
    (moduleFilter !== 'all' ? 1 : 0) +
    (domainFilter !== 'all' ? 1 : 0) +
    (clusterFilter !== 'all' ? 1 : 0) +
    (statusFilter !== 'all' ? 1 : 0) +
    (difficultyFilter !== 'all' ? 1 : 0) +
    (onlyNative ? 1 : 0) +
    (onlyC1098 ? 1 : 0);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5">
      {/* Compact Single-Row Workspace Header */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 mb-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <h1 className="font-serif-display text-2xl text-[var(--ink-primary)] leading-none">
            Quizzes &amp; Practice
          </h1>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] text-[11px] font-semibold">
            <GraduationCap className="w-3.5 h-3.5" />
            {masteredCount}/{questions.length} Mastered ({Math.round((masteredCount / Math.max(1, questions.length)) * 100)}%)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={startSmartSprint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--accent-terracotta)]/40 bg-[var(--bg-canvas)] hover:bg-[var(--accent-terracotta)] hover:text-white text-[var(--accent-terracotta)] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            10-Q Sprint
          </button>

          <button
            type="button"
            onClick={startCcdvfBlueprintMock}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <Award className="w-3.5 h-3.5" />
            CCDV-F Mock (53 Q)
          </button>
        </div>
      </div>

      {/* Segmented Mode Bar */}
      <div className="flex flex-wrap gap-1.5 p-1 mb-4 rounded-2xl bg-[var(--bg-subtle)]/75 border border-[var(--border-subtle)]">
        <button
          type="button"
          onClick={() => {
            setMode('browse');
            setExamActive(false);
          }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            mode === 'browse'
              ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs ring-1 ring-[var(--border-subtle)]'
              : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)]/70 hover:text-[var(--ink-primary)]'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5" />
          Section Practice ({questions.length})
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('traps-flash');
            setExamActive(false);
          }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            mode === 'traps-flash'
              ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs ring-1 ring-[var(--border-subtle)]'
              : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)]/70 hover:text-[var(--ink-primary)]'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5 text-[var(--accent-sky)]" />
          Trap &amp; Flash Drills ({C1098_TRAP_DRILLS.length + C1098_FLASHCARDS.length})
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('diagnostic');
            setExamActive(false);
          }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            mode === 'diagnostic'
              ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs ring-1 ring-[var(--border-subtle)]'
              : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)]/70 hover:text-[var(--ink-primary)]'
          }`}
        >
          <Compass className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
          Test First (Inverted)
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('module-test');
            setExamActive(false);
            setExamFinished(false);
          }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            mode === 'module-test'
              ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs ring-1 ring-[var(--border-subtle)]'
              : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)]/70 hover:text-[var(--ink-primary)]'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          Module Mastery
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('weak-review');
            setExamActive(false);
          }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            mode === 'weak-review'
              ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs ring-1 ring-[var(--border-subtle)]'
              : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)]/70 hover:text-[var(--ink-primary)]'
          }`}
        >
          <Flame className="w-3.5 h-3.5 text-[var(--accent-rose)]" />
          Weak &amp; Flagged ({weakQuestions.length})
        </button>

        <button
          type="button"
          onClick={() => setMode('mock-exam')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            mode === 'mock-exam'
              ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs ring-1 ring-[var(--border-subtle)]'
              : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)]/70 hover:text-[var(--ink-primary)]'
          }`}
        >
          <Award className="w-3.5 h-3.5 text-[var(--accent-amber)]" />
          Mock Exam ({progress.quizzes.mockExams.length})
        </button>
      </div>

      {/* MODE 1: Section Practice (Focus Drill OR List View) */}
      {mode === 'browse' && (
        <div>
          <div className="space-y-3 mb-4 p-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowFilters((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    showFilters || activeFilterCount > 0
                      ? 'border-[var(--accent-terracotta)]/50 bg-[var(--accent-clay-soft)]/50 text-[var(--accent-terracotta)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Filter className="w-3.5 h-3.5" />
                  Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                </button>
                <span className="text-xs text-[var(--ink-muted)]">
                  Showing <strong className="text-[var(--ink-primary)]">{browsedQuestions.length}</strong> question{browsedQuestions.length === 1 ? '' : 's'}
                </span>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setModuleFilter('all');
                      setDomainFilter('all');
                      setClusterFilter('all');
                      setStatusFilter('all');
                      setDifficultyFilter('all');
                      setOnlyNative(false);
                      setOnlyC1098(false);
                      setFocusIdx(0);
                    }}
                    className="text-[11px] font-semibold text-[var(--accent-terracotta)] hover:underline cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>

              {/* Focus Drill vs List View toggle */}
              <div className="inline-flex rounded-xl p-0.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setBrowseLayout('focus')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    browseLayout === 'focus'
                      ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs font-semibold'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  Focus Drill
                </button>
                <button
                  type="button"
                  onClick={() => setBrowseLayout('list')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    browseLayout === 'list'
                      ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs font-semibold'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  List
                </button>
              </div>
            </div>

            {showFilters && (
            <div className="pt-2.5 border-t border-[var(--border-subtle)] space-y-2.5 animate-[cardReveal_140ms_ease-out]">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={moduleFilter}
                onChange={(e) => {
                  setModuleFilter(e.target.value);
                  setClusterFilter('all');
                  setFocusIdx(0);
                }}
                className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--ink-primary)]"
              >
                <option value="all">All 5 Modules ({questions.length} Qs)</option>
                {modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.shortLabel}: {m.title} ({questions.filter((q) => q.moduleId === m.id).length})
                  </option>
                ))}
              </select>

              <select
                value={domainFilter}
                onChange={(e) => {
                  setDomainFilter(e.target.value as 'all' | CcdvfDomainId);
                  setFocusIdx(0);
                }}
                className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--ink-primary)] max-w-[230px]"
              >
                <option value="all">All 8 CCDV-F Domains</option>
                {CCDVF_DOMAINS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.id}: {d.name} ({d.weightPercent}%)
                  </option>
                ))}
              </select>

              <select
                value={clusterFilter}
                onChange={(e) => {
                  setClusterFilter(e.target.value);
                  setFocusIdx(0);
                }}
                className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--ink-primary)] max-w-[240px]"
              >
                <option value="all">All Sections / Clusters</option>
                {clustersForModule.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as StatusFilter);
                  setFocusIdx(0);
                }}
                className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--ink-primary)]"
              >
                <option value="all">Status: All</option>
                <option value="unanswered">Unanswered Only</option>
                <option value="missed">Missed / Needs Review</option>
                <option value="mastered">Mastered</option>
              </select>

              <select
                value={difficultyFilter}
                onChange={(e) => {
                  setDifficultyFilter(e.target.value as 'all' | QuizQuestion['difficulty']);
                  setFocusIdx(0);
                }}
                className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--ink-primary)]"
              >
                <option value="all">Difficulty: All</option>
                <option value="foundational">Foundational</option>
                <option value="applied">Applied</option>
                <option value="production-edge">Production Edge</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyNative}
                  onChange={(e) => {
                    setOnlyNative(e.target.checked);
                    setFocusIdx(0);
                  }}
                  className="accent-[var(--accent-terracotta)]"
                />
                Official Checkpoints Only
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-[var(--accent-sky)] font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyC1098}
                  onChange={(e) => {
                    setOnlyC1098(e.target.checked);
                    setFocusIdx(0);
                  }}
                  className="accent-[var(--accent-sky)]"
                />
                C1098 Exam-Prep Only (41)
              </label>
            </div>
            </div>
            )}
          </div>

          {browsedQuestions.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center space-y-2">
              <p className="text-sm font-medium text-[var(--ink-primary)]">No questions match those filters.</p>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
                  setDifficultyFilter('all');
                  setClusterFilter('all');
                  setOnlyNative(false);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] text-xs font-semibold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : browseLayout === 'focus' ? (
            <div className="space-y-4">
              {/* Focus Drill Progress Bar */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-[var(--ink-secondary)]">
                  Focus Drill · Question{' '}
                  <strong className="font-mono-code text-[var(--ink-primary)]">
                    {focusIdx + 1} / {browsedQuestions.length}
                  </strong>
                </span>
                <div className="flex-1 max-w-xs h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent-terracotta)] transition-all"
                    style={{ width: `${Math.round(((focusIdx + 1) / browsedQuestions.length) * 100)}%` }}
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={focusIdx === 0}
                    onClick={() => setFocusIdx((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] disabled:opacity-40 text-xs font-medium cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={focusIdx >= browsedQuestions.length - 1}
                    onClick={() => setFocusIdx((i) => Math.min(browsedQuestions.length - 1, i + 1))}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--ink-primary)] text-[var(--bg-canvas)] disabled:opacity-40 text-xs font-semibold cursor-pointer"
                  >
                    Next
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <QuestionCard
                question={browsedQuestions[focusIdx]}
                index={focusIdx + 1}
                total={browsedQuestions.length}
                progress={progress.quizzes.byQuestionId[browsedQuestions[focusIdx].id]}
                onAnswer={(ok) => onRecordAnswer(browsedQuestions[focusIdx].id, ok)}
                onToggleFlag={() => onToggleFlag(browsedQuestions[focusIdx].id)}
                onJumpToLesson={onJumpToLesson}
                onLaunchLab={onLaunchLab}
              />
            </div>
          ) : (
            <div className="space-y-5">
              {browsedQuestions.map((q, idx) => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  index={idx + 1}
                  total={browsedQuestions.length}
                  progress={progress.quizzes.byQuestionId[q.id]}
                  onAnswer={(ok) => onRecordAnswer(q.id, ok)}
                  onToggleFlag={() => onToggleFlag(q.id)}
                  onJumpToLesson={onJumpToLesson}
                  onLaunchLab={onLaunchLab}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODE: PRACTICE-FIRST ("INVERTED") 5-Q DIAGNOSTIC */}
      {mode === 'diagnostic' && (
        <div className="space-y-5">
          {!diagModuleId ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-terracotta)] mb-1">
                  <Compass className="w-3.5 h-3.5" />
                  Inverted / Practice-First Learning
                </div>
                <h2 className="text-lg font-semibold text-[var(--ink-primary)] mb-1">
                  Test Yourself First → Study Only Your Gaps
                </h2>
                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                  Instead of reading every screen top-to-bottom first, take a fast <strong>5-question diagnostic</strong> for any module. We’ll instantly build a targeted study checklist pointing straight to the exact screens you missed.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {modules.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <span className="font-mono-code text-xs font-bold px-2 py-0.5 rounded bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]">
                        {m.shortLabel} · 5-Q Diagnostic
                      </span>
                      <h3 className="text-base font-semibold text-[var(--ink-primary)] mt-2 mb-1">
                        {m.title}
                      </h3>
                      <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                        5 high-signal scenarios covering distinct sections of {m.shortLabel} ({m.screens.length} screens).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => startModuleDiagnostic(m.id)}
                      className="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-semibold cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Start {m.shortLabel} Diagnostic
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : !diagFinished && diagQuestions[diagIdx] ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono-code text-xs font-bold px-2.5 py-1 rounded-lg bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]">
                    {diagModule?.shortLabel} Practice-First Diagnostic
                  </span>
                  <span className="text-xs text-[var(--ink-secondary)]">
                    Answered {Object.keys(diagResults).length} / {diagQuestions.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setDiagModuleId(null)}
                  className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  Change Module
                </button>
              </div>

              <QuestionCard
                question={diagQuestions[diagIdx]}
                index={diagIdx + 1}
                total={diagQuestions.length}
                progress={progress.quizzes.byQuestionId[diagQuestions[diagIdx].id]}
                savedSelection={diagSelections[diagQuestions[diagIdx].id]}
                onSelectionChange={(sel) =>
                  setDiagSelections((prev) => ({ ...prev, [diagQuestions[diagIdx].id]: sel }))
                }
                onAnswer={(ok) => {
                  const qId = diagQuestions[diagIdx].id;
                  setDiagResults((prev) => ({ ...prev, [qId]: ok }));
                  onRecordAnswer(qId, ok);
                }}
                onToggleFlag={() => onToggleFlag(diagQuestions[diagIdx].id)}
                onJumpToLesson={onJumpToLesson}
                onLaunchLab={onLaunchLab}
              />

              <div className="flex justify-between">
                <button
                  type="button"
                  disabled={diagIdx === 0}
                  onClick={() => setDiagIdx((i) => Math.max(0, i - 1))}
                  className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] disabled:opacity-40 text-xs font-medium cursor-pointer"
                >
                  Previous
                </button>
                {diagIdx < diagQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setDiagIdx((i) => i + 1)}
                    className="px-4 py-2 rounded-xl bg-[var(--ink-primary)] text-[var(--bg-canvas)] text-xs font-semibold cursor-pointer"
                  >
                    Next Question
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setDiagFinished(true)}
                    className="px-4 py-2 rounded-xl bg-[var(--accent-terracotta)] text-white text-xs font-semibold cursor-pointer"
                  >
                    Build My Targeted Study Plan
                  </button>
                )}
              </div>
            </div>
          ) : diagPlan && diagModule ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="font-mono-code text-xs font-bold px-2.5 py-1 rounded-full bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]">
                    {diagModule.shortLabel} Diagnostic Complete
                  </span>
                  <h2 className="font-serif-display text-3xl text-[var(--ink-primary)] mt-2">
                    {diagPlan.correct} / {diagPlan.total} Correct ({diagPlan.scorePercent}%)
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startModuleDiagnostic(diagModule.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-xs font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Retry Diagnostic
                  </button>
                  <button
                    type="button"
                    onClick={() => setDiagModuleId(null)}
                    className="px-3.5 py-2 rounded-xl bg-[var(--ink-primary)] text-[var(--bg-canvas)] text-xs font-semibold cursor-pointer"
                  >
                    All Modules
                  </button>
                </div>
              </div>

              {diagPlan.recommendedScreens.length === 0 ? (
                <div className="p-4 rounded-xl bg-[var(--accent-sage-soft)] border border-[var(--accent-sage)]/30 text-sm text-[var(--accent-sage)] font-medium">
                  100% on {diagModule.shortLabel}! You already command the core concepts — jump straight into the Module Mastery Test or Hands-On Studio Labs.
                </div>
              ) : (
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Targeted Study Plan — Read These {diagPlan.recommendedScreens.length} Screen{diagPlan.recommendedScreens.length === 1 ? '' : 's'} First
                  </h3>
                  {diagPlan.recommendedScreens.map(({ screen, missedQuestions }) => (
                    <div
                      key={screen.id}
                      className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono-code text-xs font-bold px-2 py-0.5 rounded bg-[var(--accent-rose-soft)] text-[var(--accent-rose)]">
                            {screen.code}
                          </span>
                          <span className="text-sm font-semibold text-[var(--ink-primary)]">
                            {screen.title}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--ink-muted)]">
                          Covers {missedQuestions.length} missed diagnostic concept{missedQuestions.length === 1 ? '' : 's'} · {screen.topicCluster} ({screen.durationMin} min read)
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onJumpToLesson(diagModule.id, screen.id)}
                        className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-semibold cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Study {screen.code}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {diagPlan.masteredClusters.length > 0 && (
                <div className="pt-3 border-t border-[var(--border-subtle)]">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-2">
                    Topics You Already Nailed
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {diagPlan.masteredClusters.map((c) => (
                      <span
                        key={c}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--accent-sage-soft)] text-[var(--accent-sage)] text-xs font-medium"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}

      {/* MODE: QUICK 10-QUESTION SPRINT */}
      {mode === 'sprint' && (
        <div className="space-y-4">
          {!sprintFinished && sprintQuestions[sprintIdx] ? (
            <>
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center gap-1 font-mono-code text-xs font-bold px-2.5 py-1 rounded-lg bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]">
                    <Zap className="w-3.5 h-3.5" />
                    Smart 10-Q Sprint
                  </span>
                  <span className="text-xs text-[var(--ink-secondary)]">
                    Question {sprintIdx + 1} / {sprintQuestions.length} ·{' '}
                    {Object.values(sprintResults).filter(Boolean).length} correct so far
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSprintFinished(true)}
                  className="px-3 py-1.5 rounded-lg bg-[var(--ink-primary)] text-[var(--bg-canvas)] text-xs font-semibold cursor-pointer"
                >
                  Finish Sprint
                </button>
              </div>

              <QuestionCard
                question={sprintQuestions[sprintIdx]}
                index={sprintIdx + 1}
                total={sprintQuestions.length}
                progress={progress.quizzes.byQuestionId[sprintQuestions[sprintIdx].id]}
                savedSelection={sprintSelections[sprintQuestions[sprintIdx].id]}
                onSelectionChange={(sel) =>
                  setSprintSelections((prev) => ({ ...prev, [sprintQuestions[sprintIdx].id]: sel }))
                }
                onAnswer={(ok) => {
                  const qId = sprintQuestions[sprintIdx].id;
                  setSprintResults((prev) => ({ ...prev, [qId]: ok }));
                  onRecordAnswer(qId, ok);
                }}
                onToggleFlag={() => onToggleFlag(sprintQuestions[sprintIdx].id)}
                onJumpToLesson={onJumpToLesson}
                onLaunchLab={onLaunchLab}
              />

              <div className="flex justify-between">
                <button
                  type="button"
                  disabled={sprintIdx === 0}
                  onClick={() => setSprintIdx((i) => Math.max(0, i - 1))}
                  className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] disabled:opacity-40 text-xs font-medium cursor-pointer"
                >
                  Previous
                </button>
                {sprintIdx < sprintQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setSprintIdx((i) => i + 1)}
                    className="px-4 py-2 rounded-xl bg-[var(--ink-primary)] text-[var(--bg-canvas)] text-xs font-semibold cursor-pointer"
                  >
                    Next Question
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSprintFinished(true)}
                    className="px-4 py-2 rounded-xl bg-[var(--accent-terracotta)] text-white text-xs font-semibold cursor-pointer"
                  >
                    See Sprint Summary
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
              {(() => {
                const total = sprintQuestions.length;
                const correct = sprintQuestions.filter((q) => sprintResults[q.id]).length;
                const pct = Math.round((correct / Math.max(1, total)) * 100);
                return (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-terracotta)]">
                          10-Question Sprint Complete
                        </span>
                        <h2 className="font-serif-display text-3xl text-[var(--ink-primary)] mt-1">
                          {correct} / {total} ({pct}%)
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={startSmartSprint}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-terracotta)] text-white text-xs font-semibold cursor-pointer"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        Run Another 10-Q Sprint
                      </button>
                    </div>
                    <p className="text-xs text-[var(--ink-secondary)]">
                      Any missed questions were automatically added to your <strong>Weak &amp; Flagged</strong> spaced-repetition deck.
                    </p>
                  </>
                );
              })()}
            </div>
          )}
        </div>
      )}

      {/* MODE 2: Module Mastery Test Selector */}
      {mode === 'module-test' && !examActive && !examFinished && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {modules.map((m) => {
            const count = Math.min(18, questions.filter((q) => q.moduleId === m.id).length);
            const best = progress.quizzes.moduleBestScore[m.id];
            return (
              <div
                key={m.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono-code text-xs font-bold px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--ink-primary)]">
                      {m.shortLabel} Mastery
                    </span>
                    {best !== undefined && (
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          best >= 80
                            ? 'bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]'
                            : 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                        }`}
                      >
                        Best: {best}% {best >= 80 ? '✓ Passed' : ''}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-[var(--ink-primary)] mb-1">{m.title}</h3>
                  <p className="text-xs text-[var(--ink-secondary)]">
                    {count} randomized scenario questions · 25 min timer · 80% pass bar
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => startModuleMasteryTest(m.id)}
                  className="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-semibold cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Launch Module Test
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* MODE 3: Spaced Repetition Weak-Area Review */}
      {mode === 'weak-review' && (
        <div className="space-y-5">
          {weakQuestions.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
              <Sparkles className="w-8 h-8 text-[var(--accent-sage)] mx-auto mb-3" />
              <h3 className="text-base font-semibold text-[var(--ink-primary)] mb-1">
                Review Queue Clear!
              </h3>
              <p className="text-sm text-[var(--ink-secondary)] max-w-md mx-auto">
                Any question you miss or flag appears here automatically until you answer it correctly twice in a row.
              </p>
            </div>
          ) : (
            weakQuestions.map((q, idx) => (
              <QuestionCard
                key={q.id}
                question={q}
                index={idx + 1}
                total={weakQuestions.length}
                progress={progress.quizzes.byQuestionId[q.id]}
                onAnswer={(ok) => onRecordAnswer(q.id, ok)}
                onToggleFlag={() => onToggleFlag(q.id)}
                onJumpToLesson={onJumpToLesson}
                onLaunchLab={onLaunchLab}
              />
            ))
          )}
        </div>
      )}

      {/* MODE 1B: C1098 Spot-the-Trap & Self-Check Flashcards */}
      {mode === 'traps-flash' && <TrapAndFlashDrills onJumpToLesson={onJumpToLesson} />}

      {/* MODE 4: Mock Exam Intro / History */}
      {mode === 'mock-exam' && !examActive && !examFinished && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Primary Recommended: Official CCDV-F Blueprint Mock */}
            <div className="rounded-2xl border-2 border-[var(--accent-terracotta)]/50 bg-[var(--bg-surface)] p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] text-[10.5px] font-bold uppercase tracking-wider mb-2">
                  Recommended · Official Exam Guide {CCDVF_EXAM_SPEC.guideVersion}
                </div>
                <h2 className="text-lg font-semibold text-[var(--ink-primary)] mb-2">
                  CCDV-F Official Blueprint Mock (53 Questions)
                </h2>
                <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed mb-4">
                  Matches the real Anthropic CCDV-F exam format: <strong>53 weighted questions</strong> across all <strong>8 official domains</strong>, <strong>120-minute timer</strong>, and <strong>720 / 1000 scaled pass score</strong> with a full 8-domain readiness report.
                </p>
                <div className="grid grid-cols-2 gap-1.5 text-[11px] text-[var(--ink-secondary)] mb-2">
                  {CCDVF_DOMAINS.map((d) => (
                    <div key={d.id} className="flex items-center justify-between px-2 py-1 rounded bg-[var(--bg-subtle)]">
                      <span className="truncate font-medium">
                        <strong className="font-mono-code text-[var(--ink-primary)]">{d.id}</strong> {d.name.split(' ')[0].replace(/,$/, '')}
                      </span>
                      <span className="font-mono-code text-[var(--accent-terracotta)] shrink-0 ml-1">
                        {d.examItems}Q ({d.weightPercent}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={startCcdvfBlueprintMock}
                className="self-start inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-sm font-semibold cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Begin 53-Q CCDV-F Blueprint Mock
              </button>
            </div>

            {/* Secondary: Existing 60-Q Course Comprehensive Mock */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--bg-subtle)] text-[var(--ink-secondary)] text-[10.5px] font-bold uppercase tracking-wider mb-2">
                  Course Track · Modules 1–5
                </div>
                <h2 className="text-lg font-semibold text-[var(--ink-primary)] mb-2">
                  Full Course Comprehensive Mock (60 Questions)
                </h2>
                <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed mb-4">
                  Tests deep mastery across all 5 course modules (M1: 6, M2: 15, M3: 12, M4: 15, M5: 12) with a <strong>90-minute timer</strong> and an 80% pass bar.
                </p>
              </div>
              <button
                type="button"
                onClick={startCertificationMock}
                className="self-start inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-canvas)] text-[var(--ink-primary)] text-sm font-semibold cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Begin 60-Q Course Mock
              </button>
            </div>
          </div>

          {progress.quizzes.mockExams.length > 0 && (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h3 className="text-sm font-semibold text-[var(--ink-primary)] mb-3">Past Mock Exam Attempts</h3>
              <div className="divide-y divide-[var(--border-subtle)]">
                {progress.quizzes.mockExams.map((att) => (
                  <div key={att.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[var(--ink-secondary)]">
                      <strong className="text-[var(--ink-primary)]">
                        {att.examMode === 'ccdvf-53' ? 'CCDV-F 53-Q' : 'Course 60-Q'}
                      </strong>{' '}
                      · {new Date(att.completedAt).toLocaleString()} · {att.correctCount}/{att.totalQuestions} correct
                    </span>
                    <div className="flex items-center gap-2">
                      {att.scaledScore !== undefined && (
                        <span
                          className={`font-mono-code font-bold px-2.5 py-0.5 rounded-full ${
                            att.scaledScore >= CCDVF_EXAM_SPEC.scaledPassMark
                              ? 'bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]'
                              : 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                          }`}
                        >
                          {att.scaledScore}/1000
                        </span>
                      )}
                      <span
                        className={`font-mono-code font-bold px-2.5 py-0.5 rounded-full ${
                          att.scorePercent >= 80
                            ? 'bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]'
                            : 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                        }`}
                      >
                        {att.scorePercent}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ACTIVE EXAM RUNNER (Module Test or 60-Q Mock Exam) */}
      {(mode === 'mock-exam' || mode === 'module-test') && examActive && examQuestions[examIdx] && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="font-mono-code text-xs font-bold px-2.5 py-1 rounded-lg bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]">
                {examTargetModule
                  ? `${examTargetModule.toUpperCase()} Mastery Test`
                  : examVariant === 'ccdvf-53'
                    ? 'CCDV-F Official Blueprint Mock (53 Q)'
                    : 'Course Comprehensive Mock (60 Q)'}
              </span>
              <span className="text-xs text-[var(--ink-secondary)]">
                Answered {Object.keys(examResults).length} / {examQuestions.length}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-mono-code text-sm font-semibold text-[var(--ink-primary)]">
                <Clock className="w-4 h-4 text-[var(--accent-terracotta)]" />
                {formatTimer(secondsLeft)}
              </span>
              <button
                type="button"
                onClick={finishExam}
                className="px-3.5 py-1.5 rounded-lg bg-[var(--ink-primary)] text-[var(--bg-canvas)] text-xs font-semibold cursor-pointer"
              >
                Finish &amp; Grade
              </button>
            </div>
          </div>

          {/* Question Navigator Dots */}
          <div className="flex flex-wrap gap-1.5">
            {examQuestions.map((eq, i) => {
              const answered = eq.id in examResults;
              const flagged = progress.quizzes.byQuestionId[eq.id]?.flagged;
              return (
                <button
                  key={eq.id}
                  type="button"
                  onClick={() => setExamIdx(i)}
                  className={`w-8 h-8 rounded-lg font-mono-code text-xs font-semibold border transition-colors cursor-pointer ${
                    i === examIdx
                      ? 'border-[var(--accent-terracotta)] bg-[var(--accent-terracotta)] text-white'
                      : flagged
                        ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                        : answered
                          ? 'border-[var(--accent-sage)]/50 bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-muted)]'
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>

          <QuestionCard
            question={examQuestions[examIdx]}
            index={examIdx + 1}
            total={examQuestions.length}
            progress={progress.quizzes.byQuestionId[examQuestions[examIdx].id]}
            examMode
            savedSelection={examSelections[examQuestions[examIdx].id]}
            onSelectionChange={(sel) => {
              const qId = examQuestions[examIdx].id;
              setExamSelections((prev) => ({ ...prev, [qId]: sel }));
            }}
            onAnswer={(ok) => {
              const qId = examQuestions[examIdx].id;
              setExamResults((prev) => ({ ...prev, [qId]: ok }));
              onRecordAnswer(qId, ok);
            }}
            onToggleFlag={() => onToggleFlag(examQuestions[examIdx].id)}
          />

          <div className="flex justify-between">
            <button
              type="button"
              disabled={examIdx === 0}
              onClick={() => setExamIdx((i) => Math.max(0, i - 1))}
              className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] disabled:opacity-40 text-xs font-medium cursor-pointer"
            >
              Previous Question
            </button>
            {examIdx < examQuestions.length - 1 ? (
              <button
                type="button"
                onClick={() => setExamIdx((i) => i + 1)}
                className="px-4 py-2 rounded-xl bg-[var(--ink-primary)] text-[var(--bg-canvas)] text-xs font-semibold cursor-pointer"
              >
                Next Question
              </button>
            ) : (
              <button
                type="button"
                onClick={finishExam}
                className="px-4 py-2 rounded-xl bg-[var(--accent-terracotta)] text-white text-xs font-semibold cursor-pointer"
              >
                Submit Exam
              </button>
            )}
          </div>
        </div>
      )}

      {/* EXAM RESULTS REPORT */}
      {(mode === 'mock-exam' || mode === 'module-test') && examFinished && (
        <div className="space-y-6">
          {(() => {
            const total = examQuestions.length;
            const correct = examQuestions.filter((q) => examResults[q.id]).length;
            const pct = Math.round((correct / Math.max(1, total)) * 100);
            const scaled = computeScaledScore(correct, total);
            const isCcdvf = !examTargetModule && examVariant === 'ccdvf-53';
            const passed = isCcdvf ? scaled >= CCDVF_EXAM_SPEC.scaledPassMark : pct >= 80;
            return (
              <div className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <CelebrationBurst active={passed} />
                <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                  <div>
                    <div
                      className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full mb-2 ${
                        passed
                          ? 'bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]'
                          : 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {isCcdvf
                        ? passed
                          ? `CCDV-F Pass Mark Cleared (≥ ${CCDVF_EXAM_SPEC.scaledPassMark}/1000)`
                          : `Keep Drilling — CCDV-F Pass Mark is ${CCDVF_EXAM_SPEC.scaledPassMark}/1000`
                        : passed
                          ? 'Certification Bar Cleared (≥ 80%)'
                          : 'Keep Drilling — Target ≥ 80%'}
                    </div>
                    <h2 className="font-serif-display text-3xl text-[var(--ink-primary)]">
                      {isCcdvf
                        ? `Scaled Score: ${scaled} / 1000 (${pct}% · ${correct}/${total})`
                        : `Score: ${pct}% (${correct}/${total})`}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      examTargetModule
                        ? startModuleMasteryTest(examTargetModule)
                        : examVariant === 'ccdvf-53'
                          ? startCcdvfBlueprintMock()
                          : startCertificationMock()
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-xs font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Retake
                  </button>
                </div>

                {/* 8-Domain CCDV-F Breakdown (for Blueprint Mock) OR Per-Module Breakdown */}
                {isCcdvf ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
                    {CCDVF_DOMAINS.map((dom) => {
                      const dQs = examQuestions.filter((q) => inferCcdvfDomain(q) === dom.id);
                      if (dQs.length === 0) return null;
                      const dRight = dQs.filter((q) => examResults[q.id]).length;
                      const dPct = Math.round((dRight / dQs.length) * 100);
                      return (
                        <div key={dom.id} className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-mono-code text-xs font-bold text-[var(--ink-primary)]">
                              {dom.id} ({dom.weightPercent}%)
                            </span>
                            <span className="text-[11px] font-mono-code text-[var(--ink-muted)]">
                              {dRight}/{dQs.length}
                            </span>
                          </div>
                          <div className="text-[11px] text-[var(--ink-secondary)] truncate mt-0.5">
                            {dom.name}
                          </div>
                          <div
                            className={`text-lg font-bold mt-1 ${
                              dPct >= 75 ? 'text-[var(--accent-sage)]' : 'text-[var(--accent-terracotta)]'
                            }`}
                          >
                            {dPct}%
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 mb-6">
                    {modules.map((m) => {
                      const mQs = examQuestions.filter((q) => q.moduleId === m.id);
                      if (mQs.length === 0) return null;
                      const mRight = mQs.filter((q) => examResults[q.id]).length;
                      const mPct = Math.round((mRight / mQs.length) * 100);
                      return (
                        <div key={m.id} className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                          <div className="font-mono-code text-xs font-bold text-[var(--ink-primary)]">
                            {m.shortLabel}
                          </div>
                          <div className="text-lg font-bold text-[var(--accent-terracotta)] mt-0.5">
                            {mPct}%
                          </div>
                          <div className="text-[11px] text-[var(--ink-muted)]">
                            {mRight}/{mQs.length} correct
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <h3 className="text-sm font-semibold text-[var(--ink-primary)] mb-3">
                  Missed Questions Review ({total - correct})
                </h3>
                <div className="space-y-4">
                  {examQuestions
                    .filter((q) => !examResults[q.id])
                    .map((q, idx) => (
                      <QuestionCard
                        key={q.id}
                        question={q}
                        index={idx + 1}
                        progress={progress.quizzes.byQuestionId[q.id]}
                        onAnswer={(ok) => onRecordAnswer(q.id, ok)}
                        onToggleFlag={() => onToggleFlag(q.id)}
                        onJumpToLesson={onJumpToLesson}
                        onLaunchLab={onLaunchLab}
                      />
                    ))}
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
