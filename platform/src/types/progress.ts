import { MockExamAttempt } from './quiz';
import { PermissionMode } from './studio';

export type HighlightColor = 'yellow' | 'terracotta' | 'mint' | 'sky';

export interface TextHighlight {
  id: string;
  screenId: string;
  text: string;
  color: HighlightColor;
  note?: string;
  createdAt: string;
}

export interface QuestionProgress {
  attempts: number;
  correctCount: number;
  consecutiveCorrect: number;
  lastAnsweredAt: string;
  flagged: boolean;
}

export interface DecisionDrillProgress {
  attempts: number;
  correctCount: number;
  lastCorrect: boolean;
  lastAnsweredAt: string;
}

export interface DecisionStudyProgress {
  cardStatusById: Record<string, 'mastered' | 'review'>;
  drillById: Record<string, DecisionDrillProgress>;
  bestStreak: number;
  matchBestTimeMsByTableId?: Record<string, number>;
  matchWinsCount?: number;
}

export interface TrackProgressSnapshot {
  quizzes: {
    byQuestionId: Record<string, QuestionProgress>;
    moduleBestScore: Record<string, number>;
    mockExams: MockExamAttempt[];
  };
  labs: {
    completedLabIds: string[];
    fileOverridesByLabId: Record<string, Record<string, string>>;
    lastModeByLabId: Record<string, PermissionMode>;
  };
  decisionStudy: DecisionStudyProgress;
}

export interface UserProgressState {
  version: 1;
  theme: 'editorial-light' | 'dark';
  lastRoute: {
    tab: 'hub' | 'dashboard' | 'module' | 'tables' | 'mindmaps' | 'quiz' | 'studio' | 'glossary' | 'study' | 'reference';
    trackId?: string;
    moduleId?: string;
    screenId?: string;
    labId?: string;
  };
  reading: {
    completedScreenIds: string[];
    bookmarkedScreenIds: string[];
    notesByScreenId: Record<string, string>;
    highlightsByScreenId: Record<string, TextHighlight[]>;
    autoHighlightKeywords?: boolean;
    keywordHighlightDepth?: 'all' | 'core';
  };
  quizzes: {
    byQuestionId: Record<string, QuestionProgress>;
    moduleBestScore: Record<string, number>;
    mockExams: MockExamAttempt[];
  };
  labs: {
    completedLabIds: string[];
    fileOverridesByLabId: Record<string, Record<string, string>>;
    lastModeByLabId: Record<string, PermissionMode>;
  };
  studio: {
    liveApiEnabled: boolean;
    preferredModel: string;
  };
  decisionStudy?: DecisionStudyProgress;
  /** Per-track isolated progress snapshots so future tracks (CCA, CCF, CCP) keep independent readiness & streaks */
  progressByTrack?: Record<string, TrackProgressSnapshot>;
}
