import type { ReferenceTableEntry } from '../types/curriculum';

/**
 * Extended curated Decision Tables ensuring 100% of core lessons & Watch-Out incidents
 * across all 5 modules (M1–M5) are covered as searchable Exam Cheat-Sheets.
 */
export const EXTENDED_SUPPLEMENTAL_TABLES: ReferenceTableEntry[] = [
  // =========================================================================
  // MODULE 1: MSO FOUNDATIONS (+1 -> 5 curated tables)
  // =========================================================================
  {
    id: 'sup-m1-foundations-recap',
    moduleId: 'm1',
    moduleTitle: 'MSO Foundations',
    screenId: 'm1-s08',
    screenTitle: 'Recap: five takeaways',
    topicCluster: 'Key Takeaways',
    title: 'M1 Core Foundations: Predict-the-Behavior Master Decision Matrix',
    headers: ['System Dimension', 'Mental Model / Mechanism', 'Production Implication', 'Exam Rule'],
    rows: [
      [
        'Tokens (not words)',
        'Unit of API metering, context window capacity, and pricing; varies by code, JSON, and language',
        'Word-count or char/4 rules silently undercount structured payloads and non-English text',
        'Always budget in tokens and measure with `count_tokens` rather than guessing from words.',
      ],
      [
        'Fixed Context Window',
        'Holds system prompt + tools + history + output in a single fixed token ceiling',
        'Oversized input throws HTTP 400 upfront; hitting ceiling mid-reply returns HTTP 200 with `model_context_window_exceeded`',
        'Managing history growth is the application’s job — always inspect `stop_reason`.',
      ],
      [
        'Non-Deterministic Sampling',
        'Same prompt can vary in surface phrasing across runs even at low/zero temperature',
        'Exact-string equality assertions (`assert out == "..."`) flake unpredictably in CI',
        'Grade outputs on structural properties, parsed fields, or calibrated rubrics (evals).',
      ],
      [
        'Model Tier vs. Reasoning Effort',
        'Two independent, composable levers (Haiku/Sonnet/Opus/Fable × Adaptive Thinking effort)',
        'Raising model tier when only reasoning is needed (or enabling thinking on lookups) wastes cost & latency',
        'Start with Sonnet baseline; move tier or effort only when eval metrics justify it.',
      ],
      [
        'SDK & Transport Shape',
        'REST API accessed via official SDK in Sync, Streaming (SSE), Async, or Message Batches mode',
        'Sync loops over offline bulk data trigger 429s and pay 2×; sync calls on live chat freeze UX',
        'Match transport to two questions: Is a user waiting live? Is traffic real-time or offline bulk?',
      ],
    ],
    examTip:
      'Every Module 1 question tests whether you predict runtime behavior from mechanics (tokens, context ceiling, sampling, composable levers, transport) instead of intuition.',
    isSupplemental: true,
  },

  // =========================================================================
  // MODULE 2: PROMPTING, AGENTS & TOOL-USE (+6 -> 10 curated tables)
  // =========================================================================
  {
    id: 'sup-m2-extended-thinking',
    moduleId: 'm2',
    moduleTitle: 'Production-Grade Prompting, Agents & Tool-use',
    screenId: 'm2-s05',
    screenTitle: 'Extended Thinking: Turning reasoning on, calibrating effort, and reading it back correctly',
    topicCluster: 'Extended Thinking',
    title: 'Extended Thinking: Adaptive Effort, Display & Carry-Back Decision Matrix',
    headers: ['Control / Scenario', 'Correct Configuration', 'Cost & Latency Effect', 'Failure Trap to Avoid'],
    rows: [
      [
        'Multi-step logic, math, or constraint planning',
        'Enable Adaptive Thinking (`thinking`) and calibrate `effort` to problem complexity',
        'Thinking tokens are billed as output tokens; earns cost by preventing skipped dependencies',
        'Using deprecated `budget_tokens` (returns HTTP 400 on newest model generations).',
      ],
      [
        'Mechanical lookup, simple extraction, or routing',
        'Leave extended thinking OFF; use clear prompt + API Structured Outputs',
        'Lowest latency and output token bill — thinking adds zero accuracy gain here',
        'Turning high effort on globally across every endpoint by default.',
      ],
      [
        'Agentic multi-tool planning loops',
        'Enable thinking and budget for planning passes; keep `thinking` blocks in assistant history',
        'Better upfront plan reduces wrong-tool calls and wasted downstream turns',
        'Stripping or mutating `thinking` blocks (or signatures) before returning `tool_result` (HTTP 400).',
      ],
      [
        'Inspecting reasoning traces / debugging',
        'Request readable summaries via the `display` setting (omitted by default on newest models)',
        'Preserves auditability without changing model reasoning behavior',
        'Assuming empty/omitted thinking text means extended thinking failed to run.',
      ],
    ],
    examTip:
      'Use `effort` (never deprecated `budget_tokens`), leave thinking OFF for mechanical lookups, and ALWAYS carry assistant `thinking` blocks back unchanged in tool-use loops.',
    isSupplemental: true,
  },
  {
    id: 'sup-m2-tool-schema-design',
    moduleId: 'm2',
    moduleTitle: 'Production-Grade Prompting, Agents & Tool-use',
    screenId: 'm2-s08',
    screenTitle: 'The description that sent Claude to the wrong tool',
    topicCluster: 'Tool-use and Schema Design',
    title: 'Tool Schema Design, Exclusion Conditions & Tool Choice Matrix',
    headers: ['Design Lever', 'How Claude Uses It', 'Best Practice', 'Watch-Out / Bug Pattern'],
    rows: [
      [
        'Tool `description` + Exclusion Condition',
        'Primary signal Claude reads to pick between registered tools',
        'State BOTH when to call the tool AND an explicit exclusion ("Do NOT call if answer is already in context") on BOTH competing tools',
        'Two tools saying "find information" — Claude guesses on surface phrasing (`search_docs` vs `get_context_summary`).',
      ],
      [
        'Strict Tool Use (`strict: true`)',
        'Constrained decoding validates tool arguments against JSON Schema before returning `tool_use`',
        'Enable for high-consequence or complex nested schemas where malformed arguments break tools',
        'Ignoring first-call schema compilation latency or assuming `strict: true` fixes wrong-tool selection.',
      ],
      [
        '`tool_choice`: `auto` vs `any` vs `tool` vs `none`',
        'Controls whether Claude may, must, must-specific, or cannot call tools on this turn',
        '`auto` for normal agents; `tool` (named) to force a specific extraction/tool; `none` for final synthesis',
        'Using `any` or forced `tool` when extended thinking is incompatible or when Claude needs to refuse/answer directly.',
      ],
      [
        'Parallel Tool Use vs `disable_parallel_tool_use`',
        'By default Claude may emit multiple independent `tool_use` blocks in one turn',
        'Allow parallel reads for speed; set `disable_parallel_tool_use: true` when actions must execute sequentially',
        'Returning `tool_result` for only one of two parallel `tool_use` IDs (triggers immediate HTTP 400).',
      ],
      [
        'Tool Count (Over-tooling vs Under-tooling)',
        'Every registered tool schema consumes context tokens and widens routing confusion',
        'Register only the minimal, non-overlapping toolset needed for the task (or defer discovery in Claude Code)',
        'Dumping 40 overlapping MCP/custom tools upfront, causing tool confusion and context bloat.',
      ],
    ],
    examTip:
      'Every wrong-tool bug traces back to the schema description: add mutual exclusion conditions ("when to use" + "when NOT to use") to BOTH overlapping tools.',
    isSupplemental: true,
  },
  {
    id: 'sup-m2-streaming-lifecycle',
    moduleId: 'm2',
    moduleTitle: 'Production-Grade Prompting, Agents & Tool-use',
    screenId: 'm2-s10',
    screenTitle: 'Streaming responses and handling partial output without corrupting state',
    topicCluster: 'Streaming Responses',
    title: 'Streaming SSE Event Lifecycle & Partial-State Safety Matrix',
    headers: ['SSE Event / Failure', 'What It Signals', 'Required Handler Action', 'Production Corruption Trap'],
    rows: [
      [
        '`message_start`',
        'New message shell opened with initial usage & empty content array',
        'Initialize a temporary in-flight buffer (do NOT append to conversation history yet)',
        'Appending an unfinished message object directly into persisted session history.',
      ],
      [
        '`content_block_start`',
        'Opens a `text`, `tool_use` (with `id` & `name`, empty input), or `thinking` block at `index`',
        'Allocate a slot at `index` for that block type and start an empty JSON string accumulator for `tool_use`',
        'Executing a tool immediately on `content_block_start` before its JSON input arrives.',
      ],
      [
        '`content_block_delta`',
        'Incremental text chunk, thinking chunk, or partial JSON string fragment (`input_json_delta`)',
        'Stream text tokens to UI; concatenate JSON fragments into the block buffer without parsing yet',
        'Calling `json.loads()` on partial JSON deltas before the block closes.',
      ],
      [
        '`content_block_stop`',
        'The block at `index` is fully transmitted and closed',
        'Finalize the block — this is the FIRST safe moment to parse accumulated `tool_use` JSON',
        'Treating `content_block_stop` as full-message completion before `message_delta` / `message_stop`.',
      ],
      [
        '`message_delta` → `message_stop`',
        '`message_delta` delivers `stop_reason` + final usage; `message_stop` proves the whole message completed',
        'Record `stop_reason`; ONLY on `message_stop` commit the assembled assistant turn to conversation history',
        'Committing whenever the read loop exits — a dropped connection writes a half-built `tool_use` into history and breaks the NEXT turn with HTTP 400!',
      ],
      [
        'Interrupted / Dropped Stream (no `message_stop`)',
        'Network blip or timeout ended the HTTP stream before completion',
        'Discard the entire partial turn from memory and retry cleanly from the last complete turn',
        'Debugging tool schemas for hours when the real root cause was a half-written `tool_use` saved from a dropped stream.',
      ],
    ],
    examTip:
      'A stream ending is NOT a message completing: parse tool JSON only at `content_block_stop`, commit to history ONLY at `message_stop`, and discard partial turns on drop.',
    isSupplemental: true,
  },
  {
    id: 'sup-m2-context-engineering',
    moduleId: 'm2',
    moduleTitle: 'Production-Grade Prompting, Agents & Tool-use',
    screenId: 'm2-s13',
    screenTitle: 'Model selection and keeping multi-turn sessions in budget',
    topicCluster: 'Context Engineering',
    title: 'Context Engineering & Multi-Turn Budget Control Matrix',
    headers: ['Technique', 'What Problem It Solves', 'How to Implement Safely', 'Watch-Out / Failure Mode'],
    rows: [
      [
        'Pre-flight Budget Sizing (`count_tokens`)',
        'Prevents dev-vs-prod context surprises when real tool outputs are 4× larger than test fixtures',
        'Measure system prompt + tool schemas + realistic production tool outputs against your team token cap (e.g. 40k budget)',
        'Testing with 800-token fixtures while prod receipts return 3,200 tokens, hitting ceiling at Turn 8.',
      ],
      [
        'Tool Result Pruning / Clearing',
        'Stops raw verbose tool outputs from accumulating on every subsequent turn',
        'Strip or replace consumed raw tool payloads once extracted facts are recorded in assistant state',
        'Leaving 20 unpruned file/receipt dumps in history until instructions are crowded out (context rot).',
      ],
      [
        'Compaction / Summarization',
        'Extends long sessions by condensing older turns into a structured state brief',
        'Use an explicit preservation prompt naming IDs, decisions, constraints, and open blockers that must survive',
        'Generic "summarize so far" prompts silently drop critical IDs, file paths, or constraints.',
      ],
      [
        'Subagent Context Offloading',
        'Keeps noisy exploratory searches (logs, multi-file scans) out of the main window',
        'Delegate broad investigation to a fresh subagent that returns only a concise structured finding',
        'Doing 40-file searches in the main session and starving the remaining coding turns.',
      ],
      [
        'Prompt Caching (`cache_control: ephemeral`)',
        'Avoids paying full input reprocessing on large stable prefixes across turns',
        'Order prefix strictly `tools` → `system` → `messages` (up to 4 breakpoints; 5m default or 1h TTL; ≥1,024 tok min)',
        'Placing dynamic timestamps or request IDs ahead of the cache breakpoint (0% cache hits).',
      ],
    ],
    examTip:
      'Degraded tool selection late in a long session is often a context-budget failure (crowded-out instructions), not a model bug — measure against real production tool sizes.',
    isSupplemental: true,
  },
  {
    id: 'sup-m2-workflow-agent-hitl',
    moduleId: 'm2',
    moduleTitle: 'Production-Grade Prompting, Agents & Tool-use',
    screenId: 'm2-s17',
    screenTitle: 'The agent that edited a production file',
    topicCluster: 'Agent Construction',
    title: 'Workflow vs. Agent & Human-in-the-Loop (HITL) Gate Placement Matrix',
    headers: ['Architecture / Gate Choice', 'Trigger Signal in Requirements', 'Correct Control Design', 'Watch-Out / Failure If Wrong'],
    rows: [
      [
        'Deterministic Code Workflow',
        'Steps are enumerable in code, fixed sequence, known input set, strict auditability required',
        'Orchestrate steps in application code (chain, route, or parallel) calling Claude only at targeted steps',
        'Building an autonomous agent for a fixed pipeline adds cost, latency, and unpredictability for zero gain.',
      ],
      [
        'Autonomous Agent Loop',
        'Goal and tools are clear, but exact step sequence depends on what intermediate tool calls discover',
        'Run `while stop_reason == "tool_use"` loop with max-iteration cap, tool error handling, and managed context',
        'Stopping loop when reply text says "done" instead of branching on `stop_reason`.',
      ],
      [
        'HITL Gate: Before Irreversible External Action',
        'Writes to customer prod configs, refunds, emails, DB mutations, or deployments',
        'Insert an explicit pause state between "proposed change validated" and "write committed" for human approval',
        'Schema validator (`validate_config` pass) ≠ downstream impact check — agent broke prod rate limits despite passing validation!',
      ],
      [
        'HITL Gate: After Planning Phase (Plan → Approve → Execute)',
        'Large multi-file refactors or legacy modernization with high blast radius',
        'Run read-only Explore + Plan first; require human sign-off on the diff/plan before unlocking write tools',
        'Letting the agent explore and edit simultaneously on unfamiliar production code.',
      ],
      [
        'HITL Gate: Escalation on Ambiguity / Threshold',
        'Low confidence, policy boundary, financial limit exceeded, or unsecurable seam',
        'Escalate cleanly to a human owner with collected evidence rather than forcing an automated guess',
        'Forcing the agent to guess or loop endlessly when human authority is required.',
      ],
    ],
    examTip:
      'Passing a local schema check (`validate_config`) never proves downstream safety — always place an explicit HITL approval branch BEFORE irreversible writes reach customer environments.',
    isSupplemental: true,
  },
  {
    id: 'sup-m2-agent-memory-scopes',
    moduleId: 'm2',
    moduleTitle: 'Production-Grade Prompting, Agents & Tool-use',
    screenId: 'm2-s19',
    screenTitle: 'Choosing the right scope for state that survives sessions',
    topicCluster: 'Agent Memory',
    title: 'Agent Memory Scopes & Cross-Session Persistence Matrix',
    headers: ['Memory Scope', 'Where State Lives & Persists', 'Cost & Latency Profile', 'Best Fit Scenario', 'Failure Trap'],
    rows: [
      [
        'In-Context Memory',
        'Active conversation array (single session only; wiped on restart/clear)',
        'Zero retrieval latency; token bill grows linearly every turn',
        'Short single-session tasks where total state comfortably fits inside the budget',
        'Re-injecting full multi-day history into context — fills the 40k window by Session 4 before Turn 1 starts!',
      ],
      [
        'External Storage (DB / Memory Store)',
        'Database or external store read at session start or retrieved on demand',
        'Adds DB read/write latency & engineering code; keeps active prompt lean',
        'Multi-session support cases, cross-user state, or state shared across agent instances',
        'Waiting until production crashes on Session 4 to retrofit a storage & retrieval layer.',
      ],
      [
        'Summarized Memory',
        'Condensed structured summary generated at session end and injected next session',
        'Much lower token cost than replaying raw history; minor summarization cost',
        'Long-running cases where continuity matters more than verbatim historical transcript',
        'Losing exact IDs, parameters, or edge constraints if summarization lacks an explicit schema.',
      ],
      [
        'Durable Project Files (`CLAUDE.md` / Skills / Memory Files)',
        'Versioned or local markdown files loaded on session start or on demand',
        'Always-on (`CLAUDE.md`) vs on-demand (`SKILL.md` / rules); no DB infra needed',
        'Coding conventions, team workflows, and durable workspace knowledge across sessions',
        'Assuming context window remembers yesterday’s session without writing state to files or external storage.',
      ],
    ],
    examTip:
      'Every new session starts empty. Measure expected accumulated state (system prompt + tool schemas + multi-session history) BEFORE choosing in-context memory, or Session 4 will starve the window.',
    isSupplemental: true,
  },

  // =========================================================================
  // MODULE 3: CLAUDE CODE, MCP & INTEGRATION (+4 -> 8 curated tables)
  // =========================================================================
  {
    id: 'sup-m3-skills-plugins-portability',
    moduleId: 'm3',
    moduleTitle: 'Claude Code, MCP & Integration',
    screenId: 'm3-s08',
    screenTitle: 'Packaging a workflow as a plugin: skills, custom commands, and marketplace install',
    topicCluster: 'Packaging Workflows',
    title: 'Skills Across 4 Runtimes & Portable Plugin Packaging Matrix',
    headers: ['Runtime / Portability Rule', 'How Skills Load & Execute', 'Mandatory Configuration / Rule', 'Common Failure Trap'],
    rows: [
      [
        'Claude Code (Local CLI)',
        'Discovered from `.claude/skills/SKILL.md` on filesystem; runs locally under active permission mode & deny rules',
        'Write a crisp frontmatter `description` stating exact matching criteria',
        'Vague description never triggers automatic skill loading.',
      ],
      [
        'Messages API',
        'Sent with request; executes inside Anthropic’s code-execution container (NOT your local machine)',
        'Pass `code-execution` and `skills` beta headers; avoid assuming local files or host CLI tools exist',
        'Skill shells out to a local binary/path that does not exist inside the API container.',
      ],
      [
        'Claude Agent SDK',
        'Runs in your SDK host process; filesystem settings (`CLAUDE.md`, skills) load ONLY if enabled',
        'Explicitly set `settingSources` (TS) / `setting_sources` (Python) — never rely on implicit defaults',
        'Skill works in Claude Code CLI but silently does nothing in Agent SDK because `settingSources` was omitted.',
      ],
      [
        'Claude Managed Agents',
        'Attached when defining the server-side agent resource (not at session time); runs in Anthropic sandbox',
        'Requires `managed-agents-2026-04-01` beta header; confirm compliance (not currently ZDR / HIPAA BAA eligible)',
        'Assuming local filesystem discovery or ZDR/HIPAA eligibility on Managed Agents beta.',
      ],
      [
        'Plugin Portability & Subagents',
        'Plugins bundle skills, hooks, subagents & MCP servers for 1-step team/marketplace install',
        'Use `$CLAUDE_PROJECT_DIR` (project scripts) & `${CLAUDE_PLUGIN_ROOT}` (bundled scripts); document & validate env vars; explicitly list skills on subagents',
        'Hardcoding `/Users/alexmorgan/...` or undocumented `DEPLOY_TOKEN` — installs cleanly on every laptop, fails on execution!',
      ],
    ],
    examTip:
      'Installation succeeding ≠ execution succeeding: use `$CLAUDE_PROJECT_DIR` / `${CLAUDE_PLUGIN_ROOT}`, validate required env vars, set `settingSources` in Agent SDK, and remember subagents never inherit parent skills.',
    isSupplemental: true,
  },
  {
    id: 'sup-m3-mcp-transport-scope',
    moduleId: 'm3',
    moduleTitle: 'Claude Code, MCP & Integration',
    screenId: 'm3-s12',
    screenTitle: 'Building and configuring an MCP server: transport, scope, and the GitHub server',
    topicCluster: 'MCP Servers',
    title: 'MCP Primitives, Transport, Scope & Secret Hygiene Decision Matrix',
    headers: ['MCP Dimension / Choice', 'How It Works', 'When to Choose It', 'Watch-Out / Security Trap'],
    rows: [
      [
        'Primitives: Tools vs Resources vs Prompts',
        'Tools = model-called actions; Resources = read-only data (direct or templated URI); Prompts = vetted server templates',
        'Use Tools for dynamic actions, Resources for predictable read-only context injection, Prompts for standardized team workflows',
        'Relying on MCP Resources without verifying your target MCP client supports injecting resources into context.',
      ],
      [
        'Transport: `stdio`',
        'Client spawns a local subprocess communicating over stdin/stdout (no network auth)',
        'Local developer tools, personal scripts, or local filesystem utilities on one machine',
        'Putting a `stdio` server in shared `.mcp.json` expecting teammates to reach a hosted service.',
      ],
      [
        'Transport: `HTTP` (vs legacy `SSE`)',
        'Standard Streamable HTTP over the network; supersedes legacy SSE transport',
        'Any remote, hosted, or team-shared MCP server (always prefer HTTP over legacy SSE for new servers)',
        'Building a new shared server on deprecated SSE instead of current HTTP transport.',
      ],
      [
        'Scope: `local` vs `project` (`.mcp.json`) vs `user`',
        '`local` = personal to 1 repo; `project` = committed `.mcp.json` shared with team; `user` = personal across all repos',
        'Match scope to intent: shared team remote server = `HTTP` transport + `project` (or Enterprise) scope',
        'Mismatching transport and scope (e.g. local-only `stdio` committed to shared `.mcp.json`).',
      ],
      [
        'Secret Hygiene & Context Deferral',
        'Store secrets in env vars (`${WAREHOUSE_MCP_TOKEN}`); Claude Code defers MCP tool definitions via search by default',
        'Reference `${ENV_VAR}` in `.mcp.json` + enforce with `CLAUDE.md` AND a `PreToolUse` hook blocking inline secrets',
        'Committing an inline key to `.mcp.json` puts it in Git history forever — overwriting does NOT remove it; you MUST rotate the key!',
      ],
    ],
    examTip:
      'Transport and scope are independent choices with dependent consequences: shared team server = HTTP + project/enterprise scope + `${ENV_VAR}` secret reference (never inline keys in `.mcp.json`).',
    isSupplemental: true,
  },
  {
    id: 'sup-m3-enterprise-auth-secrets',
    moduleId: 'm3',
    moduleTitle: 'Claude Code, MCP & Integration',
    screenId: 'm3-s15',
    screenTitle: 'Connecting Claude to enterprise systems and authenticating it securely',
    topicCluster: 'Enterprise Integration',
    title: 'Enterprise Authentication, Secret Lifecycle & OAuth Environment Matrix',
    headers: ['Service Type / Control', 'Correct Auth & Secret Pattern', 'Governance & Audit Control', 'Production Failure Trap'],
    rows: [
      [
        'Remote service with User Identity (SaaS / Cloud)',
        'OAuth 2.0 (server returns `401` → browser sign-in flow → issued token; no manual secret copy)',
        'Register redirect URIs per host AND use separate OAuth app registrations for staging vs production',
        'Staging OAuth passes, then prod loops on redirect URI mismatch because `production.company.com` was never registered!',
      ],
      [
        'Remote service with Service Identity (CI / Backend)',
        'Narrowly scoped API key / service account injected at runtime via env var or managed Secret Store',
        'Never bake into config files; record every consumer service so rotation never breaks hidden dependencies',
        'Hardcoding a service key into committed code makes clean rotation impossible.',
      ],
      [
        'Local service with Filesystem Access',
        '`stdio` transport (no network auth); OS filesystem permissions form the base boundary',
        'Layer explicit `deny` rules in Project / Enterprise settings and `PreToolUse` path hooks',
        'Running local `stdio` tools in `bypassPermissions` with access to `~/.aws` or `.env`.',
      ],
      [
        '3-Part Secret Lifecycle (Separate · Store · Rotate)',
        '1) Separate credential from config; 2) Local/CI → env var, shared/audited → Secret Store; 3) Rotate on schedule & immediately on leak',
        'Enterprise `managed-settings.json` locks auth config + `PostToolUse` hook logs every tool call & parameter to audit store',
        'Treating secret overwrite in Git as cleanup instead of immediate rotation.',
      ],
    ],
    examTip:
      'Regulated reviews check 4 items: OAuth (with per-environment redirect URIs) or env/secret-store auth, `PostToolUse` audit logging, regional data residency, and Enterprise managed config lock.',
    isSupplemental: true,
  },
  {
    id: 'sup-m3-ai-review-modernization',
    moduleId: 'm3',
    moduleTitle: 'Claude Code, MCP & Integration',
    screenId: 'm3-s20',
    screenTitle: 'Seven key takeaways',
    topicCluster: 'Key Takeaways & Glossary',
    title: 'AI Code Review Triage, Headless CI & Legacy Modernization Matrix',
    headers: ['Workflow / Situation', 'What to Trust vs. Verify', 'Recommended Claude Code Setup', 'Common Engineering Trap'],
    rows: [
      [
        'AI Code Review: Diff-Visible Defect',
        'Trust findings provable directly from the diff (null check, unclosed resource, off-by-one) — verify cited lines',
        'Supply team conventions in `CLAUDE.md` so the reviewer checks real standards instead of guessing',
        'Applying every AI review suggestion blindly without confirming cited lines.',
      ],
      [
        'AI Code Review: Runtime / Cross-System Claim',
        'Treat as an unverified hypothesis — the reviewer cannot observe live runtime or external systems',
        'Place the human gate before any hard-to-reverse action (merge, deploy, migration); test hypothesis with real checks',
        'Treating an AI review comment as a verdict rather than a triage list.',
      ],
      [
        'Legacy Code Modernization (High Blast Radius)',
        'Map blast radius, audit trail, and phase approver BEFORE editing a single line',
        'Explore-Plan-Code: `plan` mode (read-only) → human plan approval → `CLAUDE.md` target patterns + `PreToolUse` path guards + `PostToolUse` audit log',
        'Letting Claude edit legacy files directly without `plan` mode or target conventions (drifts back to legacy style).',
      ],
      [
        'Headless / CI Automation (`claude -p`)',
        'Zero interactive human present — permissions and outputs must be strictly deterministic',
        '`claude -p "..." --output-format json --permission-mode dontAsk --allowedTools "..." --max-turns N` (use `--resume` for multi-step sessions)',
        'Running headless CI with `bypassPermissions` or unbounded turns instead of `dontAsk` + explicit `--allowedTools`.',
      ],
    ],
    examTip:
      'AI code review outputs are findings to triage (not verdicts), legacy modernization starts in `plan` mode with audit hooks, and headless CI runs with `-p`, `--output-format json`, and `dontAsk`.',
    isSupplemental: true,
  },

  // =========================================================================
  // MODULE 4: PRODUCTION ENGINEERING, EVALS & SECURITY (+4 -> 7 curated tables)
  // =========================================================================
  {
    id: 'sup-m4-evals-graders-judges',
    moduleId: 'm4',
    moduleTitle: 'Production Engineering, Evals & Security',
    screenId: 'm4-s02',
    screenTitle: 'Defining done before you ship: evals and a calibrated judge',
    topicCluster: 'Evals & Judges',
    title: 'Pre-Build Design Doc, Eval Graders & Calibrated Judge Matrix',
    headers: ['Eval / Grader Element', 'When to Use It', 'Strength & Cost Profile', 'Watch-Out / Trap'],
    rows: [
      [
        'Pre-Build Design Doc (4 Decisions)',
        'Before writing production code or handing a spec to an agentic coding tool',
        'Locks 1) Checkable success criteria, 2) Retriable vs terminal failures, 3) Cost/latency cap & reliability floor, 4) Trust boundary',
        'Skipping written criteria and rationalizing whatever the demo outputs later.',
      ],
      [
        'Exact / String Match Grader',
        'Output has exactly one canonical valid string/label (e.g., single enum class)',
        'Near-zero cost, instant local execution, zero variance',
        'Fails every valid paraphrase or JSON array reordering — never use on open-ended text.',
      ],
      [
        'Code-Graded Check',
        'Structural rules: valid JSON, `ast.parse` Python, required keys, numeric bounds, set membership',
        'Fast, free, runs on every commit in tight inner CI loops',
        'Proves output SHAPE only — a valid date ("April 12" instead of order date "March 3") still passes validation!',
      ],
      [
        'LLM-as-Judge (Calibrated)',
        'Open-ended quality: faithfulness, completeness, instruction-following, tone',
        'Second API call per case (costly/noisy) — reserve for scheduled/promotion passes and calibrate against human-labeled gold cases',
        'Trusting an uncalibrated judge score that looks precise while disagreeing with human graders.',
      ],
      [
        'Holdout Set & Edge-Case Generation',
        'Detecting regressions before users hit unseen inputs (e.g., two dates in one sentence)',
        'Ask Claude to brainstorm plausible breaking edge cases, verify expected outputs with humans, and lock them into a holdout eval',
        'Testing 12 happy-path examples you pictured — eval detects failures & guards regressions; prompt/code changes fix them.',
      ],
    ],
    examTip:
      'Validation checks shape, NOT correctness (e.g., extracting delivery date instead of order date passes schema validation). Change ONE lever at a time and calibrate LLM judges against human labels.',
    isSupplemental: true,
  },
  {
    id: 'sup-m4-testing-tracing-levels',
    moduleId: 'm4',
    moduleTitle: 'Production Engineering, Evals & Security',
    screenId: 'm4-s05',
    screenTitle: 'Testing and tracing',
    topicCluster: 'Testing & Tracing',
    title: '4 Test Levels & Step-Level Tracing Localization Matrix',
    headers: ['Verification Layer', 'What It Isolates & Proves', 'What It CANNOT Catch', 'When to Add / Inspect It'],
    rows: [
      [
        '1. Unit Test',
        'One isolated function (parser, schema validator, tool wrapper) with mocked inputs',
        'How components interact or whether handoff formats match',
        'Every deterministic helper function — fast inner-loop feedback on every commit.',
      ],
      [
        '2. Functional Test',
        'One single Claude API call returns the expected schema/shape for a well-formed input',
        'Bugs in upstream retrievers, prompt builders, or downstream pipelines',
        'Verifying prompt + structured output contract in isolation.',
      ],
      [
        '3. Integration Test (Seam Test)',
        'The handoff seam between two real components (e.g., `retrieve()` → `build_prompt()`)',
        'Whole-journey emergent behavior across all user turns',
        'MANDATORY wherever one component feeds another — catches silent contract drift (e.g., list of dicts vs plain string)!',
      ],
      [
        '4. End-to-End (E2E) Test',
        'Full user journey from raw input through retrieval, LLM, tools, and final parser',
        'Which exact internal step broke (only shows red final result; slowest to run)',
        'Pre-release confidence check paired with tracing to localize any failure.',
      ],
      [
        'Step-Level Trace (`run_id`)',
        'Timeline of every step: prompt, retrieved chunks, tool calls, intermediate outputs, tokens & latency',
        'Does not replace automated pass/fail assertions on its own',
        'Turns "eval failed" into "step 2 inserted raw dict list" in 5 minutes instead of a full day of guesswork.',
      ],
    ],
    examTip:
      'When unit tests AND functional tests are green but E2E fails, suspect a broken component seam — read the step-level trace to pinpoint the exact step, then add an Integration Test.',
    isSupplemental: true,
  },
  {
    id: 'sup-m4-model-selection-prod',
    moduleId: 'm4',
    moduleTitle: 'Production Engineering, Evals & Security',
    screenId: 'm4-s10a',
    screenTitle: 'Model selection in production',
    topicCluster: 'Model Selection',
    title: 'Production Model Selection, Eval-Gated Promotion & Routing Matrix',
    headers: ['Decision / Pattern', 'Deciding Constraint', 'Correct Production Choice', 'Costly Production Mistake'],
    rows: [
      [
        'Default Starting Baseline',
        'Balanced cost, latency, and strong coding/agent capability',
        'Start with **Sonnet** as baseline; confirm exact lineup & pinned model IDs at `platform.claude.com`',
        'Defaulting to the largest flagship model (Opus/Fable) "just to be safe" — #1 most expensive mistake.',
      ],
      [
        'Step Up (Sonnet → Opus / Fable)',
        'Eval shows Sonnet missing quality bar on hardest cases AND downstream cost of a wrong answer is high',
        'Promote higher tier ONLY when eval confirms lift; note a stronger model can even finish in fewer tokens',
        'Upgrading on gut feeling without measuring whether errors actually drop on the holdout set.',
      ],
      [
        'Step Down (Sonnet → Haiku)',
        'High-volume, latency-sensitive workload where eval proves Haiku holds your reliability floor',
        'Move bulk routine traffic to Haiku after verifying error cost does not outweigh token savings',
        'Chasing cheap per-token pricing when extra mistakes cost far more downstream.',
      ],
      [
        'Model Router (Default + Override)',
        'Mixed traffic: mostly simple queries plus occasional complex requests',
        'Cheap task-signal classifier (task type, input length, difficulty) routes easy calls cheap and hard calls up',
        'Using one expensive model for 100% of mixed traffic.',
      ],
      [
        'Uniform Traffic (No Router)',
        'Every request has the same shape and quality bar',
        'Skip the router and pin a single eval-verified model (avoid unnecessary router complexity & latency)',
        'Adding a routing classifier when traffic is uniform.',
      ],
    ],
    examTip:
      'Cost optimization works inside a model; model selection sets the baseline. Factor downstream error cost into the math, use evals to step up/down, and skip routing when traffic is uniform.',
    isSupplemental: true,
  },
  {
    id: 'sup-m4-security-layered-defense',
    moduleId: 'm4',
    moduleTitle: 'Production Engineering, Evals & Security',
    screenId: 'm4-s14',
    screenTitle: 'Securing the integration against untrusted input and a regulated review',
    topicCluster: 'Security',
    title: 'Prompt Injection, Layered Defense & OS Sandboxing Matrix',
    headers: ['Defense Layer', 'Threat / Failure Mode Addressed', 'Enforced Mechanism', 'Why Soft / Single Controls Fail'],
    rows: [
      [
        '1. Data vs. Instructions Boundary',
        'Indirect prompt injection hidden in web pages, emails, shared docs, DB rows, or tool results',
        'Wrap untrusted content in delimiters and treat ALL non-authored content as data (even when users are internal!)',
        'Model reads one single token stream — trusting internal users never protects against hostile text inside fetched pages.',
      ],
      [
        '2. Least-Privilege Identity & Scoped Secrets',
        'Blast radius if an injection steers the model past training & classifiers',
        'Scope identity to exact needed paths/tools (e.g., write only `/workspace/output`), inject secrets via env/secret manager, and lock auth config',
        'Anything able to edit the agent’s auth config can widen permissions and erase least privilege.',
      ],
      [
        '3. Code-Enforced `PreToolUse` Hooks',
        'Agent attempting unauthorized write, exfiltration, or dangerous shell call',
        'Deterministic hook runs BEFORE tool executes (`deny > ask > allow`), blocks with `permissionDecision: "deny"` / exit 2, and logs audit record',
        'Prompt instructions are probabilistic; only code outside the prompt enforces a real boundary.',
      ],
      [
        '4. OS-Level Sandboxing (Residual Control)',
        'Missing, misconfigured, or bypassed application hook (e.g., unreviewed network endpoint)',
        'Process-level filesystem isolation (working dir only) + network isolation (allow-listed endpoints only)',
        'Hooks only guard tools/paths they explicitly check — OS sandboxing holds even if a hook is missed.',
      ],
      [
        '5. Regulated Review & ZDR Verification',
        'Security/legal review blocking launch over residency, logging, or retention',
        'Confirm per-model & per-platform ZDR eligibility at Anthropic Trust Center (not every model is ZDR-eligible!), plus audit logs & managed config',
        'Assuming an existing ZDR agreement automatically covers brand-new flagship models without checking.',
      ],
    ],
    examTip:
      'The model is NOT a security boundary: treat fetched content as data even for internal users, enforce actions with least-privilege + `PreToolUse` hooks (`deny > ask > allow`), and backstop with OS-level sandboxing.',
    isSupplemental: true,
  },

  // =========================================================================
  // MODULE 5: ACCELERATORS & IP CONTRIBUTION (+4 -> 7 curated tables)
  // =========================================================================
  {
    id: 'sup-m5-accelerator-packaging',
    moduleId: 'm5',
    moduleTitle: 'Accelerators & IP Contribution',
    screenId: 'm5-s02',
    screenTitle: 'Packaging a working build so the next engagement starts from an asset',
    topicCluster: 'Packaging for Reuse',
    title: 'Accelerator Asset Types, Parameterization & Reuse Readiness Matrix',
    headers: ['Asset / Readiness Check', 'What Must Be Parameterized', 'Required Documentation & Artifacts', 'Anti-Pattern / Warning Sign'],
    rows: [
      [
        'Agent Template',
        'Every customer-specific value: repo paths, model ID, thresholds, domain prompt fragments, credentials by reference',
        'Documented config defaults, environment assumptions, handled failure modes, bundled eval + audit log spec',
        'Shipping loose scripts or baking client paths/thresholds inside the loop — next team has to rewrite from scratch.',
      ],
      [
        'MCP Server Package',
        'Scopes, per-customer paths, and credentials referenced by env var / secret store',
        'Documented tool input contracts, scope boundaries, handled failure modes, and audit logging',
        'Requiring the installing team to edit server source code to change endpoints or permissions.',
      ],
      [
        'Portable Eval Suite',
        'Dataset paths and pass/fail thresholds per customer environment',
        'Graded dataset + judge rubric + pinned baseline score (doubles as model-promotion deployment gate)',
        'Shipping an agent template with NO bundled eval — next team cannot verify edits still work.',
      ],
      [
        'When NOT to Package (One-Off Build)',
        'None — avoid premature abstraction overhead',
        'Ship clean working delivery and move on when no second engagement will reuse it',
        'Over-engineering a generic framework for a true single-use build, or deferring packaging a reusable build until the authors leave.',
      ],
    ],
    examTip:
      'A build that runs ≠ an asset packaged for reuse. Three mandatory signals: (1) parameterized client values, (2) documented assumptions, and (3) bundled eval + audit log — packaged while the build is fresh.',
    isSupplemental: true,
  },
  {
    id: 'sup-m5-deployment-pinning',
    moduleId: 'm5',
    moduleTitle: 'Accelerators & IP Contribution',
    screenId: 'm5-s08',
    screenTitle: 'Choosing where a Claude workload runs and versioning what ships',
    topicCluster: 'Deployment & Versioning',
    title: 'Deployment Platforms, Hosting Forms & Model Version Pinning Matrix',
    headers: ['Platform / Versioning Control', 'Identity, Inference Boundary & API', 'When to Choose It', 'Pinning & Lifecycle Rule'],
    rows: [
      [
        'First-party Claude API',
        'Anthropic identity & terms; receives newest capabilities & full Messages/Batches API first',
        'No binding cloud/residency mandate and team wants newest features immediately',
        'Pin full model ID (date suffix for pre-4.6, e.g. `claude-haiku-4-5-20251001`; 4.6+ ID pins directly).',
      ],
      [
        'Claude Platform on AWS',
        'AWS billing/account access, but inference is **Anthropic-operated outside AWS boundary**; full Anthropic API (incl. Batches & `inference_geo`)',
        'Customer wants AWS billing + Anthropic model IDs, Batches API & Anthropic lifecycle parity',
        'Uses Anthropic model IDs & Anthropic deprecation schedule (NOT Bedrock’s retirement schedule).',
      ],
      [
        'Claude in Amazon Bedrock (vs Legacy)',
        'Messages API (`/anthropic/v1/messages`, broad parity) OR Legacy (`InvokeModel`/`Converse`, ARN IDs); data stays **inside customer AWS boundary** with AWS IAM',
        'AWS-standardized regulated customer requiring AWS IAM + in-boundary AWS residency',
        'Pin full `anthropic.` model ID (or ARN on legacy); verify partner retirement dates & Bedrock unsupported-features list.',
      ],
      [
        'Google Vertex AI',
        'GCP IAM, billing, and regional/global endpoints inside customer GCP compliance boundary',
        'Customer standardized on Google Cloud with existing GCP compliance agreements',
        'Pin full Vertex model ID before rollout; partner retirement dates differ from Anthropic’s schedule.',
      ],
      [
        'Microsoft Foundry (2 Hosting Forms!)',
        '**Hosted on Azure** (end-to-end Azure infra: Opus 4.8, Sonnet 5, Haiku 4.5) vs **Hosted on Anthropic** (all other models)',
        'Customer already operates inside Microsoft Foundry / Azure ecosystem',
        'ALWAYS confirm which hosting form the exact target model uses before claiming Azure data residency!',
      ],
      [
        'Version Pinning & Promotion Gate',
        'Pinned snapshot + versioned prompts/assets + retained rollback target',
        'EVERY production workload (moving aliases like `"opus"` are fine ONLY for throwaway prototypes)',
        'Deprecated models still work until retirement — plan migration, gate promotion on evals, and retain prior snapshot for instant rollback.',
      ],
    ],
    examTip:
      'Never ship a moving model alias (`"opus"`, `"claude-haiku-4-5"`) to production! Watch the subtle AWS/Azure traps: Bedrock lacks Message Batches (use Claude Platform on AWS for AWS billing + Batches), and Microsoft Foundry has TWO distinct hosting forms.',
    isSupplemental: true,
  },
  {
    id: 'sup-m5-platform-comparison',
    moduleId: 'm5',
    moduleTitle: 'Accelerators & IP Contribution',
    screenId: 'm5-s11',
    screenTitle: 'Comparing platforms on latency, compliance, and cost so the choice survives review',
    topicCluster: 'Comparing Platforms',
    title: 'Cross-Platform Evaluation: Pass/Fail Compliance Gates vs. Scored Trade-Offs',
    headers: ['Evaluation Criterion', 'Gate Type', 'What to Measure / Verify', 'Classic Review-Failing Trap'],
    rows: [
      [
        'Data Residency & Sovereignty (EU / Regional)',
        'Hard PASS / FAIL gate',
        'Where inference actually executes (in-boundary regional endpoint vs Anthropic-operated) BEFORE writing code',
        'Picking a familiar US API to move fast, then failing security review after 6 weeks of build.',
      ],
      [
        'Compliance Agreements (HIPAA BAA, SOC 2, FedRAMP, ZDR)',
        'Hard PASS / FAIL gate',
        'Confirm BAA/ZDR coverage per specific model AND platform (remember: Managed Agents beta & some new models are not ZDR/BAA eligible)',
        'Assuming existing cloud contract automatically clears every model or beta feature.',
      ],
      [
        'Feature Parity (Batches, Caching, Context, Tools)',
        'Functional constraint check',
        'Verify required API features (e.g., Message Batches, 1h prompt cache, structured outputs) exist on that platform',
        'Choosing Bedrock for AWS billing and later discovering your nightly job needs Message Batches.',
      ],
      [
        'Latency & Regional Proximity',
        'Scored benchmark',
        'Measure real p50/p95 TTFT & total latency from the customer’s target region under realistic payload sizes',
        'Benchmarking from a developer’s laptop instead of the production region.',
      ],
      [
        'Total Cost of Ownership (TCO)',
        'Scored comparison',
        'Compare per-token price + prompt caching/batch discounts + cross-region egress + procurement/IAM engineering cost',
        'Comparing headline per-token list price alone while ignoring egress, batch savings, or 3-month new-vendor procurement.',
      ],
    ],
    examTip:
      'Easy-to-build ≠ allowed-to-ship: filter platforms through PASS/FAIL compliance & residency gates FIRST during scoping, then compare latency, feature parity, and total cost among compliant survivors.',
    isSupplemental: true,
  },
  {
    id: 'sup-m5-trust-boundaries',
    moduleId: 'm5',
    moduleTitle: 'Accelerators & IP Contribution',
    screenId: 'm5-s14',
    screenTitle: 'Coordinating several Claude deployments with the trust boundaries holding under review',
    topicCluster: 'Trust Boundaries',
    title: 'Multi-Component Trust Boundaries & Seam Security Decision Matrix',
    headers: ['Component / Seam', 'Role in Multi-Component App', 'Trust Boundary Risk at Seam', 'Mandatory Enforcement Control'],
    rows: [
      [
        'External Request → First-Party API',
        'Application entry point & top-level workflow orchestrator',
        'Untrusted user inputs, spoofed identity, or cross-tenant session mixing',
        'Validate inputs, isolate a fresh session per ticket/user, and run under audited caller identity.',
      ],
      [
        'Claude Code Task → Downstream LLM Call',
        'Runs agentic work & fetches external web pages, tickets, or customer docs',
        'Fetched content leaves a "tested" task and crosses into the next prompt as covert instructions',
        'Mark the seam explicitly: wrap & treat ALL fetched content strictly as untrusted data, never instructions!',
      ],
      [
        'Agent / App → MCP Server → Customer System',
        'Reads or mutates internal DBs, CRM, repos, or ticketing systems',
        'Over-broad service token lets a steered agent pivot beyond its intended scope',
        'Scope MCP server to narrowest least privilege, inject secrets at runtime, and log every access (`PostToolUse` audit log).',
      ],
      [
        'Whole-App Weakest-Link Principle',
        'Combined identity surface across every connected component',
        'One over-privileged component invalidates tight scoping everywhere else',
        'Map every component & seam BEFORE wiring; if a seam cannot be secured, do NOT ship around it — escalate to a human owner.',
      ],
    ],
    examTip:
      'Two components passing their own tests never makes the seam between them trustworthy: mark EVERY cross-component data handoff as a trust boundary, enforce least privilege end-to-end, and escalate unsecurable seams.',
    isSupplemental: true,
  },
];
