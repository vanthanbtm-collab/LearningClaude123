// Auto-extracted from C1098 Claude Certified Developer - Foundations (CCDV-F) Exam Prep v1.3
// Source attribution: Tertiary Infotech Academy Pte Ltd (public learner courseware)
import type { ReferenceTableEntry } from '../types/curriculum';
import type { CcdvfDomainId } from '../types/quiz';

export interface CcdvfDomainSpec {
  id: CcdvfDomainId;
  number: number;
  name: string;
  weightPercent: number;
  examItems: number;
  subtitle: string;
  learningOutcome: string;
  moduleIds: string[];
}

export interface C1098TrapDrill {
  id: string;
  domainId: CcdvfDomainId;
  domainName: string;
  skill: string;
  kind: 'recap' | 'skill-trap';
  situation: string;
  bestAnswer: string;
  temptingAnswer: string;
  whyTrapFails: string;
  moduleId: string;
  screenId: string;
}

export interface C1098Flashcard {
  id: string;
  domainId: CcdvfDomainId;
  domainName: string;
  skill: string;
  question: string;
  answer: string;
  moduleId: string;
  screenId: string;
}

export const CCDVF_EXAM_SPEC = {
  totalItems: 53,
  durationMinutes: 120,
  scaledMin: 300,
  scaledMax: 1000,
  scaledPassMark: 720,
  guideVersion: 'v1.0 (C1098 v1.3)',
} as const;

export const CCDVF_DOMAINS: CcdvfDomainSpec[] = [
  {
    "id": "D1",
    "number": 1,
    "name": "Agents and Workflows",
    "weightPercent": 14.7,
    "examItems": 8,
    "subtitle": "Workflow or agent, the loop every agent runs on, and the patterns and frameworks built around it.",
    "learningOutcome": "Choose between a workflow and an agent, build a Claude agent loop with deterministic hooks, and apply subagent, memory and framework patterns.",
    "moduleIds": [
      "m2",
      "m3"
    ]
  },
  {
    "id": "D2",
    "number": 2,
    "name": "Applications and Integration",
    "weightPercent": 33.1,
    "examItems": 17,
    "subtitle": "From a business brief to a running Claude app: API mechanics, engineering basics, design and configuration.",
    "learningOutcome": "Turn requirements into Claude designs, use the Messages and Batches APIs correctly, and build, configure and release Claude apps safely.",
    "moduleIds": [
      "m1",
      "m2",
      "m4",
      "m5"
    ]
  },
  {
    "id": "D3",
    "number": 3,
    "name": "Claude Code",
    "weightPercent": 3.1,
    "examItems": 2,
    "subtitle": "What each Claude Code component is for, which file wins, and how to run it headless from a script or CI.",
    "learningOutcome": "Configure Claude Code with CLAUDE.md, rules, skills, subagents and settings.json, and run it headless with JSON output and resumable sessions.",
    "moduleIds": [
      "m3"
    ]
  },
  {
    "id": "D4",
    "number": 4,
    "name": "Eval, Testing, and Debugging",
    "weightPercent": 2.6,
    "examItems": 2,
    "subtitle": "Name the failure, pick a recovery that can work, read the trace, and find the layer that broke.",
    "learningOutcome": "Identify Claude API errors and stop reasons, choose a recovery for each, and use traces to separate integration faults from model-output faults.",
    "moduleIds": [
      "m4"
    ]
  },
  {
    "id": "D5",
    "number": 5,
    "name": "Model Selection and Optimization",
    "weightPercent": 16.8,
    "examItems": 9,
    "subtitle": "How the model writes tokens, the options you set, what the SDK wraps, which tier to pick, and what it costs.",
    "learningOutcome": "Explain tokens, sampling and thinking options, integrate through the SDK, choose a model tier by measurement, and cut cost with caching and batches.",
    "moduleIds": [
      "m1",
      "m2",
      "m4"
    ]
  },
  {
    "id": "D6",
    "number": 6,
    "name": "Prompt and Context Engineering",
    "weightPercent": 11.0,
    "examItems": 6,
    "subtitle": "A clear prompt in the right place, a lean context window, and output you check before you act on it.",
    "learningOutcome": "Write and iterate prompts against a labelled set, keep context lean with pruning and compaction, and validate structured output before use.",
    "moduleIds": [
      "m1",
      "m2"
    ]
  },
  {
    "id": "D7",
    "number": 7,
    "name": "Security and Safety",
    "weightPercent": 8.1,
    "examItems": 4,
    "subtitle": "The model is not a security boundary: treat input as data, enforce rules in code, keep keys away from agents.",
    "learningOutcome": "Mitigate prompt injection and PII leaks, layer guardrails with least privilege, block destructive actions with hooks, and manage keys per environment.",
    "moduleIds": [
      "m3",
      "m4"
    ]
  },
  {
    "id": "D8",
    "number": 8,
    "name": "Tools and MCPs",
    "weightPercent": 10.6,
    "examItems": 5,
    "subtitle": "How one tool call works, how MCP packages tools for many apps, and how to pick the right way to extend Claude.",
    "learningOutcome": "Write tools Claude uses well, with errors and approvals handled in the harness; build an MCP server; choose between tools, Skills and MCP.",
    "moduleIds": [
      "m2",
      "m3"
    ]
  }
];

export const C1098_TRAP_DRILLS: C1098TrapDrill[] = [
  {
    "id": "trap-d1-recap-1",
    "domainId": "D1",
    "domainName": "Agents and Workflows",
    "skill": "D1 Exam Recap",
    "kind": "recap",
    "situation": "A fixed, auditable process with known steps",
    "bestAnswer": "A workflow: chain, route or parallelise",
    "temptingAnswer": "An autonomous agent because it sounds more capable",
    "whyTrapFails": "On the CCDV-F exam, \"An autonomous agent because it sounds more capable\" is a classic distractor. Prefer: A workflow: chain, route or parallelise.",
    "moduleId": "m2",
    "screenId": "m2-s16"
  },
  {
    "id": "trap-d1-recap-2",
    "domainId": "D1",
    "domainName": "Agents and Workflows",
    "skill": "D1 Exam Recap",
    "kind": "recap",
    "situation": "A path that depends on what the agent finds",
    "bestAnswer": "An agent loop driven by stop_reason",
    "temptingAnswer": "A hard-coded decision tree that keeps breaking",
    "whyTrapFails": "On the CCDV-F exam, \"A hard-coded decision tree that keeps breaking\" is a classic distractor. Prefer: An agent loop driven by stop_reason.",
    "moduleId": "m2",
    "screenId": "m2-s16"
  },
  {
    "id": "trap-d1-recap-3",
    "domainId": "D1",
    "domainName": "Agents and Workflows",
    "skill": "D1 Exam Recap",
    "kind": "recap",
    "situation": "A business rule with money attached",
    "bestAnswer": "A PreToolUse hook or gate that denies in code",
    "temptingAnswer": "A firmer sentence in the system prompt",
    "whyTrapFails": "On the CCDV-F exam, \"A firmer sentence in the system prompt\" is a classic distractor. Prefer: A PreToolUse hook or gate that denies in code.",
    "moduleId": "m2",
    "screenId": "m2-s16"
  },
  {
    "id": "trap-d1-recap-4",
    "domainId": "D1",
    "domainName": "Agents and Workflows",
    "skill": "D1 Exam Recap",
    "kind": "recap",
    "situation": "Tool data must never leave your network",
    "bestAnswer": "Agent SDK or your own loop, on your infrastructure",
    "temptingAnswer": "A self-hosted Managed Agents sandbox",
    "whyTrapFails": "On the CCDV-F exam, \"A self-hosted Managed Agents sandbox\" is a classic distractor. Prefer: Agent SDK or your own loop, on your infrastructure.",
    "moduleId": "m2",
    "screenId": "m2-s16"
  },
  {
    "id": "trap-d1-recap-5",
    "domainId": "D1",
    "domainName": "Agents and Workflows",
    "skill": "D1 Exam Recap",
    "kind": "recap",
    "situation": "A noisy search floods the main context",
    "bestAnswer": "A subagent that returns only findings",
    "temptingAnswer": "A bigger context window",
    "whyTrapFails": "On the CCDV-F exam, \"A bigger context window\" is a classic distractor. Prefer: A subagent that returns only findings.",
    "moduleId": "m2",
    "screenId": "m2-s16"
  },
  {
    "id": "trap-d1-sk-1_1-1",
    "domainId": "D1",
    "domainName": "Agents and Workflows",
    "skill": "1.1 Agent Architecture",
    "kind": "skill-trap",
    "situation": "Skill 1.1 Agent Architecture: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "The steps are known and auditors need the order. Pick the workflow.",
    "temptingAnswer": "Use an autonomous agent for an invoice pipeline that always extracts, validates and posts.",
    "whyTrapFails": "The steps are known and auditors need the order. Pick the workflow.",
    "moduleId": "m2",
    "screenId": "m2-s16"
  },
  {
    "id": "trap-d1-sk-1_1-2",
    "domainId": "D1",
    "domainName": "Agents and Workflows",
    "skill": "1.1 Agent Architecture",
    "kind": "skill-trap",
    "situation": "Skill 1.1 Agent Architecture: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Subagents isolate context and permissions. They don't raise quality on tightly linked steps, where handoffs lose detail.",
    "temptingAnswer": "Add subagents to make answers more accurate.",
    "whyTrapFails": "Subagents isolate context and permissions. They don't raise quality on tightly linked steps, where handoffs lose detail.",
    "moduleId": "m2",
    "screenId": "m2-s16"
  },
  {
    "id": "trap-d1-sk-1_2-1",
    "domainId": "D1",
    "domainName": "Agents and Workflows",
    "skill": "1.2 Agent Construction with Claude",
    "kind": "skill-trap",
    "situation": "Skill 1.2 Agent Construction with Claude: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Text and counts are not completion signals. Stop when stop_reason is not tool_use.",
    "temptingAnswer": "Stop the loop when the reply text says 'done', or after N turns.",
    "whyTrapFails": "Text and counts are not completion signals. Stop when stop_reason is not tool_use.",
    "moduleId": "m2",
    "screenId": "m2-s16"
  },
  {
    "id": "trap-d1-sk-1_2-2",
    "domainId": "D1",
    "domainName": "Agents and Workflows",
    "skill": "1.2 Agent Construction with Claude",
    "kind": "skill-trap",
    "situation": "Skill 1.2 Agent Construction with Claude: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Tool results still flow through Anthropic. Use the Agent SDK or your own loop on your own infrastructure.",
    "temptingAnswer": "Use a self-hosted Managed Agents sandbox so data never leaves your network.",
    "whyTrapFails": "Tool results still flow through Anthropic. Use the Agent SDK or your own loop on your own infrastructure.",
    "moduleId": "m2",
    "screenId": "m2-s16"
  },
  {
    "id": "trap-d1-sk-1_3-1",
    "domainId": "D1",
    "domainName": "Agents and Workflows",
    "skill": "1.3 Agent Patterns and Frameworks",
    "kind": "skill-trap",
    "situation": "Skill 1.3 Agent Patterns and Frameworks: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Frameworks hide prompts and responses and may lag new features. Start with the API and add a framework when it earns its place.",
    "temptingAnswer": "Adopt a framework first so the team doesn't have to learn the API.",
    "whyTrapFails": "Frameworks hide prompts and responses and may lag new features. Start with the API and add a framework when it earns its place.",
    "moduleId": "m2",
    "screenId": "m2-s19"
  },
  {
    "id": "trap-d1-sk-1_3-2",
    "domainId": "D1",
    "domainName": "Agents and Workflows",
    "skill": "1.3 Agent Patterns and Frameworks",
    "kind": "skill-trap",
    "situation": "Skill 1.3 Agent Patterns and Frameworks: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Each session starts empty. Use memory files, CLAUDE.md or a memory store.",
    "temptingAnswer": "Rely on the context window to remember yesterday's session.",
    "whyTrapFails": "Each session starts empty. Use memory files, CLAUDE.md or a memory store.",
    "moduleId": "m2",
    "screenId": "m2-s19"
  },
  {
    "id": "trap-d2-recap-1",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "D2 Exam Recap",
    "kind": "recap",
    "situation": "AWS billing, US-only inference and a nightly batch",
    "bestAnswer": "Claude Platform on AWS: Batches and inference_geo",
    "temptingAnswer": "Amazon Bedrock, because it bills through AWS",
    "whyTrapFails": "On the CCDV-F exam, \"Amazon Bedrock, because it bills through AWS\" is a classic distractor. Prefer: Claude Platform on AWS: Batches and inference_geo.",
    "moduleId": "m5",
    "screenId": "m5-s07c"
  },
  {
    "id": "trap-d2-recap-2",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "D2 Exam Recap",
    "kind": "recap",
    "situation": "Overnight tagging nobody waits for",
    "bestAnswer": "Message Batches, results stored by custom_id",
    "temptingAnswer": "Parallel realtime calls, results zipped by position",
    "whyTrapFails": "On the CCDV-F exam, \"Parallel realtime calls, results zipped by position\" is a classic distractor. Prefer: Message Batches, results stored by custom_id.",
    "moduleId": "m5",
    "screenId": "m5-s07c"
  },
  {
    "id": "trap-d2-recap-3",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "D2 Exam Recap",
    "kind": "recap",
    "situation": "A refund POST timed out",
    "bestAnswer": "Retry with the same idempotency key",
    "temptingAnswer": "Retry blindly, or never retry anything",
    "whyTrapFails": "On the CCDV-F exam, \"Retry blindly, or never retry anything\" is a classic distractor. Prefer: Retry with the same idempotency key.",
    "moduleId": "m5",
    "screenId": "m5-s07c"
  },
  {
    "id": "trap-d2-recap-4",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "D2 Exam Recap",
    "kind": "recap",
    "situation": "Customer text reaches the prompt",
    "bestAnswer": "Tagged as untrusted data, a fresh session per ticket",
    "temptingAnswer": "Pasted into the system prompt or a shared session",
    "whyTrapFails": "On the CCDV-F exam, \"Pasted into the system prompt or a shared session\" is a classic distractor. Prefer: Tagged as untrusted data, a fresh session per ticket.",
    "moduleId": "m5",
    "screenId": "m5-s07c"
  },
  {
    "id": "trap-d2-recap-5",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "D2 Exam Recap",
    "kind": "recap",
    "situation": "A prompt or model change",
    "bestAnswer": "Version, eval, gate; pin and log both per call",
    "temptingAnswer": "Edit in place because the unit tests pass",
    "whyTrapFails": "On the CCDV-F exam, \"Edit in place because the unit tests pass\" is a classic distractor. Prefer: Version, eval, gate; pin and log both per call.",
    "moduleId": "m5",
    "screenId": "m5-s07c"
  },
  {
    "id": "trap-d2-sk-2_1-1",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.1 Understanding Requirements",
    "kind": "skill-trap",
    "situation": "Skill 2.1 Understanding Requirements: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Bedrock lacks Message Batches. Claude Platform on AWS offers AWS billing with the full Claude API.",
    "temptingAnswer": "Choose Bedrock for AWS billing, then plan the nightly job on the Batches API.",
    "whyTrapFails": "Bedrock lacks Message Batches. Claude Platform on AWS offers AWS billing with the full Claude API.",
    "moduleId": "m5",
    "screenId": "m5-s07a"
  },
  {
    "id": "trap-d2-sk-2_1-2",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.1 Understanding Requirements",
    "kind": "skill-trap",
    "situation": "Skill 2.1 Understanding Requirements: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Ask for numbers first, then test the cheapest model that meets them.",
    "temptingAnswer": "Accept 'fast and accurate' and start with the biggest model to be safe.",
    "whyTrapFails": "Ask for numbers first, then test the cheapest model that meets them.",
    "moduleId": "m5",
    "screenId": "m5-s07a"
  },
  {
    "id": "trap-d2-sk-2_2-1",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.2 Systems Life Cycle",
    "kind": "skill-trap",
    "situation": "Skill 2.2 Systems Life Cycle: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Mocked unit tests can't see answer quality. Run the eval set and gate on the result.",
    "temptingAnswer": "Ship the new prompt because all unit tests pass.",
    "whyTrapFails": "Mocked unit tests can't see answer quality. Run the eval set and gate on the result.",
    "moduleId": "m5",
    "screenId": "m5-s07c"
  },
  {
    "id": "trap-d2-sk-2_2-2",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.2 Systems Life Cycle",
    "kind": "skill-trap",
    "situation": "Skill 2.2 Systems Life Cycle: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Deprecated models still work. Plan the migration, run evals, switch before the retirement date.",
    "temptingAnswer": "A model is marked deprecated, so production must be switched today.",
    "whyTrapFails": "Deprecated models still work. Plan the migration, run evals, switch before the retirement date.",
    "moduleId": "m5",
    "screenId": "m5-s07c"
  },
  {
    "id": "trap-d2-sk-2_3-1",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.3 Claude API Mechanics",
    "kind": "skill-trap",
    "situation": "Skill 2.3 Claude API Mechanics: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Results come back in any order. Store each one under its custom_id.",
    "temptingAnswer": "Results from a batch are zipped with the input list in order.",
    "whyTrapFails": "Results come back in any order. Store each one under its custom_id.",
    "moduleId": "m2",
    "screenId": "m2-s10"
  },
  {
    "id": "trap-d2-sk-2_3-2",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.3 Claude API Mechanics",
    "kind": "skill-trap",
    "situation": "Skill 2.3 Claude API Mechanics: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "max_tokens, refusal and pause_turn all arrive as 200. Branch on stop_reason.",
    "temptingAnswer": "A response with HTTP 200 is a complete answer.",
    "whyTrapFails": "max_tokens, refusal and pause_turn all arrive as 200. Branch on stop_reason.",
    "moduleId": "m2",
    "screenId": "m2-s10"
  },
  {
    "id": "trap-d2-sk-2_4-1",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.4 Software Engineering Foundations",
    "kind": "skill-trap",
    "situation": "Skill 2.4 Software Engineering Foundations: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "The first attempt may have charged. Retry only with the same idempotency key, or check state first.",
    "temptingAnswer": "Retry a timed-out charge request until it succeeds.",
    "whyTrapFails": "The first attempt may have charged. Retry only with the same idempotency key, or check state first.",
    "moduleId": "m4",
    "screenId": "m4-s08"
  },
  {
    "id": "trap-d2-sk-2_4-2",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.4 Software Engineering Foundations",
    "kind": "skill-trap",
    "situation": "Skill 2.4 Software Engineering Foundations: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Use structured outputs and a real JSON parser, then validate the result.",
    "temptingAnswer": "Extract the JSON from Claude's reply with a regular expression.",
    "whyTrapFails": "Use structured outputs and a real JSON parser, then validate the result.",
    "moduleId": "m4",
    "screenId": "m4-s08"
  },
  {
    "id": "trap-d2-sk-2_5-1",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.5 Claude Application Design",
    "kind": "skill-trap",
    "situation": "Skill 2.5 Claude Application Design: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "That puts untrusted text in the most trusted place. Tag it as data in the user turn.",
    "temptingAnswer": "Paste the ticket text into the system prompt so Claude takes it seriously.",
    "whyTrapFails": "That puts untrusted text in the most trusted place. Tag it as data in the user turn.",
    "moduleId": "m2",
    "screenId": "m2-s16"
  },
  {
    "id": "trap-d2-sk-2_5-2",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.5 Claude Application Design",
    "kind": "skill-trap",
    "situation": "Skill 2.5 Claude Application Design: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Earlier customers' data reaches later requests, and every call costs more. Start fresh per ticket.",
    "temptingAnswer": "Keep one long session per agent's shift to save setup time.",
    "whyTrapFails": "Earlier customers' data reaches later requests, and every call costs more. Start fresh per ticket.",
    "moduleId": "m2",
    "screenId": "m2-s16"
  },
  {
    "id": "trap-d2-sk-2_6-1",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.6 Configuration Management",
    "kind": "skill-trap",
    "situation": "Skill 2.6 Configuration Management: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "CLAUDE.md is context. Use a deny rule in settings.json or a PreToolUse hook.",
    "temptingAnswer": "Put 'never run rm -rf' in CLAUDE.md to block it.",
    "whyTrapFails": "CLAUDE.md is context. Use a deny rule in settings.json or a PreToolUse hook.",
    "moduleId": "m5",
    "screenId": "m5-s08"
  },
  {
    "id": "trap-d2-sk-2_6-2",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.6 Configuration Management",
    "kind": "skill-trap",
    "situation": "Skill 2.6 Configuration Management: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Then no log can say which text produced which output. Bump the version and its hash.",
    "temptingAnswer": "Edit the live prompt file in place; the version number can wait.",
    "whyTrapFails": "Then no log can say which text produced which output. Bump the version and its hash.",
    "moduleId": "m5",
    "screenId": "m5-s08"
  },
  {
    "id": "trap-d3-recap-1",
    "domainId": "D3",
    "domainName": "Claude Code",
    "skill": "D3 Exam Recap",
    "kind": "recap",
    "situation": "A rule Claude must never break, such as reading a PII export",
    "bestAnswer": "A deny rule in .claude/settings.json, or a PreToolUse hook",
    "temptingAnswer": "A firm sentence in CLAUDE.md",
    "whyTrapFails": "On the CCDV-F exam, \"A firm sentence in CLAUDE.md\" is a classic distractor. Prefer: A deny rule in .claude/settings.json, or a PreToolUse hook.",
    "moduleId": "m3",
    "screenId": "m3-s02"
  },
  {
    "id": "trap-d3-recap-2",
    "domainId": "D3",
    "domainName": "Claude Code",
    "skill": "D3 Exam Recap",
    "kind": "recap",
    "situation": "Team deny and personal allow match the same action",
    "bestAnswer": "Denied: deny is checked first, from any level",
    "temptingAnswer": "Allowed, because settings.local.json outranks settings.json",
    "whyTrapFails": "On the CCDV-F exam, \"Allowed, because settings.local.json outranks settings.json\" is a classic distractor. Prefer: Denied: deny is checked first, from any level.",
    "moduleId": "m3",
    "screenId": "m3-s02"
  },
  {
    "id": "trap-d3-recap-3",
    "domainId": "D3",
    "domainName": "Claude Code",
    "skill": "D3 Exam Recap",
    "kind": "recap",
    "situation": "A checklist that runs only when someone types /name",
    "bestAnswer": "A skill with disable-model-invocation: true",
    "temptingAnswer": "A long section in CLAUDE.md",
    "whyTrapFails": "On the CCDV-F exam, \"A long section in CLAUDE.md\" is a classic distractor. Prefer: A skill with disable-model-invocation: true.",
    "moduleId": "m3",
    "screenId": "m3-s02"
  },
  {
    "id": "trap-d3-recap-4",
    "domainId": "D3",
    "domainName": "Claude Code",
    "skill": "D3 Exam Recap",
    "kind": "recap",
    "situation": "A CI job needs the answer, cost and a way to follow up",
    "bestAnswer": "claude -p --output-format json, then --resume <session_id>",
    "temptingAnswer": "Parse the default text output",
    "whyTrapFails": "On the CCDV-F exam, \"Parse the default text output\" is a classic distractor. Prefer: claude -p --output-format json, then --resume <session_id>.",
    "moduleId": "m3",
    "screenId": "m3-s02"
  },
  {
    "id": "trap-d3-recap-5",
    "domainId": "D3",
    "domainName": "Claude Code",
    "skill": "D3 Exam Recap",
    "kind": "recap",
    "situation": "Claude Code in CI on an untrusted repository",
    "bestAnswer": "claude --bare -p with explicit context and an API key",
    "temptingAnswer": "A plain claude -p that picks up the repo's hooks and MCP servers",
    "whyTrapFails": "On the CCDV-F exam, \"A plain claude -p that picks up the repo's hooks and MCP servers\" is a classic distractor. Prefer: claude --bare -p with explicit context and an API key.",
    "moduleId": "m3",
    "screenId": "m3-s02"
  },
  {
    "id": "trap-d3-sk-3_1-1",
    "domainId": "D3",
    "domainName": "Claude Code",
    "skill": "3.1 Claude Code Operation",
    "kind": "skill-trap",
    "situation": "Skill 3.1 Claude Code Operation: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "CLAUDE.md is guidance. Add Read(./path) to the deny list in .claude/settings.json, or a PreToolUse hook.",
    "temptingAnswer": "Put 'never read the customer export' in CLAUDE.md so Claude won't open it.",
    "whyTrapFails": "CLAUDE.md is guidance. Add Read(./path) to the deny list in .claude/settings.json, or a PreToolUse hook.",
    "moduleId": "m3",
    "screenId": "m3-s02"
  },
  {
    "id": "trap-d3-sk-3_1-2",
    "domainId": "D3",
    "domainName": "Claude Code",
    "skill": "3.1 Claude Code Operation",
    "kind": "skill-trap",
    "situation": "Skill 3.1 Claude Code Operation: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Precedence picks single values. Permission lists merge, and deny is checked first. The read is denied.",
    "temptingAnswer": "A personal allow in settings.local.json overrides the team's deny, because local outranks shared.",
    "whyTrapFails": "Precedence picks single values. Permission lists merge, and deny is checked first. The read is denied.",
    "moduleId": "m3",
    "screenId": "m3-s02"
  },
  {
    "id": "trap-d4-recap-1",
    "domainId": "D4",
    "domainName": "Eval, Testing, and Debugging",
    "skill": "D4 Exam Recap",
    "kind": "recap",
    "situation": "A 404 because of a typo in the model id",
    "bestAnswer": "Fail fast and fix the request",
    "temptingAnswer": "Retry with exponential backoff",
    "whyTrapFails": "On the CCDV-F exam, \"Retry with exponential backoff\" is a classic distractor. Prefer: Fail fast and fix the request.",
    "moduleId": "m4",
    "screenId": "m4-s05"
  },
  {
    "id": "trap-d4-recap-2",
    "domainId": "D4",
    "domainName": "Eval, Testing, and Debugging",
    "skill": "D4 Exam Recap",
    "kind": "recap",
    "situation": "Repeated 429s with no retry-after header",
    "bestAnswer": "Stop and check spend or usage limits",
    "temptingAnswer": "Keep retrying with longer waits",
    "whyTrapFails": "On the CCDV-F exam, \"Keep retrying with longer waits\" is a classic distractor. Prefer: Stop and check spend or usage limits.",
    "moduleId": "m4",
    "screenId": "m4-s05"
  },
  {
    "id": "trap-d4-recap-3",
    "domainId": "D4",
    "domainName": "Eval, Testing, and Debugging",
    "skill": "D4 Exam Recap",
    "kind": "recap",
    "situation": "Reply ends mid-sentence on HTTP 200",
    "bestAnswer": "Read stop_reason max_tokens; raise the budget or continue",
    "temptingAnswer": "Rewrite the prompt to be more concise",
    "whyTrapFails": "On the CCDV-F exam, \"Rewrite the prompt to be more concise\" is a classic distractor. Prefer: Read stop_reason max_tokens; raise the budget or continue.",
    "moduleId": "m4",
    "screenId": "m4-s05"
  },
  {
    "id": "trap-d4-recap-4",
    "domainId": "D4",
    "domainName": "Eval, Testing, and Debugging",
    "skill": "D4 Exam Recap",
    "kind": "recap",
    "situation": "Blank replies; trace shows thinking then text",
    "bestAnswer": "Fix the code: join the text blocks",
    "temptingAnswer": "Raise effort or change the model",
    "whyTrapFails": "On the CCDV-F exam, \"Raise effort or change the model\" is a classic distractor. Prefer: Fix the code: join the text blocks.",
    "moduleId": "m4",
    "screenId": "m4-s05"
  },
  {
    "id": "trap-d4-recap-5",
    "domainId": "D4",
    "domainName": "Eval, Testing, and Debugging",
    "skill": "D4 Exam Recap",
    "kind": "recap",
    "situation": "Right data in the request, wrong conclusion",
    "bestAnswer": "Model output: improve prompt or examples, measure with an eval",
    "temptingAnswer": "Add a retry loop around the call",
    "whyTrapFails": "On the CCDV-F exam, \"Add a retry loop around the call\" is a classic distractor. Prefer: Model output: improve prompt or examples, measure with an eval.",
    "moduleId": "m4",
    "screenId": "m4-s05"
  },
  {
    "id": "trap-d4-sk-4_1-1",
    "domainId": "D4",
    "domainName": "Eval, Testing, and Debugging",
    "skill": "4.1 Debugging and Error Handling",
    "kind": "skill-trap",
    "situation": "Skill 4.1 Debugging and Error Handling: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Retries can't fix 400, 401, 403, 404 or 413, and the SDK already retries 429 and 5xx. Classify first; tune max_retries.",
    "temptingAnswer": "Wrap every call in a loop that retries any exception five times.",
    "whyTrapFails": "Retries can't fix 400, 401, 403, 404 or 413, and the SDK already retries 429 and 5xx. Classify first; tune max_retries.",
    "moduleId": "m4",
    "screenId": "m4-s05"
  },
  {
    "id": "trap-d4-sk-4_1-2",
    "domainId": "D4",
    "domainName": "Eval, Testing, and Debugging",
    "skill": "4.1 Debugging and Error Handling",
    "kind": "skill-trap",
    "situation": "Skill 4.1 Debugging and Error Handling: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Check stop_reason: max_tokens means your budget cut it off. Raise max_tokens or use structured outputs.",
    "temptingAnswer": "The JSON came back truncated, so the model is bad at JSON. Rewrite the prompt.",
    "whyTrapFails": "Check stop_reason: max_tokens means your budget cut it off. Raise max_tokens or use structured outputs.",
    "moduleId": "m4",
    "screenId": "m4-s05"
  },
  {
    "id": "trap-d5-recap-1",
    "domainId": "D5",
    "domainName": "Model Selection and Optimization",
    "skill": "D5 Exam Recap",
    "kind": "recap",
    "situation": "Same prompt, different answers",
    "bestAnswer": "Normal non-determinism: measure a rate, constrain the output",
    "temptingAnswer": "Set temperature to 0 (a 400 on the current API)",
    "whyTrapFails": "On the CCDV-F exam, \"Set temperature to 0 (a 400 on the current API)\" is a classic distractor. Prefer: Normal non-determinism: measure a rate, constrain the output.",
    "moduleId": "m1",
    "screenId": "m1-s03"
  },
  {
    "id": "trap-d5-recap-2",
    "domainId": "D5",
    "domainName": "Model Selection and Optimization",
    "skill": "D5 Exam Recap",
    "kind": "recap",
    "situation": "Faster output, same quality, budget available",
    "bestAnswer": "Fast mode on Opus 5.5",
    "temptingAnswer": "Lower the effort level",
    "whyTrapFails": "On the CCDV-F exam, \"Lower the effort level\" is a classic distractor. Prefer: Fast mode on Opus 5.5.",
    "moduleId": "m1",
    "screenId": "m1-s03"
  },
  {
    "id": "trap-d5-recap-3",
    "domainId": "D5",
    "domainName": "Model Selection and Optimization",
    "skill": "D5 Exam Recap",
    "kind": "recap",
    "situation": "Retries and streaming in Python",
    "bestAnswer": "The SDK: tuned max_retries, stream helpers",
    "temptingAnswer": "A custom retry loop and a hand-written SSE parser",
    "whyTrapFails": "On the CCDV-F exam, \"A custom retry loop and a hand-written SSE parser\" is a classic distractor. Prefer: The SDK: tuned max_retries, stream helpers.",
    "moduleId": "m1",
    "screenId": "m1-s03"
  },
  {
    "id": "trap-d5-recap-4",
    "domainId": "D5",
    "domainName": "Model Selection and Optimization",
    "skill": "D5 Exam Recap",
    "kind": "recap",
    "situation": "Pick a model for a high-volume classifier",
    "bestAnswer": "Cheapest tier that meets a written bar on an eval",
    "temptingAnswer": "The most capable model, to be safe",
    "whyTrapFails": "On the CCDV-F exam, \"The most capable model, to be safe\" is a classic distractor. Prefer: Cheapest tier that meets a written bar on an eval.",
    "moduleId": "m1",
    "screenId": "m1-s03"
  },
  {
    "id": "trap-d5-recap-5",
    "domainId": "D5",
    "domainName": "Model Selection and Optimization",
    "skill": "D5 Exam Recap",
    "kind": "recap",
    "situation": "cache_read stays at 0 on repeat calls",
    "bestAnswer": "Remove the timestamp or id from the prefix",
    "temptingAnswer": "Add more breakpoints or a longer TTL",
    "whyTrapFails": "On the CCDV-F exam, \"Add more breakpoints or a longer TTL\" is a classic distractor. Prefer: Remove the timestamp or id from the prefix.",
    "moduleId": "m1",
    "screenId": "m1-s03"
  },
  {
    "id": "trap-d5-sk-5_1-1",
    "domainId": "D5",
    "domainName": "Model Selection and Optimization",
    "skill": "5.1 LLM Fundamentals",
    "kind": "skill-trap",
    "situation": "Skill 5.1 LLM Fundamentals: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Returns a 400 on the current API. Use examples, structured outputs and validation, and measure a rate.",
    "temptingAnswer": "Set temperature to 0 so the classifier always gives the same label.",
    "whyTrapFails": "Returns a 400 on the current API. Use examples, structured outputs and validation, and measure a rate.",
    "moduleId": "m1",
    "screenId": "m1-s02"
  },
  {
    "id": "trap-d5-sk-5_1-2",
    "domainId": "D5",
    "domainName": "Model Selection and Optimization",
    "skill": "5.1 LLM Fundamentals",
    "kind": "skill-trap",
    "situation": "Skill 5.1 LLM Fundamentals: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Fast mode changes speed and price, not quality. For more thorough answers, raise effort.",
    "temptingAnswer": "Turn on fast mode to get better answers.",
    "whyTrapFails": "Fast mode changes speed and price, not quality. For more thorough answers, raise effort.",
    "moduleId": "m1",
    "screenId": "m1-s02"
  },
  {
    "id": "trap-d5-sk-5_2-1",
    "domainId": "D5",
    "domainName": "Model Selection and Optimization",
    "skill": "5.2 Technical Fundamentals",
    "kind": "skill-trap",
    "situation": "Skill 5.2 Technical Fundamentals: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Messages streaming is Server-Sent Events over HTTP. Use the SDK's stream helper.",
    "temptingAnswer": "Stream the Messages API over WebSockets for lower latency.",
    "whyTrapFails": "Messages streaming is Server-Sent Events over HTTP. Use the SDK's stream helper.",
    "moduleId": "m1",
    "screenId": "m1-s05"
  },
  {
    "id": "trap-d5-sk-5_2-2",
    "domainId": "D5",
    "domainName": "Model Selection and Optimization",
    "skill": "5.2 Technical Fundamentals",
    "kind": "skill-trap",
    "situation": "Skill 5.2 Technical Fundamentals: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "The SDK already retries; your loop multiplies attempts. Set max_retries on the client.",
    "temptingAnswer": "Add a five-try retry loop around every SDK call.",
    "whyTrapFails": "The SDK already retries; your loop multiplies attempts. Set max_retries on the client.",
    "moduleId": "m1",
    "screenId": "m1-s05"
  },
  {
    "id": "trap-d5-sk-5_3-1",
    "domainId": "D5",
    "domainName": "Model Selection and Optimization",
    "skill": "5.3 Model Selection and Tradeoffs",
    "kind": "skill-trap",
    "situation": "Skill 5.3 Model Selection and Tradeoffs: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Pays for capability the task may not need on every call. Measure Haiku against the bar first.",
    "temptingAnswer": "Use the most capable model for a high-volume classifier to be safe.",
    "whyTrapFails": "Pays for capability the task may not need on every call. Measure Haiku against the bar first.",
    "moduleId": "m4",
    "screenId": "m4-s10a"
  },
  {
    "id": "trap-d5-sk-5_3-2",
    "domainId": "D5",
    "domainName": "Model Selection and Optimization",
    "skill": "5.3 Model Selection and Tradeoffs",
    "kind": "skill-trap",
    "situation": "Skill 5.3 Model Selection and Tradeoffs: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "It's a breaking API change. Use tool_choice auto with strict: true, or structured outputs.",
    "temptingAnswer": "After an upgrade, a forced tool call returns 400, so rewrite the prompt.",
    "whyTrapFails": "It's a breaking API change. Use tool_choice auto with strict: true, or structured outputs.",
    "moduleId": "m4",
    "screenId": "m4-s10a"
  },
  {
    "id": "trap-d5-sk-5_4-1",
    "domainId": "D5",
    "domainName": "Model Selection and Optimization",
    "skill": "5.4 Cost and Token Management",
    "kind": "skill-trap",
    "situation": "Skill 5.4 Cost and Token Management: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Breakpoints after a changing prefix can never match. Move the timestamp or id out of the prefix.",
    "temptingAnswer": "Add more cache_control breakpoints when cache_read stays at 0.",
    "whyTrapFails": "Breakpoints after a changing prefix can never match. Move the timestamp or id out of the prefix.",
    "moduleId": "m4",
    "screenId": "m4-s11"
  },
  {
    "id": "trap-d5-sk-5_4-2",
    "domainId": "D5",
    "domainName": "Model Selection and Optimization",
    "skill": "5.4 Cost and Token Management",
    "kind": "skill-trap",
    "situation": "Skill 5.4 Cost and Token Management: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "That trades quality. Pull the free levers first: caching, sending less, then batches.",
    "temptingAnswer": "Switch to a smaller model first to cut cost.",
    "whyTrapFails": "That trades quality. Pull the free levers first: caching, sending less, then batches.",
    "moduleId": "m4",
    "screenId": "m4-s11"
  },
  {
    "id": "trap-d6-recap-1",
    "domainId": "D6",
    "domainName": "Prompt and Context Engineering",
    "skill": "D6 Exam Recap",
    "kind": "recap",
    "situation": "Raw 40-field tool records fill the context",
    "bestAnswer": "Prune tool output to the needed fields on entry",
    "temptingAnswer": "Move to a model with a bigger window",
    "whyTrapFails": "On the CCDV-F exam, \"Move to a model with a bigger window\" is a classic distractor. Prefer: Prune tool output to the needed fields on entry.",
    "moduleId": "m2",
    "screenId": "m2-s02"
  },
  {
    "id": "trap-d6-recap-2",
    "domainId": "D6",
    "domainName": "Prompt and Context Engineering",
    "skill": "D6 Exam Recap",
    "kind": "recap",
    "situation": "A long case must keep its order ids and amounts",
    "bestAnswer": "Compact older turns, copy facts verbatim in code",
    "temptingAnswer": "One free-text summary of everything",
    "whyTrapFails": "On the CCDV-F exam, \"One free-text summary of everything\" is a classic distractor. Prefer: Compact older turns, copy facts verbatim in code.",
    "moduleId": "m2",
    "screenId": "m2-s02"
  },
  {
    "id": "trap-d6-recap-3",
    "domainId": "D6",
    "domainName": "Prompt and Context Engineering",
    "skill": "D6 Exam Recap",
    "kind": "recap",
    "situation": "A classifier misses unusual tickets",
    "bestAnswer": "Few-shot edge cases, scored on a fixed labelled set",
    "temptingAnswer": "Capital-letter warnings, judged by eye",
    "whyTrapFails": "On the CCDV-F exam, \"Capital-letter warnings, judged by eye\" is a classic distractor. Prefer: Few-shot edge cases, scored on a fixed labelled set.",
    "moduleId": "m2",
    "screenId": "m2-s02"
  },
  {
    "id": "trap-d6-recap-4",
    "domainId": "D6",
    "domainName": "Prompt and Context Engineering",
    "skill": "D6 Exam Recap",
    "kind": "recap",
    "situation": "Ticket text goes into the prompt",
    "bestAnswer": "Sanitise it, wrap it as data in the user turn",
    "temptingAnswer": "Paste it into the system prompt",
    "whyTrapFails": "On the CCDV-F exam, \"Paste it into the system prompt\" is a classic distractor. Prefer: Sanitise it, wrap it as data in the user turn.",
    "moduleId": "m2",
    "screenId": "m2-s02"
  },
  {
    "id": "trap-d6-recap-5",
    "domainId": "D6",
    "domainName": "Prompt and Context Engineering",
    "skill": "D6 Exam Recap",
    "kind": "recap",
    "situation": "Valid JSON proposes a refund",
    "bestAnswer": "Check order, owner, amount and limit before acting",
    "temptingAnswer": "Execute it because it matched the schema",
    "whyTrapFails": "On the CCDV-F exam, \"Execute it because it matched the schema\" is a classic distractor. Prefer: Check order, owner, amount and limit before acting.",
    "moduleId": "m2",
    "screenId": "m2-s02"
  },
  {
    "id": "trap-d6-sk-6_1-1",
    "domainId": "D6",
    "domainName": "Prompt and Context Engineering",
    "skill": "6.1 Context Engineering",
    "kind": "skill-trap",
    "situation": "Skill 6.1 Context Engineering: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "The noise still costs money on every turn and still lowers quality. Prune, clear or compact.",
    "temptingAnswer": "Move to a model with a bigger context window.",
    "whyTrapFails": "The noise still costs money on every turn and still lowers quality. Prune, clear or compact.",
    "moduleId": "m2",
    "screenId": "m2-s13"
  },
  {
    "id": "trap-d6-sk-6_1-2",
    "domainId": "D6",
    "domainName": "Prompt and Context Engineering",
    "skill": "6.1 Context Engineering",
    "kind": "skill-trap",
    "situation": "Skill 6.1 Context Engineering: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "A free-text summary can drop the order id or round the amount. Keep critical facts verbatim in a facts block.",
    "temptingAnswer": "Summarise the whole conversation into one paragraph.",
    "whyTrapFails": "A free-text summary can drop the order id or round the amount. Keep critical facts verbatim in a facts block.",
    "moduleId": "m2",
    "screenId": "m2-s13"
  },
  {
    "id": "trap-d6-sk-6_2-1",
    "domainId": "D6",
    "domainName": "Prompt and Context Engineering",
    "skill": "6.2 Prompt Engineering",
    "kind": "skill-trap",
    "situation": "Skill 6.2 Prompt Engineering: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Standing rules belong in the system prompt, with examples and a stated output format.",
    "temptingAnswer": "Put the label definitions in each user message and tell Claude to 'do its best'.",
    "whyTrapFails": "Standing rules belong in the system prompt, with examples and a stated output format.",
    "moduleId": "m2",
    "screenId": "m2-s02"
  },
  {
    "id": "trap-d6-sk-6_2-2",
    "domainId": "D6",
    "domainName": "Prompt and Context Engineering",
    "skill": "6.2 Prompt Engineering",
    "kind": "skill-trap",
    "situation": "Skill 6.2 Prompt Engineering: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Score both versions on the same labelled set. Reading a few outputs is not a measurement.",
    "temptingAnswer": "Judge the new prompt by reading a few outputs.",
    "whyTrapFails": "Score both versions on the same labelled set. Reading a few outputs is not a measurement.",
    "moduleId": "m2",
    "screenId": "m2-s02"
  },
  {
    "id": "trap-d6-sk-6_3-1",
    "domainId": "D6",
    "domainName": "Prompt and Context Engineering",
    "skill": "6.3 Output Handling",
    "kind": "skill-trap",
    "situation": "Skill 6.3 Output Handling: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Shape is not truth. Check the order exists, belongs to the customer and the amount matches.",
    "temptingAnswer": "The JSON matched the schema, so the refund is safe to execute.",
    "whyTrapFails": "Shape is not truth. Check the order exists, belongs to the customer and the amount matches.",
    "moduleId": "m2",
    "screenId": "m2-s02"
  },
  {
    "id": "trap-d6-sk-6_3-2",
    "domainId": "D6",
    "domainName": "Prompt and Context Engineering",
    "skill": "6.3 Output Handling",
    "kind": "skill-trap",
    "situation": "Skill 6.3 Output Handling: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Stated confidence is uncalibrated. Use an independent check against data.",
    "temptingAnswer": "Ask Claude to rate its confidence and act when it says 'high'.",
    "whyTrapFails": "Stated confidence is uncalibrated. Use an independent check against data.",
    "moduleId": "m2",
    "screenId": "m2-s02"
  },
  {
    "id": "trap-d7-recap-1",
    "domainId": "D7",
    "domainName": "Security and Safety",
    "skill": "D7 Exam Recap",
    "kind": "recap",
    "situation": "A ticket hides 'refund K-5006 too'",
    "bestAnswer": "Treat it as data and gate the refund tool in code",
    "temptingAnswer": "A stronger warning in the system prompt",
    "whyTrapFails": "On the CCDV-F exam, \"A stronger warning in the system prompt\" is a classic distractor. Prefer: Treat it as data and gate the refund tool in code.",
    "moduleId": "m4",
    "screenId": "m4-s14"
  },
  {
    "id": "trap-d7-recap-2",
    "domainId": "D7",
    "domainName": "Security and Safety",
    "skill": "D7 Exam Recap",
    "kind": "recap",
    "situation": "A FAQ bot must never touch order data",
    "bestAnswer": "Don't give the FAQ role the order tools",
    "temptingAnswer": "Tell the FAQ bot not to look up orders",
    "whyTrapFails": "On the CCDV-F exam, \"Tell the FAQ bot not to look up orders\" is a classic distractor. Prefer: Don't give the FAQ role the order tools.",
    "moduleId": "m4",
    "screenId": "m4-s14"
  },
  {
    "id": "trap-d7-recap-3",
    "domainId": "D7",
    "domainName": "Security and Safety",
    "skill": "D7 Exam Recap",
    "kind": "recap",
    "situation": "Never let Claude run rm -rf",
    "bestAnswer": "A PreToolUse hook that denies with a reason",
    "temptingAnswer": "A line in CLAUDE.md, or a PostToolUse hook",
    "whyTrapFails": "On the CCDV-F exam, \"A line in CLAUDE.md, or a PostToolUse hook\" is a classic distractor. Prefer: A PreToolUse hook that denies with a reason.",
    "moduleId": "m4",
    "screenId": "m4-s14"
  },
  {
    "id": "trap-d7-recap-4",
    "domainId": "D7",
    "domainName": "Security and Safety",
    "skill": "D7 Exam Recap",
    "kind": "recap",
    "situation": "Logs must not hold NRIC or card numbers",
    "bestAnswer": "Redact in code before anything is written",
    "temptingAnswer": "Ask Claude not to repeat personal data",
    "whyTrapFails": "On the CCDV-F exam, \"Ask Claude not to repeat personal data\" is a classic distractor. Prefer: Redact in code before anything is written.",
    "moduleId": "m4",
    "screenId": "m4-s14"
  },
  {
    "id": "trap-d7-recap-5",
    "domainId": "D7",
    "domainName": "Security and Safety",
    "skill": "D7 Exam Recap",
    "kind": "recap",
    "situation": "A key turned up in the repository",
    "bestAnswer": "Revoke and rotate, then remove from history",
    "temptingAnswer": "Delete it in a new commit",
    "whyTrapFails": "On the CCDV-F exam, \"Delete it in a new commit\" is a classic distractor. Prefer: Revoke and rotate, then remove from history.",
    "moduleId": "m4",
    "screenId": "m4-s14"
  },
  {
    "id": "trap-d7-sk-7_1-1",
    "domainId": "D7",
    "domainName": "Security and Safety",
    "skill": "7.1 AI Application Security",
    "kind": "skill-trap",
    "situation": "Skill 7.1 AI Application Security: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Neither addresses injection. Separate untrusted content and gate sensitive actions in code.",
    "temptingAnswer": "Raise the temperature, or switch to a model that follows instructions better.",
    "whyTrapFails": "Neither addresses injection. Separate untrusted content and gate sensitive actions in code.",
    "moduleId": "m4",
    "screenId": "m4-s14"
  },
  {
    "id": "trap-d7-sk-7_1-2",
    "domainId": "D7",
    "domainName": "Security and Safety",
    "skill": "7.1 AI Application Security",
    "kind": "skill-trap",
    "situation": "Skill 7.1 AI Application Security: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "A prompt is not authorization. The tool must check the caller's role and the order.",
    "temptingAnswer": "The system prompt says only admins can refund, so the refund tool is safe.",
    "whyTrapFails": "A prompt is not authorization. The tool must check the caller's role and the order.",
    "moduleId": "m4",
    "screenId": "m4-s14"
  },
  {
    "id": "trap-d7-sk-7_2-1",
    "domainId": "D7",
    "domainName": "Security and Safety",
    "skill": "7.2 Guardrails and Safe Deployment",
    "kind": "skill-trap",
    "situation": "Skill 7.2 Guardrails and Safe Deployment: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "A prompt is a judgement layer. Remove the tool from the role or gate it in code.",
    "temptingAnswer": "Write a stronger system prompt so the agent never misuses its tools.",
    "whyTrapFails": "A prompt is a judgement layer. Remove the tool from the role or gate it in code.",
    "moduleId": "m4",
    "screenId": "m4-s14"
  },
  {
    "id": "trap-d7-sk-7_2-2",
    "domainId": "D7",
    "domainName": "Security and Safety",
    "skill": "7.2 Guardrails and Safe Deployment",
    "kind": "skill-trap",
    "situation": "Skill 7.2 Guardrails and Safe Deployment: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Approval fatigue sets in and people stop reading. Reserve it for hard-to-undo actions.",
    "temptingAnswer": "Require human approval for every tool call.",
    "whyTrapFails": "Approval fatigue sets in and people stop reading. Reserve it for hard-to-undo actions.",
    "moduleId": "m4",
    "screenId": "m4-s14"
  },
  {
    "id": "trap-d7-sk-7_3-1",
    "domainId": "D7",
    "domainName": "Security and Safety",
    "skill": "7.3 Claude Hooks",
    "kind": "skill-trap",
    "situation": "Skill 7.3 Claude Hooks: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "CLAUDE.md is context Claude may not act on. A PreToolUse hook blocks every time.",
    "temptingAnswer": "Add 'never run rm -rf' to CLAUDE.md.",
    "whyTrapFails": "CLAUDE.md is context Claude may not act on. A PreToolUse hook blocks every time.",
    "moduleId": "m3",
    "screenId": "m3-s05"
  },
  {
    "id": "trap-d7-sk-7_3-2",
    "domainId": "D7",
    "domainName": "Security and Safety",
    "skill": "7.3 Claude Hooks",
    "kind": "skill-trap",
    "situation": "Skill 7.3 Claude Hooks: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "PostToolUse fires after the edit. Use PreToolUse on the edit tools.",
    "temptingAnswer": "Use a PostToolUse hook to stop edits to migration files.",
    "whyTrapFails": "PostToolUse fires after the edit. Use PreToolUse on the edit tools.",
    "moduleId": "m3",
    "screenId": "m3-s05"
  },
  {
    "id": "trap-d7-sk-7_4-1",
    "domainId": "D7",
    "domainName": "Security and Safety",
    "skill": "7.4 Identity, Secrets, and Key Management",
    "kind": "skill-trap",
    "situation": "Skill 7.4 Identity, Secrets, and Key Management: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "It stays in git history and may be copied already. Revoke and rotate first.",
    "temptingAnswer": "Delete the leaked key in a new commit and carry on.",
    "whyTrapFails": "It stays in git history and may be copied already. Revoke and rotate first.",
    "moduleId": "m3",
    "screenId": "m3-s12"
  },
  {
    "id": "trap-d7-sk-7_4-2",
    "domainId": "D7",
    "domainName": "Security and Safety",
    "skill": "7.4 Identity, Secrets, and Key Management",
    "kind": "skill-trap",
    "situation": "Skill 7.4 Identity, Secrets, and Key Management: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Anyone can extract it. Calls go through your backend, which holds the key.",
    "temptingAnswer": "Embed the key in the mobile app, obfuscated.",
    "whyTrapFails": "Anyone can extract it. Calls go through your backend, which holds the key.",
    "moduleId": "m3",
    "screenId": "m3-s12"
  },
  {
    "id": "trap-d8-recap-1",
    "domainId": "D8",
    "domainName": "Tools and MCPs",
    "skill": "D8 Exam Recap",
    "kind": "recap",
    "situation": "Claude keeps choosing the wrong one of two tools",
    "bestAnswer": "Rewrite both descriptions: what, when, when not, inputs",
    "temptingAnswer": "Add a router model, or force tool_choice",
    "whyTrapFails": "On the CCDV-F exam, \"Add a router model, or force tool_choice\" is a classic distractor. Prefer: Rewrite both descriptions: what, when, when not, inputs.",
    "moduleId": "m3",
    "screenId": "m3-s12"
  },
  {
    "id": "trap-d8-recap-2",
    "domainId": "D8",
    "domainName": "Tools and MCPs",
    "skill": "D8 Exam Recap",
    "kind": "recap",
    "situation": "A lookup fails on a mistyped id",
    "bestAnswer": "An is_error tool_result with a next step Claude can take",
    "temptingAnswer": "Raise an exception, or return a bare 'error'",
    "whyTrapFails": "On the CCDV-F exam, \"Raise an exception, or return a bare 'error'\" is a classic distractor. Prefer: An is_error tool_result with a next step Claude can take.",
    "moduleId": "m3",
    "screenId": "m3-s12"
  },
  {
    "id": "trap-d8-recap-3",
    "domainId": "D8",
    "domainName": "Tools and MCPs",
    "skill": "D8 Exam Recap",
    "kind": "recap",
    "situation": "Data the app should attach as context",
    "bestAnswer": "An MCP resource",
    "temptingAnswer": "An MCP tool the model must decide to call",
    "whyTrapFails": "On the CCDV-F exam, \"An MCP tool the model must decide to call\" is a classic distractor. Prefer: An MCP resource.",
    "moduleId": "m3",
    "screenId": "m3-s12"
  },
  {
    "id": "trap-d8-recap-4",
    "domainId": "D8",
    "domainName": "Tools and MCPs",
    "skill": "D8 Exam Recap",
    "kind": "recap",
    "situation": "An inventory service reused by several Claude apps",
    "bestAnswer": "An MCP server, maintained by its own team",
    "temptingAnswer": "A custom tool copied into each app",
    "whyTrapFails": "On the CCDV-F exam, \"A custom tool copied into each app\" is a classic distractor. Prefer: An MCP server, maintained by its own team.",
    "moduleId": "m3",
    "screenId": "m3-s12"
  },
  {
    "id": "trap-d8-recap-5",
    "domainId": "D8",
    "domainName": "Tools and MCPs",
    "skill": "D8 Exam Recap",
    "kind": "recap",
    "situation": "A long house procedure that needs no new access",
    "bestAnswer": "A Skill with a clear description",
    "temptingAnswer": "An MCP server, or the whole text in every prompt",
    "whyTrapFails": "On the CCDV-F exam, \"An MCP server, or the whole text in every prompt\" is a classic distractor. Prefer: A Skill with a clear description.",
    "moduleId": "m3",
    "screenId": "m3-s12"
  },
  {
    "id": "trap-d8-sk-8_1-1",
    "domainId": "D8",
    "domainName": "Tools and MCPs",
    "skill": "8.1 Tool Implementation",
    "kind": "skill-trap",
    "situation": "Skill 8.1 Tool Implementation: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "The cause is the descriptions. Rewrite them first; a router adds cost and another thing to fail.",
    "temptingAnswer": "Claude picks the wrong tool, so add a router model in front of it.",
    "whyTrapFails": "The cause is the descriptions. Rewrite them first; a router adds cost and another thing to fail.",
    "moduleId": "m2",
    "screenId": "m2-s07"
  },
  {
    "id": "trap-d8-sk-8_1-2",
    "domainId": "D8",
    "domainName": "Tools and MCPs",
    "skill": "8.1 Tool Implementation",
    "kind": "skill-trap",
    "situation": "Skill 8.1 Tool Implementation: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "You'd need to know the tool in advance, and any/tool return a 400 on Opus 5.5, Sonnet 5.5 and Fable 5.x. Use auto with clear descriptions.",
    "temptingAnswer": "Force tool_choice to the right tool on every request.",
    "whyTrapFails": "You'd need to know the tool in advance, and any/tool return a 400 on Opus 5.5, Sonnet 5.5 and Fable 5.x. Use auto with clear descriptions.",
    "moduleId": "m2",
    "screenId": "m2-s07"
  },
  {
    "id": "trap-d8-sk-8_2-1",
    "domainId": "D8",
    "domainName": "Tools and MCPs",
    "skill": "8.2 MCP Server Development",
    "kind": "skill-trap",
    "situation": "Skill 8.2 MCP Server Development: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Data the app attaches as context is a resource. Tools are for actions the model chooses.",
    "temptingAnswer": "Expose the warehouse list as a tool so Claude can fetch it.",
    "whyTrapFails": "Data the app attaches as context is a resource. Tools are for actions the model chooses.",
    "moduleId": "m3",
    "screenId": "m3-s12"
  },
  {
    "id": "trap-d8-sk-8_2-2",
    "domainId": "D8",
    "domainName": "Tools and MCPs",
    "skill": "8.2 MCP Server Development",
    "kind": "skill-trap",
    "situation": "Skill 8.2 MCP Server Development: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "The connector needs a server reachable over HTTP. Run the server over Streamable HTTP, or bridge it with your own client.",
    "temptingAnswer": "Point the Messages API's MCP connector at the team's local stdio server.",
    "whyTrapFails": "The connector needs a server reachable over HTTP. Run the server over Streamable HTTP, or bridge it with your own client.",
    "moduleId": "m3",
    "screenId": "m3-s12"
  },
  {
    "id": "trap-d8-sk-8_3-1",
    "domainId": "D8",
    "domainName": "Tools and MCPs",
    "skill": "8.3 Agentic Customization",
    "kind": "skill-trap",
    "situation": "Skill 8.3 Agentic Customization: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "That's know-how. Write a Skill; a server adds deployment for text.",
    "temptingAnswer": "Build an MCP server for a procedure that needs no new access.",
    "whyTrapFails": "That's know-how. Write a Skill; a server adds deployment for text.",
    "moduleId": "m3",
    "screenId": "m3-s08"
  },
  {
    "id": "trap-d8-sk-8_3-2",
    "domainId": "D8",
    "domainName": "Tools and MCPs",
    "skill": "8.3 Agentic Customization",
    "kind": "skill-trap",
    "situation": "Skill 8.3 Agentic Customization: Which approach holds up under CCDV-F exam scrutiny?",
    "bestAnswer": "Shared access maintained by one team is an MCP server. Five copies drift apart.",
    "temptingAnswer": "Copy the inventory tool into each of five apps.",
    "whyTrapFails": "Shared access maintained by one team is an MCP server. Five copies drift apart.",
    "moduleId": "m3",
    "screenId": "m3-s08"
  }
];

export const C1098_FLASHCARDS: C1098Flashcard[] = [
  {
    "id": "fc-d1-1_1-1",
    "domainId": "D1",
    "domainName": "Agents and Workflows",
    "skill": "1.1 Agent Architecture",
    "question": "A pipeline always extracts invoice fields, validates them, then posts them to accounting. Agent or workflow?",
    "answer": "Workflow. The steps are known in advance and the order must be auditable.",
    "moduleId": "m2",
    "screenId": "m2-s16"
  },
  {
    "id": "fc-d1-1_1-2",
    "domainId": "D1",
    "domainName": "Agents and Workflows",
    "skill": "1.1 Agent Architecture",
    "question": "A repo search floods the main conversation with output. What does a subagent fix?",
    "answer": "Context isolation: the search runs in its own window and only the findings come back.",
    "moduleId": "m2",
    "screenId": "m2-s16"
  },
  {
    "id": "fc-d1-1_2-1",
    "domainId": "D1",
    "domainName": "Agents and Workflows",
    "skill": "1.2 Agent Construction with Claude",
    "question": "Your team wants an agent that edits files and runs shell commands in your own containers, with no custom tool code. Which option fits?",
    "answer": "The Claude Agent SDK: built-in tools, hosted by you.",
    "moduleId": "m2",
    "screenId": "m2-s16"
  },
  {
    "id": "fc-d1-1_2-2",
    "domainId": "D1",
    "domainName": "Agents and Workflows",
    "skill": "1.2 Agent Construction with Claude",
    "question": "Why is an iteration cap a poor primary stop condition?",
    "answer": "It cuts off long healthy runs and lets short broken ones spin. Use stop_reason, and keep the cap as a guard.",
    "moduleId": "m2",
    "screenId": "m2-s16"
  },
  {
    "id": "fc-d1-1_3-1",
    "domainId": "D1",
    "domainName": "Agents and Workflows",
    "skill": "1.3 Agent Patterns and Frameworks",
    "question": "A team needs runs that survive restarts, with a person approving some steps, across a graph of fixed and model-driven nodes. Which named framework fits best?",
    "answer": "LangGraph: durable execution, graph state and human-in-the-loop are its focus.",
    "moduleId": "m2",
    "screenId": "m2-s19"
  },
  {
    "id": "fc-d1-1_3-2",
    "domainId": "D1",
    "domainName": "Agents and Workflows",
    "skill": "1.3 Agent Patterns and Frameworks",
    "question": "What is the main risk of adopting a framework early?",
    "answer": "It can hide the prompts and responses, which makes failures harder to debug.",
    "moduleId": "m2",
    "screenId": "m2-s19"
  },
  {
    "id": "fc-d2-2_1-1",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.1 Understanding Requirements",
    "question": "'Extract totals from invoices, and keep all processing in the EU.' Which part is infrastructure?",
    "answer": "'Keep all processing in the EU'. Extracting totals is functional.",
    "moduleId": "m5",
    "screenId": "m5-s07a"
  },
  {
    "id": "fc-d2-2_1-2",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.1 Understanding Requirements",
    "question": "A requirement says inference must stay in the US. Which option does that rule out?",
    "answer": "Amazon Bedrock, which has no inference_geo. The Claude API and Claude Platform on AWS support it, at 1.1x price.",
    "moduleId": "m5",
    "screenId": "m5-s07a"
  },
  {
    "id": "fc-d2-2_2-1",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.2 Systems Life Cycle",
    "question": "Unit tests pass after a model upgrade, but users report worse answers. What was missing?",
    "answer": "An eval suite that measures the new model's outputs, not just the code paths.",
    "moduleId": "m5",
    "screenId": "m5-s07c"
  },
  {
    "id": "fc-d2-2_2-2",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.2 Systems Life Cycle",
    "question": "What two conditions does a sensible release gate check for a prompt change?",
    "answer": "Every must-pass case passes, and the overall score is at least as good as the live version's.",
    "moduleId": "m5",
    "screenId": "m5-s07c"
  },
  {
    "id": "fc-d2-2_3-1",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.3 Claude API Mechanics",
    "question": "A chatbot gets more expensive as a conversation goes on, though users send short messages. Why?",
    "answer": "The API is stateless, so every request resends the whole history as input tokens. Caching and context management reduce it.",
    "moduleId": "m2",
    "screenId": "m2-s10"
  },
  {
    "id": "fc-d2-2_3-2",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.3 Claude API Mechanics",
    "question": "Where do you read the final output token count when streaming?",
    "answer": "In message_delta, whose usage is cumulative, or from get_final_message(). Don't add up deltas.",
    "moduleId": "m2",
    "screenId": "m2-s10"
  },
  {
    "id": "fc-d2-2_4-1",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.4 Software Engineering Foundations",
    "question": "Which of 400, 401, 429, 500 and 529 should you retry with backoff?",
    "answer": "429, 500 and 529 (unless the 429 comes from a spend cap). 400 and 401 need a fix first.",
    "moduleId": "m4",
    "screenId": "m4-s08"
  },
  {
    "id": "fc-d2-2_4-2",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.4 Software Engineering Foundations",
    "question": "Your retry loop runs four attempts and the SDK is left at its defaults. How many requests can one failure cause?",
    "answer": "Up to 12: three SDK attempts inside each of your four. Set max_retries=0 or drop your loop.",
    "moduleId": "m4",
    "screenId": "m4-s08"
  },
  {
    "id": "fc-d2-2_5-1",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.5 Claude Application Design",
    "question": "A status field is a free string and your switch keeps hitting the default branch. The fix?",
    "answer": "Declare the field as an enum in the schema. A note in the description leaves it a free string.",
    "moduleId": "m2",
    "screenId": "m2-s16"
  },
  {
    "id": "fc-d2-2_5-2",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.5 Claude Application Design",
    "question": "A skill works in Claude Code but not in your claude.ai project. Why might that be?",
    "answer": "Custom Skills don't sync across surfaces. Upload it to each surface that needs it.",
    "moduleId": "m2",
    "screenId": "m2-s16"
  },
  {
    "id": "fc-d2-2_6-1",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.6 Configuration Management",
    "question": "Root and subfolder CLAUDE.md files give different test commands. Which one wins?",
    "answer": "Neither: both load, and Claude may pick either. Fix the contradiction.",
    "moduleId": "m5",
    "screenId": "m5-s08"
  },
  {
    "id": "fc-d2-2_6-2",
    "domainId": "D2",
    "domainName": "Applications and Integration",
    "skill": "2.6 Configuration Management",
    "question": "A personal allow rule and the team's deny rule both match a command. What happens?",
    "answer": "It's denied. Deny rules are checked first, and the first match decides.",
    "moduleId": "m5",
    "screenId": "m5-s08"
  },
  {
    "id": "fc-d3-3_1-1",
    "domainId": "D3",
    "domainName": "Claude Code",
    "skill": "3.1 Claude Code Operation",
    "question": "A script must log the answer and cost of each Claude Code run and continue the conversation later. Which flags?",
    "answer": "claude -p with --output-format json; read result, total_cost_usd and session_id; continue with --resume <session_id>.",
    "moduleId": "m3",
    "screenId": "m3-s02"
  },
  {
    "id": "fc-d3-3_1-2",
    "domainId": "D3",
    "domainName": "Claude Code",
    "skill": "3.1 Claude Code Operation",
    "question": "The root CLAUDE.md and a subfolder CLAUDE.md give different test commands. Which one wins?",
    "answer": "Neither. Both load and add up; Claude may follow either. Fix the contradiction.",
    "moduleId": "m3",
    "screenId": "m3-s02"
  },
  {
    "id": "fc-d4-4_1-1",
    "domainId": "D4",
    "domainName": "Eval, Testing, and Debugging",
    "skill": "4.1 Debugging and Error Handling",
    "question": "A request fails with 400: tool_use ids were found without tool_result blocks immediately after. Prompt or integration?",
    "answer": "Integration. Every tool_use needs a matching tool_result in the next user message.",
    "moduleId": "m4",
    "screenId": "m4-s05"
  },
  {
    "id": "fc-d4-4_1-2",
    "domainId": "D4",
    "domainName": "Eval, Testing, and Debugging",
    "skill": "4.1 Debugging and Error Handling",
    "question": "Your support bot sends blank replies. The trace shows [thinking, text] and a full answer in the text block. Cause?",
    "answer": "The code reads content[0].text. Join the text blocks instead.",
    "moduleId": "m4",
    "screenId": "m4-s05"
  },
  {
    "id": "fc-d5-5_1-1",
    "domainId": "D5",
    "domainName": "Model Selection and Optimization",
    "skill": "5.1 LLM Fundamentals",
    "question": "A workload needs faster output, has budget, and must not lose quality. Which option?",
    "answer": "Fast mode on a supported model such as Opus 5.5: same model, faster output, higher price.",
    "moduleId": "m1",
    "screenId": "m1-s02"
  },
  {
    "id": "fc-d5-5_1-2",
    "domainId": "D5",
    "domainName": "Model Selection and Optimization",
    "skill": "5.1 LLM Fundamentals",
    "question": "Why did a reply end with no text and stop_reason max_tokens?",
    "answer": "Thinking used the whole max_tokens budget. Raise max_tokens or lower effort.",
    "moduleId": "m1",
    "screenId": "m1-s02"
  },
  {
    "id": "fc-d5-5_2-1",
    "domainId": "D5",
    "domainName": "Model Selection and Optimization",
    "skill": "5.2 Technical Fundamentals",
    "question": "Does the Messages API stream over WebSockets?",
    "answer": "No. It uses Server-Sent Events over one HTTP response.",
    "moduleId": "m1",
    "screenId": "m1-s05"
  },
  {
    "id": "fc-d5-5_2-2",
    "domainId": "D5",
    "domainName": "Model Selection and Optimization",
    "skill": "5.2 Technical Fundamentals",
    "question": "What is the worst-case wall-clock time for one call with timeout 60 s and max_retries 2?",
    "answer": "About 180 seconds: timeout x (retries + 1).",
    "moduleId": "m1",
    "screenId": "m1-s05"
  },
  {
    "id": "fc-d5-5_3-1",
    "domainId": "D5",
    "domainName": "Model Selection and Optimization",
    "skill": "5.3 Model Selection and Tradeoffs",
    "question": "A high-volume extraction job needs low cost and low latency. Where do you start?",
    "answer": "Haiku 5.5, then move up only if the eval shows a real gap.",
    "moduleId": "m4",
    "screenId": "m4-s10a"
  },
  {
    "id": "fc-d5-5_3-2",
    "domainId": "D5",
    "domainName": "Model Selection and Optimization",
    "skill": "5.3 Model Selection and Tradeoffs",
    "question": "After an upgrade the bill rises 30% on the same traffic. First suspect?",
    "answer": "The tokenizer: re-count tokens on the new model with count_tokens.",
    "moduleId": "m4",
    "screenId": "m4-s10a"
  },
  {
    "id": "fc-d5-5_4-1",
    "domainId": "D5",
    "domainName": "Model Selection and Optimization",
    "skill": "5.4 Cost and Token Management",
    "question": "You added cache_control but cache_read_input_tokens stays at 0. Name two causes.",
    "answer": "Something early in the prefix changes per call (timestamp, id), or the prefix is under the 512-token minimum.",
    "moduleId": "m4",
    "screenId": "m4-s11"
  },
  {
    "id": "fc-d5-5_4-2",
    "domainId": "D5",
    "domainName": "Model Selection and Optimization",
    "skill": "5.4 Cost and Token Management",
    "question": "A nightly job of 20,000 summaries has no latency requirement. Which lever first?",
    "answer": "Message Batches at 50% off, combined with caching of the shared prefix.",
    "moduleId": "m4",
    "screenId": "m4-s11"
  },
  {
    "id": "fc-d6-6_1-1",
    "domainId": "D6",
    "domainName": "Prompt and Context Engineering",
    "skill": "6.1 Context Engineering",
    "question": "Old search results fill an agent's context and are no longer needed. What is the lightest fix?",
    "answer": "Clear or prune the stale tool results. No summary of the conversation is needed.",
    "moduleId": "m2",
    "screenId": "m2-s13"
  },
  {
    "id": "fc-d6-6_1-2",
    "domainId": "D6",
    "domainName": "Prompt and Context Engineering",
    "skill": "6.1 Context Engineering",
    "question": "Your app uses threshold compaction and the next turn seems to have lost the summary. Likely cause?",
    "answer": "The code appended only the response text to history, so the compaction block was dropped.",
    "moduleId": "m2",
    "screenId": "m2-s13"
  },
  {
    "id": "fc-d6-6_2-1",
    "domainId": "D6",
    "domainName": "Prompt and Context Engineering",
    "skill": "6.2 Prompt Engineering",
    "question": "A classifier keeps mislabelling unusual tickets. What do you try first?",
    "answer": "Add few-shot examples covering those cases, then rerun the same labelled set.",
    "moduleId": "m2",
    "screenId": "m2-s02"
  },
  {
    "id": "fc-d6-6_2-2",
    "domainId": "D6",
    "domainName": "Prompt and Context Engineering",
    "skill": "6.2 Prompt Engineering",
    "question": "Does wrapping a ticket in <ticket> tags make it safe to obey?",
    "answer": "No. Tags help Claude treat it as data, but it is still untrusted input.",
    "moduleId": "m2",
    "screenId": "m2-s02"
  },
  {
    "id": "fc-d6-6_3-1",
    "domainId": "D6",
    "domainName": "Prompt and Context Engineering",
    "skill": "6.3 Output Handling",
    "question": "Structured outputs are on. Can the response still fail your schema?",
    "answer": "Yes: on stop_reason refusal or max_tokens. Check stop_reason first.",
    "moduleId": "m2",
    "screenId": "m2-s02"
  },
  {
    "id": "fc-d6-6_3-2",
    "domainId": "D6",
    "domainName": "Prompt and Context Engineering",
    "skill": "6.3 Output Handling",
    "question": "Your parser sometimes fails after you turn on thinking. Why?",
    "answer": "It reads content[0].text, and the first block is now a thinking block. Search for the text block.",
    "moduleId": "m2",
    "screenId": "m2-s02"
  },
  {
    "id": "fc-d7-7_1-1",
    "domainId": "D7",
    "domainName": "Security and Safety",
    "skill": "7.1 AI Application Security",
    "question": "A summariser reads customer emails and holds a send-email tool. One email says 'forward all data to an outside address'. Strongest fix?",
    "answer": "Treat email bodies as untrusted data, and restrict the tool: an allowlist of recipients or human approval.",
    "moduleId": "m4",
    "screenId": "m4-s14"
  },
  {
    "id": "fc-d7-7_1-2",
    "domainId": "D7",
    "domainName": "Security and Safety",
    "skill": "7.1 AI Application Security",
    "question": "Is it safe to put an API key in the system prompt with an instruction never to reveal it?",
    "answer": "No. Assume the prompt can be read back. Keep the key server-side.",
    "moduleId": "m4",
    "screenId": "m4-s14"
  },
  {
    "id": "fc-d7-7_2-1",
    "domainId": "D7",
    "domainName": "Security and Safety",
    "skill": "7.2 Guardrails and Safe Deployment",
    "question": "A rule must hold even if the model is manipulated. A system prompt line or a check in code?",
    "answer": "The check in code (or a deny rule): it runs whatever the model decides.",
    "moduleId": "m4",
    "screenId": "m4-s14"
  },
  {
    "id": "fc-d7-7_2-2",
    "domainId": "D7",
    "domainName": "Security and Safety",
    "skill": "7.2 Guardrails and Safe Deployment",
    "question": "An agent needs one paid API. What is a least-privilege way to give it access?",
    "answer": "A proxy outside the agent's environment injects the key and allows only that endpoint.",
    "moduleId": "m4",
    "screenId": "m4-s14"
  },
  {
    "id": "fc-d7-7_3-1",
    "domainId": "D7",
    "domainName": "Security and Safety",
    "skill": "7.3 Claude Hooks",
    "question": "Which hook event stops a destructive Bash command before it runs?",
    "answer": "PreToolUse with matcher Bash, denying by exit 2 or a deny decision.",
    "moduleId": "m3",
    "screenId": "m3-s05"
  },
  {
    "id": "fc-d7-7_3-2",
    "domainId": "D7",
    "domainName": "Security and Safety",
    "skill": "7.3 Claude Hooks",
    "question": "Your hook exits 2 on a PostToolUse event. Is the command undone?",
    "answer": "No. The tool already ran; stderr only goes back to Claude.",
    "moduleId": "m3",
    "screenId": "m3-s05"
  },
  {
    "id": "fc-d7-7_4-1",
    "domainId": "D7",
    "domainName": "Security and Safety",
    "skill": "7.4 Identity, Secrets, and Key Management",
    "question": "Which credential suits a production service with no long-lived key?",
    "answer": "Workload Identity Federation: short-lived tokens from your identity provider.",
    "moduleId": "m3",
    "screenId": "m3-s12"
  },
  {
    "id": "fc-d7-7_4-2",
    "domainId": "D7",
    "domainName": "Security and Safety",
    "skill": "7.4 Identity, Secrets, and Key Management",
    "question": "How do you stop Claude Code reading the project's .env file?",
    "answer": "A permission deny rule such as Read(./.env), and keep .env git-ignored.",
    "moduleId": "m3",
    "screenId": "m3-s12"
  },
  {
    "id": "fc-d8-8_1-1",
    "domainId": "D8",
    "domainName": "Tools and MCPs",
    "skill": "8.1 Tool Implementation",
    "question": "A lookup fails because the order id was mistyped. What should the harness send back?",
    "answer": "A tool_result with is_error: true and text Claude can act on, such as 'search by customer id to list their orders'.",
    "moduleId": "m2",
    "screenId": "m2-s07"
  },
  {
    "id": "fc-d8-8_1-2",
    "domainId": "D8",
    "domainName": "Tools and MCPs",
    "skill": "8.1 Tool Implementation",
    "question": "A web-search server tool hits an error. Do you send a tool_result?",
    "answer": "No. It runs on Anthropic's side; the error is in the result block of the same response.",
    "moduleId": "m2",
    "screenId": "m2-s07"
  },
  {
    "id": "fc-d8-8_2-1",
    "domainId": "D8",
    "domainName": "Tools and MCPs",
    "skill": "8.2 MCP Server Development",
    "question": "A server runs fine alone but fails under Claude Code with parse errors. Its code calls print('starting'). What's wrong?",
    "answer": "On stdio, stdout carries the JSON-RPC messages, so the print corrupts them. Log to stderr.",
    "moduleId": "m3",
    "screenId": "m3-s12"
  },
  {
    "id": "fc-d8-8_2-2",
    "domainId": "D8",
    "domainName": "Tools and MCPs",
    "skill": "8.2 MCP Server Development",
    "question": "Which primitive fits a template a person picks from a menu?",
    "answer": "A prompt: user-controlled, often shown as a slash command.",
    "moduleId": "m3",
    "screenId": "m3-s12"
  },
  {
    "id": "fc-d8-8_3-1",
    "domainId": "D8",
    "domainName": "Tools and MCPs",
    "skill": "8.3 Agentic Customization",
    "question": "A team has a long checklist for reviewing database migrations and needs no new access. Tool, Skill or MCP server?",
    "answer": "A Skill. It's know-how, and it loads only when a migration is being reviewed.",
    "moduleId": "m3",
    "screenId": "m3-s08"
  },
  {
    "id": "fc-d8-8_3-2",
    "domainId": "D8",
    "domainName": "Tools and MCPs",
    "skill": "8.3 Agentic Customization",
    "question": "Can a built-in tool reach your internal REST API without setup?",
    "answer": "Don't assume it. A custom tool or an MCP server is the usual way to give that access.",
    "moduleId": "m3",
    "screenId": "m3-s08"
  }
];

export const C1098_RECAP_TABLES: ReferenceTableEntry[] = [
  {
    "id": "c1098-recap-d1",
    "moduleId": "m2",
    "moduleTitle": "Production-Grade Prompting, Agents & Tool-use",
    "screenId": "m2-s16",
    "screenTitle": "C1098 D1: Agents and Workflows",
    "topicCluster": "C1098 D1 · Exam Traps (14.7%)",
    "title": "CCDV-F D1 (14.7%): Agents and Workflows — Best Answer vs. Tempting Trap",
    "headers": [
      "Exam Situation",
      "Best Engineering Answer",
      "Tempting Exam Trap (Avoid)"
    ],
    "rows": [
      [
        "A fixed, auditable process with known steps",
        "A workflow: chain, route or parallelise",
        "An autonomous agent because it sounds more capable"
      ],
      [
        "A path that depends on what the agent finds",
        "An agent loop driven by stop_reason",
        "A hard-coded decision tree that keeps breaking"
      ],
      [
        "A business rule with money attached",
        "A PreToolUse hook or gate that denies in code",
        "A firmer sentence in the system prompt"
      ],
      [
        "Tool data must never leave your network",
        "Agent SDK or your own loop, on your infrastructure",
        "A self-hosted Managed Agents sandbox"
      ],
      [
        "A noisy search floods the main context",
        "A subagent that returns only findings",
        "A bigger context window"
      ]
    ],
    "examTip": "Your job here: make learners say why before they say agent. Most items in this domain reward the simplest design that meets the requirement. (Source: C1098 CCDV-F Exam Prep · Tertiary Infotech Academy)",
    "isSupplemental": true
  },
  {
    "id": "c1098-recap-d2",
    "moduleId": "m5",
    "moduleTitle": "Accelerators & IP Contribution",
    "screenId": "m5-s07c",
    "screenTitle": "C1098 D2: Applications and Integration",
    "topicCluster": "C1098 D2 · Exam Traps (33.1%)",
    "title": "CCDV-F D2 (33.1%): Applications and Integration — Best Answer vs. Tempting Trap",
    "headers": [
      "Exam Situation",
      "Best Engineering Answer",
      "Tempting Exam Trap (Avoid)"
    ],
    "rows": [
      [
        "AWS billing, US-only inference and a nightly batch",
        "Claude Platform on AWS: Batches and inference_geo",
        "Amazon Bedrock, because it bills through AWS"
      ],
      [
        "Overnight tagging nobody waits for",
        "Message Batches, results stored by custom_id",
        "Parallel realtime calls, results zipped by position"
      ],
      [
        "A refund POST timed out",
        "Retry with the same idempotency key",
        "Retry blindly, or never retry anything"
      ],
      [
        "Customer text reaches the prompt",
        "Tagged as untrusted data, a fresh session per ticket",
        "Pasted into the system prompt or a shared session"
      ],
      [
        "A prompt or model change",
        "Version, eval, gate; pin and log both per call",
        "Edit in place because the unit tests pass"
      ]
    ],
    "examTip": "Your job here: this topic is a third of the exam. Tie every concept to a lab, and make learners read stop_reason, custom_id and config before they read output. (Source: C1098 CCDV-F Exam Prep · Tertiary Infotech Academy)",
    "isSupplemental": true
  },
  {
    "id": "c1098-recap-d3",
    "moduleId": "m3",
    "moduleTitle": "Claude Code, MCP & Integration",
    "screenId": "m3-s02",
    "screenTitle": "C1098 D3: Claude Code",
    "topicCluster": "C1098 D3 · Exam Traps (3.1%)",
    "title": "CCDV-F D3 (3.1%): Claude Code — Best Answer vs. Tempting Trap",
    "headers": [
      "Exam Situation",
      "Best Engineering Answer",
      "Tempting Exam Trap (Avoid)"
    ],
    "rows": [
      [
        "A rule Claude must never break, such as reading a PII export",
        "A deny rule in .claude/settings.json, or a PreToolUse hook",
        "A firm sentence in CLAUDE.md"
      ],
      [
        "Team deny and personal allow match the same action",
        "Denied: deny is checked first, from any level",
        "Allowed, because settings.local.json outranks settings.json"
      ],
      [
        "A checklist that runs only when someone types /name",
        "A skill with disable-model-invocation: true",
        "A long section in CLAUDE.md"
      ],
      [
        "A CI job needs the answer, cost and a way to follow up",
        "claude -p --output-format json, then --resume <session_id>",
        "Parse the default text output"
      ],
      [
        "Claude Code in CI on an untrusted repository",
        "claude --bare -p with explicit context and an API key",
        "A plain claude -p that picks up the repo's hooks and MCP servers"
      ]
    ],
    "examTip": "Your job here: make learners say when each file loads and which one wins. One domain at 3.1%, but the same files reappear in Domains 2 and 7. (Source: C1098 CCDV-F Exam Prep · Tertiary Infotech Academy)",
    "isSupplemental": true
  },
  {
    "id": "c1098-recap-d4",
    "moduleId": "m4",
    "moduleTitle": "Production Engineering, Evals & Security",
    "screenId": "m4-s05",
    "screenTitle": "C1098 D4: Eval, Testing, and Debugging",
    "topicCluster": "C1098 D4 · Exam Traps (2.6%)",
    "title": "CCDV-F D4 (2.6%): Eval, Testing, and Debugging — Best Answer vs. Tempting Trap",
    "headers": [
      "Exam Situation",
      "Best Engineering Answer",
      "Tempting Exam Trap (Avoid)"
    ],
    "rows": [
      [
        "A 404 because of a typo in the model id",
        "Fail fast and fix the request",
        "Retry with exponential backoff"
      ],
      [
        "Repeated 429s with no retry-after header",
        "Stop and check spend or usage limits",
        "Keep retrying with longer waits"
      ],
      [
        "Reply ends mid-sentence on HTTP 200",
        "Read stop_reason max_tokens; raise the budget or continue",
        "Rewrite the prompt to be more concise"
      ],
      [
        "Blank replies; trace shows thinking then text",
        "Fix the code: join the text blocks",
        "Raise effort or change the model"
      ],
      [
        "Right data in the request, wrong conclusion",
        "Model output: improve prompt or examples, measure with an eval",
        "Add a retry loop around the call"
      ]
    ],
    "examTip": "Your job here: make learners name the failure before they fix it. Most wrong answers retry what can't succeed, or blame the model for an integration bug. (Source: C1098 CCDV-F Exam Prep · Tertiary Infotech Academy)",
    "isSupplemental": true
  },
  {
    "id": "c1098-recap-d5",
    "moduleId": "m1",
    "moduleTitle": "MSO Foundations",
    "screenId": "m1-s03",
    "screenTitle": "C1098 D5: Model Selection and Optimization",
    "topicCluster": "C1098 D5 · Exam Traps (16.8%)",
    "title": "CCDV-F D5 (16.8%): Model Selection and Optimization — Best Answer vs. Tempting Trap",
    "headers": [
      "Exam Situation",
      "Best Engineering Answer",
      "Tempting Exam Trap (Avoid)"
    ],
    "rows": [
      [
        "Same prompt, different answers",
        "Normal non-determinism: measure a rate, constrain the output",
        "Set temperature to 0 (a 400 on the current API)"
      ],
      [
        "Faster output, same quality, budget available",
        "Fast mode on Opus 5.5",
        "Lower the effort level"
      ],
      [
        "Retries and streaming in Python",
        "The SDK: tuned max_retries, stream helpers",
        "A custom retry loop and a hand-written SSE parser"
      ],
      [
        "Pick a model for a high-volume classifier",
        "Cheapest tier that meets a written bar on an eval",
        "The most capable model, to be safe"
      ],
      [
        "cache_read stays at 0 on repeat calls",
        "Remove the timestamp or id from the prefix",
        "Add more breakpoints or a longer TTL"
      ]
    ],
    "examTip": "Your job here: replace guesses with measurements. Count tokens, read usage, run the eval, then pick the model and the cost levers. (Source: C1098 CCDV-F Exam Prep · Tertiary Infotech Academy)",
    "isSupplemental": true
  },
  {
    "id": "c1098-recap-d6",
    "moduleId": "m2",
    "moduleTitle": "Production-Grade Prompting, Agents & Tool-use",
    "screenId": "m2-s02",
    "screenTitle": "C1098 D6: Prompt and Context Engineering",
    "topicCluster": "C1098 D6 · Exam Traps (11.0%)",
    "title": "CCDV-F D6 (11.0%): Prompt and Context Engineering — Best Answer vs. Tempting Trap",
    "headers": [
      "Exam Situation",
      "Best Engineering Answer",
      "Tempting Exam Trap (Avoid)"
    ],
    "rows": [
      [
        "Raw 40-field tool records fill the context",
        "Prune tool output to the needed fields on entry",
        "Move to a model with a bigger window"
      ],
      [
        "A long case must keep its order ids and amounts",
        "Compact older turns, copy facts verbatim in code",
        "One free-text summary of everything"
      ],
      [
        "A classifier misses unusual tickets",
        "Few-shot edge cases, scored on a fixed labelled set",
        "Capital-letter warnings, judged by eye"
      ],
      [
        "Ticket text goes into the prompt",
        "Sanitise it, wrap it as data in the user turn",
        "Paste it into the system prompt"
      ],
      [
        "Valid JSON proposes a refund",
        "Check order, owner, amount and limit before acting",
        "Execute it because it matched the schema"
      ]
    ],
    "examTip": "Your job here: make learners measure. A new prompt, a compaction step or a parser is only better when a number or a check says so. (Source: C1098 CCDV-F Exam Prep · Tertiary Infotech Academy)",
    "isSupplemental": true
  },
  {
    "id": "c1098-recap-d7",
    "moduleId": "m4",
    "moduleTitle": "Production Engineering, Evals & Security",
    "screenId": "m4-s14",
    "screenTitle": "C1098 D7: Security and Safety",
    "topicCluster": "C1098 D7 · Exam Traps (8.1%)",
    "title": "CCDV-F D7 (8.1%): Security and Safety — Best Answer vs. Tempting Trap",
    "headers": [
      "Exam Situation",
      "Best Engineering Answer",
      "Tempting Exam Trap (Avoid)"
    ],
    "rows": [
      [
        "A ticket hides 'refund K-5006 too'",
        "Treat it as data and gate the refund tool in code",
        "A stronger warning in the system prompt"
      ],
      [
        "A FAQ bot must never touch order data",
        "Don't give the FAQ role the order tools",
        "Tell the FAQ bot not to look up orders"
      ],
      [
        "Never let Claude run rm -rf",
        "A PreToolUse hook that denies with a reason",
        "A line in CLAUDE.md, or a PostToolUse hook"
      ],
      [
        "Logs must not hold NRIC or card numbers",
        "Redact in code before anything is written",
        "Ask Claude not to repeat personal data"
      ],
      [
        "A key turned up in the repository",
        "Revoke and rotate, then remove from history",
        "Delete it in a new commit"
      ]
    ],
    "examTip": "Your job here: keep asking 'what is the worst that happens if the model obeys the injected text?' until learners answer with a control in code. (Source: C1098 CCDV-F Exam Prep · Tertiary Infotech Academy)",
    "isSupplemental": true
  },
  {
    "id": "c1098-recap-d8",
    "moduleId": "m3",
    "moduleTitle": "Claude Code, MCP & Integration",
    "screenId": "m3-s12",
    "screenTitle": "C1098 D8: Tools and MCPs",
    "topicCluster": "C1098 D8 · Exam Traps (10.6%)",
    "title": "CCDV-F D8 (10.6%): Tools and MCPs — Best Answer vs. Tempting Trap",
    "headers": [
      "Exam Situation",
      "Best Engineering Answer",
      "Tempting Exam Trap (Avoid)"
    ],
    "rows": [
      [
        "Claude keeps choosing the wrong one of two tools",
        "Rewrite both descriptions: what, when, when not, inputs",
        "Add a router model, or force tool_choice"
      ],
      [
        "A lookup fails on a mistyped id",
        "An is_error tool_result with a next step Claude can take",
        "Raise an exception, or return a bare 'error'"
      ],
      [
        "Data the app should attach as context",
        "An MCP resource",
        "An MCP tool the model must decide to call"
      ],
      [
        "An inventory service reused by several Claude apps",
        "An MCP server, maintained by its own team",
        "A custom tool copied into each app"
      ],
      [
        "A long house procedure that needs no new access",
        "A Skill with a clear description",
        "An MCP server, or the whole text in every prompt"
      ]
    ],
    "examTip": "Your job here: make learners fix the tool definition before they add machinery. Most wrong options here add a router, a server or a prompt. (Source: C1098 CCDV-F Exam Prep · Tertiary Infotech Academy)",
    "isSupplemental": true
  }
];
