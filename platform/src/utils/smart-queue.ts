import type { ReferenceTableEntry } from '../types/curriculum';
import type { UserProgressState } from '../types/progress';
import type { CcdvfDomainId, QuizQuestion } from '../types/quiz';
import { CCDVF_DOMAINS } from '../data/c1098-blueprint';
import { inferCcdvfDomain } from './practice';

export interface SmartFocusItem {
  id: string;
  kind: 'review-table' | 'weak-quiz' | 'match-speed' | 'fresh-table';
  title: string;
  subtitle: string;
  badge: string;
  moduleId: string;
  targetId?: string;
}

export interface DomainReadinessStat {
  id: CcdvfDomainId;
  name: string;
  weightPercent: number;
  total: number;
  attempted: number;
  mastered: number;
  readinessPct: number;
  status: 'strong' | 'building' | 'weak' | 'unstarted';
}

/**
 * Builds a prioritized "Today's Smart Review Queue" (up to 4 actionable items)
 * combining Review-Again flashcards, missed/flagged quizzes, slowest/unplayed Match Game tables,
 * and next unmastered high-yield Decision Tables.
 */
export function buildSmartReviewQueue(
  tables: ReferenceTableEntry[],
  questions: QuizQuestion[],
  progress: UserProgressState
): SmartFocusItem[] {
  const items: SmartFocusItem[] = [];
  const cardStatus = progress.decisionStudy?.cardStatusById ?? {};
  const matchTimes = progress.decisionStudy?.matchBestTimeMsByTableId ?? {};

  // 1. Decision Tables marked "Review Again"
  const reviewTables = tables.filter((t) => cardStatus[`tblfc-${t.id}`] === 'review');
  if (reviewTables.length > 0) {
    const t = reviewTables[0];
    items.push({
      id: `sq-rev-${t.id}`,
      kind: 'review-table',
      title: t.title,
      subtitle: `${reviewTables.length} table flashcard${reviewTables.length > 1 ? 's' : ''} marked Review Again`,
      badge: 'Review Card',
      moduleId: t.moduleId,
      targetId: t.id,
    });
  }

  // 2. Weak / Missed / Flagged Exam Questions
  const weakQs = questions.filter((q) => {
    const p = progress.quizzes.byQuestionId[q.id];
    if (!p) return false;
    return p.flagged || (p.attempts > 0 && p.correctCount === 0);
  });
  if (weakQs.length > 0) {
    items.push({
      id: `sq-weak-${weakQs[0].moduleId}`,
      kind: 'weak-quiz',
      title: `Fix ${weakQs.length} Missed / Flagged Exam Qs`,
      subtitle: `Top focus: ${weakQs[0].moduleId.toUpperCase()} · ${weakQs[0].topicCluster}`,
      badge: 'Weak Qs',
      moduleId: weakQs[0].moduleId,
    });
  }

  // 3. Arrange & Match Speed Drill (slowest played or first unplayed 3+ row table)
  const playable = tables.filter((t) => t.rows.length >= 3);
  const unplayedMatch = playable.find((t) => matchTimes[t.id] === undefined);
  const slowestMatch = [...playable]
    .filter((t) => matchTimes[t.id] !== undefined)
    .sort((a, b) => (matchTimes[b.id] ?? 0) - (matchTimes[a.id] ?? 0))[0];
  const matchPick = unplayedMatch ?? slowestMatch;
  if (matchPick) {
    const prevSec = matchTimes[matchPick.id] ? `${(matchTimes[matchPick.id] / 1000).toFixed(1)}s PB` : 'Unplayed';
    items.push({
      id: `sq-match-${matchPick.id}`,
      kind: 'match-speed',
      title: matchPick.title,
      subtitle: `Arrange & Match Speed Drill · ${matchPick.moduleId.toUpperCase()} (${prevSec})`,
      badge: 'Match Game',
      moduleId: matchPick.moduleId,
      targetId: matchPick.id,
    });
  }

  // 4. Next Unmastered High-Yield Decision Table (fill up to 4 items)
  const unmasteredTables = tables.filter(
    (t) => cardStatus[`tblfc-${t.id}`] !== 'mastered' && !items.some((it) => it.targetId === t.id)
  );
  for (const t of unmasteredTables) {
    if (items.length >= 4) break;
    items.push({
      id: `sq-fresh-${t.id}`,
      kind: 'fresh-table',
      title: t.title,
      subtitle: `${t.moduleId.toUpperCase()} · ${t.topicCluster} · ${t.rows.length} rows`,
      badge: 'Next Matrix',
      moduleId: t.moduleId,
      targetId: t.id,
    });
  }

  return items.slice(0, 4);
}

/**
 * Computes live mastery readiness across all 8 official CCDV-F exam domains
 * benchmarked against the 72% (720/1000) passing threshold.
 */
export function computeDomainReadiness(
  questions: QuizQuestion[],
  progress: UserProgressState
): DomainReadinessStat[] {
  return CCDVF_DOMAINS.map((dom) => {
    const domainQs = questions.filter((q) => inferCcdvfDomain(q) === dom.id);
    let attempted = 0;
    let mastered = 0;
    for (const q of domainQs) {
      const p = progress.quizzes.byQuestionId[q.id];
      if (p && p.attempts > 0) {
        attempted++;
        if (p.correctCount > 0) mastered++;
      }
    }
    const total = domainQs.length;
    const readinessPct = total > 0 ? Math.round((mastered / total) * 100) : 0;
    const status: DomainReadinessStat['status'] =
      attempted === 0
        ? 'unstarted'
        : readinessPct >= 72
          ? 'strong'
          : readinessPct >= 45
            ? 'building'
            : 'weak';

    return {
      id: dom.id,
      name: dom.name,
      weightPercent: dom.weightPercent,
      total,
      attempted,
      mastered,
      readinessPct,
      status,
    };
  });
}
