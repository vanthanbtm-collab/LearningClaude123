import type { CourseModule } from '../types/curriculum';

/**
 * Self-contained CCDV-F syllabus metadata (5 Modules, 29 Big Sections).
 * Contains zero verbatim third-party reading prose; all study content lives in
 * original Decision Tables, Interactive Mind Maps, Quizzes, Glossary & Studio Labs.
 */
export const COURSE_MODULES: CourseModule[] = [
  {
    "id": "m1",
    "number": 1,
    "shortLabel": "M1",
    "title": "MSO Foundations",
    "subtitle": "Tokens, context ceiling mechanics, sampling variance, Claude model tiers vs. adaptive thinking effort, prompting modes, and API transport shapes.",
    "description": "Core mechanics and decision rules for budgeting tokens, predicting non-deterministic API behavior, tuning reasoning independently of model tier, and picking sync/stream/async/batch transports.",
    "sourceFile": "",
    "sourceUrl": "",
    "totalMinutes": 59,
    "clusters": [
      {
        "id": "m1-cluster-module-orientation",
        "title": "Module Orientation",
        "screenIds": [
          "m1-s01"
        ]
      },
      {
        "id": "m1-cluster-how-llms-behave",
        "title": "How LLMs Behave",
        "screenIds": [
          "m1-s02"
        ]
      },
      {
        "id": "m1-cluster-models-reasoning",
        "title": "Models & Reasoning",
        "screenIds": [
          "m1-s03"
        ]
      },
      {
        "id": "m1-cluster-prompting-modes",
        "title": "Prompting Modes",
        "screenIds": [
          "m1-s04"
        ]
      },
      {
        "id": "m1-cluster-technical-substrate",
        "title": "Technical Substrate",
        "screenIds": [
          "m1-s05"
        ]
      },
      {
        "id": "m1-cluster-core-concepts",
        "title": "Core Concepts",
        "screenIds": [
          "m1-s06"
        ]
      },
      {
        "id": "m1-cluster-predict-the-behavior",
        "title": "Predict the Behavior",
        "screenIds": [
          "m1-s07"
        ]
      },
      {
        "id": "m1-cluster-key-takeaways",
        "title": "Key Takeaways",
        "screenIds": [
          "m1-s08"
        ]
      },
      {
        "id": "m1-cluster-key-takeaways-glossary",
        "title": "Key Takeaways & Glossary",
        "screenIds": [
          "m1-cert"
        ]
      }
    ],
    "screens": [
      {
        "id": "m1-s01",
        "moduleId": "m1",
        "code": "S01",
        "title": "What you will be able to do by the end",
        "kind": "orientation",
        "topicCluster": "Module Orientation",
        "durationMin": 2,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m1-s02",
        "moduleId": "m1",
        "code": "S02",
        "title": "How LLMs behave: tokens, context, sampling, non-determinism",
        "kind": "teaching",
        "topicCluster": "How LLMs Behave",
        "durationMin": 12,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-01"
        ]
      },
      {
        "id": "m1-s03",
        "moduleId": "m1",
        "code": "S03",
        "title": "Model options and reasoning modes",
        "kind": "teaching",
        "topicCluster": "Models & Reasoning",
        "durationMin": 10,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m1-s04",
        "moduleId": "m1",
        "code": "S04",
        "title": "Prompting modes: zero-shot, one-shot, multi-shot",
        "kind": "teaching",
        "topicCluster": "Prompting Modes",
        "durationMin": 8,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-01"
        ]
      },
      {
        "id": "m1-s05",
        "moduleId": "m1",
        "code": "S05",
        "title": "The technical substrate: SDKs, REST, streaming, async",
        "kind": "teaching",
        "topicCluster": "Technical Substrate",
        "durationMin": 12,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-02"
        ]
      },
      {
        "id": "m1-s06",
        "moduleId": "m1",
        "code": "S06",
        "title": "Module quiz",
        "kind": "quiz",
        "topicCluster": "Core Concepts",
        "durationMin": 5,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m1-s07",
        "moduleId": "m1",
        "code": "S07",
        "title": "Exercise: predict the behavior",
        "kind": "exercise",
        "topicCluster": "Predict the Behavior",
        "durationMin": 6,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m1-s08",
        "moduleId": "m1",
        "code": "S08",
        "title": "Recap: five takeaways",
        "kind": "recap",
        "topicCluster": "Key Takeaways",
        "durationMin": 2,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m1-cert",
        "moduleId": "m1",
        "code": "CERT",
        "title": "Congrats! You’ve successfully completed this module.",
        "kind": "complete",
        "topicCluster": "Key Takeaways & Glossary",
        "durationMin": 2,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      }
    ]
  },
  {
    "id": "m2",
    "number": 2,
    "shortLabel": "M2",
    "title": "Production-Grade Prompting, Agents & Tool-use",
    "subtitle": "Prompt failure triage, API structured outputs, extended thinking carry-back, tool schemas & exclusion conditions, safe SSE streaming, context compaction, production agents, memory scopes, and multimodal batches.",
    "description": "Production patterns for enforcing JSON schemas, avoiding wrong-tool routing, handling dropped streams, sizing context budgets, placing HITL gates, and scaling multimodal batches.",
    "sourceFile": "",
    "sourceUrl": "",
    "totalMinutes": 214,
    "clusters": [
      {
        "id": "m2-cluster-module-orientation",
        "title": "Module Orientation",
        "screenIds": [
          "m2-s01"
        ]
      },
      {
        "id": "m2-cluster-prompting-craft",
        "title": "Prompting Craft",
        "screenIds": [
          "m2-s02",
          "m2-s03",
          "m2-s04"
        ]
      },
      {
        "id": "m2-cluster-extended-thinking",
        "title": "Extended Thinking",
        "screenIds": [
          "m2-s05",
          "m2-s06"
        ]
      },
      {
        "id": "m2-cluster-tool-use-and-schema-design",
        "title": "Tool-use and Schema Design",
        "screenIds": [
          "m2-s07",
          "m2-s08",
          "m2-s09"
        ]
      },
      {
        "id": "m2-cluster-streaming-responses",
        "title": "Streaming Responses",
        "screenIds": [
          "m2-s10",
          "m2-s11",
          "m2-s12"
        ]
      },
      {
        "id": "m2-cluster-context-engineering",
        "title": "Context Engineering",
        "screenIds": [
          "m2-s13",
          "m2-s14",
          "m2-s15"
        ]
      },
      {
        "id": "m2-cluster-agent-construction",
        "title": "Agent Construction",
        "screenIds": [
          "m2-s16",
          "m2-s17",
          "m2-s18"
        ]
      },
      {
        "id": "m2-cluster-agent-memory",
        "title": "Agent Memory",
        "screenIds": [
          "m2-s19",
          "m2-s20",
          "m2-s21"
        ]
      },
      {
        "id": "m2-cluster-debug-task",
        "title": "Debug Task",
        "screenIds": [
          "m2-s22",
          "m2-s23"
        ]
      },
      {
        "id": "m2-cluster-multimodal-and-batch-ingestion",
        "title": "Multimodal and Batch Ingestion",
        "screenIds": [
          "m2-s24",
          "m2-s25",
          "m2-s26"
        ]
      },
      {
        "id": "m2-cluster-key-takeaways",
        "title": "Key Takeaways",
        "screenIds": [
          "m2-s27"
        ]
      },
      {
        "id": "m2-cluster-key-takeaways-glossary",
        "title": "Key Takeaways & Glossary",
        "screenIds": [
          "m2-s28",
          "m2-s29"
        ]
      }
    ],
    "screens": [
      {
        "id": "m2-s01",
        "moduleId": "m2",
        "code": "S01",
        "title": "What you will be able to do by the end",
        "kind": "orientation",
        "topicCluster": "Module Orientation",
        "durationMin": 2,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m2-s02",
        "moduleId": "m2",
        "code": "S02",
        "title": "System prompts, XML, few-shot, and output constraints",
        "kind": "teaching",
        "topicCluster": "Prompting Craft",
        "durationMin": 20,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-03"
        ]
      },
      {
        "id": "m2-s03",
        "moduleId": "m2",
        "code": "S03",
        "title": "The prompt that grew longer instead of better",
        "kind": "watch-out",
        "topicCluster": "Prompting Craft",
        "durationMin": 5,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-03"
        ]
      },
      {
        "id": "m2-s04",
        "moduleId": "m2",
        "code": "S04",
        "title": "Checkpoint 1 · Fix the broken prompt",
        "kind": "checkpoint",
        "topicCluster": "Prompting Craft",
        "durationMin": 4,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-03"
        ]
      },
      {
        "id": "m2-s05",
        "moduleId": "m2",
        "code": "S05",
        "title": "Extended Thinking: Turning reasoning on, calibrating effort, and reading it back correctly",
        "kind": "teaching",
        "topicCluster": "Extended Thinking",
        "durationMin": 12,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-04"
        ]
      },
      {
        "id": "m2-s06",
        "moduleId": "m2",
        "code": "S06",
        "title": "Checkpoint 2 · Decide when extended thinking earns its cost",
        "kind": "checkpoint",
        "topicCluster": "Extended Thinking",
        "durationMin": 3,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-04"
        ]
      },
      {
        "id": "m2-s07",
        "moduleId": "m2",
        "code": "S07",
        "title": "Tool Schemas Claude Selects Correctly: Definition, Loop, and Calling Patterns",
        "kind": "teaching",
        "topicCluster": "Tool-use and Schema Design",
        "durationMin": 20,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-05"
        ]
      },
      {
        "id": "m2-s08",
        "moduleId": "m2",
        "code": "S08",
        "title": "The description that sent Claude to the wrong tool",
        "kind": "watch-out",
        "topicCluster": "Tool-use and Schema Design",
        "durationMin": 5,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-05"
        ]
      },
      {
        "id": "m2-s09",
        "moduleId": "m2",
        "code": "S09",
        "title": "Checkpoint 3 · Spot and fix the schema bug",
        "kind": "checkpoint",
        "topicCluster": "Tool-use and Schema Design",
        "durationMin": 4,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-05"
        ]
      },
      {
        "id": "m2-s10",
        "moduleId": "m2",
        "code": "S10",
        "title": "Streaming responses and handling partial output without corrupting state",
        "kind": "teaching",
        "topicCluster": "Streaming Responses",
        "durationMin": 16,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-06"
        ]
      },
      {
        "id": "m2-s11",
        "moduleId": "m2",
        "code": "S11",
        "title": "The stream that left a half-written tool call in the history",
        "kind": "watch-out",
        "topicCluster": "Streaming Responses",
        "durationMin": 5,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-06"
        ]
      },
      {
        "id": "m2-s12",
        "moduleId": "m2",
        "code": "S12",
        "title": "Checkpoint 4 · Repair the broken stream handler",
        "kind": "checkpoint",
        "topicCluster": "Streaming Responses",
        "durationMin": 4,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-06"
        ]
      },
      {
        "id": "m2-s13",
        "moduleId": "m2",
        "code": "S13",
        "title": "Model selection and keeping multi-turn sessions in budget",
        "kind": "teaching",
        "topicCluster": "Context Engineering",
        "durationMin": 16,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-07"
        ]
      },
      {
        "id": "m2-s14",
        "moduleId": "m2",
        "code": "S14",
        "title": "The session that ran fine in development, then hit a ceiling in production",
        "kind": "watch-out",
        "topicCluster": "Context Engineering",
        "durationMin": 5,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-07"
        ]
      },
      {
        "id": "m2-s15",
        "moduleId": "m2",
        "code": "S15",
        "title": "Checkpoint 5 · Diagnose the context failure",
        "kind": "checkpoint",
        "topicCluster": "Context Engineering",
        "durationMin": 3,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-07"
        ]
      },
      {
        "id": "m2-s16",
        "moduleId": "m2",
        "code": "S16",
        "title": "Building a production agent: the loop, wiring paths, orchestration, and human-in-the-loop",
        "kind": "teaching",
        "topicCluster": "Agent Construction",
        "durationMin": 22,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-08"
        ]
      },
      {
        "id": "m2-s17",
        "moduleId": "m2",
        "code": "S17",
        "title": "The agent that edited a production file",
        "kind": "watch-out",
        "topicCluster": "Agent Construction",
        "durationMin": 5,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m2-s18",
        "moduleId": "m2",
        "code": "S18",
        "title": "Checkpoint 6 · Complete the agent wiring",
        "kind": "checkpoint",
        "topicCluster": "Agent Construction",
        "durationMin": 4,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m2-s19",
        "moduleId": "m2",
        "code": "S19",
        "title": "Choosing the right scope for state that survives sessions",
        "kind": "teaching",
        "topicCluster": "Agent Memory",
        "durationMin": 8,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m2-s20",
        "moduleId": "m2",
        "code": "S20",
        "title": "The agent that filled the window on session four",
        "kind": "watch-out",
        "topicCluster": "Agent Memory",
        "durationMin": 2,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m2-s21",
        "moduleId": "m2",
        "code": "S21",
        "title": "Checkpoint 7 · Choose the right memory pattern",
        "kind": "checkpoint",
        "topicCluster": "Agent Memory",
        "durationMin": 3,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m2-s22",
        "moduleId": "m2",
        "code": "S22",
        "title": "Cumulative debug task · Identify each bug",
        "kind": "cumulative",
        "topicCluster": "Debug Task",
        "durationMin": 8,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-08"
        ]
      },
      {
        "id": "m2-s23",
        "moduleId": "m2",
        "code": "S23",
        "title": "Cumulative debug task · Write the corrected version",
        "kind": "cumulative",
        "topicCluster": "Debug Task",
        "durationMin": 10,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-08"
        ]
      },
      {
        "id": "m2-s24",
        "moduleId": "m2",
        "code": "S24",
        "title": "Images, PDFs, and high-volume processing",
        "kind": "teaching",
        "topicCluster": "Multimodal and Batch Ingestion",
        "durationMin": 13,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m2-s25",
        "moduleId": "m2",
        "code": "S25",
        "title": "The batch job that was not actually a batch",
        "kind": "watch-out",
        "topicCluster": "Multimodal and Batch Ingestion",
        "durationMin": 4,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m2-s26",
        "moduleId": "m2",
        "code": "S26",
        "title": "Checkpoint 8 · Select the right input encoding for each scenario",
        "kind": "checkpoint",
        "topicCluster": "Multimodal and Batch Ingestion",
        "durationMin": 3,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m2-s27",
        "moduleId": "m2",
        "code": "S27",
        "title": "Eight takeaways, one per enabling objective",
        "kind": "recap",
        "topicCluster": "Key Takeaways",
        "durationMin": 3,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m2-s28",
        "moduleId": "m2",
        "code": "S28",
        "title": "Key terms from this module",
        "kind": "glossary",
        "topicCluster": "Key Takeaways & Glossary",
        "durationMin": 3,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m2-s29",
        "moduleId": "m2",
        "code": "S29",
        "title": "Congrats! You’ve successfully completed this module.",
        "kind": "complete",
        "topicCluster": "Key Takeaways & Glossary",
        "durationMin": 2,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      }
    ]
  },
  {
    "id": "m3",
    "number": 3,
    "shortLabel": "M3",
    "title": "Claude Code, MCP & Integration",
    "subtitle": "6 permission modes, 4-level settings hierarchy, durable context (CLAUDE.md, scoped rules, PreToolUse/PostToolUse hooks, subagents), portable plugins/skills, MCP servers, and enterprise OAuth/audit governance.",
    "description": "Hands-on governance and integration patterns for operating Claude Code safely across teams, headless CI pipelines, MCP servers, and regulated environments.",
    "sourceFile": "",
    "sourceUrl": "",
    "totalMinutes": 147,
    "clusters": [
      {
        "id": "m3-cluster-module-orientation",
        "title": "Module Orientation",
        "screenIds": [
          "m3-s01"
        ]
      },
      {
        "id": "m3-cluster-permission-modes-human-gates",
        "title": "Permission Modes & Human Gates",
        "screenIds": [
          "m3-s02",
          "m3-s03",
          "m3-s04"
        ]
      },
      {
        "id": "m3-cluster-durable-project-context",
        "title": "Durable Project Context",
        "screenIds": [
          "m3-s05",
          "m3-s06",
          "m3-s07"
        ]
      },
      {
        "id": "m3-cluster-packaging-workflows",
        "title": "Packaging Workflows",
        "screenIds": [
          "m3-s08",
          "m3-s09",
          "m3-s10",
          "m3-s11"
        ]
      },
      {
        "id": "m3-cluster-mcp-servers",
        "title": "MCP Servers",
        "screenIds": [
          "m3-s12",
          "m3-s13",
          "m3-s14"
        ]
      },
      {
        "id": "m3-cluster-enterprise-integration",
        "title": "Enterprise Integration",
        "screenIds": [
          "m3-s15",
          "m3-s16",
          "m3-s17"
        ]
      },
      {
        "id": "m3-cluster-cumulative-integration-task",
        "title": "Cumulative Integration Task",
        "screenIds": [
          "m3-s18",
          "m3-s19"
        ]
      },
      {
        "id": "m3-cluster-key-takeaways-glossary",
        "title": "Key Takeaways & Glossary",
        "screenIds": [
          "m3-s20",
          "m3-s20b",
          "m3-cert"
        ]
      }
    ],
    "screens": [
      {
        "id": "m3-s01",
        "moduleId": "m3",
        "code": "S01",
        "title": "What you will be able to do by the end",
        "kind": "orientation",
        "topicCluster": "Module Orientation",
        "durationMin": 2,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m3-s02",
        "moduleId": "m3",
        "code": "S02",
        "title": "Claude Code agent loop, permission modes, settings, and where a human gate goes",
        "kind": "teaching",
        "topicCluster": "Permission Modes & Human Gates",
        "durationMin": 17,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-09"
        ]
      },
      {
        "id": "m3-s03",
        "moduleId": "m3",
        "code": "S03",
        "title": "The bypass mode that removed the one prompt that mattered",
        "kind": "watch-out",
        "topicCluster": "Permission Modes & Human Gates",
        "durationMin": 3,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-09"
        ]
      },
      {
        "id": "m3-s04",
        "moduleId": "m3",
        "code": "S04",
        "title": "Checkpoint 1: assemble the settings file and place the human gate",
        "kind": "checkpoint",
        "topicCluster": "Permission Modes & Human Gates",
        "durationMin": 4,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-09"
        ]
      },
      {
        "id": "m3-s05",
        "moduleId": "m3",
        "code": "S05",
        "title": "Durable project context with CLAUDE.md, rules files, hooks, and subagents",
        "kind": "teaching",
        "topicCluster": "Durable Project Context",
        "durationMin": 20,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-10",
          "lab-11"
        ]
      },
      {
        "id": "m3-s06",
        "moduleId": "m3",
        "code": "S06",
        "title": "The CLAUDE.md that kept growing until the rules stopped landing",
        "kind": "watch-out",
        "topicCluster": "Durable Project Context",
        "durationMin": 4,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-10"
        ]
      },
      {
        "id": "m3-s07",
        "moduleId": "m3",
        "code": "S07",
        "title": "Checkpoint 2: drag the correct value",
        "kind": "checkpoint",
        "topicCluster": "Durable Project Context",
        "durationMin": 3,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-11"
        ]
      },
      {
        "id": "m3-s08",
        "moduleId": "m3",
        "code": "S08",
        "title": "Packaging a workflow as a plugin: skills, custom commands, and marketplace install",
        "kind": "teaching",
        "topicCluster": "Packaging Workflows",
        "durationMin": 8,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-12"
        ]
      },
      {
        "id": "m3-s09",
        "moduleId": "m3",
        "code": "S09",
        "title": "Checkpoint 3: place the skill in the right runtime",
        "kind": "checkpoint",
        "topicCluster": "Packaging Workflows",
        "durationMin": 3,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-12"
        ]
      },
      {
        "id": "m3-s10",
        "moduleId": "m3",
        "code": "S10",
        "title": "The plugin that installed on your machine and failed on everyone else’s",
        "kind": "watch-out",
        "topicCluster": "Packaging Workflows",
        "durationMin": 3,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-12"
        ]
      },
      {
        "id": "m3-s11",
        "moduleId": "m3",
        "code": "S11",
        "title": "Checkpoint 4: fix the broken plugin definition",
        "kind": "checkpoint",
        "topicCluster": "Packaging Workflows",
        "durationMin": 4,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-12"
        ]
      },
      {
        "id": "m3-s12",
        "moduleId": "m3",
        "code": "S12",
        "title": "Building and configuring an MCP server: transport, scope, and the GitHub server",
        "kind": "teaching",
        "topicCluster": "MCP Servers",
        "durationMin": 21,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-13"
        ]
      },
      {
        "id": "m3-s13",
        "moduleId": "m3",
        "code": "S13",
        "title": "The API key that traveled with the configuration file into the repository",
        "kind": "watch-out",
        "topicCluster": "MCP Servers",
        "durationMin": 4,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-13"
        ]
      },
      {
        "id": "m3-s14",
        "moduleId": "m3",
        "code": "S14",
        "title": "Checkpoint 5: match transport and scope to each deployment scenario",
        "kind": "checkpoint",
        "topicCluster": "MCP Servers",
        "durationMin": 4,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-13"
        ]
      },
      {
        "id": "m3-s15",
        "moduleId": "m3",
        "code": "S15",
        "title": "Connecting Claude to enterprise systems and authenticating it securely",
        "kind": "teaching",
        "topicCluster": "Enterprise Integration",
        "durationMin": 18,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-13"
        ]
      },
      {
        "id": "m3-s16",
        "moduleId": "m3",
        "code": "S16",
        "title": "The OAuth connection that worked in staging and failed in production",
        "kind": "watch-out",
        "topicCluster": "Enterprise Integration",
        "durationMin": 3,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-13"
        ]
      },
      {
        "id": "m3-s17",
        "moduleId": "m3",
        "code": "S17",
        "title": "Checkpoint 6: diagnose the authentication failure from a trace",
        "kind": "checkpoint",
        "topicCluster": "Enterprise Integration",
        "durationMin": 3,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m3-s18",
        "moduleId": "m3",
        "code": "S18",
        "title": "Cumulative integration task: checkpoint",
        "kind": "cumulative",
        "topicCluster": "Cumulative Integration Task",
        "durationMin": 6,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-14"
        ]
      },
      {
        "id": "m3-s19",
        "moduleId": "m3",
        "code": "S19",
        "title": "Cumulative integration task: assembly",
        "kind": "cumulative",
        "topicCluster": "Cumulative Integration Task",
        "durationMin": 6,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-14"
        ]
      },
      {
        "id": "m3-s20",
        "moduleId": "m3",
        "code": "S20",
        "title": "Seven key takeaways",
        "kind": "recap",
        "topicCluster": "Key Takeaways & Glossary",
        "durationMin": 6,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m3-s20b",
        "moduleId": "m3",
        "code": "S20B",
        "title": "Key terms from this module",
        "kind": "glossary",
        "topicCluster": "Key Takeaways & Glossary",
        "durationMin": 3,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m3-cert",
        "moduleId": "m3",
        "code": "CERT",
        "title": "Congrats! You’ve successfully completed this module.",
        "kind": "complete",
        "topicCluster": "Key Takeaways & Glossary",
        "durationMin": 2,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      }
    ]
  },
  {
    "id": "m4",
    "number": 4,
    "shortLabel": "M4",
    "title": "Production Engineering, Evals & Security",
    "subtitle": "Pre-build design docs, code graders & calibrated LLM judges, 4-level seam testing & tracing, retriable vs. terminal retry triage, production model routing, prompt caching & multi-agent cost budgets, and layered prompt-injection defense.",
    "description": "Verification, observability, reliability, cost control, and OS-sandboxed security patterns required to pass regulated production reviews.",
    "sourceFile": "",
    "sourceUrl": "",
    "totalMinutes": 216,
    "clusters": [
      {
        "id": "m4-cluster-module-orientation",
        "title": "Module Orientation",
        "screenIds": [
          "m4-s01"
        ]
      },
      {
        "id": "m4-cluster-evals-judges",
        "title": "Evals & Judges",
        "screenIds": [
          "m4-s02",
          "m4-s03",
          "m4-s04"
        ]
      },
      {
        "id": "m4-cluster-testing-tracing",
        "title": "Testing & Tracing",
        "screenIds": [
          "m4-s05",
          "m4-s06",
          "m4-s07"
        ]
      },
      {
        "id": "m4-cluster-failure-handling",
        "title": "Failure Handling",
        "screenIds": [
          "m4-s08",
          "m4-s09",
          "m4-s10"
        ]
      },
      {
        "id": "m4-cluster-model-selection",
        "title": "Model Selection",
        "screenIds": [
          "m4-s10a",
          "m4-s10b"
        ]
      },
      {
        "id": "m4-cluster-cost-orchestration",
        "title": "Cost & Orchestration",
        "screenIds": [
          "m4-s11",
          "m4-s12",
          "m4-s13"
        ]
      },
      {
        "id": "m4-cluster-security",
        "title": "Security",
        "screenIds": [
          "m4-s14",
          "m4-s15",
          "m4-s16"
        ]
      },
      {
        "id": "m4-cluster-cumulative-hardening",
        "title": "Cumulative Hardening",
        "screenIds": [
          "m4-s17",
          "m4-s18"
        ]
      },
      {
        "id": "m4-cluster-key-takeaways-glossary",
        "title": "Key Takeaways & Glossary",
        "screenIds": [
          "m4-s19",
          "m4-s19b",
          "m4-cert"
        ]
      }
    ],
    "screens": [
      {
        "id": "m4-s01",
        "moduleId": "m4",
        "code": "S01",
        "title": "What you will be able to do by the end",
        "kind": "orientation",
        "topicCluster": "Module Orientation",
        "durationMin": 2,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m4-s02",
        "moduleId": "m4",
        "code": "S02",
        "title": "Defining done before you ship: evals and a calibrated judge",
        "kind": "teaching",
        "topicCluster": "Evals & Judges",
        "durationMin": 20,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-15"
        ]
      },
      {
        "id": "m4-s03",
        "moduleId": "m4",
        "code": "S03",
        "title": "The demo that passed and the edge case that did not",
        "kind": "watch-out",
        "topicCluster": "Evals & Judges",
        "durationMin": 7,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-15"
        ]
      },
      {
        "id": "m4-s04",
        "moduleId": "m4",
        "code": "S04",
        "title": "Complete a partial eval for a summarization feature",
        "kind": "checkpoint",
        "topicCluster": "Evals & Judges",
        "durationMin": 9,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-15"
        ]
      },
      {
        "id": "m4-s05",
        "moduleId": "m4",
        "code": "S05",
        "title": "Testing and tracing",
        "kind": "teaching",
        "topicCluster": "Testing & Tracing",
        "durationMin": 14,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-16"
        ]
      },
      {
        "id": "m4-s06",
        "moduleId": "m4",
        "code": "S06",
        "title": "The pieces passed and the seam broke",
        "kind": "watch-out",
        "topicCluster": "Testing & Tracing",
        "durationMin": 8,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-16"
        ]
      },
      {
        "id": "m4-s07",
        "moduleId": "m4",
        "code": "S07",
        "title": "Diagnose which test level a failure belongs to",
        "kind": "checkpoint",
        "topicCluster": "Testing & Tracing",
        "durationMin": 10,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-16"
        ]
      },
      {
        "id": "m4-s08",
        "moduleId": "m4",
        "code": "S08",
        "title": "Surviving production failure: tool errors",
        "kind": "teaching",
        "topicCluster": "Failure Handling",
        "durationMin": 12,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-17"
        ]
      },
      {
        "id": "m4-s09",
        "moduleId": "m4",
        "code": "S09",
        "title": "The call that never failed in development",
        "kind": "watch-out",
        "topicCluster": "Failure Handling",
        "durationMin": 6,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-17"
        ]
      },
      {
        "id": "m4-s10",
        "moduleId": "m4",
        "code": "S10",
        "title": "Repair the broken error and retry path",
        "kind": "checkpoint",
        "topicCluster": "Failure Handling",
        "durationMin": 8,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-17"
        ]
      },
      {
        "id": "m4-s10a",
        "moduleId": "m4",
        "code": "S10A",
        "title": "Model selection in production",
        "kind": "teaching",
        "topicCluster": "Model Selection",
        "durationMin": 10,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m4-s10b",
        "moduleId": "m4",
        "code": "S10B",
        "title": "Choose the model and name the deciding constraint",
        "kind": "checkpoint",
        "topicCluster": "Model Selection",
        "durationMin": 2,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m4-s11",
        "moduleId": "m4",
        "code": "S11",
        "title": "Keeping cost, latency, and reliability in budget across agents",
        "kind": "teaching",
        "topicCluster": "Cost & Orchestration",
        "durationMin": 29,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-17"
        ]
      },
      {
        "id": "m4-s12",
        "moduleId": "m4",
        "code": "S12",
        "title": "The parallel fan-out that tripled the bill",
        "kind": "watch-out",
        "topicCluster": "Cost & Orchestration",
        "durationMin": 6,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-17"
        ]
      },
      {
        "id": "m4-s13",
        "moduleId": "m4",
        "code": "S13",
        "title": "Match each task to its agent type and cost lever",
        "kind": "checkpoint",
        "topicCluster": "Cost & Orchestration",
        "durationMin": 8,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m4-s14",
        "moduleId": "m4",
        "code": "S14",
        "title": "Securing the integration against untrusted input and a regulated review",
        "kind": "teaching",
        "topicCluster": "Security",
        "durationMin": 24,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-18"
        ]
      },
      {
        "id": "m4-s15",
        "moduleId": "m4",
        "code": "S15",
        "title": "The fetched page that gave the orders",
        "kind": "watch-out",
        "topicCluster": "Security",
        "durationMin": 8,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-18"
        ]
      },
      {
        "id": "m4-s16",
        "moduleId": "m4",
        "code": "S16",
        "title": "Assemble the minimal secure configuration for a fetch-and-write agent",
        "kind": "checkpoint",
        "topicCluster": "Security",
        "durationMin": 10,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-18"
        ]
      },
      {
        "id": "m4-s17",
        "moduleId": "m4",
        "code": "S17",
        "title": "Cumulative production-hardening task: find the three defects and explain each",
        "kind": "cumulative",
        "topicCluster": "Cumulative Hardening",
        "durationMin": 7,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-18"
        ]
      },
      {
        "id": "m4-s18",
        "moduleId": "m4",
        "code": "S18",
        "title": "Cumulative production-hardening task: write the corrected version",
        "kind": "cumulative",
        "topicCluster": "Cumulative Hardening",
        "durationMin": 8,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-18"
        ]
      },
      {
        "id": "m4-s19",
        "moduleId": "m4",
        "code": "S19",
        "title": "Key takeaways",
        "kind": "recap",
        "topicCluster": "Key Takeaways & Glossary",
        "durationMin": 3,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m4-s19b",
        "moduleId": "m4",
        "code": "S19B",
        "title": "Key terms from this module",
        "kind": "glossary",
        "topicCluster": "Key Takeaways & Glossary",
        "durationMin": 3,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m4-cert",
        "moduleId": "m4",
        "code": "CERT",
        "title": "Congrats! You’ve successfully completed this module.",
        "kind": "complete",
        "topicCluster": "Key Takeaways & Glossary",
        "durationMin": 2,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      }
    ]
  },
  {
    "id": "m5",
    "number": 5,
    "shortLabel": "M5",
    "title": "Accelerators & IP Contribution",
    "subtitle": "Packaging reusable accelerators, IP clearance & contribution channels, functional vs. infrastructure requirements, lifecycle gates, cloud deployment & snapshot pinning, compliance-first platform evaluation, and multi-component trust boundaries.",
    "description": "End-to-end delivery discipline turning working builds into reusable assets and compliant multi-cloud deployments across First-Party API, AWS Bedrock, Vertex AI, and Microsoft Foundry.",
    "sourceFile": "",
    "sourceUrl": "",
    "totalMinutes": 139,
    "clusters": [
      {
        "id": "m5-cluster-module-orientation",
        "title": "Module Orientation",
        "screenIds": [
          "m5-s01"
        ]
      },
      {
        "id": "m5-cluster-packaging-for-reuse",
        "title": "Packaging for Reuse",
        "screenIds": [
          "m5-s02",
          "m5-s03",
          "m5-s04"
        ]
      },
      {
        "id": "m5-cluster-contributing-back",
        "title": "Contributing Back",
        "screenIds": [
          "m5-s05",
          "m5-s06",
          "m5-s07"
        ]
      },
      {
        "id": "m5-cluster-requirements-lifecycle",
        "title": "Requirements & Lifecycle",
        "screenIds": [
          "m5-s07a",
          "m5-s07b",
          "m5-s07c",
          "m5-s07d"
        ]
      },
      {
        "id": "m5-cluster-deployment-versioning",
        "title": "Deployment & Versioning",
        "screenIds": [
          "m5-s08",
          "m5-s09",
          "m5-s10"
        ]
      },
      {
        "id": "m5-cluster-comparing-platforms",
        "title": "Comparing Platforms",
        "screenIds": [
          "m5-s11",
          "m5-s12",
          "m5-s13"
        ]
      },
      {
        "id": "m5-cluster-trust-boundaries",
        "title": "Trust Boundaries",
        "screenIds": [
          "m5-s14",
          "m5-s15",
          "m5-s16"
        ]
      },
      {
        "id": "m5-cluster-cumulative-wrap-up",
        "title": "Cumulative & Wrap-up",
        "screenIds": [
          "m5-s17",
          "m5-s18",
          "m5-s19"
        ]
      },
      {
        "id": "m5-cluster-key-takeaways-glossary",
        "title": "Key Takeaways & Glossary",
        "screenIds": [
          "m5-s19b",
          "m5-cert"
        ]
      }
    ],
    "screens": [
      {
        "id": "m5-s01",
        "moduleId": "m5",
        "code": "S01",
        "title": "What you will be able to do by the end",
        "kind": "orientation",
        "topicCluster": "Module Orientation",
        "durationMin": 2,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m5-s02",
        "moduleId": "m5",
        "code": "S02",
        "title": "Packaging a working build so the next engagement starts from an asset",
        "kind": "teaching",
        "topicCluster": "Packaging for Reuse",
        "durationMin": 16,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-19"
        ]
      },
      {
        "id": "m5-s03",
        "moduleId": "m5",
        "code": "S03",
        "title": "The template that shipped fast and could not be reused",
        "kind": "watch-out",
        "topicCluster": "Packaging for Reuse",
        "durationMin": 2,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-19"
        ]
      },
      {
        "id": "m5-s04",
        "moduleId": "m5",
        "code": "S04",
        "title": "Checkpoint 1: Fix the broken accelerator template",
        "kind": "checkpoint",
        "topicCluster": "Packaging for Reuse",
        "durationMin": 4,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-19"
        ]
      },
      {
        "id": "m5-s05",
        "moduleId": "m5",
        "code": "S05",
        "title": "Moving an asset from private reuse into shared infrastructure a maintainer accepts",
        "kind": "teaching",
        "topicCluster": "Contributing Back",
        "durationMin": 12,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-19"
        ]
      },
      {
        "id": "m5-s06",
        "moduleId": "m5",
        "code": "S06",
        "title": "The pull request a maintainer could not verify",
        "kind": "watch-out",
        "topicCluster": "Contributing Back",
        "durationMin": 2,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m5-s07",
        "moduleId": "m5",
        "code": "S07",
        "title": "Checkpoint 2: Choose the contribution channel and the readiness fix",
        "kind": "checkpoint",
        "topicCluster": "Contributing Back",
        "durationMin": 3,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m5-s07a",
        "moduleId": "m5",
        "code": "S07A",
        "title": "From business requirements to functional and infrastructure requirements",
        "kind": "teaching",
        "topicCluster": "Requirements & Lifecycle",
        "durationMin": 8,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m5-s07b",
        "moduleId": "m5",
        "code": "S07B",
        "title": "Checkpoint 3: extract the requirements",
        "kind": "checkpoint",
        "topicCluster": "Requirements & Lifecycle",
        "durationMin": 2,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m5-s07c",
        "moduleId": "m5",
        "code": "S07C",
        "title": "Systems lifecycle for Claude applications",
        "kind": "teaching",
        "topicCluster": "Requirements & Lifecycle",
        "durationMin": 8,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m5-s07d",
        "moduleId": "m5",
        "code": "S07D",
        "title": "Checkpoint 4: place the work in the right phase",
        "kind": "checkpoint",
        "topicCluster": "Requirements & Lifecycle",
        "durationMin": 2,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m5-s08",
        "moduleId": "m5",
        "code": "S08",
        "title": "Choosing where a Claude workload runs and versioning what ships",
        "kind": "teaching",
        "topicCluster": "Deployment & Versioning",
        "durationMin": 15,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-20"
        ]
      },
      {
        "id": "m5-s09",
        "moduleId": "m5",
        "code": "S09",
        "title": "The deployment that broke when the model alias moved",
        "kind": "watch-out",
        "topicCluster": "Deployment & Versioning",
        "durationMin": 3,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-20"
        ]
      },
      {
        "id": "m5-s10",
        "moduleId": "m5",
        "code": "S10",
        "title": "Checkpoint 5: Match the deployment platform and version pin to each scenario",
        "kind": "checkpoint",
        "topicCluster": "Deployment & Versioning",
        "durationMin": 4,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-20"
        ]
      },
      {
        "id": "m5-s11",
        "moduleId": "m5",
        "code": "S11",
        "title": "Comparing platforms on latency, compliance, and cost so the choice survives review",
        "kind": "teaching",
        "topicCluster": "Comparing Platforms",
        "durationMin": 12,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-20"
        ]
      },
      {
        "id": "m5-s12",
        "moduleId": "m5",
        "code": "S12",
        "title": "The platform picked on familiarity that failed residency",
        "kind": "watch-out",
        "topicCluster": "Comparing Platforms",
        "durationMin": 2,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-20"
        ]
      },
      {
        "id": "m5-s13",
        "moduleId": "m5",
        "code": "S13",
        "title": "Checkpoint 6: Diagnose the platform mismatch from a comparison trace",
        "kind": "checkpoint",
        "topicCluster": "Comparing Platforms",
        "durationMin": 3,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m5-s14",
        "moduleId": "m5",
        "code": "S14",
        "title": "Coordinating several Claude deployments with the trust boundaries holding under review",
        "kind": "teaching",
        "topicCluster": "Trust Boundaries",
        "durationMin": 14,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-21"
        ]
      },
      {
        "id": "m5-s15",
        "moduleId": "m5",
        "code": "S15",
        "title": "The seam nobody marked as a boundary",
        "kind": "watch-out",
        "topicCluster": "Trust Boundaries",
        "durationMin": 2,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-21"
        ]
      },
      {
        "id": "m5-s16",
        "moduleId": "m5",
        "code": "S16",
        "title": "Checkpoint 7: Complete the multi-component boundary configuration",
        "kind": "checkpoint",
        "topicCluster": "Trust Boundaries",
        "durationMin": 3,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-21"
        ]
      },
      {
        "id": "m5-s17",
        "moduleId": "m5",
        "code": "S17",
        "title": "Cumulative task: Find all three, explain each, write the correction",
        "kind": "cumulative",
        "topicCluster": "Cumulative & Wrap-up",
        "durationMin": 6,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-21"
        ]
      },
      {
        "id": "m5-s18",
        "moduleId": "m5",
        "code": "S18",
        "title": "Cumulative task: assemble and verify the corrected deployment",
        "kind": "cumulative",
        "topicCluster": "Cumulative & Wrap-up",
        "durationMin": 6,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": [
          "lab-21"
        ]
      },
      {
        "id": "m5-s19",
        "moduleId": "m5",
        "code": "S19",
        "title": "Key takeaways",
        "kind": "recap",
        "topicCluster": "Cumulative & Wrap-up",
        "durationMin": 3,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m5-s19b",
        "moduleId": "m5",
        "code": "S19B",
        "title": "Key terms from this module",
        "kind": "glossary",
        "topicCluster": "Key Takeaways & Glossary",
        "durationMin": 3,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      },
      {
        "id": "m5-cert",
        "moduleId": "m5",
        "code": "CERT",
        "title": "Congrats! You’ve successfully completed this module.",
        "kind": "complete",
        "topicCluster": "Key Takeaways & Glossary",
        "durationMin": 2,
        "wordCount": 0,
        "blocks": [],
        "rawMarkdown": "",
        "relatedLabIds": []
      }
    ]
  }
];

export function getModuleById(moduleId: string): CourseModule | undefined {
  return COURSE_MODULES.find((m) => m.id === moduleId);
}
