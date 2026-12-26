import { describe, expect, it } from 'vitest';
import curriculumRaw from '../../data/generated/curriculum.json';
import type { CurriculumData } from '../../types/curriculum';
import {
  extractKeywordsFromBlocks,
  getAllCompiledKeywordMatches,
  getKeywordCatalogCount,
  segmentTextWithKeywords,
} from '../keywords';

const curriculum = curriculumRaw as CurriculumData;

describe('Expanded Keyword Coverage & Plain-English Quality', () => {
  it('guarantees every compiled keyword has a clear Simple English explanation and summary', () => {
    const allTerms = getAllCompiledKeywordMatches('all');
    expect(allTerms.length).toBeGreaterThanOrEqual(200);
    expect(getKeywordCatalogCount('all')).toBeGreaterThan(getKeywordCatalogCount('core'));

    for (const kw of allTerms) {
      expect(kw.simpleEnglish.trim().length, `Missing simpleEnglish for ${kw.term}`).toBeGreaterThanOrEqual(20);
      expect(kw.summary.trim().length, `Missing summary for ${kw.term}`).toBeGreaterThanOrEqual(15);
    }
  });

  it('matches short ALL-CAPS acronyms case-sensitively with zero false positives in normal prose', () => {
    const plainProse = 'The rest of the team shipped an idea with a crisp clip and a zip file.';
    const proseMatches = segmentTextWithKeywords(plainProse, 'all').filter((s) => s.keyword);
    const proseTerms = proseMatches.map((s) => s.keyword?.term);
    expect(proseTerms).not.toContain('REST');
    expect(proseTerms).not.toContain('IP');
    expect(proseTerms).not.toContain('PR');
    expect(proseTerms).not.toContain('CI');

    const technicalSentence =
      'Call the HTTP endpoint with JSON, verify ZDR and BAA compliance, and open a PR in CI/CD for IP review.';
    const techSegs = segmentTextWithKeywords(technicalSentence, 'all');
    expect(techSegs.map((s) => s.text).join('')).toBe(technicalSentence);

    const matched = techSegs.filter((s) => s.keyword).map((s) => s.keyword?.term);
    expect(matched).toContain('HTTP');
    expect(matched).toContain('endpoint');
    expect(matched).toContain('JSON');
    expect(matched).toContain('ZDR');
    expect(matched).toContain('BAA');
    expect(matched).toContain('PR');
    expect(matched).toContain('CI');
    expect(matched).toContain('IP');
  });

  it('prefers longest multi-word concepts over component words and supports All vs Core density', () => {
    const sample = 'Embed the Claude Agent SDK over HTTP with ZDR and egress controls.';
    const allSegs = segmentTextWithKeywords(sample, 'all');
    const allTerms = allSegs.filter((s) => s.keyword).map((s) => s.keyword?.term);
    expect(allTerms).toContain('Claude Agent SDK');
    expect(allTerms).not.toContain('agent');
    expect(allTerms).not.toContain('SDK');
    expect(allTerms).toContain('HTTP');
    expect(allTerms).toContain('ZDR');
    expect(allTerms).toContain('egress');

    // In 'core' mode, deep foundational terms are omitted while Claude Agent SDK stays
    const coreSegs = segmentTextWithKeywords(sample, 'core');
    const coreTerms = coreSegs.filter((s) => s.keyword).map((s) => s.keyword?.term);
    expect(coreTerms).toContain('Claude Agent SDK');
    expect(coreTerms).not.toContain('HTTP');
    expect(coreTerms).not.toContain('egress');
  });

  it('gives every distinct SSE event, permission mode, slash command, and cloud platform its own exact term and avoids shell/index false positives', () => {
    const exactTerms = [
      'message_start',
      'content_block_start',
      'content_block_delta',
      'content_block_stop',
      'message_delta',
      'message_stop',
      'bypassPermissions',
      'acceptEdits',
      'dontAsk',
      '/hooks',
      'GDPR',
      'base64',
      'Amazon Bedrock',
      'Google Vertex AI',
      'latency',
      'jitter',
    ];
    for (const term of exactTerms) {
      const matches = segmentTextWithKeywords(term, 'all').filter((s) => s.keyword);
      expect(matches, `Expected exact match for ${term}`).toHaveLength(1);
      expect(matches[0].keyword?.term).toBe(term);
    }

    // Regression check from user screenshot: "message shell" and "block index" must NOT trigger unrelated technical terms
    const tableRow = 'Carries the message shell with empty content and index.';
    const rowMatches = segmentTextWithKeywords(tableRow, 'all')
      .filter((s) => s.keyword)
      .map((s) => s.text.toLowerCase());
    expect(rowMatches).not.toContain('shell');
    expect(rowMatches).not.toContain('index');
  });

  it('preserves 100% text integrity and achieves strong coverage on previously sparse screens across all 108 screens', () => {
    const countsById = new Map<string, number>();
    let m5Total = 0;
    let m5Screens = 0;

    for (const mod of curriculum.modules) {
      for (const scr of mod.screens) {
        const kws = extractKeywordsFromBlocks(scr.blocks, 'all');
        countsById.set(scr.id, kws.length);
        if (mod.id === 'm5') {
          m5Total += kws.length;
          m5Screens += 1;
        }
        for (const blk of scr.blocks) {
          if (blk.type === 'paragraph') {
            const reconstructed = segmentTextWithKeywords(blk.text, 'all')
              .map((s) => s.text)
              .join('');
            expect(reconstructed).toBe(blk.text);
          }
        }
      }
    }

    // Previously sparse screens should now have rich keyword coverage
    expect(countsById.get('m1-s05') ?? 0).toBeGreaterThanOrEqual(14);
    expect(countsById.get('m2-s10') ?? 0).toBeGreaterThanOrEqual(14);
    expect(countsById.get('m5-s07a') ?? 0).toBeGreaterThanOrEqual(11);
    expect(countsById.get('m5-s07c') ?? 0).toBeGreaterThanOrEqual(10);
    expect(countsById.get('m5-s11') ?? 0).toBeGreaterThanOrEqual(14);
    expect(m5Total / Math.max(1, m5Screens)).toBeGreaterThanOrEqual(11);
  });
});
