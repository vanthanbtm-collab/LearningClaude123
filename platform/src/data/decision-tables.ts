import type { DecisionScenario, ReferenceTableEntry } from '../types/curriculum';
import { DECISION_SCENARIOS_BY_TABLE_ID } from './decision-scenarios';
import { getCodeExampleForTable } from './decision-code-examples';
import { EXTENDED_SUPPLEMENTAL_TABLES } from './decision-tables-extended';
import { COMPLETE_MIGRATION_TABLES } from './decision-tables-complete';
import { C1098_RECAP_TABLES } from './c1098-blueprint';
import { C1098_QUIZZES } from './quizzes/c1098-quizzes';

/**
 * Curated supplemental engineering decision tables filling key exam & study gaps
 * across all 5 modules (18 Exam Cheat-Sheets paired with 36 realistic interactive scenarios).
 */
const RAW_SUPPLEMENTAL_TABLES: ReferenceTableEntry[] = [
  // =========================================================================
  // MODULE 1: MSO FOUNDATIONS (fills M1 from 0 -> 4 tables!)
  // =========================================================================
  {
    id: 'sup-m1-models-reasoning',
    moduleId: 'm1',
    moduleTitle: 'MSO Foundations',
    screenId: 'm1-s03',
    screenTitle: 'Model options and reasoning modes',
    topicCluster: 'Models & Reasoning',
    title: 'Claude Model Capability Tiers vs. Adaptive Thinking Effort',
    headers: ['Lever / Tier', 'Speed & Cost Profile', 'Best Fit Workloads', 'Exam Rule / Trade-off'],
    rows: [
      [
        'Haiku',
        'Fastest latency · lowest per-token cost',
        'High-volume classification, routing, simple extraction, quick guardrails, real-time autocomplete',
        'Step down to Haiku only when evals confirm quality stays above your reliability floor.',
      ],
      [
        'Sonnet',
        'Balanced speed, cost & high coding/agent intelligence',
        'Default choice for production apps, Claude Code, tool-use agents, and multi-turn workflows',
        'Start with Sonnet as your baseline and move up or down deliberately on measured task signals.',
      ],
      [
        'Opus',
        'Highest reasoning capability · higher cost & latency',
        'Complex multi-file architecture, deep root-cause debugging, subtle synthesis, and high-stakes judgment',
        'Reserve for hard tasks where Sonnet fails evals; do not default to Opus for mechanical lookups.',
      ],
      [
        'Adaptive Thinking (effort)',
        'Adds reasoning output tokens per call (off / low / medium / high)',
        'Multi-step math, constraint planning, debugging, and agentic tool sequencing',
        'Separate, composable lever from model choice — tune with effort rather than deprecated budget_tokens.',
      ],
    ],
    examTip:
      'Model choice and reasoning mode are independent levers: turning on higher effort on Sonnet often beats blindly upgrading to Opus for every call.',
    isSupplemental: true,
  },
  {
    id: 'sup-m1-prompting-modes',
    moduleId: 'm1',
    moduleTitle: 'MSO Foundations',
    screenId: 'm1-s04',
    screenTitle: 'Prompting modes: zero-shot, one-shot, multi-shot',
    topicCluster: 'Prompting Modes',
    title: 'Prompting Modes: Zero-Shot vs. One-Shot vs. Multi-Shot',
    headers: ['Mode', 'Examples Included', 'Token Cost & Latency', 'When to Choose', 'Common Failure Trap'],
    rows: [
      [
        'Zero-shot',
        '0 examples (instructions only)',
        'Lowest input tokens & fastest TTFT',
        'Well-defined tasks where clear system instructions + structured outputs already pass evals',
        'Output format drift or inconsistent edge-case labels when instructions are ambiguous.',
      ],
      [
        'One-shot',
        '1 worked example',
        'Small incremental input cost',
        'Anchoring a specific output shape, tone, or JSON/XML template cleanly',
        'Model can overfit to the single example’s surface phrasing or ignore edge cases.',
      ],
      [
        'Multi-shot (Few-shot)',
        '2–5+ diverse worked examples',
        'Highest input token cost (mitigate with prompt caching)',
        'Ambiguous classification, nuanced edge cases, domain-specific conventions, and strict formatting',
        'Unrepresentative or contradictory examples confuse the model and inflate context budget.',
      ],
    ],
    examTip:
      'Start zero-shot, inspect real failure modes, then add targeted multi-shot examples wrapped in XML tags (<sample_input>/<ideal_output>) to cover the exact edge cases that fail.',
    isSupplemental: true,
  },
  {
    id: 'sup-m1-request-shapes',
    moduleId: 'm1',
    moduleTitle: 'MSO Foundations',
    screenId: 'm1-s05',
    screenTitle: 'The technical substrate: SDKs, REST, streaming, async',
    topicCluster: 'Technical Substrate',
    title: 'API Access & Request Shape Decision Matrix',
    headers: ['Pattern', 'Transport / Client', 'Latency & Cost Profile', 'Best Fit Scenario', 'Anti-Pattern to Avoid'],
    rows: [
      [
        'Synchronous (SDK)',
        'Anthropic SDK over HTTPS REST',
        'Waits for full response; standard per-token rate',
        'Short backend classifications, simple scripts, and single-turn pipelines with no live user waiting',
        'Using sync calls for long user-facing replies (causes blank-screen wait) or 10k-item loops.',
      ],
      [
        'Streaming (SSE)',
        'Server-Sent Events (`messages.stream`)',
        'Lowest perceived latency (fast first token); standard rate',
        'Interactive chat UIs, coding assistants, and long-form generation',
        'Parsing or executing a partial tool_use JSON block before content_block_stop & message_stop.',
      ],
      [
        'Async / Concurrent',
        'Python `AsyncAnthropic` (`async/await`) or TS `Promise`',
        'Non-blocking throughput; standard rate',
        'Webhooks and real-time services handling dozens of concurrent live user requests',
        'Unbounded parallel fan-out without rate-limit backoff or concurrency caps.',
      ],
      [
        'Message Batches API',
        'Asynchronous bulk batch submission + polling',
        'Up to 24h turnaround · ~50% lower per-token cost',
        'Nightly document pipelines, offline eval runs, and multi-thousand-record backfills',
        'Calling the real-time synchronous endpoint in a loop for offline bulk jobs (hits 429 & doubles cost).',
      ],
    ],
    examTip:
      'Prefer the official Anthropic SDK over raw REST for built-in typing, retries, and stream helpers; reserve the Message Batches API for offline high-volume workloads.',
    isSupplemental: true,
  },
  {
    id: 'sup-m1-llm-edge-behaviors',
    moduleId: 'm1',
    moduleTitle: 'MSO Foundations',
    screenId: 'm1-s02',
    screenTitle: 'How LLMs behave: tokens, context, sampling, non-determinism',
    topicCluster: 'How LLMs Behave',
    title: 'Context Ceiling & Non-Determinism Edge Behaviors',
    headers: ['Runtime Condition', 'What the API Does', 'Why It Breaks in Production', 'Required Engineering Fix'],
    rows: [
      [
        'Input exceeds context window',
        'Immediate HTTP 400 validation error before generation starts',
        'Works in dev with short inputs; fails in prod when long documents or verbose tool results pile up',
        'Measure with count_tokens, prune bulky tool results, or compact history before sending.',
      ],
      [
        'Hits ceiling mid-generation',
        'Stops early and returns partial output with stop_reason="model_context_window_exceeded"',
        'No exception is thrown — code blindly assuming complete output saves truncated text or invalid JSON',
        'Inspect stop_reason on every response; trim/summarize conversation history and retry cleanly.',
      ],
      [
        'Sampling variance across runs',
        'Same prompt produces slightly different wording even at low/zero temperature',
        'Exact-string unit tests (`assert out == "..."`) flake unpredictably',
        'Write evals that assert structural properties, parsed fields, or calibrated rubric criteria.',
      ],
      [
        'Tokenizer differences',
        'Characters-per-token varies by language, code vs prose, and model generation',
        'Hardcoded char/4 estimates undercount code, JSON, or non-English text and blow budgets',
        'Think and budget in tokens; verify counts via the model’s token-counting endpoint at build time.',
      ],
    ],
    examTip:
      'Never rely on exact-string equality tests or word-count heuristics — always check stop_reason and measure budgets in tokens.',
    isSupplemental: true,
  },

  // =========================================================================
  // MODULE 2: PROMPTING, AGENTS & TOOL-USE (4 supplemental tables)
  // =========================================================================
  {
    id: 'sup-m2-prompt-triage',
    moduleId: 'm2',
    moduleTitle: 'Production-Grade Prompting, Agents & Tool-use',
    screenId: 'm2-s02',
    screenTitle: 'System prompts, XML, few-shot, and output constraints',
    topicCluster: 'Prompt Craft & Structured Outputs',
    title: 'Prompt Failure Symptom → Exact Engineering Fix Matrix',
    headers: ['Observed Failure Symptom', 'Root Cause', 'Exact Technique to Apply', 'Anti-Pattern to Avoid'],
    rows: [
      [
        'Wrong output shape (chatty prose before JSON or extra explanation)',
        'Format enforced only by polite English wording',
        'API Structured Outputs (`output_config` + `json_schema`) + `stop_reason` guard',
        'Adding 5 paragraphs of ALL-CAPS warnings ("NEVER write prose!").',
      ],
      [
        'Scope or tone drifts deeper into a multi-turn conversation',
        'Core boundaries buried in Turn 1 user prompt instead of system role',
        'Concise System Prompt defining role, hard scope boundaries, and escalation rules',
        'Repeating the entire rulebook inside every user turn.',
      ],
      [
        'Model confuses instructions with fetched/user content',
        'No structural separation between trusted rules and untrusted input',
        'Descriptive XML tags (`<instructions>`, `<ticket>`, `<document>`)',
        'Concatenating raw user text directly after instructions with blank lines only.',
      ],
      [
        'Works on simple inputs but breaks on ambiguous edge cases',
        'Model lacks tie-breaking conventions for boundary cases',
        'Multi-shot (2–5 targeted XML examples) specifically showing the failing edge cases',
        'Adding easy happy-path examples that never cover the ambiguity.',
      ],
    ],
    examTip:
      'Diagnose the exact failure symptom BEFORE rewriting a prompt — each symptom maps to one specific structural fix.',
    isSupplemental: true,
  },
  {
    id: 'sup-m2-stop-reasons',
    moduleId: 'm2',
    moduleTitle: 'Production-Grade Prompting, Agents & Tool-use',
    screenId: 'm2-s07',
    screenTitle: 'Tool Schemas Claude Selects Correctly: Definition, Loop, and Calling Patterns',
    topicCluster: 'Tool Use & Streaming',
    title: 'Complete API stop_reason Decision Matrix',
    headers: ['stop_reason Value', 'Meaning', 'Correct Application Handler', 'Common Production Bug'],
    rows: [
      [
        'end_turn',
        'Claude finished responding cleanly with no pending tool calls',
        'Deliver final assistant response to the user and exit the agent loop',
        'Forgetting to break the loop or failing to check for empty text blocks.',
      ],
      [
        'tool_use',
        'Claude emitted one or more tool_use blocks and waits for results',
        'Execute tools, preserve assistant message (including thinking blocks), return matching tool_result blocks with exact tool_use_id',
        'Dropping thinking blocks (breaks carry-back rule) or omitting a matching tool_result ID (400 error).',
      ],
      [
        'max_tokens',
        'Output hit the request’s max_tokens cap before finishing',
        'Do NOT run json.loads() on truncated text; raise max_tokens or continue/retry cleanly',
        'Blindly parsing truncated JSON and crashing with JSONDecodeError even with structured outputs.',
      ],
      [
        'model_context_window_exceeded',
        'Combined input + generated output hit the model’s context ceiling mid-turn',
        'Compact or prune older conversation history / tool results before the next request',
        'Treating truncated output as complete or retrying the exact same oversized history.',
      ],
      [
        'refusal',
        'HTTP 200 response where Claude declined the request for safety policy reasons',
        'Handle explicitly with a clean user-facing fallback message instead of parsing JSON',
        'Assuming HTTP 200 always contains schema-valid JSON output.',
      ],
    ],
    examTip:
      'Even when API structured outputs (`json_schema`) are enabled, ALWAYS check `stop_reason` for `refusal` and `max_tokens` before parsing JSON.',
    isSupplemental: true,
  },
  {
    id: 'sup-m2-wiring-paths',
    moduleId: 'm2',
    moduleTitle: 'Production-Grade Prompting, Agents & Tool-use',
    screenId: 'm2-s16',
    screenTitle: 'Building a production agent: the loop, wiring paths, orchestration, and human-in-the-loop',
    topicCluster: 'Production Agents',
    title: 'Agent Wiring Paths: Custom API Loop vs. Claude Agent SDK vs. Managed Agents',
    headers: ['Wiring Path', 'Who Runs the Agent Loop?', 'What You Own', 'Best Fit Scenario'],
    rows: [
      [
        'Custom Messages API Loop',
        'Your application code (while stop_reason == "tool_use")',
        'Loop control, state persistence, retries, streaming reassembly, tool execution, sandboxing, and HITL gates',
        'Highly custom orchestration, specialized domain state machines, or strict custom telemetry pipelines.',
      ],
      [
        'Claude Agent SDK',
        'Embedded SDK runtime inside your app/CI service',
        'Hosting your service, tool/MCP config, permission rules, hooks, and application integration',
        'Embedding the same proven loop powering Claude Code inside your own product or headless CI jobs.',
      ],
      [
        'Claude Managed Agents',
        'Anthropic hosted agent runtime',
        'Prompt/tool design, business policies, and HITL integration — Anthropic manages execution infra, session state & sandbox lifecycle',
        'Teams wanting fast time-to-production without building and patching long-running agent containers and state stores.',
      ],
    ],
    examTip:
      'First decide Workflow vs. Agent (prefer deterministic workflow when steps are enumerable). Only then pick the wiring path based on how much execution infrastructure you want to own.',
    isSupplemental: true,
  },
  {
    id: 'sup-m2-multimodal-encoding',
    moduleId: 'm2',
    moduleTitle: 'Production-Grade Prompting, Agents & Tool-use',
    screenId: 'm2-s24',
    screenTitle: 'Images, PDFs, and high-volume processing',
    topicCluster: 'Multimodal & Batches',
    title: 'Multimodal Input Encoding & Delivery Options',
    headers: ['Input Method', 'Supported Media', 'Strengths & Reuse', 'Cost / Caveat'],
    rows: [
      [
        'Base64 inline block',
        'Images & small PDFs',
        'Self-contained in one request; works for private local files with no public URL',
        '~33% payload size overhead; wasteful if resending the same asset across many turns.',
      ],
      [
        'URL reference',
        'Publicly reachable images / PDFs',
        'Tiny request payload; no client-side encoding overhead',
        'Requires reachable URL; unsuitable for private/authenticated internal documents.',
      ],
      [
        'Files API (`file_id`)',
        'Repeated images, PDFs & large documents',
        'Upload once, reference by `file_id` across many requests, turns, or batch items',
        'Best choice whenever the same document is analyzed repeatedly or used with prompt caching.',
      ],
      [
        'Document block (`type: "document"`)',
        'Multi-page PDFs (text + charts + layout)',
        'Reads both text and visual layout (tables, diagrams, scanned pages) natively',
        'Each page consumes visual + text tokens — measure token budget and pair with Batches API for bulk jobs.',
      ],
    ],
    examTip:
      'Resize oversized images to reasonable resolution before sending and use the Files API (`file_id`) whenever a PDF or image is reused across multiple calls.',
    isSupplemental: true,
  },

  // =========================================================================
  // MODULE 3: CLAUDE CODE, MCP & INTEGRATION (4 high-value supplemental tables!)
  // =========================================================================
  {
    id: 'sup-m3-permission-modes',
    moduleId: 'm3',
    moduleTitle: 'Claude Code, MCP & Integration',
    screenId: 'm3-s02',
    screenTitle: 'Claude Code agent loop, permission modes, settings, and where a human gate goes',
    topicCluster: 'Permission Modes & Human Gates',
    title: 'Claude Code 6 Permission Modes Decision Matrix',
    headers: ['Mode', 'Auto-Approved Actions', 'Human Gate / Blocks', 'Best Fit Scenario'],
    rows: [
      [
        'default',
        'Non-protected file reads only',
        'Prompts before every file edit, shell command, or external tool call',
        'Unfamiliar repositories, sensitive codebases, or high-caution exploratory work.',
      ],
      [
        'acceptEdits',
        'File edits & common fs commands (mkdir, mv, cp, local rm) inside working dir',
        'Still prompts for scripts, git push, network/MCP calls, and protected paths',
        'Trusted interactive local refactoring — pair with explicit deny rules for `Bash(rm:*)` & `.env.production`.',
      ],
      [
        'plan',
        'Read-only exploration & codebase analysis only',
        'Blocks all file edits and shell mutations until you review and approve the plan',
        'Explore-Plan-Code phase 1 & 2 before touching complex or legacy architectures.',
      ],
      [
        'auto',
        'Actions approved by the auto-mode safety classifier',
        'Escalates high-risk actions (deploys, migrations, secrets, destructive shell) to human confirmation',
        'Fast interactive development where you want automated risk triage instead of constant prompts.',
      ],
      [
        'dontAsk',
        'Read-only actions + explicitly pre-configured `allow` rules only',
        'Auto-DENIES everything else with zero interactive prompts',
        'Headless CI/CD pipelines and unattended Agent SDK jobs requiring deterministic least privilege.',
      ],
      [
        'bypassPermissions',
        'Nearly all tool calls — SKIPS confirmation prompts & protected path guards!',
        'Only Enterprise `managed-settings.json` deny rules & PreToolUse hooks (exit 2) still block',
        'Strictly isolated throwaway sandboxes ONLY — never use on a developer laptop with prod credentials.',
      ],
    ],
    examTip:
      'Permission mode is a risk decision, not a speed decision. Remember: Enterprise deny rules and PreToolUse hooks (exit code 2) ALWAYS enforce boundaries even in bypassPermissions.',
    isSupplemental: true,
  },
  {
    id: 'sup-m3-settings-precedence',
    moduleId: 'm3',
    moduleTitle: 'Claude Code, MCP & Integration',
    screenId: 'm3-s02',
    screenTitle: 'Claude Code agent loop, permission modes, settings, and where a human gate goes',
    topicCluster: 'Permission Modes & Human Gates',
    title: '4-Level Claude Code Settings Hierarchy & Conflict Precedence',
    headers: ['Precedence', 'File Path', 'Shared in Git?', 'Purpose & Override Rule'],
    rows: [
      [
        '1. Enterprise (Highest)',
        '/etc/claude-code/managed-settings.json',
        'Admin-deployed (read-only)',
        'Org-wide mandatory deny rules, approved plugins, and security guardrails. Cannot be overridden by any lower layer or bypassPermissions.',
      ],
      [
        '2. Local',
        '.claude/settings.local.json',
        'No (.gitignored)',
        'Personal machine-specific overrides and temporary allow rules for one repo without polluting team settings.',
      ],
      [
        '3. Project',
        '.claude/settings.json',
        'Yes (committed)',
        'Shared team permission defaults, allow/deny rules, and PreToolUse/PostToolUse hooks for the repository.',
      ],
      [
        '4. User (Lowest)',
        '~/.claude/settings.json',
        'No (home dir)',
        'Personal global defaults across all projects when a repo does not specify its own setting.',
      ],
    ],
    examTip:
      'Precedence is strictly Enterprise > Local > Project > User — and across EVERY layer, a DENY rule always wins over an ALLOW rule.',
    isSupplemental: true,
  },
  {
    id: 'sup-m3-durable-context',
    moduleId: 'm3',
    moduleTitle: 'Claude Code, MCP & Integration',
    screenId: 'm3-s05',
    screenTitle: 'Durable project context with CLAUDE.md, rules files, hooks, and subagents',
    topicCluster: 'Durable Project Context',
    title: 'Durable Context Mechanisms: CLAUDE.md vs. Rules vs. Hooks vs. Subagents',
    headers: ['Mechanism', 'When It Loads / Runs', 'Enforcement Type', 'Context Cost', 'Best Use Case'],
    rows: [
      [
        'CLAUDE.md',
        'Unconditionally at the start of every session',
        'Advisory (model reads as prompt instructions)',
        'Always paid (keep < 200 lines to prevent dilution)',
        'Universal project commands, architecture map, and repo-wide conventions.',
      ],
      [
        '.claude/rules/*.md (with paths:)',
        'Dynamically only when Claude touches matching file globs',
        'Advisory (path-scoped prompt instructions)',
        '0 tokens until matching directory/file is touched',
        'Area-specific guidance (SQL rules for `src/db/**/*.sql`, UI rules for `src/ui/**`).',
      ],
      [
        'Hooks (PreToolUse / PostToolUse)',
        'Deterministically at lifecycle events',
        'Hard code-enforced control (exit code 2 blocks)',
        '0 idle prompt tokens (only stderr on block)',
        'Security boundaries, blocking `.env` reads, preventing prod writes, auto-formatting, audit logging.',
      ],
      [
        'Subagents',
        'On demand when delegated an exploratory or isolated task',
        'Isolated fresh context (returns summary only)',
        'Keeps noisy file dumps out of the main context window',
        'Deep codebase search, log triage, independent review, or parallel investigation.',
      ],
    ],
    examTip:
      'If a rule MUST NEVER be violated (security, secrets, prod files), put it in a PreToolUse hook or Enterprise deny rule — never rely solely on prose in CLAUDE.md.',
    isSupplemental: true,
  },
  {
    id: 'sup-m3-hooks-lifecycle',
    moduleId: 'm3',
    moduleTitle: 'Claude Code, MCP & Integration',
    screenId: 'm3-s05',
    screenTitle: 'Durable project context with CLAUDE.md, rules files, hooks, and subagents',
    topicCluster: 'Durable Project Context',
    title: 'Claude Code Lifecycle Hooks & Exit Code Behavior',
    headers: ['Hook Event / Exit Code', 'When It Fires', 'Can Block Execution?', 'Primary Engineering Use Cases'],
    rows: [
      [
        'PreToolUse',
        'Immediately before a matched tool call executes (receives JSON on stdin)',
        'Yes — exit code 2 blocks the call & sends stderr back to Claude',
        'Block reads of `.env.production`, block writes outside `/workspace/output`, block destructive Bash.',
      ],
      [
        'PostToolUse',
        'Immediately after a tool call completes',
        'No (action already ran)',
        'Run linters/formatters after Edit, append immutable audit log entries, notify telemetry.',
      ],
      [
        'UserPromptSubmit',
        'Right when the user submits a prompt, before Claude processes it',
        'Yes (can reject or inject context)',
        'PII/secret pre-screening, injecting live environment checks, policy validation.',
      ],
      [
        'Stop',
        'When Claude finishes a turn and is about to stop',
        'Can prompt continuation if verification fails',
        'Enforce test/typecheck completion gates before marking an automated task done.',
      ],
      [
        'Exit code 0 vs. Exit code 2',
        'Returned by any hook command script',
        '0 = allow; 2 = deterministic block (stderr fed to Claude)',
        'Always use `$CLAUDE_PROJECT_DIR` in hook commands so scripts remain portable across machines.',
      ],
    ],
    examTip:
      'Exit code 2 is the deterministic guardrail contract: it stops the tool call before execution and feeds stderr back so Claude can self-correct.',
    isSupplemental: true,
  },

  // =========================================================================
  // MODULE 4: PRODUCTION ENGINEERING, EVALS & SECURITY (2 supplemental tables)
  // =========================================================================
  {
    id: 'sup-m4-retrieval-choice',
    moduleId: 'm4',
    moduleTitle: 'Production Engineering, Evals & Security',
    screenId: 'm4-s05',
    screenTitle: 'Testing and tracing',
    topicCluster: 'Testing, Tracing & Retrieval',
    title: 'Retrieval Strategy: Maintained RAG Index vs. Agentic Search vs. Hybrid',
    headers: ['Approach', 'Freshness & Infra', 'Token & Latency Cost', 'Best Corpus & Query Shape', 'Main Failure Mode'],
    rows: [
      [
        'Maintained RAG Index',
        'Requires indexing pipeline; risk of index staleness',
        'Low latency & predictable single-pass token cost',
        'Large, stable knowledge bases with straightforward lookup queries and tight latency SLAs',
        'Stale embeddings, bad chunking boundaries, or retrieving top-k chunks that miss the key clause.',
      ],
      [
        'Agentic Search',
        'Reads live source directly (zero index maintenance)',
        'Higher latency & token spend across multiple search rounds',
        'Fast-changing codebases/docs and multi-hop investigative questions where query 2 depends on result 1',
        'Runaway search loops inflating context window and cost without turn caps.',
      ],
      [
        'Hybrid Routing',
        'Fast index for routine queries + agentic fallback on low confidence',
        'Pay iterative cost only on hard multi-step questions',
        'Production assistants handling both frequent FAQ lookups and occasional deep investigations',
        'Unchecked seam between retriever output schema and prompt builder (catch with integration tests!).',
      ],
    ],
    examTip:
      'Always write integration tests at the retrieval → prompt handoff seam: unit tests on retriever and prompt builder can both pass while the seam silently breaks.',
    isSupplemental: true,
  },
  {
    id: 'sup-m4-cost-latency-levers',
    moduleId: 'm4',
    moduleTitle: 'Production Engineering, Evals & Security',
    screenId: 'm4-s11',
    screenTitle: 'Keeping cost, latency, and reliability in budget across agents',
    topicCluster: 'Cost, Latency & Orchestration',
    title: 'Production Cost, Latency & Orchestration Levers Compared',
    headers: ['Lever', 'Primary Impact', 'Trade-off / Watch-Out', 'When to Apply'],
    rows: [
      [
        'Prompt Caching (`cache_control`)',
        'Cuts repeated input token cost & time-to-first-token on long prefixes',
        'Requires byte-identical leading prefix within cache TTL (place dynamic text at the end!)',
        'Multi-turn agents, large system prompts, tool schemas, and reused reference documents.',
      ],
      [
        'Model Routing (Default + Override)',
        'Cuts average cost/latency by routing easy calls to Haiku & hard calls to Opus',
        'Requires an explicit task signal and evals proving reliability stays above your floor',
        'Mixed-difficulty production traffic where a single tier either overpays or underperforms.',
      ],
      [
        'Message Batches API',
        '~50% token bill reduction for bulk processing',
        'Asynchronous turnaround (up to 24 hours); not for interactive users',
        'Nightly backfills, offline eval suites, and large-scale classification pipelines.',
      ],
      [
        'Context Compaction & Pruning',
        'Prevents quadratic token growth & context-ceiling crashes in long loops',
        'Weak summarizer prompts drop critical IDs/constraints — write explicit preservation rules',
        'Long multi-turn agent loops with verbose tool outputs.',
      ],
      [
        'Orchestrator-Worker Fan-Out',
        'Cuts wall-clock latency on broad independent tasks',
        '~15× token cost of a single chat! Never fan out sequential or tightly coupled tasks',
        'Only when a task genuinely decomposes into independent parallel subtasks worth the extra budget.',
      ],
    ],
    examTip:
      'Set your reliability floor first, instrument cost & latency per call, and only fan out to multi-agent orchestrator-worker setups when parallelism truly pays for ~15× token spend.',
    isSupplemental: true,
  },
  {
    id: 'sup-m4-error-retry-triage',
    moduleId: 'm4',
    moduleTitle: 'Production Engineering, Evals & Security',
    screenId: 'm4-s08',
    screenTitle: 'Surviving production failure: tool errors',
    topicCluster: 'Production Failure Handling',
    title: 'Production Failure & Retry Triage Matrix (Retriable vs. Terminal)',
    headers: ['Failure / Status', 'Class', 'Correct Handling Strategy', 'Common Production Mistake'],
    rows: [
      [
        'HTTP 429 Rate Limit / HTTP 529 Overloaded',
        'Retriable (transient)',
        'Bounded exponential backoff + random jitter + honor `Retry-After` header (know what SDK already retries)',
        'Fixed-interval retries causing synchronized thundering-herd storms.',
      ],
      [
        'HTTP 400 Bad Request / HTTP 401 / HTTP 403',
        'Terminal (permanent)',
        'Fail fast immediately — log details and surface error without retrying',
        'Catching broad `Exception` and wasting 5 retries on malformed requests or bad API keys.',
      ],
      [
        'Tool execution throws an exception',
        'Agent-recoverable',
        'Return explicit `tool_result` with `is_error: true` and clear diagnostic message so Claude can recover',
        'Swallowing the exception and returning an empty string `""` (causes hallucination).',
      ],
      [
        'HTTP 200 with `stop_reason: "refusal"`',
        'Policy boundary',
        'Detect `refusal` explicitly and show a safe fallback message without calling `json.loads()`',
        'Assuming HTTP 200 always contains parseable JSON.',
      ],
      [
        'Mid-stream timeout / dropped connection',
        'Partial-state risk',
        'Discard incomplete blocks/turn if `message_stop` never arrived; never commit half-written `tool_use`',
        'Appending partial streamed assistant turns into conversation history (breaks next turn with HTTP 400).',
      ],
    ],
    examTip:
      'Always sort every failure first into Retriable vs. Terminal — retry transient traffic errors with backoff + jitter, fail fast on 400/401/403, and always return `is_error: true` for failed tools.',
    isSupplemental: true,
  },

  // =========================================================================
  // MODULE 5: ACCELERATORS & IP CONTRIBUTION (3 supplemental tables)
  // =========================================================================
  {
    id: 'sup-m5-lifecycle-gates',
    moduleId: 'm5',
    moduleTitle: 'Accelerators & IP Contribution',
    screenId: 'm5-s07c',
    screenTitle: 'Systems lifecycle for Claude applications',
    topicCluster: 'Requirements & Lifecycle',
    title: 'Systems Lifecycle Phases & Readiness Gates for Claude Applications',
    headers: ['Lifecycle Phase', 'Core Artifact Produced', 'Mandatory Gate to Advance', 'Failure If Skipped'],
    rows: [
      [
        '1. Requirements & Scoping',
        'Written requirements record (functional + infrastructure constraints)',
        'Business goals translated into checkable functional specs, latency targets, identity model & residency rules',
        'Team builds on a familiar platform that fails EU residency or HIPAA compliance at contract review.',
      ],
      [
        '2. Design & Platform Placement',
        'Design doc + platform comparison trace + trust boundary map',
        'Platform clears pass/fail compliance, cloud IAM identity, and regional latency benchmarks',
        'Late-stage platform re-architecture and stalled security/procurement sign-off.',
      ],
      [
        '3. Build & Eval Calibration',
        'Working implementation + holdout eval suite + calibrated judge',
        'Eval score clears reliability floor on unseen edge cases; integration tests cover component seams',
        'Demo passes happy-path tests while production fails on real-world edge cases.',
      ],
      [
        '4. Security & Regulated Review',
        'Enforced PreToolUse hooks, least-privilege IAM/secrets, sandbox & audit log',
        'Untrusted data treated strictly as data; every cross-component seam enforced outside the prompt',
        'Prompt injection escalates into unauthorized writes or credential exposure.',
      ],
      [
        '5. Production Promotion & Pinning',
        'Pinned full model ID + retained rollback target + live tracing',
        'New model snapshot passes eval suite before promotion; rollback version retained',
        'Moving model alias silently shifts production outputs overnight with no rollback.',
      ],
    ],
    examTip:
      'A regulated deployment never collapses lifecycle phases: every transition requires a verifiable artifact and gate.',
    isSupplemental: true,
  },
  {
    id: 'sup-m5-requirements-matrix',
    moduleId: 'm5',
    moduleTitle: 'Accelerators & IP Contribution',
    screenId: 'm5-s07a',
    screenTitle: 'From business requirements to functional and infrastructure requirements',
    topicCluster: 'Requirements & Lifecycle',
    title: 'Business Problem → Functional vs. Infrastructure Requirements Matrix',
    headers: ['Dimension', 'What It Defines', 'Concrete Questions to Ask', 'Architecture Choice It Locks'],
    rows: [
      [
        'Functional Requirements',
        'Checkable behaviors the system must perform',
        'What inputs arrive, what exact output shape is needed, what accuracy/recall bar defines "done"?',
        'Prompt structure, structured outputs, tool schemas, workflow-vs-agent, and eval dataset.',
      ],
      [
        'Data Residency & Compliance',
        'Legal/geographic rules on where data may travel and be stored',
        'Must data stay in EU/US? Does HIPAA (BAA), SOC 2, FedRAMP, or ZDR apply?',
        'Pass/fail deployment platform selection (First-party API vs. Bedrock EU vs. Vertex AI).',
      ],
      [
        'Identity & Secret Model',
        'How users and services authenticate and how least privilege is audited',
        'User OAuth/SSO vs. cloud IAM service roles? Who audits logs?',
        'Cloud-native IAM (Bedrock/Vertex), OAuth flows, scoped credentials, and audit log schema.',
      ],
      [
        'Latency, Throughput & Cost',
        'Non-functional performance and budget targets',
        'Interactive user p95 target vs. 24h offline batch? Expected peak RPM/TPM and total cost (incl. egress)?',
        'Streaming vs. Batches API, cloud region placement, model routing, and prompt caching.',
      ],
    ],
    examTip:
      'Capture both functional behaviors and derived infrastructure constraints in a short requirements record BEFORE choosing a deployment platform so procurement and security reviewers can verify why it was picked.',
    isSupplemental: true,
  },
  {
    id: 'sup-m5-contribution-routing',
    moduleId: 'm5',
    moduleTitle: 'Accelerators & IP Contribution',
    screenId: 'm5-s05',
    screenTitle: 'Moving an asset from private reuse into shared infrastructure a maintainer accepts',
    topicCluster: 'Accelerators & IP Contribution',
    title: 'Accelerator Packaging & Open-Source Contribution Routing Matrix',
    headers: ['Asset / Contribution Type', 'Target Packaging / Channel', 'Mandatory Verification Artifacts', 'Top Blocker'],
    rows: [
      [
        'Focused single-pattern example / notebook',
        'Anthropic Cookbook',
        'Focused code, runnable example, verification test, environment assumptions, cleared IP/licensing rights',
        'Hardcoded customer paths or missing test that a maintainer cannot run.',
      ],
      [
        'MCP server feature, connector, or bug fix',
        'That tool or MCP server’s own repository',
        'Scoped PR, unit/integration test proving behavior, zero inline secrets, cleared contribution rights',
        'Submitting a library/server fix to the Cookbook instead of its own repo.',
      ],
      [
        'Reusable internal engagement build',
        'Packaged Accelerator (Agent Template / MCP Package / Eval Suite)',
        'Documented parameters, `ASSUMPTIONS.md`, bundled holdout eval suite, and audit log spec',
        'Shipping fast with customer-specific values baked into the agent loop.',
      ],
      [
        'Client-funded code with unclear contract rights',
        'HOLD — Legal / IP review first',
        'Written confirmation of licensing & attribution rights BEFORE technical PR review',
        'Opening a public PR before confirming the organization has legal rights to share it.',
      ],
    ],
    examTip:
      'Rights and attribution come BEFORE technical review, and maintainers only merge contributions they can run and verify cleanly.',
    isSupplemental: true,
  },
];

function buildC1098TableScenarios(tableId: string): DecisionScenario[] {
  const match = /^c1098-recap-(d[1-8])$/.exec(tableId);
  if (!match) return [];
  const domId = match[1].toUpperCase();
  const domainQs = C1098_QUIZZES.filter((q) => q.examDomain === domId).slice(0, 2);
  return domainQs.map((q, idx) => {
    const opts = q.options ?? [];
    const correctId = q.correctOptionIds?.[0] ?? 'A';
    const correctIndex = Math.max(0, opts.findIndex((o) => o.id === correctId));
    return {
      id: `sc-${tableId}-${idx + 1}`,
      title: `Kestrel ${domId} Case ${idx + 1}: ${q.examSkill ?? q.topicCluster}`,
      situation: q.prompt,
      question: `Using the ${domId} Best vs. Tempting Trap table above, which architectural decision is right?`,
      choices: opts.map((o) => o.text),
      correctIndex,
      decision: q.engineeringFix ?? opts[correctIndex]?.text ?? '',
      walkthrough: q.explanation,
      examTrap: q.examTrap ?? 'Choosing the tempting distractor instead of the verified engineering control.',
    };
  });
}

export const SUPPLEMENTAL_DECISION_TABLES: ReferenceTableEntry[] = [
  ...RAW_SUPPLEMENTAL_TABLES,
  ...EXTENDED_SUPPLEMENTAL_TABLES,
  ...COMPLETE_MIGRATION_TABLES,
  ...C1098_RECAP_TABLES,
].map((tbl) => ({
  ...tbl,
  scenarios: DECISION_SCENARIOS_BY_TABLE_ID[tbl.id] ?? buildC1098TableScenarios(tbl.id),
  codeExample: tbl.codeExample ?? getCodeExampleForTable(tbl.id),
}));

export const ALL_DECISION_TABLES: ReferenceTableEntry[] = SUPPLEMENTAL_DECISION_TABLES;
