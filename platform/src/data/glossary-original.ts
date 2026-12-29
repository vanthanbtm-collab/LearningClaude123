import type { GlossaryEntry } from '../types/curriculum';

/**
 * 100% original, concise Master Engineering Glossary for Claude Cert Mastery (CCDV-F).
 * Replaces auto-extracted course markdown glossary entries so zero verbatim third-party prose remains.
 */
export const ORIGINAL_GLOSSARY: GlossaryEntry[] = [
  {
    id: 'gloss-token',
    term: 'Token',
    definition:
      'The atomic sub-word unit used by Claude for input metering, output generation, context window capacity, and API billing; always measure budgets via count_tokens rather than word-count heuristics.',
    moduleId: 'm1',
    moduleTitle: 'MSO Foundations',
    screenId: 'm1-s02',
  },
  {
    id: 'gloss-context-window',
    term: 'Context Window',
    definition:
      'The fixed token ceiling that holds the system prompt, registered tool schemas, conversation history, tool results, and generated output in a single request.',
    moduleId: 'm1',
    moduleTitle: 'MSO Foundations',
    screenId: 'm1-s02',
  },
  {
    id: 'gloss-sampling',
    term: 'Sampling & Non-determinism',
    definition:
      'Probabilistic token selection causing repeated runs of the same prompt to vary in wording even at temperature 0, requiring property-based or rubric evals instead of exact-string tests.',
    moduleId: 'm1',
    moduleTitle: 'MSO Foundations',
    screenId: 'm1-s02',
  },
  {
    id: 'gloss-adaptive-thinking',
    term: 'Adaptive Thinking',
    definition:
      'Extended reasoning mode tuned via the effort lever (replacing deprecated budget_tokens) that lets Claude work through multi-step constraints before answering.',
    moduleId: 'm1',
    moduleTitle: 'MSO Foundations',
    screenId: 'm1-s03',
  },
  {
    id: 'gloss-batches-api',
    term: 'Message Batches API',
    definition:
      'Asynchronous bulk processing endpoint accepting up to 100,000 requests or 256 MB per batch at ~50% lower token cost within 24 hours; outputs return out of order and must be matched by custom_id.',
    moduleId: 'm1',
    moduleTitle: 'MSO Foundations',
    screenId: 'm1-s05',
  },
  {
    id: 'gloss-structured-outputs',
    term: 'API Structured Outputs',
    definition:
      'Constrained decoding (`output_config.format.json_schema`) that guarantees schema-valid JSON responses at generation time, trading first-call grammar compilation latency for parser safety.',
    moduleId: 'm2',
    moduleTitle: 'Prompting, Agents & Tool-use',
    screenId: 'm2-s02',
  },
  {
    id: 'gloss-carry-back',
    term: 'Thinking Carry-Back Rule',
    definition:
      'Protocol requirement in tool-use loops with extended thinking enabled: assistant thinking blocks (with signatures) must be preserved unchanged in conversation history or the next turn fails with HTTP 400.',
    moduleId: 'm2',
    moduleTitle: 'Prompting, Agents & Tool-use',
    screenId: 'm2-s05',
  },
  {
    id: 'gloss-stop-reason',
    term: 'stop_reason',
    definition:
      'Response field signaling why generation stopped (`end_turn`, `tool_use`, `max_tokens`, `model_context_window_exceeded`, or `refusal`); applications must branch on it before continuing loops or parsing JSON.',
    moduleId: 'm2',
    moduleTitle: 'Prompting, Agents & Tool-use',
    screenId: 'm2-s07',
  },
  {
    id: 'gloss-tool-use-block',
    term: 'tool_use Block',
    definition:
      'Structured assistant output block containing a unique `id`, `name`, and JSON `input` requesting execution of a registered tool; every `tool_use` requires a 1:1 `tool_result` in the next `user` turn.',
    moduleId: 'm2',
    moduleTitle: 'Prompting, Agents & Tool-use',
    screenId: 'm2-s07',
  },
  {
    id: 'gloss-exclusion-condition',
    term: 'Tool Exclusion Condition',
    definition:
      'An explicit "Do NOT call when..." sentence added to competing tool descriptions so Claude reliably distinguishes overlapping tools without guessing.',
    moduleId: 'm2',
    moduleTitle: 'Prompting, Agents & Tool-use',
    screenId: 'm2-s08',
  },
  {
    id: 'gloss-sse-streaming',
    term: 'SSE Stream Reassembly',
    definition:
      'Client-side assembly of Server-Sent Events (`message_start` → `content_block_start/delta/stop` → `message_delta` → `message_stop`); parse tool JSON at `content_block_stop` and commit history only at `message_stop`.',
    moduleId: 'm2',
    moduleTitle: 'Prompting, Agents & Tool-use',
    screenId: 'm2-s10',
  },
  {
    id: 'gloss-compaction',
    term: 'Context Compaction',
    definition:
      'Condensing older conversation turns into a structured summary using explicit preservation rules (IDs, paths, constraints, blockers) to keep long multi-turn sessions within token budgets.',
    moduleId: 'm2',
    moduleTitle: 'Prompting, Agents & Tool-use',
    screenId: 'm2-s13',
  },
  {
    id: 'gloss-agent-sdk',
    term: 'Claude Agent SDK',
    definition:
      'Embeddable runtime powering Claude Code’s agent loop inside your own apps or CI jobs; requires explicit `settingSources` configuration to load filesystem `CLAUDE.md` and skills.',
    moduleId: 'm2',
    moduleTitle: 'Prompting, Agents & Tool-use',
    screenId: 'm2-s16',
  },
  {
    id: 'gloss-hitl',
    term: 'HITL (Human-in-the-Loop)',
    definition:
      'An explicit pause and approval gate placed before irreversible or high-blast-radius actions (such as live production config writes or deployments) where automated validation alone is insufficient.',
    moduleId: 'm2',
    moduleTitle: 'Prompting, Agents & Tool-use',
    screenId: 'm2-s17',
  },
  {
    id: 'gloss-state',
    term: 'Agent Memory Scope',
    definition:
      'Architectural choice deciding where state persists across turns and sessions: in-context (single short session), external database (cross-session/multi-user), summarized memory, or durable project files.',
    moduleId: 'm2',
    moduleTitle: 'Prompting, Agents & Tool-use',
    screenId: 'm2-s19',
  },
  {
    id: 'gloss-subagent',
    term: 'Subagent',
    definition:
      'An isolated child agent with a fresh context window used to absorb noisy exploration or parallel work and return only concise findings; subagents do not inherit parent skills automatically.',
    moduleId: 'm2',
    moduleTitle: 'Prompting, Agents & Tool-use',
    screenId: 'm2-s13',
  },
  {
    id: 'gloss-files-api',
    term: 'Files API (`file_id`)',
    definition:
      'Upload-once storage API allowing large private PDFs and images to be referenced repeatedly across turns or batches by `file_id` instead of re-sending base64 payloads.',
    moduleId: 'm2',
    moduleTitle: 'Prompting, Agents & Tool-use',
    screenId: 'm2-s24',
  },
  {
    id: 'gloss-permission-mode',
    term: 'Permission Mode',
    definition:
      'Risk-profile setting in Claude Code (`default`, `acceptEdits`, `plan`, `auto`, `dontAsk`, `bypassPermissions`) governing which actions run automatically versus requiring approval or denial.',
    moduleId: 'm3',
    moduleTitle: 'Claude Code, MCP & Integration',
    screenId: 'm3-s02',
  },
  {
    id: 'gloss-settings-hierarchy',
    term: '4-Level Settings Hierarchy',
    definition:
      'Strict Claude Code configuration precedence: Enterprise `managed-settings.json` > Local `.claude/settings.local.json` > Project `.claude/settings.json` > User `~/.claude/settings.json`, with DENY always beating ALLOW.',
    moduleId: 'm3',
    moduleTitle: 'Claude Code, MCP & Integration',
    screenId: 'm3-s02',
  },
  {
    id: 'gloss-claude-md',
    term: 'CLAUDE.md',
    definition:
      'Always-loaded repository memory file holding universal commands and architectural conventions; keep concise (< 200 lines) and never rely on it alone for mandatory security boundaries.',
    moduleId: 'm3',
    moduleTitle: 'Claude Code, MCP & Integration',
    screenId: 'm3-s05',
  },
  {
    id: 'gloss-rules-file',
    term: 'Rules Instruction File',
    definition:
      'Markdown guidance stored under `.claude/rules/*.md` with YAML `paths:` globs so instructions load dynamically only when matching files are touched (zero idle context cost).',
    moduleId: 'm3',
    moduleTitle: 'Claude Code, MCP & Integration',
    screenId: 'm3-s05',
  },
  {
    id: 'gloss-hook',
    term: 'Hook (PreToolUse / PostToolUse)',
    definition:
      'Deterministic script executed at Claude Code lifecycle events; `PreToolUse` returning exit code 2 blocks forbidden actions before execution, while `PostToolUse` powers formatting and audit logs.',
    moduleId: 'm3',
    moduleTitle: 'Claude Code, MCP & Integration',
    screenId: 'm3-s05',
  },
  {
    id: 'gloss-plugin',
    term: 'Plugin & Portable Skill',
    definition:
      'Installable bundle packaging `SKILL.md` workflows, hooks, subagents, and MCP servers using portable variables (`$CLAUDE_PROJECT_DIR`, `${CLAUDE_PLUGIN_ROOT}`) and documented environment requirements.',
    moduleId: 'm3',
    moduleTitle: 'Claude Code, MCP & Integration',
    screenId: 'm3-s08',
  },
  {
    id: 'gloss-mcp',
    term: 'MCP (Model Context Protocol)',
    definition:
      'Open protocol decoupling external tools, read-only resources, and prompt templates into reusable servers consumable by Claude Code and any MCP client.',
    moduleId: 'm3',
    moduleTitle: 'Claude Code, MCP & Integration',
    screenId: 'm3-s12',
  },
  {
    id: 'gloss-mcp-transport',
    term: 'MCP Transport & Scope',
    definition:
      'Independent choices with dependent consequences: `stdio` for local subprocesses vs `HTTP` (superseding legacy `SSE`) for remote/shared servers, paired with `local`, `project` (`.mcp.json`), or `user` scope.',
    moduleId: 'm3',
    moduleTitle: 'Claude Code, MCP & Integration',
    screenId: 'm3-s12',
  },
  {
    id: 'gloss-secret-lifecycle',
    term: 'Secret Separation & Rotation',
    definition:
      'Three-part hygiene keeping credentials out of committed configs (`${ENV_VAR}` or Secret Store), scoping narrowly, and immediately rotating any key exposed in Git history.',
    moduleId: 'm3',
    moduleTitle: 'Claude Code, MCP & Integration',
    screenId: 'm3-s15',
  },
  {
    id: 'gloss-eval',
    term: 'Eval & Holdout Suite',
    definition:
      'Fixed set of representative and edge-case inputs paired with expected behaviors and automated graders turning subjective quality impressions into a repeatable release score.',
    moduleId: 'm4',
    moduleTitle: 'Production Engineering, Evals & Security',
    screenId: 'm4-s02',
  },
  {
    id: 'gloss-llm-judge',
    term: 'Calibrated LLM-as-Judge',
    definition:
      'Model-based rubric grader used for open-ended qualities (faithfulness, completeness, tone) whose scores are verified for agreement against human-labeled gold examples before gating releases.',
    moduleId: 'm4',
    moduleTitle: 'Production Engineering, Evals & Security',
    screenId: 'm4-s02',
  },
  {
    id: 'gloss-integration-test',
    term: 'Integration (Seam) Test',
    definition:
      'Verification exercising real handoffs between adjacent components (such as `retrieve()` into `build_prompt()`) to catch contract drift invisible to mocked unit tests.',
    moduleId: 'm4',
    moduleTitle: 'Production Engineering, Evals & Security',
    screenId: 'm4-s05',
  },
  {
    id: 'gloss-agentic-search',
    term: 'Agentic Search vs. Maintained RAG',
    definition:
      'Live multi-round search over current sources (zero index staleness, higher latency) contrasted with pre-indexed vector RAG (fast single-pass lookup, requires re-indexing); often combined via a hybrid router.',
    moduleId: 'm4',
    moduleTitle: 'Production Engineering, Evals & Security',
    screenId: 'm4-s05',
  },
  {
    id: 'gloss-retry-triage',
    term: 'Retriable vs. Terminal Error',
    definition:
      'First triage step for production failures: retry transient 429/529 traffic errors with bounded backoff + jitter + `Retry-After` (accounting for SDK defaults), and fail fast on terminal 400/401/403 errors.',
    moduleId: 'm4',
    moduleTitle: 'Production Engineering, Evals & Security',
    screenId: 'm4-s08',
  },
  {
    id: 'gloss-backoff-jitter',
    term: 'Exponential Backoff with Jitter',
    definition:
      'Retry delay doubling on each attempt plus random jitter (and honoring `Retry-After`) to break synchronized thundering-herd retry storms across concurrent workers.',
    moduleId: 'm4',
    moduleTitle: 'Production Engineering, Evals & Security',
    screenId: 'm4-s08',
  },
  {
    id: 'gloss-prompt-caching',
    term: 'Prompt Caching (`cache_control`)',
    definition:
      'Prefix caching (`tools` → `system` → `messages`, up to 4 ephemeral breakpoints, 5m or 1h TTL, >= 1,024 tokens) cutting repeated input costs and latency when leading tokens remain byte-identical.',
    moduleId: 'm4',
    moduleTitle: 'Production Engineering, Evals & Security',
    screenId: 'm4-s11',
  },
  {
    id: 'gloss-orchestrator-worker',
    term: 'Orchestrator-Worker Pattern',
    definition:
      'Multi-agent fan-out splitting genuinely independent subtasks across parallel workers; costs ~15× a single chat and should never be used on sequential dependent steps.',
    moduleId: 'm4',
    moduleTitle: 'Production Engineering, Evals & Security',
    screenId: 'm4-s11',
  },
  {
    id: 'gloss-prompt-injection',
    term: 'Prompt Injection & Layered Defense',
    definition:
      'Hostile instructions hidden in fetched pages, docs, or tool results; mitigated by treating external content strictly as data plus code-enforced least privilege, `PreToolUse` hooks, and OS-level sandboxing.',
    moduleId: 'm4',
    moduleTitle: 'Production Engineering, Evals & Security',
    screenId: 'm4-s14',
  },
  {
    id: 'gloss-os-sandbox',
    term: 'OS-Level Sandboxing',
    definition:
      'Process-level filesystem and outbound network isolation enforced by the operating system as the residual security control that holds even if an application hook is missed or misconfigured.',
    moduleId: 'm4',
    moduleTitle: 'Production Engineering, Evals & Security',
    screenId: 'm4-s14',
  },
  {
    id: 'gloss-accelerator',
    term: 'Packaged Accelerator',
    definition:
      'Reusable solution asset (Agent Template, MCP Server Package, or Portable Eval Suite) with parameterized client values, documented assumptions, bundled holdout evals, and an audit log spec.',
    moduleId: 'm5',
    moduleTitle: 'Accelerators & IP Contribution',
    screenId: 'm5-s02',
  },
  {
    id: 'gloss-contribution-readiness',
    term: 'Contribution Readiness',
    definition:
      'Maintainer acceptance bar requiring legal IP/licensing clearance first, zero hardcoded paths/secrets, runnable examples, passing verification tests, and routing to the proper channel (Cookbook vs tool repo).',
    moduleId: 'm5',
    moduleTitle: 'Accelerators & IP Contribution',
    screenId: 'm5-s05',
  },
  {
    id: 'gloss-deployment-platform',
    term: 'Deployment Platform & Residency',
    definition:
      'Execution surface for Claude workloads (First-Party API, Claude Platform on AWS, Amazon Bedrock, Google Vertex AI, Microsoft Foundry) selected first by pass/fail compliance and data-residency gates.',
    moduleId: 'm5',
    moduleTitle: 'Accelerators & IP Contribution',
    screenId: 'm5-s08',
  },
  {
    id: 'gloss-version-pinning',
    term: 'Model Alias vs. Pinned Snapshot ID',
    definition:
      'Production discipline pinning an exact dated/immutable model ID (never a moving alias) alongside a retained rollback snapshot and eval-gated promotion before partner retirement cutoffs.',
    moduleId: 'm5',
    moduleTitle: 'Accelerators & IP Contribution',
    screenId: 'm5-s08',
  },
  {
    id: 'gloss-trust-boundary',
    term: 'Multi-Component Trust Boundary',
    definition:
      'Any seam where data, credentials, or instructions move between components (User → API → Claude Code → Downstream LLM → MCP); every seam must be explicitly marked, least-privileged, and audited.',
    moduleId: 'm5',
    moduleTitle: 'Accelerators & IP Contribution',
    screenId: 'm5-s14',
  },
  {
    id: 'gloss-zdr-soc2',
    term: 'ZDR, HIPAA BAA & SOC 2',
    definition:
      'Regulated compliance commitments verifying retention, healthcare privacy, and security controls per exact model ID and cloud platform during scoping before application build begins.',
    moduleId: 'm5',
    moduleTitle: 'Accelerators & IP Contribution',
    screenId: 'm5-s11',
  },
];
