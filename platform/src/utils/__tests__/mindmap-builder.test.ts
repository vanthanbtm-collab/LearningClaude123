import { describe, expect, it } from 'vitest';
import { COURSE_MODULES } from '../../data/modules';
import { ALL_DECISION_TABLES } from '../../data/decision-tables';
import type { ReferenceTableEntry } from '../../types/curriculum';
import {
  buildSectionMindMaps,
  buildTableMindMap,
  exportMindMapToMarkdown,
  exportMindMapToSvg,
} from '../mindmap-builder';

const allTables: ReferenceTableEntry[] = ALL_DECISION_TABLES;

describe('Interactive Mind Map Builders (Tables & Big Sections)', () => {
  it('generates a detailed Table Mind Map for every single Decision Table (all 81)', () => {
    const ids = new Set<string>();
    for (const tbl of allTables) {
      const mm = buildTableMindMap(tbl);
      expect(ids.has(mm.id), `Duplicate table mind map id: ${mm.id}`).toBe(false);
      ids.add(mm.id);
      expect(mm.kind).toBe('table');
      expect(mm.branches.length).toBeGreaterThanOrEqual(tbl.rows.length);
      if (tbl.examTip) {
        expect(mm.branches.some((b) => b.id.endsWith('-exam-rule'))).toBe(true);
      }
      if (tbl.codeExample) {
        expect(mm.branches.some((b) => b.id.endsWith('-code'))).toBe(true);
      }
    }
    expect(ids.size).toBe(allTables.length);
  });

  it('generates Detailed Section Mind Maps for all 29 Big Sections across M1–M5', () => {
    const sectionMaps = buildSectionMindMaps(COURSE_MODULES, allTables);
    expect(sectionMaps.length).toBe(29);

    const byModule: Record<string, number> = {};
    for (const sm of sectionMaps) {
      expect(sm.kind).toBe('section');
      expect(sm.branches.length).toBeGreaterThanOrEqual(2);
      byModule[sm.moduleId] = (byModule[sm.moduleId] ?? 0) + 1;
    }

    expect(byModule.m1).toBe(4);
    expect(byModule.m2).toBe(8);
    expect(byModule.m3).toBe(5);
    expect(byModule.m4).toBe(6);
    expect(byModule.m5).toBe(6);
  });

  it('exports valid Markdown outline and well-formed vector SVG for both Table and Section mind maps', () => {
    const tblMap = buildTableMindMap(allTables[0]);
    const secMaps = buildSectionMindMaps(COURSE_MODULES, allTables);

    for (const mm of [tblMap, secMaps[0]]) {
      const md = exportMindMapToMarkdown(mm);
      expect(md).toContain(`# ${mm.title}`);
      expect(md).toContain('- **');

      const svg = exportMindMapToSvg(mm);
      expect(svg.startsWith('<svg ')).toBe(true);
      expect(svg.endsWith('</svg>')).toBe(true);
      expect(svg).toContain('<path ');
    }
  });
});
