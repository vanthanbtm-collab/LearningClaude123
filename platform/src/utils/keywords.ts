import { ORIGINAL_GLOSSARY } from '../data/glossary-original';
import {
  ALL_CURATED_KEYWORDS,
  GLOSSARY_SIMPLE_ENGLISH,
  KEYWORD_ROLE_META,
  type KeywordCategory,
  type KeywordDefinition,
  type KeywordDensityMode,
  type KeywordMatch,
  type KeywordRole,
  type KeywordTier,
  type RichTextSegment,
} from '../data/keywords';
import type { ContentBlock, CourseModule, GlossaryEntry } from '../types/curriculum';
import type { TextHighlight } from '../types/progress';
import { segmentTextWithHighlights } from './highlights';

export { KEYWORD_ROLE_META };
export type {
  KeywordCategory,
  KeywordDefinition,
  KeywordDensityMode,
  KeywordMatch,
  KeywordRole,
  KeywordTier,
  RichTextSegment,
};

interface CompiledPattern {
  needle: string;
  lowerNeedle: string;
  caseSensitive: boolean;
  match: KeywordMatch;
  checkStartWord: boolean;
  checkEndWord: boolean;
}

function isWordChar(ch: string | undefined): boolean {
  if (!ch) return false;
  return /[A-Za-z0-9_]/.test(ch);
}

function inferGlossaryRole(term: string): KeywordRole {
  const lower = term.toLowerCase();
  if (
    lower.includes('injection') ||
    lower.includes('error') ||
    lower.includes('guardrail') ||
    lower.includes('trust boundary') ||
    lower.includes('soc 2')
  ) {
    return 'risk';
  }
  if (
    lower.includes('versus') ||
    lower.includes('readiness') ||
    lower.includes('hitl') ||
    lower.includes('backoff') ||
    lower.includes('permission')
  ) {
    return 'rule';
  }
  if (
    lower.includes('sdk') ||
    lower.includes('claude.md') ||
    lower.includes('mcp') ||
    lower.includes('hook') ||
    lower.includes('plugin') ||
    lower.includes('api') ||
    lower.includes('stop_reason') ||
    lower.includes('tool_use') ||
    lower.includes('rules instruction') ||
    lower.includes('llm-as-judge') ||
    lower.includes('thinking')
  ) {
    return 'mechanism';
  }
  return 'concept';
}

export function getSimpleEnglishForTerm(term: string, fallbackDefinition?: string): string {
  const key = term.trim().toLowerCase();
  if (GLOSSARY_SIMPLE_ENGLISH[key]) {
    return GLOSSARY_SIMPLE_ENGLISH[key];
  }
  const curated = ALL_CURATED_KEYWORDS.find(
    (c) => c.term.toLowerCase() === key || c.aliases?.some((a) => a.toLowerCase() === key)
  );
  if (curated) {
    return curated.simpleEnglish;
  }
  if (fallbackDefinition) {
    const firstSentence = fallbackDefinition.split(/(?<=[.!?])\s+/)[0] ?? fallbackDefinition;
    return firstSentence;
  }
  return 'Key technical concept covered in this Claude Certified Developer Foundations module.';
}

function buildCompiledKeywords(): CompiledPattern[] {
  const glossary = ORIGINAL_GLOSSARY as GlossaryEntry[];
  const byKey = new Map<string, { needle: string; caseSensitive: boolean; match: KeywordMatch }>();

  const register = (phrase: string, match: KeywordMatch, caseSensitive = false) => {
    const clean = phrase.trim();
    if (clean.length < 2) return;
    const key = caseSensitive ? `cs:${clean}` : `ci:${clean.toLowerCase()}`;
    // Prevent case-insensitive duplicate if already registered
    const ciKey = `ci:${clean.toLowerCase()}`;
    if (!byKey.has(key) && (caseSensitive || !byKey.has(ciKey))) {
      byKey.set(key, { needle: clean, caseSensitive, match });
    }
  };

  // 1. Master Glossary terms first (authoritative course definitions, always 'core' tier)
  for (const entry of glossary) {
    const summary =
      entry.definition.length > 180
        ? `${entry.definition.slice(0, 177).trimEnd()}…`
        : entry.definition;
    const match: KeywordMatch = {
      term: entry.term,
      role: inferGlossaryRole(entry.term),
      tier: 'core',
      category: 'Glossary',
      simpleEnglish: getSimpleEnglishForTerm(entry.term, entry.definition),
      summary,
    };
    register(entry.term, match);

    const parenMatch = entry.term.match(/^([^(]+?)\s*\(([^)]+)\)$/);
    if (parenMatch) {
      const shortAcronym = parenMatch[1].trim();
      register(shortAcronym, match, /^[A-Z]{2,6}$/.test(shortAcronym));
      register(parenMatch[2].trim(), match);
    }

    if (entry.term.includes('_')) {
      register(entry.term.replace(/_/g, ' '), match);
    }

    const lowerTerm = entry.term.toLowerCase();
    if (
      !lowerTerm.endsWith('s') &&
      !lowerTerm.includes('versus') &&
      !lowerTerm.includes('&') &&
      !lowerTerm.includes('(') &&
      !lowerTerm.includes('.') &&
      lowerTerm !== 'hitl' &&
      lowerTerm !== 'soc 2' &&
      lowerTerm !== 'state' &&
      lowerTerm !== 'refactor' &&
      lowerTerm !== 'adaptive thinking' &&
      lowerTerm !== 'agentic search' &&
      lowerTerm !== 'contribution readiness' &&
      lowerTerm !== 'exponential backoff' &&
      lowerTerm !== 'prompt injection' &&
      lowerTerm !== 'claude agent sdk' &&
      lowerTerm !== 'message batches api'
    ) {
      register(`${entry.term}s`, match);
    }
  }

  // 2. Modular curated keywords across all 5 course modules
  for (const item of ALL_CURATED_KEYWORDS) {
    const match: KeywordMatch = {
      term: item.term,
      role: item.role,
      tier: item.tier,
      category: item.category,
      simpleEnglish: item.simpleEnglish,
      example: item.example,
      summary: item.summary,
    };
    register(item.term, match, Boolean(item.caseSensitive));
    if (item.aliases) {
      for (const alias of item.aliases) {
        // Multi-word aliases like "Zero Data Retention" stay case-insensitive even if parent acronym is case-sensitive
        const aliasCaseSensitive = Boolean(item.caseSensitive) && /^[A-Z0-9/_-]+s?$/.test(alias.trim());
        register(alias, match, aliasCaseSensitive);
      }
    }
  }

  const patterns: CompiledPattern[] = [];
  for (const entry of byKey.values()) {
    const first = entry.needle[0];
    const last = entry.needle[entry.needle.length - 1];
    patterns.push({
      needle: entry.needle,
      lowerNeedle: entry.needle.toLowerCase(),
      caseSensitive: entry.caseSensitive,
      match: entry.match,
      checkStartWord: isWordChar(first),
      checkEndWord: isWordChar(last),
    });
  }

  // Longest phrases first so multi-word concepts always beat single-word components
  // (e.g., "Claude Agent SDK" beats "agent" + "SDK", "REST API" beats "REST" + "API")
  patterns.sort((a, b) => b.needle.length - a.needle.length);
  return patterns;
}

const COMPILED_ALL_KEYWORDS: CompiledPattern[] = buildCompiledKeywords();
const COMPILED_CORE_KEYWORDS: CompiledPattern[] = COMPILED_ALL_KEYWORDS.filter(
  (p) => p.match.tier === 'core'
);

export function getKeywordCatalogCount(mode: KeywordDensityMode = 'all'): number {
  return mode === 'core' ? COMPILED_CORE_KEYWORDS.length : COMPILED_ALL_KEYWORDS.length;
}

export function getAllCompiledKeywordMatches(mode: KeywordDensityMode = 'all'): KeywordMatch[] {
  const list = mode === 'core' ? COMPILED_CORE_KEYWORDS : COMPILED_ALL_KEYWORDS;
  const seen = new Map<string, KeywordMatch>();
  for (const p of list) {
    const key = p.match.term.toLowerCase();
    if (!seen.has(key)) seen.set(key, p.match);
  }
  return Array.from(seen.values());
}

export function getKeywordMarkClass(role: KeywordRole): string {
  return KEYWORD_ROLE_META[role]?.markClass ?? 'hl-kw-concept';
}

/**
 * Looks up the best matching technical term inside an arbitrary user selection
 * (used by the Selection Toolbar's "Explain" quick action).
 */
export function findBestKeywordInText(selectionText: string): KeywordMatch | null {
  const clean = selectionText.trim();
  if (clean.length < 2) return null;
  const segs = segmentTextWithKeywords(clean, 'all');
  const firstMatch = segs.find((s) => s.keyword);
  return firstMatch?.keyword ?? null;
}

/**
 * Finds non-overlapping auto-keyword matches in a plain text string.
 * Word-boundary safe, case-sensitive for short ALL-CAPS acronyms, longest-match wins.
 */
export function segmentTextWithKeywords(
  sourceText: string,
  mode: KeywordDensityMode = 'all'
): RichTextSegment[] {
  if (!sourceText || sourceText.length < 2) {
    return [{ text: sourceText }];
  }

  const patterns = mode === 'core' ? COMPILED_CORE_KEYWORDS : COMPILED_ALL_KEYWORDS;
  const lowerSource = sourceText.toLowerCase();

  interface KwSpan {
    start: number;
    end: number;
    keyword: KeywordMatch;
  }

  const spans: KwSpan[] = [];

  for (const pat of patterns) {
    const haystack = pat.caseSensitive ? sourceText : lowerSource;
    const needle = pat.caseSensitive ? pat.needle : pat.lowerNeedle;
    if (needle.length > haystack.length) continue;

    let fromIndex = 0;
    while (fromIndex < haystack.length) {
      const idx = haystack.indexOf(needle, fromIndex);
      if (idx === -1) break;
      const end = idx + needle.length;

      const startOk = !pat.checkStartWord || !isWordChar(sourceText[idx - 1]);
      const endOk = !pat.checkEndWord || !isWordChar(sourceText[end]);
      const slashStartOk = needle.startsWith('/')
        ? !isWordChar(sourceText[idx - 1]) && sourceText[idx - 1] !== '/'
        : true;
      const dotStartOk = needle.startsWith('.')
        ? !isWordChar(sourceText[idx - 1])
        : true;

      if (startOk && endOk && slashStartOk && dotStartOk) {
        const overlaps = spans.some((sp) => idx < sp.end && end > sp.start);
        if (!overlaps) {
          spans.push({ start: idx, end, keyword: pat.match });
        }
      }
      fromIndex = idx + 1;
    }
  }

  if (spans.length === 0) {
    return [{ text: sourceText }];
  }

  spans.sort((a, b) => a.start - b.start);

  const segments: RichTextSegment[] = [];
  let cursor = 0;
  for (const sp of spans) {
    if (sp.start > cursor) {
      segments.push({ text: sourceText.slice(cursor, sp.start) });
    }
    segments.push({
      text: sourceText.slice(sp.start, sp.end),
      keyword: sp.keyword,
    });
    cursor = sp.end;
  }
  if (cursor < sourceText.length) {
    segments.push({ text: sourceText.slice(cursor) });
  }
  return segments;
}

export function segmentTextWithHighlightsAndKeywords(
  sourceText: string,
  highlights: TextHighlight[],
  autoHighlightKeywords: boolean,
  mode: KeywordDensityMode = 'all'
): RichTextSegment[] {
  const manualSegments = segmentTextWithHighlights(sourceText, highlights);
  if (!autoHighlightKeywords) {
    return manualSegments;
  }

  const output: RichTextSegment[] = [];
  for (const seg of manualSegments) {
    if (seg.highlight) {
      output.push(seg);
    } else {
      output.push(...segmentTextWithKeywords(seg.text, mode));
    }
  }
  return output;
}

export interface ScreenKeywordSummary {
  term: string;
  role: KeywordRole;
  tier: KeywordTier;
  category: KeywordCategory;
  simpleEnglish: string;
  example?: string;
  summary: string;
  count: number;
}

export interface ModuleKeywordSummary extends ScreenKeywordSummary {
  screens: { screenId: string; code: string; title: string }[];
}

export function extractKeywordsFromBlocks(
  blocks: ContentBlock[],
  mode: KeywordDensityMode = 'all'
): ScreenKeywordSummary[] {
  const map = new Map<string, ScreenKeywordSummary>();

  const scan = (text: string) => {
    for (const seg of segmentTextWithKeywords(text, mode)) {
      if (seg.keyword) {
        const key = seg.keyword.term.toLowerCase();
        const existing = map.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          map.set(key, {
            term: seg.keyword.term,
            role: seg.keyword.role,
            tier: seg.keyword.tier,
            category: seg.keyword.category,
            simpleEnglish: seg.keyword.simpleEnglish,
            example: seg.keyword.example,
            summary: seg.keyword.summary,
            count: 1,
          });
        }
      }
    }
  };

  for (const block of blocks) {
    switch (block.type) {
      case 'paragraph':
        scan(block.text);
        break;
      case 'list':
        block.items.forEach(scan);
        break;
      case 'table':
        block.rows.forEach((row) => row.forEach(scan));
        break;
      case 'callout':
        if (block.variant !== 'disclaimer') {
          block.body.forEach(scan);
        }
        break;
      case 'tabs':
        block.tabs.forEach((t) => {
          t.content.forEach(scan);
          t.fields?.forEach((f) => scan(f.value));
        });
        break;
      case 'flip-cards':
        block.cards.forEach((c) => c.fields.forEach((f) => scan(f.value)));
        break;
      case 'glossary-list':
        block.items.forEach((it) => scan(it.definition));
        break;
      default:
        break;
    }
  }

  return Array.from(map.values()).sort((a, b) => b.count - a.count || a.term.localeCompare(b.term));
}

export function extractKeywordsFromModule(
  mod: CourseModule,
  mode: KeywordDensityMode = 'all'
): ModuleKeywordSummary[] {
  const map = new Map<string, ModuleKeywordSummary>();

  for (const screen of mod.screens) {
    const screenTerms = extractKeywordsFromBlocks(screen.blocks, mode);
    for (const item of screenTerms) {
      const key = item.term.toLowerCase();
      const existing = map.get(key);
      if (existing) {
        existing.count += item.count;
        if (!existing.screens.some((s) => s.screenId === screen.id)) {
          existing.screens.push({
            screenId: screen.id,
            code: screen.code,
            title: screen.title,
          });
        }
      } else {
        map.set(key, {
          ...item,
          screens: [
            {
              screenId: screen.id,
              code: screen.code,
              title: screen.title,
            },
          ],
        });
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => b.count - a.count || a.term.localeCompare(b.term));
}

export function countUniqueKeywordsInBlocks(
  blocks: ContentBlock[],
  mode: KeywordDensityMode = 'all'
): number {
  return extractKeywordsFromBlocks(blocks, mode).length;
}
