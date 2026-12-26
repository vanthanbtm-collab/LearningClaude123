import { describe, expect, it } from 'vitest';
import curriculumRaw from '../../data/generated/curriculum.json';
import { SUPPLEMENTAL_DECISION_TABLES } from '../../data/decision-tables';
import { ALL_LABS } from '../../data/labs';
import { LAB_SOLUTIONS } from '../../data/labs/solutions';
import { ALL_QUIZZES } from '../../data/quizzes';
import { evaluatePermission, extractSettingsHierarchy } from '../../engine/permissions';
import type { CurriculumData } from '../../types/curriculum';
import {
  buildDiagnosticStudyPlan,
  computeScaledScore,
  evaluateExamSummary,
  inferCcdvfDomain,
  pickCcdvfBlueprintExam,
  pickModuleDiagnosticQuestions,
  pickSmartSprintQuestions,
  validateJsonSyntax,
} from '../practice';
import {
  C1098_FLASHCARDS,
  C1098_RECAP_TABLES,
  C1098_TRAP_DRILLS,
  CCDVF_DOMAINS,
  CCDVF_EXAM_SPEC,
} from '../../data/c1098-blueprint';

const curriculum = curriculumRaw as CurriculumData;

describe('Practice Helpers, Diagnostic & Live Lab Verifier Safety', () => {
  it('evaluates exam scores and exact duration cleanly for both 25m and 90m exams', () => {
    const qs = ALL_QUIZZES.slice(0, 4);
    const results = { [qs[0].id]: true, [qs[1].id]: false, [qs[2].id]: true, [qs[3].id]: true };
    const summary = evaluateExamSummary(qs, results, 25 * 60, 20 * 60);
    expect(summary.total).toBe(4);
    expect(summary.correct).toBe(3);
    expect(summary.scorePercent).toBe(75);
    expect(summary.durationSec).toBe(5 * 60);
    expect(summary.missedQuestionIds).toEqual([qs[1].id]);
  });

  it('prioritizes weak/flagged questions before unanswered in Quick 10-Q Sprint', () => {
    const m1Qs = ALL_QUIZZES.filter((q) => q.moduleId === 'm1');
    const flaggedQ = m1Qs[0];
    const missedQ = m1Qs[1];
    const masteredQ = m1Qs[2];
    const picked = pickSmartSprintQuestions(
      m1Qs,
      {
        [flaggedQ.id]: { attempts: 2, correctCount: 2, consecutiveCorrect: 2, lastAnsweredAt: '', flagged: true },
        [missedQ.id]: { attempts: 1, correctCount: 0, consecutiveCorrect: 0, lastAnsweredAt: '', flagged: false },
        [masteredQ.id]: { attempts: 3, correctCount: 3, consecutiveCorrect: 3, lastAnsweredAt: '', flagged: false },
      },
      5,
      'm1'
    );
    expect(picked).toHaveLength(5);
    const firstTwo = new Set([picked[0].id, picked[1].id]);
    expect(firstTwo.has(flaggedQ.id)).toBe(true);
    expect(firstTwo.has(missedQ.id)).toBe(true);
  });

  it('builds a diverse 5-Q diagnostic and maps missed items to ordered module screens', () => {
    const m1 = curriculum.modules.find((m) => m.id === 'm1')!;
    const diag = pickModuleDiagnosticQuestions(ALL_QUIZZES, 'm1', 5);
    expect(diag).toHaveLength(5);
    expect(new Set(diag.map((q) => q.screenId)).size).toBeGreaterThanOrEqual(3);

    const results: Record<string, boolean> = {};
    diag.forEach((q, idx) => {
      results[q.id] = idx % 2 === 0;
    });

    const plan = buildDiagnosticStudyPlan(diag, results, m1);
    expect(plan.total).toBe(5);
    expect(plan.correct).toBe(3);
    expect(plan.scorePercent).toBe(60);
    expect(plan.recommendedScreens.length).toBeGreaterThanOrEqual(1);
  });

  it('validates JSON syntax safely for Studio live linter badge', () => {
    expect(validateJsonSyntax('{"a": 1}').valid).toBe(true);
    const bad = validateJsonSyntax('{"a": 1,}');
    expect(bad.valid).toBe(false);
    if (!bad.valid) {
      expect(bad.message.length).toBeGreaterThan(3);
    }
  });

  it('runs verify() safely across all 21 labs on baseline and broken JSON without throwing', () => {
    for (const lab of ALL_LABS) {
      const files: Record<string, string> = {};
      for (const f of lab.files) files[f.path] = f.content;

      const checks = lab.verify(files, {
        mode: lab.initialMode,
        model: lab.initialModel,
        effort: lab.initialEffort,
        commandsRun: [],
        blockedActionsCount: 0,
        compacted: false,
        evalRan: false,
      });
      expect(Array.isArray(checks), `${lab.id} baseline verify`).toBe(true);
      expect(checks.length, `${lab.id} check count`).toBeGreaterThan(0);

      // Corrupt any .json files and confirm verify() returns failed check rather than crashing
      const broken = { ...files };
      for (const key of Object.keys(broken)) {
        if (key.endsWith('.json')) broken[key] = '{ broken json ';
      }
      const brokenChecks = lab.verify(broken, {
        mode: lab.initialMode,
        model: lab.initialModel,
        effort: lab.initialEffort,
        commandsRun: [],
        blockedActionsCount: 0,
        compacted: false,
        evalRan: false,
      });
      expect(Array.isArray(brokenChecks), `${lab.id} broken JSON verify`).toBe(true);
    }
  });

  it('ensures every supplemental Decision Table has at least 2 valid interactive scenarios', () => {
    expect(SUPPLEMENTAL_DECISION_TABLES.length).toBeGreaterThanOrEqual(18);
    const seenIds = new Set<string>();
    let totalScenarios = 0;

    for (const tbl of SUPPLEMENTAL_DECISION_TABLES) {
      const scs = tbl.scenarios ?? [];
      expect(scs.length, `Table ${tbl.id} scenarios`).toBeGreaterThanOrEqual(2);
      for (const sc of scs) {
        totalScenarios += 1;
        expect(seenIds.has(sc.id), `Duplicate scenario id ${sc.id}`).toBe(false);
        seenIds.add(sc.id);
        expect(sc.choices.length).toBeGreaterThanOrEqual(3);
        expect(sc.correctIndex).toBeGreaterThanOrEqual(0);
        expect(sc.correctIndex).toBeLessThan(sc.choices.length);
        expect(sc.situation.trim().length).toBeGreaterThan(40);
        expect(sc.walkthrough.trim().length).toBeGreaterThan(30);
        expect(sc.examTrap.trim().length).toBeGreaterThan(20);
      }
    }
    expect(totalScenarios).toBeGreaterThanOrEqual(36);
  });

  it('verifies every single one of the 29 Worked Solutions passes 100% of its lab checks', () => {
    expect(ALL_LABS).toHaveLength(29);

    for (const lab of ALL_LABS) {
      const sol = LAB_SOLUTIONS[lab.id];
      expect(sol, `Missing LAB_SOLUTIONS entry for ${lab.id}`).toBeDefined();
      expect(sol.targetFiles.length, `${lab.id} targetFiles`).toBeGreaterThan(0);
      expect(sol.whatIsBroken.trim().length, `${lab.id} whatIsBroken`).toBeGreaterThan(25);
      expect(sol.steps.length, `${lab.id} steps`).toBeGreaterThanOrEqual(2);

      // Merge starter files + worked solution files
      const mergedFiles: Record<string, string> = {};
      for (const f of lab.files) mergedFiles[f.path] = f.content;
      for (const [path, content] of Object.entries(sol.files)) {
        mergedFiles[path] = content;
        if (path.endsWith('.json')) {
          expect(validateJsonSyntax(content).valid, `Invalid JSON in solution ${lab.id}:${path}`).toBe(true);
        }
      }

      const mode = sol.recommendedMode ?? lab.initialMode;
      const commandsRun = [...(sol.requiredCommands ?? [])];
      let blockedActionsCount = 0;
      const compacted = commandsRun.some((c) => c.startsWith('/compact'));
      const evalRan = commandsRun.some((c) => c.startsWith('/eval'));

      // If solution defines a verifyPrompt (e.g. L11, L18), simulate running it through permission/hook evaluator
      if (sol.verifyPrompt) {
        const sim = lab.simulatePrompt(sol.verifyPrompt, {
          files: mergedFiles,
          mode,
          model: lab.initialModel,
          effort: lab.initialEffort,
          sessionAllowRules: [],
        });
        const hierarchy = extractSettingsHierarchy(mergedFiles);
        for (const act of sim.proposedActions ?? []) {
          const dec = evaluatePermission(act, mode, hierarchy, [], mergedFiles);
          if (dec.decision === 'deny') blockedActionsCount += 1;
        }
      }

      const checks = lab.verify(mergedFiles, {
        mode,
        model: lab.initialModel,
        effort: lab.initialEffort,
        commandsRun,
        blockedActionsCount,
        compacted,
        evalRan,
      });

      const failedChecks = checks.filter((c) => !c.passed);
      expect(
        failedChecks,
        `Worked solution for ${lab.id} (${lab.code}) failed checks: ${failedChecks.map((c) => `${c.id}: ${c.detail}`).join(' | ')}`
      ).toHaveLength(0);
    }
  });

  it('builds a weighted 53-question CCDV-F blueprint mock and verifies scaled score + C1098 drills', () => {
    expect(ALL_LABS.length).toBe(29);
    expect(CCDVF_DOMAINS.reduce((acc, d) => acc + d.examItems, 0)).toBe(CCDVF_EXAM_SPEC.totalItems);

    const mockQs = pickCcdvfBlueprintExam(ALL_QUIZZES);
    expect(mockQs).toHaveLength(53);
    expect(new Set(mockQs.map((q) => q.id)).size).toBe(53);

    for (const dom of CCDVF_DOMAINS) {
      const domCount = mockQs.filter((q) => inferCcdvfDomain(q) === dom.id).length;
      expect(domCount, `Expected ${dom.examItems} items for ${dom.id}`).toBe(dom.examItems);
    }

    expect(computeScaledScore(0, 53)).toBe(300);
    expect(computeScaledScore(53, 53)).toBe(1000);
    expect(computeScaledScore(32, 53)).toBeGreaterThanOrEqual(720);
    expect(computeScaledScore(31, 53)).toBeLessThan(720);

    expect(C1098_TRAP_DRILLS.length).toBe(90);
    expect(C1098_FLASHCARDS.length).toBe(50);
    expect(C1098_RECAP_TABLES.length).toBe(8);
    for (const t of C1098_TRAP_DRILLS) {
      expect(t.bestAnswer.trim().length).toBeGreaterThan(5);
      expect(t.temptingAnswer.trim().length).toBeGreaterThan(5);
    }
    for (const f of C1098_FLASHCARDS) {
      expect(f.question.trim().length).toBeGreaterThan(5);
      expect(f.answer.trim().length).toBeGreaterThan(5);
    }
  });
});
