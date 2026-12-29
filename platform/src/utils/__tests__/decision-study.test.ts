import { describe, expect, it } from 'vitest';
import { ALL_DECISION_TABLES } from '../../data/decision-tables';
import type { ReferenceTableEntry } from '../../types/curriculum';
import {
  buildDecisionFlashcards,
  buildMatchRoundForTable,
  buildMatchRounds,
  buildMatrixDrillQuestions,
  buildScenarioDrillQuestions,
  buildWholeTableFlashcards,
} from '../decision-study';

const allTables: ReferenceTableEntry[] = ALL_DECISION_TABLES;

describe('Decision Table Active-Recall Generators (Flashcards & MCQs)', () => {
  it('generates 1 Whole-Table Flashcard per Decision Table with distinct IDs and full content', () => {
    const tableCards = buildWholeTableFlashcards(allTables);
    const rowCards = buildDecisionFlashcards(allTables);

    expect(tableCards.length).toBe(allTables.length);
    const rowIdSet = new Set(rowCards.map((c) => c.id));
    const tableIdSet = new Set<string>();

    for (const tc of tableCards) {
      expect(tableIdSet.has(tc.id), `Duplicate whole-table card id: ${tc.id}`).toBe(false);
      expect(rowIdSet.has(tc.id), `ID collision with row card: ${tc.id}`).toBe(false);
      tableIdSet.add(tc.id);
      expect(tc.tableTitle.length).toBeGreaterThan(0);
      expect(tc.headers.length).toBeGreaterThanOrEqual(2);
      expect(tc.rows.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('generates rich unique flashcards across all Decision Tables with valid cues', () => {
    const cards = buildDecisionFlashcards(allTables);
    expect(cards.length).toBeGreaterThanOrEqual(220);

    const ids = new Set<string>();
    for (const card of cards) {
      expect(ids.has(card.id), `Duplicate flashcard id: ${card.id}`).toBe(false);
      ids.add(card.id);
      expect(card.keyValue.length).toBeGreaterThan(0);
      expect(card.details.length).toBeGreaterThanOrEqual(1);
      expect(card.cueHeader.length).toBeGreaterThan(0);
      expect(card.cueValue.length).toBeGreaterThan(0);
    }

    // All 5 modules have substantial flashcard coverage
    for (const modId of ['m1', 'm2', 'm3', 'm4', 'm5']) {
      const modCards = cards.filter((c) => c.moduleId === modId);
      expect(modCards.length, `Too few flashcards for ${modId}`).toBeGreaterThanOrEqual(20);
    }
  });

  it('flattens all 106 curated scenarios cleanly into unified Scenario MCQs', () => {
    const scenarioQs = buildScenarioDrillQuestions(allTables);
    expect(scenarioQs.length).toBeGreaterThanOrEqual(106);

    const ids = new Set<string>();
    for (const q of scenarioQs) {
      expect(ids.has(q.id), `Duplicate scenario quiz id: ${q.id}`).toBe(false);
      ids.add(q.id);
      expect(q.kind).toBe('scenario');
      expect(q.choices.length).toBeGreaterThanOrEqual(3);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(q.choices.length);
      expect(q.explanation.length).toBeGreaterThan(15);
    }
  });

  it('generates balanced, non-duplicate Reverse & Forward Matrix MCQs from multi-row tables', () => {
    for (const direction of ['reverse', 'forward'] as const) {
      const qs = buildMatrixDrillQuestions(allTables, direction);
      expect(qs.length, `Too few ${direction} matrix questions`).toBeGreaterThanOrEqual(200);

      const ids = new Set<string>();
      const answerPosCounts: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0 };

      for (const q of qs) {
        expect(ids.has(q.id), `Duplicate matrix quiz id: ${q.id}`).toBe(false);
        ids.add(q.id);
        expect(q.choices.length).toBeGreaterThanOrEqual(3);
        expect(q.choices.length).toBeLessThanOrEqual(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.choices.length);

        // No duplicate options in any question
        const normalizedChoices = new Set(q.choices.map((c) => c.trim().toLowerCase()));
        expect(normalizedChoices.size, `Duplicate choices on ${q.id}`).toBe(q.choices.length);

        answerPosCounts[q.correctIndex] = (answerPosCounts[q.correctIndex] ?? 0) + 1;
      }

      // Verify deterministic shuffle distributes correct answers evenly (no position > 40%)
      const maxShare = Math.max(...Object.values(answerPosCounts)) / qs.length;
      expect(maxShare, `Answer bias detected in ${direction}: ${JSON.stringify(answerPosCounts)}`).toBeLessThanOrEqual(0.4);
    }
  });

  it('generates unambiguous Arrange & Match rounds across all 53 Decision Tables with selectable columns', () => {
    const rounds = buildMatchRounds(allTables);
    expect(rounds.length).toBe(allTables.length);

    for (const r of rounds) {
      expect(r.pairs.length).toBeGreaterThanOrEqual(2);
      expect(r.availableColumns.length).toBeGreaterThanOrEqual(1);
      const keys = new Set(r.pairs.map((p) => p.keyText.toLowerCase()));
      const defs = new Set(r.pairs.map((p) => p.definitionText.toLowerCase()));
      expect(keys.size).toBe(r.pairs.length);
      expect(defs.size).toBe(r.pairs.length);

      // Verify switching to another available column also produces a valid round
      if (r.availableColumns.length > 1) {
        const tbl = allTables.find((t) => t.id === r.tableId)!;
        const altCol = r.availableColumns.find((c) => c.index !== r.columnIndex)!;
        const altRound = buildMatchRoundForTable(tbl, altCol.index);
        expect(altRound).not.toBeNull();
        expect(altRound!.columnIndex).toBe(altCol.index);
      }
    }
  });

  it('skips 1-row and 2-row tables cleanly without generating broken MCQs', () => {
    const tinyTable: ReferenceTableEntry = {
      id: 'tiny-test',
      moduleId: 'm1',
      moduleTitle: 'Test',
      screenId: 'm1-s01',
      screenTitle: 'Test',
      topicCluster: 'Test',
      title: 'Tiny Table',
      headers: ['A', 'B'],
      rows: [
        ['One', 'First'],
        ['Two', 'Second'],
      ],
    };
    expect(buildMatrixDrillQuestions([tinyTable], 'reverse')).toHaveLength(0);
    expect(buildMatrixDrillQuestions([tinyTable], 'forward')).toHaveLength(0);
    expect(buildDecisionFlashcards([tinyTable])).toHaveLength(2);
  });
});
