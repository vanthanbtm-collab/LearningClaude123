import type { DecisionCodeExample, ReferenceTableEntry } from '../types/curriculum';

export interface DecisionFlashcard {
  id: string;
  tableId: string;
  tableTitle: string;
  moduleId: string;
  moduleTitle: string;
  screenId: string;
  topicCluster: string;
  keyHeader: string;
  keyValue: string;
  details: { label: string; value: string }[];
  cueHeader: string;
  cueValue: string;
  examTip?: string;
  isSupplemental?: boolean;
}

export interface DecisionTableFlashcard {
  id: string;
  tableId: string;
  tableTitle: string;
  moduleId: string;
  moduleTitle: string;
  screenId: string;
  topicCluster: string;
  headers: string[];
  rows: string[][];
  rowKeys: string[];
  examTip?: string;
  codeExample?: DecisionCodeExample;
  isSupplemental?: boolean;
}

export type DecisionDrillKind = 'scenario' | 'matrix-reverse' | 'matrix-forward';

export interface DecisionDrillQuestion {
  id: string;
  kind: DecisionDrillKind;
  tableId: string;
  tableTitle: string;
  moduleId: string;
  screenId: string;
  topicCluster: string;
  promptTitle: string;
  contextText: string;
  question: string;
  choices: string[];
  correctIndex: number;
  answerLabel: string;
  explanation: string;
  examTrap?: string;
  isSupplemental?: boolean;
}

const CUE_PRIORITY_PATTERNS: RegExp[] = [
  /best fit|when to choose|when to use|trigger|situation|when it fires|what problem|what it isolates|deciding constraint|what it signals/i,
  /correct|engineering fix|required|handler|control|pattern|choice|enforced|how it works|what it defines|meaning|best/i,
];

const TRAP_HEADER_PATTERN = /trap|mistake|failure|anti-pattern|watch-out|cannot catch|blocker|tempting|unreliable|what you lose/i;

export function stableHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function deterministicShuffle<T>(items: T[], seed: string): T[] {
  const arr = [...items];
  let state = stableHash(seed) || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function cleanCell(raw: string | undefined): string {
  return (raw ?? '').trim();
}

function pickCueColumnIndex(headers: string[], row: string[]): number {
  if (headers.length <= 1) return -1;

  for (const pat of CUE_PRIORITY_PATTERNS) {
    for (let c = 1; c < headers.length; c++) {
      if (pat.test(headers[c]) && cleanCell(row[c]).length > 0) {
        return c;
      }
    }
  }

  for (let c = 1; c < headers.length; c++) {
    if (cleanCell(row[c]).length > 0) return c;
  }
  return -1;
}

function extractTrapHint(headers: string[], row: string[]): string | undefined {
  for (let c = 1; c < headers.length; c++) {
    if (TRAP_HEADER_PATTERN.test(headers[c])) {
      const val = cleanCell(row[c]);
      if (val.length > 0) {
        return `${headers[c]}: ${val}`;
      }
    }
  }
  return undefined;
}

function buildRowExplanation(
  headers: string[],
  row: string[],
  examTip?: string
): string {
  const parts: string[] = [];
  for (let c = 0; c < headers.length; c++) {
    const val = cleanCell(row[c]);
    if (!val) continue;
    const header = cleanCell(headers[c]) || `Column ${c + 1}`;
    parts.push(`${header}: ${val}`);
  }
  const summary = parts.join(' · ');
  return examTip ? `${summary} — Exam Rule: ${examTip}` : summary;
}

export interface DecisionMatchPair {
  id: string;
  keyText: string;
  definitionText: string;
}

export interface DecisionMatchRound {
  tableId: string;
  tableTitle: string;
  moduleId: string;
  screenId: string;
  topicCluster: string;
  keyHeader: string;
  definitionHeader: string;
  columnIndex: number;
  availableColumns: { index: number; header: string }[];
  pairs: DecisionMatchPair[];
  examTip?: string;
}

/**
 * Builds an Arrange & Match game round for a single Decision Table against a chosen definition column.
 * Guarantees unique non-empty keys and unique non-empty definitions so every pair is unambiguous.
 */
export function buildMatchRoundForTable(
  table: ReferenceTableEntry,
  preferredColIndex?: number
): DecisionMatchRound | null {
  if (table.rows.length < 2 || table.headers.length < 2) return null;

  const availableColumns: { index: number; header: string }[] = [];
  for (let c = 1; c < table.headers.length; c++) {
    const distinctDefs = new Set(
      table.rows.map((r) => cleanCell(r[c]).toLowerCase()).filter((v) => v.length > 0)
    );
    if (distinctDefs.size >= 2) {
      availableColumns.push({
        index: c,
        header: cleanCell(table.headers[c]) || `Column ${c + 1}`,
      });
    }
  }
  if (availableColumns.length === 0) return null;

  // Choose preferred column if valid, else prioritize the cue column
  let chosenCol = availableColumns[0].index;
  if (
    preferredColIndex !== undefined &&
    availableColumns.some((col) => col.index === preferredColIndex)
  ) {
    chosenCol = preferredColIndex;
  } else {
    const cueCol = pickCueColumnIndex(table.headers, table.rows[0]);
    if (availableColumns.some((col) => col.index === cueCol)) {
      chosenCol = cueCol;
    }
  }

  const seenKeys = new Set<string>();
  const seenDefs = new Set<string>();
  const pairs: DecisionMatchPair[] = [];

  for (let rIdx = 0; rIdx < table.rows.length; rIdx++) {
    const keyText = cleanCell(table.rows[rIdx][0]);
    const definitionText = cleanCell(table.rows[rIdx][chosenCol]);
    if (!keyText || !definitionText) continue;
    const normK = keyText.toLowerCase();
    const normD = definitionText.toLowerCase();
    if (seenKeys.has(normK) || seenDefs.has(normD)) continue;
    seenKeys.add(normK);
    seenDefs.add(normD);
    pairs.push({
      id: `${table.id}-c${chosenCol}-r${rIdx}`,
      keyText,
      definitionText,
    });
  }

  if (pairs.length < 2) return null;

  return {
    tableId: table.id,
    tableTitle: table.title,
    moduleId: table.moduleId,
    screenId: table.screenId,
    topicCluster: table.topicCluster,
    keyHeader: cleanCell(table.headers[0]) || 'Item',
    definitionHeader: cleanCell(table.headers[chosenCol]) || 'Definition',
    columnIndex: chosenCol,
    availableColumns,
    pairs,
    examTip: table.examTip,
  };
}

/**
 * Generates Arrange & Match rounds across all playable Decision Tables.
 */
export function buildMatchRounds(tables: ReferenceTableEntry[]): DecisionMatchRound[] {
  const rounds: DecisionMatchRound[] = [];
  for (const tbl of tables) {
    const round = buildMatchRoundForTable(tbl);
    if (round) rounds.push(round);
  }
  return rounds;
}

/**
 * Generates 1 Whole-Table Flashcard per Decision Table:
 * Front = Table title, topic, column headers & optional row-key hints;
 * Back = Full Decision Table content + Exam Rule.
 */
export function buildWholeTableFlashcards(tables: ReferenceTableEntry[]): DecisionTableFlashcard[] {
  return tables
    .filter((tbl) => tbl.rows.length > 0 && tbl.headers.length > 0)
    .map((tbl) => ({
      id: `tblfc-${tbl.id}`,
      tableId: tbl.id,
      tableTitle: tbl.title,
      moduleId: tbl.moduleId,
      moduleTitle: tbl.moduleTitle,
      screenId: tbl.screenId,
      topicCluster: tbl.topicCluster,
      headers: tbl.headers,
      rows: tbl.rows,
      rowKeys: tbl.rows.map((r) => cleanCell(r[0])).filter((k) => k.length > 0),
      examTip: tbl.examTip,
      codeExample: tbl.codeExample,
      isSupplemental: tbl.isSupplemental,
    }));
}

/**
 * Generates active-recall flashcards from every valid row across the provided Decision Tables.
 */
export function buildDecisionFlashcards(tables: ReferenceTableEntry[]): DecisionFlashcard[] {
  const cards: DecisionFlashcard[] = [];

  for (const tbl of tables) {
    const keyHeader = cleanCell(tbl.headers[0]) || 'Item';
    for (let rIdx = 0; rIdx < tbl.rows.length; rIdx++) {
      const row = tbl.rows[rIdx];
      const keyValue = cleanCell(row[0]);
      if (!keyValue) continue;

      const details: { label: string; value: string }[] = [];
      for (let c = 1; c < tbl.headers.length; c++) {
        const value = cleanCell(row[c]);
        if (!value) continue;
        details.push({
          label: cleanCell(tbl.headers[c]) || `Detail ${c}`,
          value,
        });
      }
      if (details.length === 0) continue;

      const cueCol = pickCueColumnIndex(tbl.headers, row);
      const cueHeader = cueCol >= 1 ? cleanCell(tbl.headers[cueCol]) || details[0].label : details[0].label;
      const cueValue = cueCol >= 1 ? cleanCell(row[cueCol]) || details[0].value : details[0].value;

      cards.push({
        id: `fc-${tbl.id}-r${rIdx}`,
        tableId: tbl.id,
        tableTitle: tbl.title,
        moduleId: tbl.moduleId,
        moduleTitle: tbl.moduleTitle,
        screenId: tbl.screenId,
        topicCluster: tbl.topicCluster,
        keyHeader,
        keyValue,
        details,
        cueHeader,
        cueValue,
        examTip: tbl.examTip,
        isSupplemental: tbl.isSupplemental,
      });
    }
  }

  return cards;
}

/**
 * Flattens all curated real-world scenarios attached to Decision Tables into unified quiz items.
 */
export function buildScenarioDrillQuestions(tables: ReferenceTableEntry[]): DecisionDrillQuestion[] {
  const questions: DecisionDrillQuestion[] = [];

  for (const tbl of tables) {
    const scenarios = tbl.scenarios ?? [];
    for (const sc of scenarios) {
      questions.push({
        id: `scq-${sc.id}`,
        kind: 'scenario',
        tableId: tbl.id,
        tableTitle: tbl.title,
        moduleId: tbl.moduleId,
        screenId: tbl.screenId,
        topicCluster: tbl.topicCluster,
        promptTitle: sc.title,
        contextText: sc.situation,
        question: sc.question,
        choices: sc.choices,
        correctIndex: sc.correctIndex,
        answerLabel: sc.decision,
        explanation: sc.walkthrough,
        examTrap: sc.examTrap,
        isSupplemental: tbl.isSupplemental,
      });
    }
  }

  return questions;
}

/**
 * Generates deterministic 3-to-4-option multiple-choice drills directly from multi-row Decision Tables
 * using sibling rows in the SAME table as realistic distractors.
 */
export function buildMatrixDrillQuestions(
  tables: ReferenceTableEntry[],
  direction: 'reverse' | 'forward' = 'reverse'
): DecisionDrillQuestion[] {
  const questions: DecisionDrillQuestion[] = [];

  for (const tbl of tables) {
    if (tbl.rows.length < 3 || tbl.headers.length < 2) continue;
    const keyHeader = cleanCell(tbl.headers[0]) || 'Option';

    if (direction === 'reverse') {
      // Distinct keys across table (needed to build >= 3 non-duplicate answer choices)
      const allKeys = Array.from(
        new Set(tbl.rows.map((r) => cleanCell(r[0])).filter((v) => v.length > 0))
      );
      if (allKeys.length < 3) continue;

      // Track cue uniqueness so two different keys don't share the exact same prompt cue
      const cueCounts = new Map<string, number>();
      const rowCues = tbl.rows.map((row) => {
        const cueCol = pickCueColumnIndex(tbl.headers, row);
        const cueVal = cueCol >= 1 ? cleanCell(row[cueCol]) : '';
        if (cueVal) {
          const norm = `${cueCol}::${cueVal.toLowerCase()}`;
          cueCounts.set(norm, (cueCounts.get(norm) ?? 0) + 1);
        }
        return { cueCol, cueVal };
      });

      for (let rIdx = 0; rIdx < tbl.rows.length; rIdx++) {
        const row = tbl.rows[rIdx];
        const correctKey = cleanCell(row[0]);
        const { cueCol, cueVal } = rowCues[rIdx];
        if (!correctKey || cueCol < 1 || !cueVal) continue;

        const norm = `${cueCol}::${cueVal.toLowerCase()}`;
        if ((cueCounts.get(norm) ?? 0) > 1) continue;

        const qId = `mx-rev-${tbl.id}-r${rIdx}`;
        const distractors = deterministicShuffle(
          allKeys.filter((k) => k.toLowerCase() !== correctKey.toLowerCase()),
          `${qId}-dist`
        ).slice(0, 3);
        if (distractors.length < 2) continue;

        const choices = deterministicShuffle([correctKey, ...distractors], `${qId}-opts`);
        const correctIndex = choices.indexOf(correctKey);
        const cueHeader = cleanCell(tbl.headers[cueCol]) || 'Rule';

        questions.push({
          id: qId,
          kind: 'matrix-reverse',
          tableId: tbl.id,
          tableTitle: tbl.title,
          moduleId: tbl.moduleId,
          screenId: tbl.screenId,
          topicCluster: tbl.topicCluster,
          promptTitle: `${tbl.title}`,
          contextText: `${cueHeader}: ${cueVal}`,
          question: `Which "${keyHeader}" from this decision table matches the criterion above?`,
          choices,
          correctIndex,
          answerLabel: correctKey,
          explanation: buildRowExplanation(tbl.headers, row, tbl.examTip),
          examTrap: extractTrapHint(tbl.headers, row) ?? tbl.examTip,
          isSupplemental: tbl.isSupplemental,
        });
      }
    } else {
      // Forward recall: given Key (col 0), pick the matching value from a qualifying column 1..N-1
      const candidateCols: number[] = [];
      for (let c = 1; c < tbl.headers.length; c++) {
        const distinctVals = new Set(
          tbl.rows.map((r) => cleanCell(r[c]).toLowerCase()).filter((v) => v.length > 0)
        );
        if (distinctVals.size >= 3) {
          candidateCols.push(c);
        }
      }
      if (candidateCols.length === 0) continue;

      for (let rIdx = 0; rIdx < tbl.rows.length; rIdx++) {
        const row = tbl.rows[rIdx];
        const keyVal = cleanCell(row[0]);
        if (!keyVal) continue;

        // Rotate across candidate columns deterministically per row for variety
        const targetCol = candidateCols[rIdx % candidateCols.length];
        const correctVal = cleanCell(row[targetCol]);
        if (!correctVal) continue;

        const distinctPool = Array.from(
          new Set(
            tbl.rows
              .map((r) => cleanCell(r[targetCol]))
              .filter((v) => v.length > 0 && v.toLowerCase() !== correctVal.toLowerCase())
          )
        );
        if (distinctPool.length < 2) continue;

        const qId = `mx-fwd-${tbl.id}-r${rIdx}-c${targetCol}`;
        const distractors = deterministicShuffle(distinctPool, `${qId}-dist`).slice(0, 3);
        const choices = deterministicShuffle([correctVal, ...distractors], `${qId}-opts`);
        const correctIndex = choices.indexOf(correctVal);
        const targetHeader = cleanCell(tbl.headers[targetCol]) || 'Rule';

        questions.push({
          id: qId,
          kind: 'matrix-forward',
          tableId: tbl.id,
          tableTitle: tbl.title,
          moduleId: tbl.moduleId,
          screenId: tbl.screenId,
          topicCluster: tbl.topicCluster,
          promptTitle: `${tbl.title}`,
          contextText: `${keyHeader}: ${keyVal}`,
          question: `What is the matching "${targetHeader}" for this row in the decision table?`,
          choices,
          correctIndex,
          answerLabel: correctVal,
          explanation: buildRowExplanation(tbl.headers, row, tbl.examTip),
          examTrap: extractTrapHint(tbl.headers, row) ?? tbl.examTip,
          isSupplemental: tbl.isSupplemental,
        });
      }
    }
  }

  return questions;
}
