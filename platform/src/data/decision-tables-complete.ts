import type { DecisionCodeExample, DecisionScenario, ReferenceTableEntry } from '../types/curriculum';

/**
 * Final 8 original Decision Tables migrating every remaining nuance from the course
 * so 100% of CCDV-F exam knowledge lives cleanly in original Decision Tables (zero verbatim prose needed).
 */
export const COMPLETE_MIGRATION_TABLES: ReferenceTableEntry[] = [
  {
    id: 'sup-m1-sdk-sampling-controls',
    moduleId: 'm1',
    moduleTitle: 'MSO Foundations',
    screenId: 'm1-s05',
    screenTitle: 'SDKs, REST & Sampling Controls',
    topicCluster: 'Technical Substrate',
    title: 'Anthropic SDK vs. Raw REST & Core Sampling Parameters Matrix',
    headers: ['Parameter / Client Choice', 'What It Controls', 'Production Default / Rule', 'Common Mistake'],
    rows: [
      [
        'Official Anthropic SDK (Python / TS)',
        'Typed client wrapping HTTPS REST, streaming helpers, auth headers, and built-in transient retries',
        'Default choice for every application and script — avoids hand-rolled SSE parsers and retry bugs',
        'Writing raw `curl`/`fetch` loops without knowing SDK retry & stream safety.',
      ],
      [
        'Raw HTTPS REST',
        'Direct HTTP POST to `/v1/messages` with `x-api-key` and `anthropic-version` headers',
        'Use only for unsupported languages, minimal edge runtimes, or quick API smoke checks',
        'Forgetting `anthropic-version` header or misparsing SSE chunk boundaries.',
      ],
      [
        '`max_tokens` (Required)',
        'Hard ceiling on generated output tokens (including thinking tokens when enabled)',
        'Always required; size comfortably for full JSON/reasoning + check `stop_reason == "max_tokens"`',
        'Setting `max_tokens` too low and crashing `json.loads()` on truncated output.',
      ],
      [
        '`temperature` & `top_p`',
        'Control token sampling randomness (`0.0` = most focused, `1.0` = more varied)',
        'Lower for extraction/classification; tune ONE (not both). Note: even `temperature=0` is NOT bit-deterministic!',
        'Assuming `temperature=0` makes exact-string unit tests pass 100% reliably.',
      ],
    ],
    examTip:
      'Use the official SDK over raw REST, always set realistic `max_tokens`, and remember that `temperature=0` reduces variance without guaranteeing verbatim determinism.',
    isSupplemental: true,
  },
  {
    id: 'sup-m2-structured-outputs-strict',
    moduleId: 'm2',
    moduleTitle: 'Production-Grade Prompting, Agents & Tool-use',
    screenId: 'm2-s02',
    screenTitle: 'Structured Outputs & Strict Tool Use',
    topicCluster: 'Prompting Craft',
    title: 'Output Control Ladder: Prompt Prose vs. API Structured Outputs vs. Strict Tool Use',
    headers: ['Control Layer', 'Where Enforcement Lives', 'Cost / Latency Trade-Off', 'Best Fit & Required Guard'],
    rows: [
      [
        'Prompt-Only Format Rules (XML / JSON prose)',
        'Advisory wording inside system/user prompt',
        'Zero schema compilation overhead; fast prototyping',
        'Human-readable prose or low-stakes drafts; can still drift with chatty prefixes on unseen inputs.',
      ],
      [
        'API Structured Outputs (`output_config.format.json_schema`)',
        'Constrained decoding inside the API guarantees schema-valid final JSON',
        'First-call grammar compilation latency + added input tokens for schema',
        'Production pipelines parsing final responses — ALWAYS set `additionalProperties: false` & check `stop_reason` for `refusal`/`max_tokens`!',
      ],
      [
        'Strict Tool Use (`strict: true` on tool definition)',
        'Constrained decoding validates tool-call arguments against `input_schema` before returning `tool_use`',
        'First-call compilation latency; eliminates malformed tool arguments',
        'High-consequence or nested tool inputs; remember `strict: true` fixes argument shape, NOT wrong-tool selection.',
      ],
    ],
    examTip:
      'Move output control from prompt prose into API Structured Outputs when parsers cannot tolerate format drift — and always guard against `stop_reason` = `refusal` or `max_tokens`.',
    isSupplemental: true,
  },
  {
    id: 'sup-m2-tool-loop-protocol',
    moduleId: 'm2',
    moduleTitle: 'Production-Grade Prompting, Agents & Tool-use',
    screenId: 'm2-s07',
    screenTitle: 'Tool-Use Conversation Block Protocol',
    topicCluster: 'Tool-use and Schema Design',
    title: 'Messages API Tool-Use Conversation Block & Turn Alternation Matrix',
    headers: ['Turn / Block Type', 'Role', 'Mandatory Protocol Fields', 'What Breaks If Violated'],
    rows: [
      [
        '1. User Request (`text` / `document`)',
        '`user`',
        'Clear task prompt + registered `tools[]` list in request body',
        'Unregistered tools or vague descriptions send Claude to the wrong tool.',
      ],
      [
        '2. Assistant Tool Call (`thinking?`, `text?`, `tool_use+`)',
        '`assistant`',
        'Each `tool_use` has unique `id`, `name`, `input`; preserve `thinking` blocks untouched if enabled',
        'Stripping `thinking` blocks breaks the carry-back rule (HTTP 400 on next turn).',
      ],
      [
        '3. Tool Result (`tool_result+`)',
        '`user` (NOT `tool`!)',
        'Must immediately follow assistant `tool_use`, matching EVERY `tool_use_id` 1:1 (`is_error: true` on failure)',
        'Missing even one parallel `tool_use_id` or placing text before results causes HTTP 400.',
      ],
      [
        '4. Final Assistant Answer (`text`)',
        '`assistant`',
        '`stop_reason == "end_turn"` — exit the `while` loop cleanly',
        'Using reply text ("done") instead of `stop_reason` causes premature exits or infinite loops.',
      ],
      [
        'Hand-Authored Tool vs. MCP Server Tool',
        'Integration boundary',
        'Hand-authored lives in app code; MCP exposes shared tools across apps (deferred discovery keeps context lean)',
        'Connecting unnecessary MCP servers inflates tool-definition context overhead.',
      ],
    ],
    examTip:
      'In the Anthropic Messages API, `tool_result` blocks travel inside a `user` message immediately after the `assistant` `tool_use` turn, matching every `tool_use_id` 1:1.',
    isSupplemental: true,
  },
  {
    id: 'sup-m2-rag-compaction-handoffs',
    moduleId: 'm2',
    moduleTitle: 'Production-Grade Prompting, Agents & Tool-use',
    screenId: 'm2-s13',
    screenTitle: 'RAG Failure Points, Compaction & Subagent Handoffs',
    topicCluster: 'Context Engineering',
    title: 'RAG Failure Points, Compaction Summarizer Rules & Subagent Handoff Matrix',
    headers: ['Context Pattern / Seam', 'Where It Breaks', 'Correct Engineering Control', 'Watch-Out Symptom'],
    rows: [
      [
        'RAG Breakpoint 1: Chunking & Indexing',
        'Splitting tables/clauses mid-sentence or stale index after doc updates',
        'Preserve semantic section boundaries, descriptive filenames, and scheduled re-indexing',
        'Retrieved chunks cut off key exclusions or cite outdated policies.',
      ],
      [
        'RAG Breakpoint 2: Retrieval Miss',
        'Top-k vector search never surfaces the actual document needed',
        'Evaluate retrieval recall separately from generation; use hybrid or agentic search for multi-hop queries',
        'Blaming the LLM for hallucinating when the right document was never in context.',
      ],
      [
        'RAG Breakpoint 3: Injection Seam',
        'Retriever output schema mismatches prompt builder (e.g., list of dicts vs plain string)',
        'Write an integration test at `retrieve()` → `build_prompt()` and wrap chunks in XML `<context>`',
        'Unit tests pass 100% while Claude ignores malformed context and answers from memory.',
      ],
      [
        'Compaction Summarizer Prompt',
        'Vague "summarize conversation" drops exact IDs, file paths, decisions, and open errors',
        'Specify an explicit preservation checklist (active goals, exact IDs, completed edits, constraints, open blockers)',
        'Agent repeats already-completed edits or loses track of target IDs right after compaction.',
      ],
      [
        'Long-Horizon Subagent Handoffs',
        'Passing raw 30-turn transcripts or vague prose between planner, executor, and reviewer',
        'Hand off via compact structured artifacts (JSON/Markdown spec + verified file list + test results)',
        'Subagents lose critical details or blow token budgets on repeated exploration.',
      ],
    ],
    examTip:
      'RAG breaks at 3 distinct seams (indexing, retrieval recall, prompt handoff), and compaction only preserves what your summarizer prompt explicitly names.',
    isSupplemental: true,
  },
  {
    id: 'sup-m2-skills-batches-limits',
    moduleId: 'm2',
    moduleTitle: 'Production-Grade Prompting, Agents & Tool-use',
    screenId: 'm2-s24',
    screenTitle: 'Skills vs. Context Patterns & Message Batches Limits',
    topicCluster: 'Multimodal and Batch Ingestion',
    title: 'Skills vs. CLAUDE.md vs. In-Context & Message Batches Operational Limits',
    headers: ['Mechanism / Limit', 'Exact Operational Behavior', 'When It Fits Best', 'Production Watch-Out'],
    rows: [
      [
        'Skills (`SKILL.md`) vs `CLAUDE.md` vs In-Context',
        'Skills load on demand by description match; `CLAUDE.md` loads every session; in-context lives in 1 prompt',
        'Use Skills for repeatable multi-step workflows that shouldn’t bloat every session’s baseline prompt',
        'Stuffing every workflow procedure into `CLAUDE.md` dilutes rules past 200 lines.',
      ],
      [
        'Image Token Budget Formula',
        'Roughly `(width × height) / 750` tokens per image (auto-scaled above max edge)',
        'Resize raw 12MP phone photos (~1500px max edge) before base64/Files upload to cut token cost 3–4×',
        'Assuming all images cost a flat fixed token count regardless of resolution.',
      ],
      [
        'Message Batches Scale & Polling',
        'Up to **100,000 requests** or **256 MB** per batch; returns `batch_id` polled asynchronously (up to 24h)',
        'Nightly document/PDF/image pipelines, offline evals, and large backfills (~50% lower token cost)',
        'Chunking a list and looping synchronous calls is NOT batching — still hits 429s at full price!',
      ],
      [
        'Batch Result Order & `custom_id`',
        'Results return in **arbitrary order** (NOT submission order); each item carries your `custom_id`',
        'Store every input under a unique `custom_id` and map output JSONL strictly by `custom_id`',
        'Zipping batch results by array index silently corrupts every record!',
      ],
      [
        'Multimodal + Batch Fit',
        'Combine Files API (`file_id`) + Batches API for thousands of offline PDFs/images',
        'Offline bulk invoice/contract processing; NEVER use Batches when a live user waits for a reply',
        'Re-uploading huge inline base64 PDFs inside a batch quickly hits the 256 MB batch payload limit.',
      ],
    ],
    examTip:
      'Message Batches supports up to 100,000 requests or 256 MB per batch, cuts cost ~50%, and returns results in arbitrary order — ALWAYS match outputs by `custom_id`, never by array position.',
    isSupplemental: true,
  },
  {
    id: 'sup-m3-mcp-tool-rules-gates',
    moduleId: 'm3',
    moduleTitle: 'Claude Code, MCP & Integration',
    screenId: 'm3-s12',
    screenTitle: 'Per-Tool MCP Rules, GitHub MCP & Worst-Case Gates',
    topicCluster: 'MCP Servers',
    title: 'Granular MCP Tool Permissions, Custom Commands & Worst-Case Gate Matrix',
    headers: ['Governance Lever', 'Syntax / Concrete Pattern', 'Why It Beats Broad Access', 'Common Misconfiguration'],
    rows: [
      [
        'Per-Tool MCP Permission Rules',
        '`allow: ["mcp__github__list_issues"]`, `deny: ["mcp__github__delete_repo"]`',
        'Grants read-only MCP calls smoothly while deterministically blocking destructive mutations on the SAME server',
        'Allowing `mcp__github__*` wholesale when the task only needs read access.',
      ],
      [
        'GitHub MCP vs. SaaS OAuth MCP',
        'GitHub MCP commonly uses HTTP + PAT in env var (`${GITHUB_TOKEN}`); SaaS servers (e.g. Linear) use OAuth 2.0 browser flow',
        'Matches each service’s identity model while keeping credentials out of `.mcp.json`',
        'Hardcoding a GitHub PAT inline in committed `.mcp.json`.',
      ],
      [
        'Human Gate Placement by Worst-Case Cost',
        'Place human approval right before high-blast-radius / hard-to-reverse steps (deploys, migrations, prod writes, external posts)',
        'Balances fast local iteration on reversible edits with strict stops on irreversible consequences',
        'Either prompting on harmless reads (alert fatigue) or removing the gate on irreversible prod actions.',
      ],
      [
        'Explicit Custom Slash Commands / Skills Entry Points',
        'Named `/command` or skill in `.claude/skills/` giving teammates one predictable invocation',
        'Eliminates ad-hoc prompt drift so every engineer triggers the exact same vetted workflow steps',
        'Leaving critical team workflows as undocumented tribal prompts in Slack.',
      ],
    ],
    examTip:
      'Target individual MCP tools with `mcp__<server>__<tool>` allow/deny rules instead of trusting an entire MCP server, and place human gates strictly by worst-case reversibility cost.',
    isSupplemental: true,
  },
  {
    id: 'sup-m4-judge-calibration-sdk-retries',
    moduleId: 'm4',
    moduleTitle: 'Production Engineering, Evals & Security',
    screenId: 'm4-s02',
    screenTitle: 'Judge Calibration, Eval Discipline & SDK Built-In Retries',
    topicCluster: 'Evals & Judges',
    title: 'LLM Judge Calibration, Eval Discipline & SDK Auto-Retry Boundaries Matrix',
    headers: ['Engineering Practice', 'How to Execute It Properly', 'Why It Matters in Production', 'Failure Trap'],
    rows: [
      [
        'Calibrating an LLM-as-Judge',
        'Grade a gold sample with human experts first, run the judge with explicit rubric + score anchors, and measure human-judge agreement',
        'Turns noisy prose scoring into a defensible metric you can actually trust across releases',
        'Shipping an uncalibrated judge whose confident 8.7/10 score disagrees with human reviewers.',
      ],
      [
        'Coverage Over Perfection',
        'Build a broad eval covering real edge cases (empty inputs, two dates, adversarial text) rather than polishing 5 happy paths',
        'Production incidents come from uncovered input shapes, not small wording tweaks on happy paths',
        'Overfitting prompts to 10 cherry-picked demo inputs.',
      ],
      [
        'Change ONE Lever at a Time',
        'Modify only prompt OR tools OR model OR effort per eval run and log the delta against pinned baseline',
        'Isolates causal attribution so you know which change actually improved quality or broke regressions',
        'Changing model, system prompt, and chunk size simultaneously and guessing what helped.',
      ],
      [
        'SDK Built-In Retries (`max_retries=2`)',
        'Official Anthropic SDK automatically retries transient errors (408, 409, 429, 5xx) with backoff by default',
        'Know what the SDK already retries BEFORE wrapping custom retry loops so 3×5 doesn’t become 15 retries!',
        'Stacking a 5-retry wrapper around SDK `max_retries=2` (multiplies outages into 15× retry storms).',
      ],
      [
        'Per-Model ZDR Verification',
        'Verify Zero Data Retention eligibility for each exact model ID + cloud platform at scoping time (Anthropic Trust Center)',
        'Newer/flagship models or beta surfaces (like Managed Agents beta) may not yet carry ZDR or HIPAA BAA',
        'Assuming an org-wide ZDR contract automatically covers every newly released model.',
      ],
    ],
    examTip:
      'Calibrate LLM judges against human gold labels, change ONE variable per eval run, and check the SDK’s built-in `max_retries=2` before adding outer retry loops.',
    isSupplemental: true,
  },
  {
    id: 'sup-m5-deprecation-audit-delivery',
    moduleId: 'm5',
    moduleTitle: 'Accelerators & IP Contribution',
    screenId: 'm5-s08',
    screenTitle: 'Model Deprecation Lifecycle, Regulated Delivery & Audit Bundles',
    topicCluster: 'Deployment & Versioning',
    title: 'Model Deprecation vs. Retirement, Regulated Delivery Routes & Audit Bundle Matrix',
    headers: ['Lifecycle / Compliance Control', 'Exact Rule & Timeline Meaning', 'Required Engineering Action', 'Classic Production Trap'],
    rows: [
      [
        'Deprecated Model Status',
        'Model **still works** in production; advance notice before eventual removal',
        'Plan an orderly eval-gated migration to a newer pinned snapshot before the retirement cutoff',
        'Panicking and blindly hot-swapping production today without running the holdout eval suite.',
      ],
      [
        'Retired Model Status (Hard Cutoff)',
        'Endpoint stops serving requests; note Bedrock & Vertex partner retirement dates differ from Anthropic’s schedule',
        'Track per-platform retirement dates and finish canary + eval rollout ahead of partner deadlines',
        'Tracking only Anthropic’s first-party calendar when deployed on Amazon Bedrock or Vertex AI.',
      ],
      [
        'Regulated Data Sets Delivery Route First',
        'HIPAA, EU residency, FedRAMP, or strict VPC boundary locks cloud platform & credential model BEFORE writing wiring',
        'Clear platform compliance + IAM identity in Phase 1–2 before building agent/tool loops',
        'Assuming you can "just swap the base URL later" after wiring direct API keys or unsupported features.',
      ],
      [
        '3-Part Bundled Audit Log Contract',
        'Every reusable accelerator / regulated deployment must log: (1) data touched, (2) acting identity, (3) action + outcome',
        'Bundle deterministic `PostToolUse` / `PreToolUse` audit hooks as part of the deployable package',
        'Treating audit logging as an optional post-launch add-on (stalls regulated security reviews).',
      ],
    ],
    examTip:
      'Deprecated ≠ broken today (run evals and migrate cleanly before Retirement), partner cloud retirement dates differ from first-party dates, and regulated data constraints lock platform + credentials BEFORE wiring.',
    isSupplemental: true,
  },
];

export const COMPLETE_MIGRATION_SCENARIOS: Record<string, DecisionScenario[]> = {
  'sup-m1-sdk-sampling-controls': [
    {
      id: 'sc-m1-sdk-1',
      title: 'Raw `fetch` Parser Failing on Split SSE Chunks vs. Official SDK',
      situation:
        'A TypeScript developer bypassed the Anthropic SDK and wrote a manual `fetch` loop to `/v1/messages` with `stream: true`. Whenever a chunk splits mid-JSON line or hits a brief 429, the app crashes.',
      question: 'According to the SDK vs. REST Matrix, what is the standard engineering fix?',
      choices: [
        'Add regex hacks around `fetch` and set `temperature: 0`.',
        'Adopt the official Anthropic SDK (`@anthropic-ai/sdk`) to get built-in typing, safe SSE stream reassembly, auth headers, and transient retry handling.',
        'Remove `max_tokens` from the payload so responses arrive in one chunk.',
        'Switch to `top_p: 0.1`.',
      ],
      correctIndex: 1,
      decision: 'Use the official Anthropic SDK instead of raw REST',
      walkthrough:
        'Row 1 explains why the official SDK is the production default: it handles typing, SSE framing, headers, and transient retries cleanly without fragile custom plumbing.',
      examTrap:
        'Re-implementing SSE parsing and retry logic over raw REST when an official SDK is available.',
    },
    {
      id: 'sc-m1-sdk-2',
      title: 'Tight `max_tokens` Cut Off JSON Despite Valid Prompt',
      situation:
        'An extraction call sets `max_tokens=80` to "keep answers short." On complex tickets, the response returns HTTP 200 with half a JSON object and crashes downstream parsing.',
      question: 'What does Row 3 of the Matrix specify for `max_tokens`?',
      choices: [
        'Omit `max_tokens` completely so Claude picks dynamically.',
        '`max_tokens` is a required hard cap (covering thinking + output tokens) — raise it generously for the full schema AND always check `stop_reason == "max_tokens"` before parsing JSON.',
        'Lower `temperature` to `0.0` so JSON shrinks.',
        'Enable `top_p: 1.0` to override `max_tokens`.',
      ],
      correctIndex: 1,
      decision: 'Size `max_tokens` for full output/thinking + check `stop_reason`',
      walkthrough:
        'Row 3 highlights that `max_tokens` is a hard truncation ceiling, not a polite length suggestion. Size it properly and branch on `stop_reason`.',
      examTrap:
        'Using low `max_tokens` to enforce brevity instead of clear output constraints, causing silent JSON truncation.',
    },
  ],
  'sup-m2-structured-outputs-strict': [
    {
      id: 'sc-m2-struct-1',
      title: 'Strict Tool Use Validated Types Yet Claude Picked the Wrong Tool',
      situation:
        'An engineer turned on `strict: true` on all 6 tool definitions hoping to stop Claude from calling `search_docs` instead of `get_context_summary`. Arguments are now 100% valid JSON, yet wrong-tool selection still happens.',
      question: 'Using Row 3 of the Output Control Ladder, why didn’t `strict: true` fix routing?',
      choices: [
        '`strict: true` constrains tool **argument shape** after a tool is selected — it does NOT fix wrong-tool routing (fix competing tool `description`s with mutual exclusion conditions).',
        '`strict: true` only works on Haiku.',
        'You must also disable `output_config`.',
        'Remove `additionalProperties: false` so Claude routes better.',
      ],
      correctIndex: 0,
      decision: '`strict: true` validates arguments; tool descriptions control selection',
      walkthrough:
        'Row 3 separates the two guarantees cleanly: `strict: true` guarantees valid tool arguments, while clear tool descriptions + exclusion conditions govern which tool Claude chooses.',
      examTrap:
        'Conflating argument-schema validation (`strict: true`) with tool-selection routing.',
    },
    {
      id: 'sc-m2-struct-2',
      title: 'Unexplained First-Call Latency Spike After Enabling `json_schema`',
      situation:
        'Right after deploying `output_config.format.json_schema` for a strict billing parser, the very first request took an extra second before subsequent requests returned to normal speed.',
      question: 'What trade-off in Row 2 explains this behavior?',
      choices: [
        'The model rebooted due to `additionalProperties: false`.',
        'API Structured Outputs incur a one-time **first-call grammar compilation latency** plus added schema input tokens in exchange for guaranteed schema-valid JSON.',
        'Structured outputs automatically turn on high Adaptive Thinking.',
        'You hit HTTP 429 rate limits on call 1.',
      ],
      correctIndex: 1,
      decision: 'Expected first-call grammar compilation latency + schema token trade-off',
      walkthrough:
        'Row 2 explicitly documents the trade-off: constrained decoding adds first-call compilation latency and schema tokens, trading a small upfront cost for guaranteed parser safety.',
      examTrap:
        'Mistaking structured-output grammar compilation latency for a network outage or abandoning structured outputs back to brittle prose instructions.',
    },
  ],
  'sup-m2-tool-loop-protocol': [
    {
      id: 'sc-m2-proto-1',
      title: 'HTTP 400 Invalid Role When Returning Tool Results',
      situation:
        'A developer migrating from another LLM provider appended tool outputs with `{"role": "tool", "tool_call_id": id, "content": result}` to the Messages API and received an immediate HTTP 400 error.',
      question: 'Using Row 3 of the Tool-Use Protocol Matrix, what is the exact Anthropic Messages API format?',
      choices: [
        'Send tool outputs inside a `role: "user"` message containing `{"type": "tool_result", "tool_use_id": id, "content": ...}` blocks matching every assistant `tool_use` ID 1:1.',
        'Send tool outputs inside `role: "system"`.',
        'Send tool outputs inside `role: "assistant"`.',
        'Drop `tool_use_id` when returning results.',
      ],
      correctIndex: 0,
      decision: '`role: "user"` with `type: "tool_result"` matching every `tool_use_id` 1:1',
      walkthrough:
        'Row 3 defines the exact Messages API contract: `tool_result` blocks live in a `user` turn immediately following the assistant’s `tool_use` turn, matching every `tool_use_id`.',
      examTrap:
        'Using `role: "tool"` from other APIs instead of `role: "user"` with `tool_result` content blocks.',
    },
    {
      id: 'sc-m2-proto-2',
      title: 'Connecting 12 Unused MCP Servers Inflated Token Spend',
      situation:
        'A team registered 12 MCP servers upfront in a custom API client even though the workflow only needs 2 read-only tools. Every request’s input token count jumped by 18,000 tokens.',
      question: 'What rule in Row 5 explains the spike and how do you fix it?',
      choices: [
        'MCP servers do not use context tokens.',
        'Every connected server’s registered tool schemas consume input context tokens whether invoked or not — connect only needed servers (or use deferred tool search in Claude Code).',
        'Switch all 12 servers to `strict: true` to shrink tokens.',
        'Turn off `stop_reason` checking.',
      ],
      correctIndex: 1,
      decision: 'Connect only required MCP servers / use deferred tool discovery',
      walkthrough:
        'Row 5 notes that tool definitions occupy context on every call unless deferred — deliberate minimal tool registration keeps context lean and tool selection sharp.',
      examTrap:
        'Assuming idle MCP tool definitions are free in context.',
    },
  ],
  'sup-m2-rag-compaction-handoffs': [
    {
      id: 'sc-m2-ragc-1',
      title: 'Agent Repeated Finished Edits Immediately After Context Compaction',
      situation:
        'Your long-horizon coding agent ran a generic `"Summarize the conversation so far"` compaction prompt at Turn 18. On Turn 19, it forgot which files were already edited and lost the target bug ticket ID.',
      question: 'Using Row 4 of the Matrix, how do you fix compaction quality?',
      choices: [
        'Disable compaction and let the context window crash.',
        'Replace the generic prompt with an **explicit preservation checklist** naming exact ticket IDs, modified files, architectural decisions, constraints, and open blockers that must survive.',
        'Increase `temperature` during compaction.',
        'Switch compaction to Exact String Match.',
      ],
      correctIndex: 1,
      decision: 'Write explicit preservation rules into the compaction summarizer prompt',
      walkthrough:
        'Row 4 highlights that compaction preserves only what your summarizer is explicitly instructed to retain; generic summaries drop exact identifiers and state.',
      examTrap:
        'Assuming a generic "summarize so far" prompt automatically keeps critical IDs and completed-work state.',
    },
    {
      id: 'sc-m2-ragc-2',
      title: 'Diagnosing Which of the 3 RAG Breakpoints Caused a Wrong Answer',
      situation:
        'Users ask about the 2026 refund policy. Tracing shows the policy doc was updated yesterday, yet `retrieve()` returned 3 chunks from the 2024 policy and passed them cleanly into the prompt.',
      question: 'Which RAG breakpoint in Rows 1–3 failed, and what is the fix?',
      choices: [
        'Breakpoint 3 (Prompt Injection Seam) — rewrite `build_prompt()`.',
        'Breakpoint 1 (Chunking & Indexing staleness) — update the indexing pipeline to re-index changed docs (or switch fast-changing sources to live agentic search).',
        'Upgrade the model from Sonnet to Opus so it guesses 2026 rules.',
        'Raise `max_tokens`.',
      ],
      correctIndex: 1,
      decision: 'Breakpoint 1 (Stale Index) — refresh indexing pipeline or use live agentic search',
      walkthrough:
        'Tracing isolates the 3 RAG seams cleanly: here the prompt handoff worked fine, but the index itself held stale 2024 embeddings.',
      examTrap:
        'Tweaking the prompt or upgrading the LLM when the retriever never handed it the updated document.',
    },
  ],
  'sup-m2-skills-batches-limits': [
    {
      id: 'sc-m2-batlim-1',
      title: 'Batch Job Corrupted 10,000 Customer Records Despite 100% HTTP 200s',
      situation:
        'An engineer submitted 10,000 customer invoices to the Message Batches API, waited for completion, and zipped the returned JSONL rows positionally with the input array (`zip(inputs, results)`). Every downstream customer received someone else’s summary!',
      question: 'Which rule in Row 4 of the Matrix was broken?',
      choices: [
        'Message Batches only supports 1,000 requests.',
        'Batch results return in **arbitrary order**, never guaranteed submission order — you MUST assign a unique `custom_id` per request and match outputs strictly by `custom_id`.',
        'You forgot to stream the batch with SSE.',
        'Batches API drops every odd-numbered record.',
      ],
      correctIndex: 1,
      decision: 'Match Message Batches outputs strictly by `custom_id` (never positional zip)',
      walkthrough:
        'Row 4 highlights one of the highest-frequency exam traps: Message Batches returns results out of order, so positional zipping silently scrambles records.',
      examTrap:
        'Assuming batch outputs arrive in the exact same order requests were submitted.',
    },
    {
      id: 'sc-m2-batlim-2',
      title: 'Batch Submission Rejected for Exceeding 256 MB Payload Cap',
      situation:
        'A nightly job tries to submit 5,000 multi-page PDFs inline as base64 strings inside a single Message Batches request and gets rejected for exceeding the 256 MB batch limit.',
      question: 'Combining Rows 3 & 5 of the Matrix, what fixes the payload limit cleanly?',
      choices: [
        'Loop synchronous API calls one by one instead.',
        'Upload PDFs via the **Files API (`file_id`)** (or split into compliant batch chunks under 100,000 requests / 256 MB) so each batch item sends a tiny `file_id` reference instead of huge inline base64.',
        'Convert every PDF to raw uncompressed BMP images.',
        'Set `max_tokens: 100` to shrink the request size.',
      ],
      correctIndex: 1,
      decision: 'Use Files API (`file_id`) references + stay within 100k requests / 256 MB per batch',
      walkthrough:
        'Rows 3 & 5 show the exact batch caps (100,000 requests or 256 MB) and why Files API references pair cleanly with multimodal bulk batch jobs.',
      examTrap:
        'Stuffing gigabytes of inline base64 PDFs into one batch payload or abandoning Batches for synchronous loops.',
    },
  ],
  'sup-m3-mcp-tool-rules-gates': [
    {
      id: 'sc-m3-mcpr-1',
      title: 'Granting Safe Read Access to a GitHub MCP Server Without Risking Deletes',
      situation:
        'Your team connected the GitHub MCP server so Claude Code can read issues and pull requests during triage. A teammate suggests adding `"allow": ["mcp__github__*"]` in `.claude/settings.json`.',
      question: 'What does Row 1 of the Matrix recommend instead?',
      choices: [
        'Use `"allow": ["mcp__github__*"]` and ask Claude in `CLAUDE.md` not to delete repos.',
        'Use **per-tool MCP permission rules**: explicitly `allow` safe read tools (`mcp__github__list_issues`, `mcp__github__get_pr`) and explicitly `deny` destructive tools (`mcp__github__delete_repo`, `mcp__github__merge_pr`).',
        'Switch the GitHub MCP server to `bypassPermissions`.',
        'Disable MCP completely and copy issues manually.',
      ],
      correctIndex: 1,
      decision: 'Configure granular `mcp__<server>__<tool>` allow & deny rules',
      walkthrough:
        'Row 1 shows Claude Code supports per-tool MCP rules (`mcp__<server>__<tool>`) so you never have to choose between zero access and full destructive server trust.',
      examTrap:
        'Wildcard-allowing an entire MCP server (`mcp__server__*`) when only read-only tools are needed.',
    },
    {
      id: 'sc-m3-mcpr-2',
      title: 'Deciding Where to Place Human Review Gates in an Explore-Plan-Code Workflow',
      situation:
        'Developers complain that prompting before every `Read` and `Grep` slows them down, so someone proposes removing ALL human prompts including `git push` and database migrations.',
      question: 'Applying Row 3 of the Matrix, where should human gates actually sit?',
      choices: [
        'Prompt on every single read and remove prompts on writes.',
        'Place human gates strictly by **worst-case reversibility cost**: auto-allow harmless read-only exploration, require review on the plan and before irreversible external actions (migrations, pushes, deploys).',
        'Remove all gates and rely on `PostToolUse` logging.',
        'Run everything in `bypassPermissions`.',
      ],
      correctIndex: 1,
      decision: 'Place human gates by worst-case reversibility cost (after plan + before irreversible actions)',
      walkthrough:
        'Row 3 balances velocity and safety: alert fatigue comes from gating harmless reads, while outages come from leaving irreversible actions ungated.',
      examTrap:
        'Eliminating high-stakes gates just to stop repetitive low-risk prompts.',
    },
  ],
  'sup-m4-judge-calibration-sdk-retries': [
    {
      id: 'sc-m4-jcal-1',
      title: 'Custom Retry Loop Multiplied a 429 Spike Into a 15× Outage',
      situation:
        'An engineer wrapped `client.messages.create()` in a custom 5-attempt retry loop without checking SDK defaults. During a brief rate-limit spike, each request actually fired up to 15 calls (`5 outer × (1 + 2 SDK retries)`), worsening the outage.',
      question: 'Which rule in Row 4 of the Matrix prevents multiplied retry storms?',
      choices: [
        'Increase SDK `max_retries` to 10.',
        'Know what the official SDK already retries by default (`max_retries=2` on 408/409/429/5xx) — configure SDK retries intentionally rather than blindly stacking outer retry loops.',
        'Retry HTTP 400 errors instead of 429 errors.',
        'Switch to raw `curl` with zero backoff.',
      ],
      correctIndex: 1,
      decision: 'Account for SDK built-in `max_retries=2` before adding outer retry wrappers',
      walkthrough:
        'Row 4 directly targets this production bug: stacking an outer retry loop on top of the SDK’s default `max_retries=2` multiplies request volume during incidents.',
      examTrap:
        'Assuming the Anthropic SDK does zero retries and layering redundant retry loops on top.',
    },
    {
      id: 'sc-m4-jcal-2',
      title: 'Judge Scored 9.1/10 While Human Reviewers Rejected Half the Summaries',
      situation:
        'A team built an LLM-as-judge prompt for medical summaries and immediately gated CI on its 9.1/10 score. When clinicians audited 30 outputs, 45% missed critical dosage warnings.',
      question: 'What step in Row 1 of the Matrix was skipped?',
      choices: [
        'Switching the judge to Exact String Match.',
        '**Calibrating the LLM judge** against a human-labeled gold set (with explicit scoring anchors for dosage accuracy) BEFORE trusting its numbers as a release gate.',
        'Lowering `max_tokens` on the judge.',
        'Changing the prompt, model, and temperature all at once.',
      ],
      correctIndex: 1,
      decision: 'Calibrate the LLM judge against human-labeled gold cases before gating releases',
      walkthrough:
        'Row 1 explains why an uncalibrated judge is dangerous: it emits precise-looking numbers that mean nothing until verified against expert human ratings.',
      examTrap:
        'Treating an uncalibrated LLM-as-judge score as ground truth.',
    },
  ],
  'sup-m5-deprecation-audit-delivery': [
    {
      id: 'sc-m5-depa-1',
      title: 'Model Marked "Deprecated" — Emergency Swap Today or Planned Migration?',
      situation:
        'Your production service on Amazon Bedrock receives notice that your pinned model ID is now **deprecated** with a partner retirement date 5 months away. A manager demands an unverified hot-swap to the newest model before lunch.',
      question: 'Using Rows 1 & 2 of the Matrix, what is the right engineering response?',
      choices: [
        'Hot-swap to a moving alias immediately before lunch with zero evals.',
        '**Deprecated models still work** until retirement — keep the stable pinned model running today, track Bedrock’s partner retirement date, run your holdout eval suite against the candidate pinned snapshot, and promote cleanly ahead of cutoff.',
        'Ignore the notice because deprecated models never retire.',
        'Turn off audit logging during migration.',
      ],
      correctIndex: 1,
      decision: 'Deprecated still runs — plan eval-gated migration before Bedrock’s partner retirement date',
      walkthrough:
        'Rows 1 & 2 distinguish Deprecation (advance notice; still running) from Retirement (hard cutoff, with partner cloud dates differing from Anthropic’s first-party calendar).',
      examTrap:
        'Panicking into an untested same-day swap on a deprecation notice, or forgetting that Bedrock/Vertex have separate retirement dates.',
    },
    {
      id: 'sc-m5-depa-2',
      title: 'Regulated Accelerator Stalled at Security Review Over Missing Audit Bundle',
      situation:
        'A reusable financial accelerator passed every functional and eval test, yet the bank’s compliance reviewer blocked deployment because the package had no record of which data it accessed, which identity ran it, or what actions it took.',
      question: 'Which 3-part artifact in Row 4 should be bundled into the accelerator from Day 1?',
      choices: [
        'A screenshot of the prompt and a moving model alias.',
        'The **3-part bundled audit log contract**: deterministic logging of (1) data touched, (2) acting identity, and (3) every action + outcome (e.g., via `PreToolUse`/`PostToolUse` hooks).',
        'A note in `README.md` asking users to monitor their terminal.',
        'Disabling `strict: true` so logs stay short.',
      ],
      correctIndex: 1,
      decision: 'Bundle the 3-part audit log contract (data touched, acting identity, action + outcome)',
      walkthrough:
        'Row 4 captures the M5 compliance standard: audit logging is part of the packaged accelerator, not an optional afterthought.',
      examTrap:
        'Shipping a reusable regulated accelerator without bundled identity & action audit logging.',
    },
  ],
};

export const COMPLETE_MIGRATION_CODE_EXAMPLES: Record<string, DecisionCodeExample> = {
  'sup-m1-sdk-sampling-controls': {
    title: 'Official Anthropic SDK With Explicit max_tokens & Focused Sampling',
    language: 'python',
    filename: 'sdk_sampling.py',
    caption: 'Prefer the official SDK over raw REST, set explicit max_tokens, and tune only temperature (never both temperature & top_p).',
    code: `from anthropic import Anthropic

client = Anthropic(max_retries=2)  # Built-in retries on 408/409/429/5xx

res = client.messages.create(
    model="claude-sonnet-4-6",
    max_tokens=1024,   # Required hard ceiling on generated tokens
    temperature=0.0,   # Focused extraction (still test via properties, not exact string!)
    messages=[{"role": "user", "content": "Extract invoice_id and total_usd as JSON."}],
)`,
  },
  'sup-m2-structured-outputs-strict': {
    title: 'Strict Tool Use + API Structured Outputs (With additionalProperties: false)',
    language: 'python',
    filename: 'strict_outputs.py',
    caption: 'Guarantee valid JSON at decode time with json_schema / strict: true and still check stop_reason before parsing.',
    code: `res = client.messages.create(
    model="claude-sonnet-4-6",
    max_tokens=512,
    tools=[{
        "name": "create_refund",
        "description": "Issue an approved customer refund. Do NOT call without approval_id.",
        "strict": True,  # Constrained decoding guarantees valid tool arguments
        "input_schema": {
            "type": "object",
            "properties": {
                "order_id": {"type": "string"},
                "amount_cents": {"type": "integer"},
                "approval_id": {"type": "string"},
            },
            "required": ["order_id", "amount_cents", "approval_id"],
            "additionalProperties": False,
        },
    }],
    messages=messages,
)`,
  },
  'sup-m2-tool-loop-protocol': {
    title: 'Valid Messages API Tool-Use Alternation (role: "user" + 1:1 tool_use_id)',
    language: 'python',
    filename: 'tool_protocol.py',
    caption: 'Every assistant tool_use block must be answered 1:1 inside the immediately following user message as tool_result blocks.',
    code: `# Assistant turn returned 2 parallel tool_use blocks -> preserve full assistant content
messages.append({"role": "assistant", "content": res.content})

# Next turn MUST be role="user" with a tool_result for EVERY tool_use_id
tool_results = []
for block in res.content:
    if block.type == "tool_use":
        tool_results.append({
            "type": "tool_result",
            "tool_use_id": block.id,
            "content": execute_safely(block.name, block.input),
        })

messages.append({"role": "user", "content": tool_results})`,
  },
  'sup-m2-rag-compaction-handoffs': {
    title: 'Compaction Summarizer With Explicit Preservation Checklist',
    language: 'python',
    filename: 'compaction_prompt.py',
    caption: 'Never use a vague "summarize so far" prompt — explicitly name every identifier and state field that must survive compaction.',
    code: `COMPACTION_SYSTEM_PROMPT = """
Compress the prior conversation into a compact JSON handoff preserving:
1. active_goal & user constraints (never drop hard rules)
2. exact_identifiers (ticket IDs, file paths, commit SHAs, model IDs)
3. completed_actions (already applied edits / passed tests — do not repeat)
4. open_blockers (unresolved errors or pending human approvals)
Omit verbose raw logs and redundant tool dumps.
"""`,
  },
  'sup-m2-skills-batches-limits': {
    title: 'Safe Message Batches Matching by custom_id + Image Pre-Resizing',
    language: 'python',
    filename: 'batch_custom_id.py',
    caption: 'Results return in arbitrary order — map every output strictly by custom_id and resize oversized images before encoding.',
    code: `# 1) Estimate image tokens before sending: ~(width * height) / 750
def estimate_image_tokens(width: int, height: int) -> int:
    return (width * height) // 750

# 2) NEVER zip(inputs, results) — batch results arrive in arbitrary order!
outputs_by_id = {}
for item in client.messages.batches.results(batch_id):
    if item.result.type == "succeeded":
        outputs_by_id[item.custom_id] = item.result.message.content[0].text
    else:
        outputs_by_id[item.custom_id] = {"error": item.result.type}`,
  },
  'sup-m3-mcp-tool-rules-gates': {
    title: 'Granular Per-Tool MCP Allow/Deny Rules in .claude/settings.json',
    language: 'json',
    filename: '.claude/settings.json',
    caption: 'Target specific MCP tools (mcp__<server>__<tool>) instead of granting wildcard access to an entire MCP server.',
    code: `{
  "permissions": {
    "defaultMode": "default",
    "allow": [
      "mcp__github__list_issues",
      "mcp__github__get_pull_request"
    ],
    "deny": [
      "mcp__github__delete_repository",
      "mcp__github__merge_pull_request"
    ]
  }
}`,
  },
  'sup-m4-judge-calibration-sdk-retries': {
    title: 'Calibrating an LLM Judge Against Human Labels (Agreement Check)',
    language: 'python',
    filename: 'calibrate_judge.py',
    caption: 'Measure judge-vs-human agreement on a gold sample before trusting judge scores as a CI or release gate.',
    code: `def check_judge_calibration(gold_cases, judge_fn, min_agreement=0.90):
    agreements = 0
    for case in gold_cases:
        judge_pass = judge_fn(case["input"], case["output"]) >= 8
        human_pass = case["human_label"] == "PASS"
        if judge_pass == human_pass:
            agreements += 1
    agreement_rate = agreements / len(gold_cases)
    assert agreement_rate >= min_agreement, f"Uncalibrated judge: {agreement_rate:.1%} < {min_agreement:.0%}"`,
  },
  'sup-m5-deprecation-audit-delivery': {
    title: '3-Part Audit Log Entry + Deprecation Migration Gate',
    language: 'json',
    filename: 'audit_record_schema.json',
    caption: 'Bundle deterministic audit records capturing data touched, acting identity, and action outcome on every privileged call.',
    code: `{
  "timestamp": "2026-12-29T15:10:00Z",
  "acting_identity": "svc-billing-auditor@prod.iam",
  "platform": "amazon-bedrock-eu-central-1",
  "pinned_model_id": "anthropic.claude-sonnet-4-6-v1:0",
  "data_touched": ["s3://eu-finance-bucket/invoices/2026-q4.pdf"],
  "action": "mcp__ledger__read_summary",
  "decision": "allowed"
}`,
  },
};
