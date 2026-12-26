import type { CourseModule, CourseScreen } from '../types/curriculum';
import type { QuestionProgress } from '../types/progress';
import type { CcdvfDomainId, QuizQuestion } from '../types/quiz';
import { CCDVF_DOMAINS, CCDVF_EXAM_SPEC } from '../data/c1098-blueprint';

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
  scaledScore: number;
  passedScaled: boolean;
  durationSec: number;
  byModule: Record<string, { correct: number; total: number }>;
  byDomain: Record<CcdvfDomainId, { correct: number; total: number }>;
  missedQuestionIds: string[];
}

export function computeScaledScore(correct: number, total: number): number {
  if (total <= 0) return CCDVF_EXAM_SPEC.scaledMin;
  const ratio = Math.max(0, Math.min(1, correct / total));
  return Math.round(
    CCDVF_EXAM_SPEC.scaledMin + ratio * (CCDVF_EXAM_SPEC.scaledMax - CCDVF_EXAM_SPEC.scaledMin)
  );
}

/**
 * Resolves the official CCDV-F Exam Domain (D1-D8) for any quiz question,
 * using explicit `examDomain` when present or mapping course screens accurately.
 */
export function inferCcdvfDomain(q: QuizQuestion): CcdvfDomainId {
  if (q.examDomain) return q.examDomain;
  const s = q.screenId;
  // M1 screens
  if (s === 'm1-s04') return 'D6';
  if (s === 'm1-s05') return 'D2';
  if (q.moduleId === 'm1') return 'D5';
  // M2 screens
  if (s === 'm2-s02' || s === 'm2-s03' || s === 'm2-s04') return 'D6';
  if (s === 'm2-s05' || s === 'm2-s06') return 'D5';
  if (s === 'm2-s07' || s === 'm2-s08' || s === 'm2-s09') return 'D8';
  if (s === 'm2-s10' || s === 'm2-s11' || s === 'm2-s12' || s === 'm2-s24' || s === 'm2-s25' || s === 'm2-s26') return 'D2';
  if (s === 'm2-s13' || s === 'm2-s14' || s === 'm2-s15') return 'D6';
  if (s === 'm2-s16' || s === 'm2-s17' || s === 'm2-s18' || s === 'm2-s19' || s === 'm2-s20' || s === 'm2-s21') return 'D1';
  if (q.moduleId === 'm2') return 'D1';
  // M3 screens
  if (s === 'm3-s02' || s === 'm3-s03' || s === 'm3-s04' || s === 'm3-s05' || s === 'm3-s06' || s === 'm3-s07') return 'D3';
  if (s === 'm3-s08' || s === 'm3-s09' || s === 'm3-s10' || s === 'm3-s11' || s === 'm3-s12' || s === 'm3-s14') return 'D8';
  if (s === 'm3-s13' || s === 'm3-s15' || s === 'm3-s16' || s === 'm3-s17') return 'D7';
  if (q.moduleId === 'm3') return 'D3';
  // M4 screens
  if (s === 'm4-s02' || s === 'm4-s03' || s === 'm4-s04' || s === 'm4-s05' || s === 'm4-s06' || s === 'm4-s07' || s === 'm4-s08' || s === 'm4-s09' || s === 'm4-s10') return 'D4';
  if (s === 'm4-s10a' || s === 'm4-s10b' || s === 'm4-s11' || s === 'm4-s12' || s === 'm4-s13') return 'D5';
  if (s === 'm4-s14' || s === 'm4-s15' || s === 'm4-s16') return 'D7';
  if (q.moduleId === 'm4') return 'D4';
  // M5 screens (requirements, lifecycle, config management, multi-component deployment -> D2; platform cost/model tradeoffs -> D5; trust boundaries -> D7)
  if (s === 'm5-s14' || s === 'm5-s15' || s === 'm5-s16') return 'D7';
  if (s === 'm5-s11' || s === 'm5-s12' || s === 'm5-s13') return 'D5';
  return 'D2';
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
  const byDomain: Record<CcdvfDomainId, { correct: number; total: number }> = {
    D1: { correct: 0, total: 0 },
    D2: { correct: 0, total: 0 },
    D3: { correct: 0, total: 0 },
    D4: { correct: 0, total: 0 },
    D5: { correct: 0, total: 0 },
    D6: { correct: 0, total: 0 },
    D7: { correct: 0, total: 0 },
    D8: { correct: 0, total: 0 },
  };
  const missedQuestionIds: string[] = [];

  for (const q of examQuestions) {
    if (!byModule[q.moduleId]) byModule[q.moduleId] = { correct: 0, total: 0 };
    byModule[q.moduleId].total += 1;
    const dom = inferCcdvfDomain(q);
    byDomain[dom].total += 1;
    if (resultsById[q.id]) {
      correct += 1;
      byModule[q.moduleId].correct += 1;
      byDomain[dom].correct += 1;
    } else {
      missedQuestionIds.push(q.id);
    }
  }

  const scorePercent = total > 0 ? Math.round((correct / total) * 100) : 0;
  const scaledScore = computeScaledScore(correct, total);
  const durationSec = Math.max(0, totalDurationSec - secondsLeft);

  return {
    total,
    correct,
    scorePercent,
    scaledScore,
    passedScaled: scaledScore >= CCDVF_EXAM_SPEC.scaledPassMark,
    durationSec,
    byModule,
    byDomain,
    missedQuestionIds,
  };
}

/**
 * Picks an official 53-question CCDV-F Blueprint Mock weighted across D1-D8,
 * prioritizing C1098 exam-prep items per domain and filling domain quotas from mapped course questions.
 */
export function pickCcdvfBlueprintExam(questions: QuizQuestion[]): QuizQuestion[] {
  const shuffleCopy = <T,>(items: T[]): T[] => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const picked: QuizQuestion[] = [];
  const usedIds = new Set<string>();

  for (const domain of CCDVF_DOMAINS) {
    const domainPool = questions.filter((q) => inferCcdvfDomain(q) === domain.id && !usedIds.has(q.id));
    const c1098First = shuffleCopy(domainPool.filter((q) => q.source === 'c1098'));
    const courseRest = shuffleCopy(domainPool.filter((q) => q.source !== 'c1098'));
    const ordered = [...c1098First, ...courseRest];
    const take = ordered.slice(0, domain.examItems);
    for (const q of take) {
      picked.push(q);
      usedIds.add(q.id);
    }
  }

  // Fallback fill if any domain ever had fewer items than target
  if (picked.length < CCDVF_EXAM_SPEC.totalItems) {
    const remaining = shuffleCopy(questions.filter((q) => !usedIds.has(q.id)));
    picked.push(...remaining.slice(0, CCDVF_EXAM_SPEC.totalItems - picked.length));
  }

  return shuffleCopy(picked);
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
