import type { CourseModule, CourseScreen } from '../types/curriculum';
import type { QuestionProgress } from '../types/progress';
import type { QuizQuestion } from '../types/quiz';

export interface SavedQuestionSelection {
  selectedIds: string[];
  matchSelections: Record<number, string>;
  blankSelections: Record<string, string>;
  submitted: boolean;
  isCorrect: boolean;
}

export interface ExamScoreSummary {
  total: number;
  correct: number;
  scorePercent: number;
  durationSec: number;
  byModule: Record<string, { correct: number; total: number }>;
  missedQuestionIds: string[];
}

export function evaluateExamSummary(
  examQuestions: QuizQuestion[],
  resultsById: Record<string, boolean>,
  totalDurationSec: number,
  secondsLeft: number
): ExamScoreSummary {
  const total = examQuestions.length;
  let correct = 0;
  const byModule: Record<string, { correct: number; total: number }> = {};
  const missedQuestionIds: string[] = [];

  for (const q of examQuestions) {
    if (!byModule[q.moduleId]) byModule[q.moduleId] = { correct: 0, total: 0 };
    byModule[q.moduleId].total += 1;
    if (resultsById[q.id]) {
      correct += 1;
      byModule[q.moduleId].correct += 1;
    } else {
      missedQuestionIds.push(q.id);
    }
  }

  const scorePercent = total > 0 ? Math.round((correct / total) * 100) : 0;
  const durationSec = Math.max(0, totalDurationSec - secondsLeft);

  return {
    total,
    correct,
    scorePercent,
    durationSec,
    byModule,
    missedQuestionIds,
  };
}

/**
 * Picks a smart 10-question practice sprint prioritizing:
 * 1. Flagged or previously missed questions (consecutiveCorrect < 2)
 * 2. Unanswered questions
 * 3. Mastered questions as fallback
 */
export function pickSmartSprintQuestions(
  questions: QuizQuestion[],
  byQuestionId: Record<string, QuestionProgress>,
  count = 10,
  moduleFilter = 'all'
): QuizQuestion[] {
  const pool =
    moduleFilter === 'all' ? questions : questions.filter((q) => q.moduleId === moduleFilter);

  const weak: QuizQuestion[] = [];
  const unanswered: QuizQuestion[] = [];
  const mastered: QuizQuestion[] = [];

  for (const q of pool) {
    const p = byQuestionId[q.id];
    if (!p || p.attempts === 0) {
      unanswered.push(q);
    } else if (p.flagged || p.consecutiveCorrect < 2) {
      weak.push(q);
    } else {
      mastered.push(q);
    }
  }

  const shuffleCopy = <T,>(items: T[]): T[] => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  return [...shuffleCopy(weak), ...shuffleCopy(unanswered), ...shuffleCopy(mastered)].slice(
    0,
    Math.min(count, pool.length)
  );
}

/**
 * Picks 5 diagnostic questions spread across distinct topic clusters / screens
 * of a single module for Practice-First ("Inverted") Learning.
 */
export function pickModuleDiagnosticQuestions(
  questions: QuizQuestion[],
  moduleId: string,
  count = 5
): QuizQuestion[] {
  const pool = questions.filter((q) => q.moduleId === moduleId);
  if (pool.length <= count) return pool;

  const picked: QuizQuestion[] = [];
  const usedClusters = new Set<string>();
  const usedScreens = new Set<string>();

  // Pass 1: maximize topic cluster & screen diversity
  for (const q of pool) {
    if (picked.length >= count) break;
    if (!usedClusters.has(q.topicCluster) && !usedScreens.has(q.screenId)) {
      picked.push(q);
      usedClusters.add(q.topicCluster);
      usedScreens.add(q.screenId);
    }
  }

  // Pass 2: fill remaining from distinct screens
  for (const q of pool) {
    if (picked.length >= count) break;
    if (!picked.some((p) => p.id === q.id) && !usedScreens.has(q.screenId)) {
      picked.push(q);
      usedScreens.add(q.screenId);
    }
  }

  // Pass 3: fill any remainder
  for (const q of pool) {
    if (picked.length >= count) break;
    if (!picked.some((p) => p.id === q.id)) {
      picked.push(q);
    }
  }

  return picked;
}

export interface DiagnosticScreenRecommendation {
  screen: CourseScreen;
  missedQuestions: QuizQuestion[];
}

export interface DiagnosticStudyPlan {
  moduleId: string;
  total: number;
  correct: number;
  scorePercent: number;
  recommendedScreens: DiagnosticScreenRecommendation[];
  masteredClusters: string[];
}

export function buildDiagnosticStudyPlan(
  diagnosticQuestions: QuizQuestion[],
  resultsById: Record<string, boolean>,
  mod: CourseModule
): DiagnosticStudyPlan {
  const total = diagnosticQuestions.length;
  let correct = 0;
  const missedByScreen = new Map<string, QuizQuestion[]>();
  const masteredClusterSet = new Set<string>();
  const missedClusterSet = new Set<string>();

  for (const q of diagnosticQuestions) {
    if (resultsById[q.id]) {
      correct += 1;
      masteredClusterSet.add(q.topicCluster);
    } else {
      missedClusterSet.add(q.topicCluster);
      const list = missedByScreen.get(q.screenId) ?? [];
      list.push(q);
      missedByScreen.set(q.screenId, list);
    }
  }

  const recommendedScreens: DiagnosticScreenRecommendation[] = [];
  for (const screen of mod.screens) {
    const missed = missedByScreen.get(screen.id);
    if (missed && missed.length > 0) {
      recommendedScreens.push({ screen, missedQuestions: missed });
    }
  }

  const masteredClusters = Array.from(masteredClusterSet).filter((c) => !missedClusterSet.has(c));

  return {
    moduleId: mod.id,
    total,
    correct,
    scorePercent: total > 0 ? Math.round((correct / total) * 100) : 0,
    recommendedScreens,
    masteredClusters,
  };
}

export function validateJsonSyntax(content: string): { valid: true } | { valid: false; message: string } {
  try {
    JSON.parse(content);
    return { valid: true };
  } catch (err) {
    const raw = err instanceof Error ? err.message : 'Invalid JSON syntax';
    return { valid: false, message: raw.replace(/^JSON\.parse:\s*/i, '') };
  }
}
