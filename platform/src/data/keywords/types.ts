import type { TextHighlight } from '../../types/progress';

export type KeywordRole = 'concept' | 'mechanism' | 'rule' | 'risk';

/**
 * 'core' = exam-critical Claude/architecture concepts (always included)
 * 'deep' = foundational dev, API, cloud, and engineering vocabulary (included in 'all' mode)
 */
export type KeywordTier = 'core' | 'deep';

export type KeywordDensityMode = 'all' | 'core';

export type KeywordCategory =
  | 'Glossary'
  | 'Foundations'
  | 'Prompting & Reasoning'
  | 'Tools & Streaming'
  | 'Context & Memory'
  | 'Agents & Orchestration'
  | 'Claude Code & MCP'
  | 'Evals & Testing'
  | 'Reliability & Cost'
  | 'Security & Guardrails'
  | 'Enterprise & IP';

export interface KeywordDefinition {
  term: string;
  /** Alternative surface forms / aliases that resolve to this keyword */
  aliases?: string[];
  role: KeywordRole;
  tier: KeywordTier;
  category: KeywordCategory;
  /** Match exact casing (used for short ALL-CAPS acronyms like REST, IP, PR, CI, API, ZDR) */
  caseSensitive?: boolean;
  /** Everyday plain-English explanation anyone can understand immediately */
  simpleEnglish: string;
  /** Optional concrete real-world example for harder technical terms */
  example?: string;
  /** Concise course/exam technical summary */
  summary: string;
}

export interface KeywordMatch {
  term: string;
  role: KeywordRole;
  tier: KeywordTier;
  category: KeywordCategory;
  simpleEnglish: string;
  example?: string;
  summary: string;
}

export interface RichTextSegment {
  text: string;
  highlight?: TextHighlight;
  keyword?: KeywordMatch;
}

export const KEYWORD_ROLE_META: Record<
  KeywordRole,
  { label: string; shortLabel: string; markClass: string; chipClass: string; dotClass: string }
> = {
  concept: {
    label: 'Core Concepts',
    shortLabel: 'Concept',
    markClass: 'hl-kw-concept',
    chipClass:
      'bg-amber-100/80 text-amber-950 border-amber-300/80 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-700/60',
    dotClass: 'bg-amber-400',
  },
  mechanism: {
    label: 'Mechanisms & API',
    shortLabel: 'Mechanism',
    markClass: 'hl-kw-mechanism',
    chipClass:
      'bg-sky-100/80 text-sky-950 border-sky-300/80 dark:bg-sky-950/50 dark:text-sky-200 dark:border-sky-700/60',
    dotClass: 'bg-sky-400',
  },
  rule: {
    label: 'Rules & Decisions',
    shortLabel: 'Rule',
    markClass: 'hl-kw-rule',
    chipClass:
      'bg-emerald-100/80 text-emerald-950 border-emerald-300/80 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-700/60',
    dotClass: 'bg-emerald-400',
  },
  risk: {
    label: 'Risks & Guardrails',
    shortLabel: 'Risk / Guard',
    markClass: 'hl-kw-risk',
    chipClass:
      'bg-rose-100/80 text-rose-950 border-rose-300/80 dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-700/60',
    dotClass: 'bg-rose-400',
  },
};
