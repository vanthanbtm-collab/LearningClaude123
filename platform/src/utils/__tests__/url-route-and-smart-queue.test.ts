import { describe, expect, it } from 'vitest';
import { ALL_DECISION_TABLES } from '../../data/decision-tables';
import { ALL_QUIZZES } from '../../data/quizzes';
import type { UserProgressState } from '../../types/progress';
import { buildHashUrl, parseHashUrl } from '../url-route';
import { buildSmartReviewQueue, computeDomainReadiness } from '../smart-queue';

const EMPTY_PROGRESS: UserProgressState = {
  version: 1,
  theme: 'editorial-light',
  lastRoute: { tab: 'hub', trackId: 'ccdv-f' },
  reading: {
    completedScreenIds: [],
    bookmarkedScreenIds: [],
    notesByScreenId: {},
    highlightsByScreenId: {},
  },
  quizzes: { byQuestionId: {}, moduleBestScore: {}, mockExams: [] },
  labs: { completedLabIds: [], fileOverridesByLabId: {}, lastModeByLabId: {} },
  studio: { liveApiEnabled: false, preferredModel: 'claude-sonnet-4-6' },
  decisionStudy: {
    cardStatusById: {},
    drillById: {},
    bestStreak: 0,
    matchBestTimeMsByTableId: {},
    matchWinsCount: 0,
  },
};

describe('URL Hash Deep-Linking & Smart Study Queue', () => {
  it('round-trips hub, track tabs, and deep-linked table/lab URLs cleanly', () => {
    expect(buildHashUrl('hub', 'ccdv-f')).toBe('#/hub');
    expect(parseHashUrl('#/hub')).toEqual({ tab: 'hub', trackId: 'ccdv-f' });

    const deepTable = buildHashUrl('tables', 'ccdv-f', 'sup-m3-enterprise-auth');
    expect(deepTable).toBe('#/ccdv-f/tables/sup-m3-enterprise-auth');
    expect(parseHashUrl(deepTable)).toEqual({
      tab: 'tables',
      trackId: 'ccdv-f',
      targetId: 'sup-m3-enterprise-auth',
    });

    expect(parseHashUrl('#/mindmaps')).toEqual({
      tab: 'mindmaps',
      trackId: 'ccdv-f',
      targetId: undefined,
    });
    expect(parseHashUrl('#/unknown-invalid-route')).toBeNull();
  });

  it('builds a prioritized Smart Review Queue and computes all 8 CCDV-F domain readiness stats', () => {
    const firstTbl = ALL_DECISION_TABLES[0];
    const firstQ = ALL_QUIZZES[0];
    const progressWithWeak: UserProgressState = {
      ...EMPTY_PROGRESS,
      decisionStudy: {
        ...EMPTY_PROGRESS.decisionStudy!,
        cardStatusById: { [`tblfc-${firstTbl.id}`]: 'review' },
      },
      quizzes: {
        ...EMPTY_PROGRESS.quizzes,
        byQuestionId: {
          [firstQ.id]: {
            attempts: 1,
            correctCount: 0,
            consecutiveCorrect: 0,
            lastAnsweredAt: new Date().toISOString(),
            flagged: true,
          },
        },
      },
    };

    const queue = buildSmartReviewQueue(ALL_DECISION_TABLES, ALL_QUIZZES, progressWithWeak);
    expect(queue.length).toBe(4);
    expect(queue[0].kind).toBe('review-table');
    expect(queue[1].kind).toBe('weak-quiz');

    const domains = computeDomainReadiness(ALL_QUIZZES, progressWithWeak);
    expect(domains.length).toBe(8);
    expect(domains.reduce((sum, d) => sum + d.total, 0)).toBe(ALL_QUIZZES.length);
  });
});
