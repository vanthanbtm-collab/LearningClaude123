import { describe, expect, it } from 'vitest';
import { segmentTextWithHighlights } from '../highlights';
import { segmentTextWithHighlightsAndKeywords, segmentTextWithKeywords } from '../keywords';
import type { TextHighlight } from '../../types/progress';

describe('Reading Highlight Text Segmentation', () => {
  it('segments multiple non-overlapping highlights safely including regex metacharacters', () => {
    const source =
      'Use $CLAUDE_PROJECT_DIR/scripts/check.sh and deny Read(.env.production) in .claude/settings.json.';
    const highlights: TextHighlight[] = [
      {
        id: 'h1',
        screenId: 'm3-s08',
        text: '$CLAUDE_PROJECT_DIR/scripts/check.sh',
        color: 'yellow',
        createdAt: '2026-12-08T00:00:00Z',
      },
      {
        id: 'h2',
        screenId: 'm3-s08',
        text: 'Read(.env.production)',
        color: 'terracotta',
        createdAt: '2026-12-08T00:00:00Z',
      },
    ];

    const segs = segmentTextWithHighlights(source, highlights);
    expect(segs.map((s) => s.text).join('')).toBe(source);
    const marked = segs.filter((s) => s.highlight);
    expect(marked).toHaveLength(2);
    expect(marked[0].text).toBe('$CLAUDE_PROJECT_DIR/scripts/check.sh');
    expect(marked[0].highlight?.color).toBe('yellow');
    expect(marked[1].text).toBe('Read(.env.production)');
    expect(marked[1].highlight?.color).toBe('terracotta');
  });

  it('prefers the longest highlight cleanly when phrases overlap without duplicating text', () => {
    const source = 'A deny rule always wins over an allow rule across every permission mode.';
    const highlights: TextHighlight[] = [
      {
        id: 'short',
        screenId: 'm3-s02',
        text: 'deny rule',
        color: 'sky',
        createdAt: '2026-12-08T00:00:00Z',
      },
      {
        id: 'long',
        screenId: 'm3-s02',
        text: 'deny rule always wins over an allow rule',
        color: 'mint',
        createdAt: '2026-12-08T00:00:00Z',
      },
    ];

    const segs = segmentTextWithHighlights(source, highlights);
    expect(segs.map((s) => s.text).join('')).toBe(source);
    const marked = segs.filter((s) => s.highlight);
    expect(marked).toHaveLength(1);
    expect(marked[0].highlight?.id).toBe('long');
  });

  it('auto-highlights important exam keywords with clean word boundaries and longest-match priority', () => {
    const source =
      'Use the Claude Agent SDK with a PreToolUse hook (exit code 2) to guard the context window and tokens without broken matches.';
    const segs = segmentTextWithKeywords(source);
    expect(segs.map((s) => s.text).join('')).toBe(source);

    const kws = segs.filter((s) => s.keyword).map((s) => s.text.toLowerCase());
    expect(kws).toContain('claude agent sdk');
    expect(kws).toContain('pretooluse');
    expect(kws).toContain('hook');
    expect(kws).toContain('exit code 2');
    expect(kws).toContain('context window');
    expect(kws).toContain('tokens');
    // Must not falsely match "broken" for "token"
    expect(kws).not.toContain('broken');
    // Every matched technical term must provide a plain-English explanation for hover tooltips
    for (const seg of segs.filter((s) => s.keyword)) {
      expect(seg.keyword?.simpleEnglish.trim().length).toBeGreaterThan(15);
    }
  });

  it('keeps manual user highlights ahead of auto-highlighted keywords when both are active', () => {
    const source = 'Configure CLAUDE.md and MCP servers with least privilege.';
    const manual: TextHighlight[] = [
      {
        id: 'm1',
        screenId: 'm3-s01',
        text: 'CLAUDE.md and MCP servers',
        color: 'mint',
        createdAt: '2026-12-26T00:00:00Z',
      },
    ];

    const segs = segmentTextWithHighlightsAndKeywords(source, manual, true);
    expect(segs.map((s) => s.text).join('')).toBe(source);

    const manualSegs = segs.filter((s) => s.highlight);
    const autoSegs = segs.filter((s) => s.keyword);
    expect(manualSegs).toHaveLength(1);
    expect(manualSegs[0].text).toBe('CLAUDE.md and MCP servers');
    expect(autoSegs.map((s) => s.text.toLowerCase())).toContain('least privilege');

    // Turning auto-keywords off leaves only the manual highlight
    const offSegs = segmentTextWithHighlightsAndKeywords(source, manual, false);
    expect(offSegs.filter((s) => s.keyword)).toHaveLength(0);
    expect(offSegs.filter((s) => s.highlight)).toHaveLength(1);
  });
});
