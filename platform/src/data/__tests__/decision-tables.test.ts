import { describe, expect, it } from 'vitest';
import curriculumRaw from '../generated/curriculum.json';
import tablesRaw from '../generated/tables.json';
import type { CurriculumData, ReferenceTableEntry } from '../../types/curriculum';
import { SUPPLEMENTAL_DECISION_TABLES } from '../decision-tables';

const curriculum = curriculumRaw as CurriculumData;
const courseTables = tablesRaw as ReferenceTableEntry[];
const allTables: ReferenceTableEntry[] = [...SUPPLEMENTAL_DECISION_TABLES, ...courseTables];

describe('Decision Tables & Scenarios Completeness & Integrity', () => {
  it('has unique table IDs, valid screenIds, well-formed rows, and rich interactive scenarios', () => {
    const validScreenIds = new Set(curriculum.modules.flatMap((m) => m.screens.map((s) => s.id)));
    const ids = new Set<string>();

    expect(SUPPLEMENTAL_DECISION_TABLES.length).toBeGreaterThanOrEqual(40);
    expect(allTables.length).toBeGreaterThanOrEqual(75);

    let totalScenarios = 0;
    const scenarioIds = new Set<string>();

    for (const tbl of allTables) {
      expect(ids.has(tbl.id), `Duplicate table id: ${tbl.id}`).toBe(false);
      ids.add(tbl.id);

      expect(validScreenIds.has(tbl.screenId), `Invalid screenId "${tbl.screenId}" on ${tbl.id}`).toBe(true);
      expect(tbl.headers.length, `Missing headers on ${tbl.id}`).toBeGreaterThanOrEqual(2);
      expect(tbl.rows.length, `Missing rows on ${tbl.id}`).toBeGreaterThanOrEqual(1);

      for (const row of tbl.rows) {
        expect(row.length, `Column mismatch on ${tbl.id}`).toBe(tbl.headers.length);
      }

      if (tbl.isSupplemental) {
        expect(tbl.examTip && tbl.examTip.length > 15, `Missing examTip on ${tbl.id}`).toBe(true);
        const scenarios = tbl.scenarios ?? [];
        expect(scenarios.length, `Expected >= 2 scenarios on ${tbl.id}`).toBeGreaterThanOrEqual(2);

        for (const sc of scenarios) {
          expect(scenarioIds.has(sc.id), `Duplicate scenario id: ${sc.id}`).toBe(false);
          scenarioIds.add(sc.id);
          expect(sc.choices.length, `Expected >= 3 choices on ${sc.id}`).toBeGreaterThanOrEqual(3);
          expect(sc.correctIndex).toBeGreaterThanOrEqual(0);
          expect(sc.correctIndex).toBeLessThan(sc.choices.length);
          expect(sc.walkthrough.length).toBeGreaterThan(15);
          expect(sc.examTrap.length).toBeGreaterThan(10);
          totalScenarios++;
        }
      }
    }

    expect(totalScenarios).toBeGreaterThanOrEqual(85);
  });

  it('covers every core teaching screen across all 5 modules with at least one curated Decision Table', () => {
    const curatedScreenOrClusterByModule = new Map<string, { screenIds: Set<string>; clusters: Set<string> }>();
    for (const mod of ['m1', 'm2', 'm3', 'm4', 'm5']) {
      curatedScreenOrClusterByModule.set(mod, { screenIds: new Set(), clusters: new Set() });
    }

    for (const tbl of SUPPLEMENTAL_DECISION_TABLES) {
      const entry = curatedScreenOrClusterByModule.get(tbl.moduleId);
      if (!entry) continue;
      entry.screenIds.add(tbl.screenId);
      entry.clusters.add(tbl.topicCluster.toLowerCase());
    }

    for (const mod of curriculum.modules) {
      const entry = curatedScreenOrClusterByModule.get(mod.id)!;
      const teachingScreens = mod.screens.filter((s) => s.kind === 'teaching');
      expect(teachingScreens.length).toBeGreaterThan(0);

      for (const scr of teachingScreens) {
        const covered =
          entry.screenIds.has(scr.id) || entry.clusters.has(scr.topicCluster.toLowerCase());
        expect(
          covered,
          `Teaching screen ${scr.id} (${scr.topicCluster}: ${scr.title}) is missing a curated Decision Table`
        ).toBe(true);
      }
    }
  });
});
