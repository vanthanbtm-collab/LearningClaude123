import type { DecisionScenario } from '../types/curriculum';
import { EXTENDED_DECISION_SCENARIOS } from './decision-scenarios-extended';
import { COMPLETE_MIGRATION_SCENARIOS } from './decision-tables-complete';

/**
 * 90+ realistic, exam-grade applied engineering scenarios (2 per Decision Table)
 * bridging theory in each Decision Table directly to real production & certification questions.
 */
export const DECISION_SCENARIOS_BY_TABLE_ID: Record<string, DecisionScenario[]> = {
  ...EXTENDED_DECISION_SCENARIOS,
  ...COMPLETE_MIGRATION_SCENARIOS,
  // =========================================================================
  // MODULE 1 SCENARIOS
  // =========================================================================
  'sup-m1-models-reasoning': [
    {
      id: 'sc-m1-models-1',
      title: 'High-Volume Ticket Router vs. Complex Root-Cause Bug',
      situation:
        'Your team runs two services: (1) a live webhook routing 40,000 short customer messages/day into 5 queues (99% accuracy already achieved on evals), and (2) an on-call debugging assistant analyzing cross-service race conditions where Sonnet with thinking OFF only scores 68%.',
      question: 'Using the Model Tiers vs. Adaptive Thinking table, what is the smartest starting configuration?',
      choices: [
        'Run Opus with high effort on both services so neither ever makes a mistake.',
        'Use Haiku for the 40k/day router (verified against your reliability floor) and enable Adaptive Thinking (medium/high effort) on Sonnet for the debugging assistant before jumping to Opus.',
        'Use Haiku with high budget_tokens on both services to stay cheapest.',
        'Use Sonnet with thinking OFF for both and simply make the system prompt 3× longer.',
      ],
      correctIndex: 1,
      decision: 'Haiku for high-volume routing + Sonnet with Adaptive Thinking (effort) for complex debugging',
      walkthrough:
        'Read rows 1, 2, and 4 of the table: Haiku excels at high-volume routing once evals confirm accuracy stays above your reliability floor. For the debugging service, model choice and reasoning mode are separate levers — turning on Adaptive Thinking (`effort`) on Sonnet often closes multi-step reasoning gaps at far lower cost than defaulting straight to Opus.',
      examTrap:
        'Treating model tier and reasoning depth as a single choice (or tuning with deprecated `budget_tokens` instead of `effort`).',
    },
    {
      id: 'sc-m1-models-2',
      title: 'Slow & Expensive Invoice Field Extraction',
      situation:
        'A developer turned on Opus + high Adaptive Thinking effort for a simple lookup task extracting `invoice_number` and `total_usd` from clean JSON receipts. Latency spiked to 9 seconds and bills tripled.',
      question: 'What does the decision table tell you to change first?',
      choices: [
        'Keep Opus and high effort, but switch from REST to the Anthropic SDK.',
        'Turn Adaptive Thinking effort off and step down to Sonnet or Haiku, confirming accuracy against an eval set.',
        'Increase `max_tokens` to 8,192 so thinking finishes faster.',
        'Add 20 multi-shot examples to reduce Opus thinking tokens.',
      ],
      correctIndex: 1,
      decision: 'Turn thinking off + step down to Sonnet/Haiku verified on evals',
      walkthrough:
        'Row 4 shows Adaptive Thinking earns its latency/cost on multi-step constraint reasoning, NOT mechanical field lookups. Turning thinking off and stepping down to Sonnet/Haiku (gated by an eval) immediately fixes both latency and spend.',
      examTrap:
        'Assuming "more thinking" improves mechanical lookup or extraction tasks — it only adds unnecessary output tokens and delay.',
    },
  ],

  'sup-m1-prompting-modes': [
    {
      id: 'sc-m1-prompt-1',
      title: 'Ambiguous Refund + Outage Support Tickets',
      situation:
        'Your zero-shot support classifier handles simple tickets cleanly, but whenever a customer mentions BOTH a failed payment and an API outage in the same email, Claude invents hybrid labels like "Billing/Technical" instead of picking `ESCALATION`.',
      question: 'Which prompting mode upgrade solves this cleanly?',
      choices: [
        'Stay zero-shot and repeat "NEVER invent hybrid labels" in ALL CAPS five times.',
        'Move to Multi-shot (2–5 targeted XML-wrapped examples) specifically illustrating mixed billing+outage tickets mapping to `ESCALATION`.',
        'Use one-shot with a single easy billing example.',
        'Switch to Opus with zero-shot and high temperature.',
      ],
      correctIndex: 1,
      decision: 'Multi-shot (Few-shot) with targeted edge-case examples',
      walkthrough:
        'The Prompting Modes table highlights Multi-shot as the exact tool for ambiguous edge cases and domain conventions. One easy example (one-shot) teaches format, not the tie-breaking rule for mixed tickets.',
      examTrap:
        'Adding only easy happy-path examples — multi-shot examples must explicitly demonstrate the tricky boundary cases that are failing.',
    },
    {
      id: 'sc-m1-prompt-2',
      title: 'High-Cost Prompt Repeating 8 Examples on Every Call',
      situation:
        'A team sends 8 lengthy few-shot examples (3,500 tokens) on every single call of a high-traffic classifier, even though the task is straightforward and structured JSON output is now enforced via API schema.',
      question: 'How should they optimize using the table?',
      choices: [
        'Test trimming back toward zero-shot or 2–3 minimal examples (plus prompt caching on the stable prefix) while checking eval accuracy.',
        'Double the examples to 16 so the model uses fewer output tokens.',
        'Remove the system prompt and keep only the 8 examples.',
        'Replace examples with a 10-paragraph prose explanation.',
      ],
      correctIndex: 0,
      decision: 'Trim toward zero-shot / minimal multi-shot + prompt caching, verified on evals',
      walkthrough:
        'The table shows the direct token-cost trade-off: zero-shot is cheapest when clear instructions + structured outputs already pass evals; if examples remain necessary, prompt caching amortizes the stable prefix cost.',
      examTrap:
        'Keeping bloated few-shot examples forever after moving format enforcement to API structured outputs.',
    },
  ],

  'sup-m1-request-shapes': [
    {
      id: 'sc-m1-shapes-1',
      title: 'Nightly 50,000-Document Compliance Audit Hitting 429s',
      situation:
        'A Python cron job runs at 2:00 AM every night to classify 50,000 archived legal memos (results are needed by 9:00 AM). Currently it uses a synchronous loop calling `client.messages.create()` and keeps hitting HTTP 429 rate limits while blowing the monthly token budget.',
      question: 'Which request shape from the table is the exact match?',
      choices: [
        'Streaming (SSE) so each document returns its first token faster.',
        'Message Batches API (asynchronous bulk submission + polling) for ~50% lower cost and zero real-time rate-limit pressure.',
        'Raw REST with `curl` instead of the Anthropic SDK.',
        'Synchronous calls with `temperature = 0`.',
      ],
      correctIndex: 1,
      decision: 'Message Batches API',
      walkthrough:
        'Row 4 directly matches: 50,000 offline documents with a 7-hour window fits inside the 24-hour batch turnaround, eliminates real-time rate-limit fights, and cuts token spend by ~50%.',
      examTrap:
        'Choosing `AsyncAnthropic` concurrent requests for a 50k offline overnight job — concurrent real-time calls still pay full per-token price and still trigger 429 rate limits.',
    },
    {
      id: 'sc-m1-shapes-2',
      title: 'FastAPI Server Freezing Under 40 Simultaneous Live Users',
      situation:
        'A customer-facing FastAPI backend handles 40 simultaneous live chat users. Responses take 8 seconds, users stare at a blank spinner the whole time, and worker threads stall waiting for each API call.',
      question: 'Which combination from the Request Shapes table fixes BOTH UX wait time and server throughput?',
      choices: [
        'Message Batches API so worker threads never block.',
        'Async client (`AsyncAnthropic` with `async/await`) + SSE Streaming (`messages.stream`) to avoid blocking threads and stream tokens live.',
        'Switch from Sonnet to Opus in synchronous mode.',
        'Poll a synchronous endpoint every 2 seconds.',
      ],
      correctIndex: 1,
      decision: 'Async (`AsyncAnthropic`) + SSE Streaming',
      walkthrough:
        'Combine Rows 2 & 3: `AsyncAnthropic` keeps worker threads non-blocking under 40 concurrent users, while SSE streaming removes the 8-second blank-screen wait for live chat users.',
      examTrap:
        'Using the Message Batches API for interactive live users — batches are offline/async (up to 24h) and never for live chat.',
    },
  ],

  'sup-m1-llm-edge-behaviors': [
    {
      id: 'sc-m1-edge-1',
      title: 'Flaky CI Test on Non-Deterministic Summary',
      situation:
        'A developer wrote `assert summarize(doc) == "The invoice of $42.00 was paid on March 3."` and set `temperature=0`. The test passed locally on Monday, then failed CI on Tuesday when Claude wrote `"Invoice ($42.00) paid March 3."`',
      question: 'According to the Edge Behaviors table, why did it fail and how do you fix it?',
      choices: [
        'Set `temperature=-1` to force bit-identical outputs.',
        'Sampling is inherently non-deterministic even at temperature 0; replace exact-string equality with structural property assertions (e.g., parsed amount == 42.0 and date == "March 3").',
        'Increase `max_tokens` so the sentence never varies.',
        'Retry the exact-string assertion 10 times until one run matches.',
      ],
      correctIndex: 1,
      decision: 'Replace exact-string test with structural property assertions',
      walkthrough:
        'Row 3 explains why: even temperature 0 does not guarantee identical wording across runs. Production evals assert properties, structured fields, or rubric criteria rather than verbatim strings.',
      examTrap:
        'Assuming `temperature=0` guarantees deterministic string-for-string equality in tests.',
    },
    {
      id: 'sc-m1-edge-2',
      title: 'Long Support Chat Silently Truncates Mid-Sentence',
      situation:
        'After 35 turns of a customer chat with large tool outputs, the API returns HTTP 200 (no error raised!), but the assistant reply cuts off abruptly mid-sentence and breaks downstream processing.',
      question: 'Which edge behavior occurred and what is the fix?',
      choices: [
        'An HTTP 400 validation error — catch `BadRequestError`.',
        'Mid-generation ceiling hit (`stop_reason == "model_context_window_exceeded"`) — inspect `stop_reason` on every response and compact/trim conversation history.',
        'The tokenizer crashed — switch to counting words instead of tokens.',
        'Prompt caching expired — disable caching.',
      ],
      correctIndex: 1,
      decision: 'Check `stop_reason == "model_context_window_exceeded"` + compact/trim history',
      walkthrough:
        'Contrast Rows 1 & 2: oversized *input* fails upfront with HTTP 400 validation error, whereas hitting the ceiling *mid-generation* returns HTTP 200 with `stop_reason="model_context_window_exceeded"`. Always inspect `stop_reason` and manage history budget.',
      examTrap:
        'Assuming any context-window overflow throws an HTTP 400 exception — mid-generation overflow returns HTTP 200 with partial text.',
    },
  ],

  // =========================================================================
  // MODULE 2 SCENARIOS
  // =========================================================================
  'sup-m2-prompt-triage': [
    {
      id: 'sc-m2-prompt-triage-1',
      title: 'JSON Parser Crash on Chatty Prefix',
      situation:
        'Your classification prompt asks Claude to return JSON, and 95% of the time it works — but 5% of the time Claude prepends `"Here is the classification:"` before the `{...}` object, crashing `json.loads()`.',
      question: 'Which fix from the Prompt Failure Triage table eliminates this permanently?',
      choices: [
        'Add a second paragraph pleading "Please do not write introductory sentences."',
        'Move output shape enforcement from the prompt into the API using Structured Outputs (`output_config` with `json_schema`) and check `stop_reason` before parsing.',
        'Raise `temperature` to 0.8.',
        'Switch from Sonnet to Haiku.',
      ],
      correctIndex: 1,
      decision: 'API Structured Outputs (`output_config` + `json_schema`) + `stop_reason` check',
      walkthrough:
        'Row 1 & Row 3 show that prose prompt instructions can still occasionally drift into conversational prefixes; moving schema control to API Structured Outputs guarantees valid JSON at decoding time.',
      examTrap:
        'Iterating endlessly on prose wording ("The prompt that grew longer instead of better") instead of enforcing structure at the API layer.',
    },
    {
      id: 'sc-m2-prompt-triage-2',
      title: 'Assistant Drifts Off-Topic by Turn 8',
      situation:
        'A legal intake bot behaves well on Turn 1, but by Turn 8 of a conversation it starts giving informal legal advice outside its scope and forgetting its required disclaimers.',
      question: 'Which missing technique from the table fixes multi-turn scope and tone drift?',
      choices: [
        'Move persistent role, boundaries, and non-negotiable scope constraints into a concise System Prompt (and separate user content with XML tags).',
        'Switch to Message Batches API.',
        'Lower `max_tokens` to 50.',
        'Turn on `disable_parallel_tool_use`.',
      ],
      correctIndex: 0,
      decision: 'Concise System Prompt + XML delimiters',
      walkthrough:
        'Row 2 maps multi-turn scope/tone drift directly to weak or missing system-prompt anchoring. Placing durable behavioral boundaries in the System Prompt keeps them authoritative across every turn.',
      examTrap:
        'Burying core persona and scope constraints inside the Turn 1 user message where later turns drown them out.',
    },
  ],

  'sup-m2-stop-reasons': [
    {
      id: 'sc-m2-stop-1',
      title: 'Structured Output Still Crashed `json.loads()` in Production',
      situation:
        'You enabled API structured outputs (`json_schema`), so you assumed `json.loads(response.content[0].text)` could never fail. Overnight, two HTTP 200 responses crashed the parser in production.',
      question: 'Which two `stop_reason` values in the matrix explain how an HTTP 200 structured-output response can still fail JSON parsing?',
      choices: [
        '`end_turn` and `tool_use`',
        '`max_tokens` (truncated incomplete JSON) and `refusal` (safety decline instead of JSON)',
        '`HTTP 429` and `HTTP 529`',
        '`message_start` and `message_stop`',
      ],
      correctIndex: 1,
      decision: 'Always guard against `max_tokens` and `refusal` even with structured outputs',
      walkthrough:
        'Rows 3 & 5 of the `stop_reason` matrix highlight the #1 structured-output production gotcha: both `max_tokens` (cut off mid-JSON) and `refusal` (safety decline) arrive as HTTP 200 and will crash an unguarded `json.loads()`.',
      examTrap:
        'Believing `json_schema` structured outputs make `stop_reason` checks unnecessary.',
    },
    {
      id: 'sc-m2-stop-2',
      title: 'HTTP 400 Error on Turn 2 of an Extended Thinking Tool Loop',
      situation:
        'Your agent enabled extended thinking and called a weather tool (`stop_reason="tool_use"`). Your code stripped out everything except the `tool_use` block before appending `tool_result` — and Turn 2 failed with HTTP 400.',
      question: 'Using Row 2 of the `stop_reason` matrix, what did your loop violate?',
      choices: [
        'It forgot to switch to `end_turn` manually.',
        'It violated the carry-back rule: when handling `tool_use`, you must preserve the assistant message’s `thinking` blocks (with signature) unchanged AND match every `tool_use_id`.',
        'It should have dropped `tool_use_id` on Turn 2.',
        'Extended thinking cannot be used with tools.',
      ],
      correctIndex: 1,
      decision: 'Preserve assistant `thinking` blocks unchanged + match exact `tool_use_id`',
      walkthrough:
        'Row 2 explicitly specifies both rules for `stop_reason == "tool_use"`: return matching `tool_result` blocks with exact `tool_use_id` AND keep prior assistant `thinking` blocks untouched in history.',
      examTrap:
        'Filtering assistant history down to only `text` or `tool_use` blocks and accidentally stripping `thinking` blocks.',
    },
  ],

  'sup-m2-wiring-paths': [
    {
      id: 'sc-m2-wiring-1',
      title: 'Small Startup Wants Embedded Coding Agent Without Building Sandboxes',
      situation:
        'A 3-engineer startup wants to embed a long-running autonomous research & code-execution agent inside their SaaS app in 2 weeks. They have zero DevOps bandwidth to maintain Docker sandboxes, session databases, or retry loops.',
      question: 'Which wiring path in the table fits their constraints?',
      choices: [
        'Hand-write a custom Messages API loop + custom Docker orchestrator from scratch.',
        'Claude Managed Agents — Anthropic hosts the loop, session state, and sandbox lifecycle so the team focuses on prompts, tools, and policies.',
        'Run Claude Code interactively in a developer’s local terminal.',
        'Use Message Batches API.',
      ],
      correctIndex: 1,
      decision: 'Claude Managed Agents',
      walkthrough:
        'Row 3 shows Managed Agents shines when you want fast production delivery without owning long-running execution containers, session persistence, and sandbox lifecycle maintenance.',
      examTrap:
        'Confusing the thin Anthropic SDK (which does NOT run an agent loop) with the Claude Agent SDK or Managed Agents.',
    },
    {
      id: 'sc-m2-wiring-2',
      title: 'Fixed 4-Step Invoice Validation Pipeline',
      situation:
        'An accounting workflow always runs the exact same 4 steps in order: (1) OCR PDF, (2) extract JSON fields, (3) verify vendor ID in SQL, (4) flag discrepancies over \$500 for human review. Every execution follows the exact same sequence.',
      question: 'Before picking an agent wiring path, what does the table’s Exam Rule tell you?',
      choices: [
        'Use Claude Managed Agents so the AI can improvise steps.',
        'Do NOT build an autonomous agent — implement a deterministic code Workflow with targeted Messages API calls at steps 1–2.',
        'Spawn 4 parallel orchestrator-worker subagents.',
        'Use Claude Code in `bypassPermissions` mode.',
      ],
      correctIndex: 1,
      decision: 'Deterministic Workflow (not an autonomous agent)',
      walkthrough:
        'Check the Exam Rule before wiring any agent: when steps are enumerable in code and every run follows the same sequence, a deterministic workflow is cheaper, faster, safer, and far easier to observe than an agent.',
      examTrap:
        'Jumping straight to an autonomous agent when a predictable 4-step code workflow is strictly superior.',
    },
  ],

  'sup-m2-multimodal-encoding': [
    {
      id: 'sc-m2-multi-1',
      title: '25 Follow-Up Questions Against One 60-Page Private Contract PDF',
      situation:
        'A legal analyst uploads a confidential 60-page PDF contract (not publicly hosted) and asks 25 sequential questions about clauses, tables, and charts inside it. Currently the app base64-encodes the entire PDF on every single request.',
      question: 'Which delivery method from the Multimodal Encoding table is optimal?',
      choices: [
        'Host the confidential PDF on a public S3 URL so payloads stay small.',
        'Upload once via the Files API and reference its `file_id` inside a `document` block (paired with prompt caching).',
        'Convert all 60 pages into uncompressed 4K base64 PNGs on every turn.',
        'Strip all tables and charts out using plain text OCR only.',
      ],
      correctIndex: 1,
      decision: 'Files API (`file_id`) + `document` block + prompt caching',
      walkthrough:
        'Rows 3 & 4 show that reusing a private multi-page PDF across 25 calls is the textbook Files API use case: upload once, avoid 25× 33% base64 overhead, and let the native `document` block read tables and charts.',
      examTrap:
        'Using public URL references for private/confidential documents, or re-uploading base64 on every turn.',
    },
    {
      id: 'sc-m2-multi-2',
      title: 'Mobile Photo Uploads Burning 4× Expected Token Budget',
      situation:
        'Users upload raw 12-megapixel (`4032×3024`) smartphone photos of receipts for simple total extraction. Accuracy is fine, but input token costs are 4× higher than budgeted.',
      question: 'Which action from the table’s Exam Tip fixes cost without losing readability?',
      choices: [
        'Resize uploaded images down to a sensible resolution (e.g. ~1500px max edge) before sending.',
        'Switch from `base64` to `YAML`.',
        'Turn on high Adaptive Thinking effort.',
        'Send each receipt twice to double-check.',
      ],
      correctIndex: 0,
      decision: 'Resize oversized images before sending',
      walkthrough:
        'Image token cost scales directly with pixel area (width × height). Resizing raw 12MP phone photos before encoding slashes token spend while keeping receipt text crisp.',
      examTrap:
        'Assuming every image costs a fixed flat number of tokens regardless of resolution.',
    },
  ],

  // =========================================================================
  // MODULE 3 SCENARIOS
  // =========================================================================
  'sup-m3-permission-modes': [
    {
      id: 'sc-m3-modes-1',
      title: 'Headless Nightly GitHub Actions Code-Audit Job',
      situation:
        'You are running Claude Code headlessly inside GitHub Actions CI to inspect pull requests and run `npm test` (which is allow-listed). Nobody is at a keyboard to approve interactive prompts, and any unlisted shell command must be strictly blocked.',
      question: 'Which of the 6 Permission Modes matches this unattended CI job?',
      choices: [
        '`bypassPermissions` so CI never hangs on a prompt.',
        '`dontAsk` — allows read-only tools + explicitly pre-configured `allow` rules and automatically DENIES everything else.',
        '`acceptEdits` so tests and files edit freely.',
        '`default` mode so it prompts CI for every command.',
      ],
      correctIndex: 1,
      decision: '`dontAsk` mode',
      walkthrough:
        'Row 5 (`dontAsk`) is built specifically for headless CI/CD and unattended Agent SDK jobs: zero interactive prompts, strict least privilege, and deterministic auto-denial of any unlisted action.',
      examTrap:
        'Reaching for `bypassPermissions` in CI "so it won’t hang" — that removes all protection instead of enforcing an explicit allow-list via `dontAsk`.',
    },
    {
      id: 'sc-m3-modes-2',
      title: 'Interactive Local Refactor of a Sensitive Payments Repo',
      situation:
        'You want Claude Code to smoothly edit TypeScript files inside `src/payments/` on your laptop without prompting on every line edit, while still stopping before any `rm`, `git push`, or read of `.env.production`.',
      question: 'Which mode + config from the matrix gives smooth local speed WITH hard safety?',
      choices: [
        '`bypassPermissions` with a note in `CLAUDE.md` saying "please don’t run rm".',
        '`acceptEdits` paired with explicit `deny` rules (`Bash(rm:*)`, `Bash(git push:*)`, `Read(.env.production)`) in `.claude/settings.json`.',
        '`plan` mode for the entire refactor so edits run automatically.',
        '`dontAsk` with `allow: ["Bash(*)"]`.',
      ],
      correctIndex: 1,
      decision: '`acceptEdits` + explicit `deny` rules',
      walkthrough:
        'Row 2 reveals a critical exam detail: `acceptEdits` auto-approves local edits AND common filesystem commands (including local `rm`!), so pairing `acceptEdits` with explicit `deny` rules gives smooth edits while blocking destructive shell and `.env.production` deterministically.',
      examTrap:
        'Forgetting that `acceptEdits` auto-approves local `rm` inside the working directory unless explicitly denied.',
    },
  ],

  'sup-m3-settings-precedence': [
    {
      id: 'sc-m3-prec-1',
      title: 'Developer Tries to Allow a Command Blocked by Enterprise IT',
      situation:
        'Enterprise IT deployed `deny: ["Bash(curl:*secret*)"]` in `/etc/claude-code/managed-settings.json`. A developer adds `allow: ["Bash(curl:*)"]` in `.claude/settings.local.json` and switches to `bypassPermissions`.',
      question: 'Using the 4-Level Precedence Matrix, what happens when Claude attempts `curl` with a secret?',
      choices: [
        'Local settings override Enterprise because Local is closer to the repo.',
        'It is BLOCKED — Enterprise managed-settings.json is Level 1 (immutable) AND deny rules always win over allow rules even in `bypassPermissions`.',
        'It prompts the user once to decide.',
        'It succeeds because `bypassPermissions` ignores all JSON files.',
      ],
      correctIndex: 1,
      decision: 'Blocked by Level 1 Enterprise deny rule',
      walkthrough:
        'Two ironclad rules from the matrix converge here: (1) Enterprise > Local > Project > User precedence is immutable, and (2) DENY always wins over ALLOW across every mode including `bypassPermissions`.',
      examTrap:
        'Thinking `.claude/settings.local.json` or `bypassPermissions` can override `/etc/claude-code/managed-settings.json`.',
    },
    {
      id: 'sc-m3-prec-2',
      title: 'Where Should Personal Repo-Only Tweaks Live?',
      situation:
        'On one repository, you want to temporarily allow `Bash(pytest:*)` on your own laptop without committing that preference into the shared team Git repository or changing your settings on other repos.',
      question: 'Which layer in the 4-level hierarchy is designed for this?',
      choices: [
        '`.claude/settings.json` (Project — committed to Git)',
        '`.claude/settings.local.json` (Local — gitignored, repo-specific, overrides Project)',
        '`~/.claude/settings.json` (User — applies to every repo)',
        '`/etc/claude-code/managed-settings.json` (Enterprise)',
      ],
      correctIndex: 1,
      decision: '`.claude/settings.local.json` (Level 2 · Local)',
      walkthrough:
        'Row 2 explicitly defines `.claude/settings.local.json` for personal, gitignored, single-repo overrides above Project (`settings.json`) without leaking into Git or other repositories.',
      examTrap:
        'Editing `.claude/settings.json` for personal machine preferences and accidentally pushing them to teammates.',
    },
  ],

  'sup-m3-durable-context': [
    {
      id: 'sc-m3-ctx-1',
      title: '340-Line CLAUDE.md Causing Missed Security Rules',
      situation:
        'Over 6 months your team’s `CLAUDE.md` grew to 340 lines containing SQL migration conventions, React styling tips, and a critical rule: "Never modify `/legacy/tokens/`." Last week Claude edited `/legacy/tokens/` anyway.',
      question: 'How should you redistribute these three concerns across the Durable Context table?',
      choices: [
        'Move the `/legacy/tokens/` rule to line 1 of `CLAUDE.md` in bold uppercase.',
        'Keep `CLAUDE.md` < 200 lines for universal commands, move SQL/React guidance to path-scoped `.claude/rules/*.md` (`paths:`), and enforce `/legacy/tokens/` protection with a deterministic `PreToolUse` hook (or deny rule).',
        'Put all 340 lines into a single `SKILL.md` file.',
        'Delete `CLAUDE.md` and paste the rules into every prompt manually.',
      ],
      correctIndex: 1,
      decision: 'Slim `CLAUDE.md` + path-scoped `.claude/rules/` + deterministic `PreToolUse` hook',
      walkthrough:
        'Match each concern to its exact row: universal conventions → concise `CLAUDE.md` (<200 lines); area-specific SQL/React rules → `.claude/rules/` with YAML `paths:` (0 idle tokens); never-violate security protection → deterministic `PreToolUse` hook / deny rule.',
      examTrap:
        'Keeping a must-never-violate security rule as advisory prose inside `CLAUDE.md` instead of enforcing it with a hook or deny rule.',
    },
    {
      id: 'sc-m3-ctx-2',
      title: 'Searching 40 Log Files Fills 65% of the Main Context Window',
      situation:
        'Before fixing a bug, you need Claude to inspect 40 large log files to find which service threw the first timeout. Doing it in the main session dumps 90,000 tokens of raw logs into your active conversation.',
      question: 'Which mechanism in the Durable Context table keeps your main session clean?',
      choices: [
        'Paste the log paths into `CLAUDE.md`.',
        'Delegate the log search to a Subagent — it runs in an isolated fresh context and returns only a concise summary to your main session.',
        'Add a `PostToolUse` hook.',
        'Put the logs into `.claude/rules/logs.md`.',
      ],
      correctIndex: 1,
      decision: 'Subagent (isolated context)',
      walkthrough:
        'Row 4 shows Subagents exist specifically to absorb noisy exploratory file/log reads in an isolated context so only the short final summary enters the main window.',
      examTrap:
        'Running massive exploratory searches directly in the main chat and then fighting context rot for the rest of the session.',
    },
  ],

  'sup-m3-hooks-lifecycle': [
    {
      id: 'sc-m3-hooks-1',
      title: 'Hook Logged a Violation but Didn’t Stop the File Write',
      situation:
        'An engineer wrote a `PreToolUse` Python script that prints `"ERROR: Cannot edit prod config"` and exits with `sys.exit(1)` (or runs as `PostToolUse`). In testing, the forbidden edit STILL went through!',
      question: 'What two mistakes does the Lifecycle Hooks table immediately expose?',
      choices: [
        'Hooks only work in `plan` mode and require `exit 0`.',
        'Blocking MUST happen in `PreToolUse` (never `PostToolUse`, which runs too late) AND must exit with **exit code 2** (stderr fed back to Claude), not exit code 1.',
        'You must use `UserPromptSubmit` with exit code 403.',
        'Hooks cannot block `Edit` tools — only `Bash`.',
      ],
      correctIndex: 1,
      decision: '`PreToolUse` + exit code `2`',
      walkthrough:
        'Rows 1, 2, and 5 spell out the exact contract: `PostToolUse` fires *after* the write already occurred, and `PreToolUse` deterministically blocks execution specifically on **exit code 2** (sending stderr to Claude so it self-corrects).',
      examTrap:
        'Returning `exit 1` (general script error) instead of `exit 2` (explicit deterministic block), or placing a prevention check in `PostToolUse`.',
    },
    {
      id: 'sc-m3-hooks-2',
      title: 'Auto-Formatting Code & Writing an Immutable Audit Trail',
      situation:
        'Every time Claude edits a TypeScript file, you want `prettier --write` to format the file and append a timestamped line to `.audit/edits.log` without blocking Claude’s edit.',
      question: 'Which hook event from the table is built for this?',
      choices: [
        '`PostToolUse` matched to `Edit|Write` (runs right after the edit completes, exits `0`, and references scripts via `$CLAUDE_PROJECT_DIR`).',
        '`PreToolUse` with exit code 2.',
        '`UserPromptSubmit` with exit code 2.',
        'Adding "please run prettier" to `CLAUDE.md` only.',
      ],
      correctIndex: 0,
      decision: '`PostToolUse` (`Edit|Write`) + `$CLAUDE_PROJECT_DIR`',
      walkthrough:
        'Row 2 identifies `PostToolUse` as the deterministic post-action hook for auto-formatting and audit logging, and Row 5 reminds us to anchor script paths with `$CLAUDE_PROJECT_DIR` for team portability.',
      examTrap:
        'Hardcoding `/Users/yourname/repo/scripts/format.sh` in shared settings instead of `$CLAUDE_PROJECT_DIR`, breaking the hook for every teammate.',
    },
  ],

  // =========================================================================
  // MODULE 4 SCENARIOS
  // =========================================================================
  'sup-m4-retrieval-choice': [
    {
      id: 'sc-m4-ret-1',
      title: 'Fast-Changing Monorepo Where Multi-Hop Questions Fail RAG',
      situation:
        'Developers ask Claude questions like "Trace how a refund request in `checkout.ts` reaches the ledger service and check if retries are idempotent." The codebase changes 50 times/day, and a single-pass vector RAG index returns stale, disconnected snippets.',
      question: 'Which retrieval strategy from the table fits this workload?',
      choices: [
        'Keep the single-pass maintained RAG index and double top-k from 5 to 10.',
        'Agentic Search — let the agent read live files, follow imports across rounds, and refine queries with zero index staleness (bounded by turn caps).',
        'Paste the entire monorepo into the system prompt.',
        'Disable retrieval and rely on model training memory.',
      ],
      correctIndex: 1,
      decision: 'Agentic Search (with turn caps)',
      walkthrough:
        'Row 2 matches both signals: a rapidly changing corpus (where maintained indexes go stale) + multi-hop questions where step 2 depends on what step 1 discovered.',
      examTrap:
        'Building and maintaining a complex vector index for a fast-changing codebase where live agentic search (`grep`/`glob`/`read`) is fresher and simpler.',
    },
    {
      id: 'sc-m4-ret-2',
      title: 'Unit Tests Pass, Retriever Passes, Yet E2E Returns Empty Context',
      situation:
        'Your hybrid assistant’s retriever unit tests pass 100%, and your prompt-builder unit tests pass 100%, yet live users get "I have no context" answers because the retriever renamed its key from `chunks` to `doc_chunks`.',
      question: 'What does the table’s Exam Tip tell you is missing?',
      choices: [
        'More unit tests mocking the retriever.',
        'An **integration test** exercising the retrieval → prompt handoff seam (plus tracing to pinpoint the empty handoff).',
        'A higher temperature setting.',
        'Switching from RAG to Message Batches API.',
      ],
      correctIndex: 1,
      decision: 'Integration test at the retrieval → prompt seam + tracing',
      walkthrough:
        'Unit tests mock away the seam, so both sides pass while the contract between them breaks. An integration test running real retriever output into `build_prompt()` catches the key mismatch immediately.',
      examTrap:
        'Assuming 100% unit-test coverage guarantees components still agree at their handoff seam.',
    },
  ],

  'sup-m4-cost-latency-levers': [
    {
      id: 'sc-m4-cost-1',
      title: 'Multi-Turn Agent Re-Sending a 25k-Token Policy Handbook Every Turn',
      situation:
        'An interactive compliance assistant includes a static 25,000-token policy manual + 12 tool schemas in every request. Average sessions last 10 turns, and someone placed `Current time: 10:42:13` on line 1 of the system prompt.',
      question: 'How do you apply Prompt Caching from Row 1 of the table effectively?',
      choices: [
        'Move the dynamic timestamp to the END (user message) so the 25k leading prefix stays byte-identical, and mark the prefix with `cache_control`.',
        'Leave the timestamp on line 1 — prompt caching ignores timestamps.',
        'Switch the live interactive chat to the Message Batches API.',
        'Spawn 5 parallel subagents to split the handbook.',
      ],
      correctIndex: 0,
      decision: 'Move dynamic text to the end + enable `cache_control` on the stable prefix',
      walkthrough:
        'Row 1’s critical watch-out: prompt caching requires a **byte-identical leading prefix**. Putting a changing timestamp on line 1 busts the cache on every single turn (0% hit rate)!',
      examTrap:
        'Injecting per-request timestamps, request IDs, or user names at the very top of a system prompt, silently invalidating prompt caching.',
    },
    {
      id: 'sc-m4-cost-2',
      title: 'Orchestrator-Worker Setup Tripled the Bill on a Sequential Task',
      situation:
        'A team built a 4-agent orchestrator-worker setup for a 3-step sequential task (draft → critique → polish) where Step 2 cannot start until Step 1 finishes. Token bills jumped 15× with zero speed gain.',
      question: 'What does Row 5 of the Cost & Latency Levers table advise?',
      choices: [
        'Add 2 more worker subagents to share the load.',
        'Collapse back to a single-agent loop or sequential workflow — reserve orchestrator-worker fan-out ONLY for tasks that genuinely split into independent parallel subtasks worth ~15× token cost.',
        'Keep all 4 agents and disable tracing.',
        'Turn off `cache_control` to save memory.',
      ],
      correctIndex: 1,
      decision: 'Collapse to a single loop / sequential workflow',
      walkthrough:
        'Row 5 makes the math stark: multi-agent fan-out costs ~15× a single chat and only pays off when subtasks can run independently in parallel. Sequential dependent steps get all the cost and none of the speed.',
      examTrap:
        'Using multi-agent orchestration by default for sequential tasks instead of measuring cost per call first.',
    },
  ],

  'sup-m4-error-retry-triage': [
    {
      id: 'sc-m4-err-1',
      title: 'Production Outage Caused by Retrying HTTP 400 + Blindly Dropping Tool Errors',
      situation:
        'Your backend wraps every API call in a custom 6-retry loop for ALL exceptions (including HTTP 400 invalid JSON) AND silently returns `""` to Claude whenever a database tool throws an exception.',
      question: 'Using the Failure & Retry Triage Matrix, what two fixes are required?',
      choices: [
        'Retry HTTP 400 with longer backoff and swallow tool errors cleanly.',
        'Fail fast on terminal errors (HTTP 400/401/403 — zero retries), retry only transient errors (429/529) with backoff + jitter + `Retry-After`, and return tool exceptions explicitly via `tool_result` with `is_error: true`.',
        'Disable all SDK retries and never return errors to Claude.',
        'Switch to `bypassPermissions` so tools never throw.',
      ],
      correctIndex: 1,
      decision: 'Fail fast on 400/401/403 + backoff/jitter on 429/529 + explicit `is_error: true`',
      walkthrough:
        'Combine Rows 1–4 of the triage matrix: terminal 400s fail identically forever (wasting latency/budget), transient 429/529 need backoff + jitter + `Retry-After`, and tool exceptions must return `is_error: true` so Claude knows the tool failed instead of hallucinating over an empty string.',
      examTrap:
        'Catching broad `Exception` and retrying terminal 400/401 errors, or hiding tool failures behind empty strings instead of `is_error: true`.',
    },
    {
      id: 'sc-m4-err-2',
      title: 'Thundering Herd After a 10-Second Rate Limit Spike',
      situation:
        '200 worker pods hit HTTP 429 at the exact same second. Every pod sleeps for a fixed 2.0 seconds and retries simultaneously, triggering another 200 immediate 429s in an endless loop.',
      question: 'Which two mechanisms from Row 1 break the synchronized retry storm?',
      choices: [
        'Increase `max_tokens` and lower `temperature`.',
        'Honor the server’s `Retry-After` header AND apply exponential backoff with randomized **jitter** so retries spread out smoothly.',
        'Switch to synchronous HTTP calls with zero sleep.',
        'Fail fast on HTTP 429 with zero retries.',
      ],
      correctIndex: 1,
      decision: 'Honor `Retry-After` + exponential backoff with random jitter',
      walkthrough:
        'Row 1 directly addresses synchronized retry storms: fixed sleeps keep all 200 workers locked in step; adding random jitter plus honoring `Retry-After` desynchronizes retries so traffic recovers cleanly.',
      examTrap:
        'Implementing fixed-interval retries without jitter or ignoring the API’s `Retry-After` header.',
    },
  ],

  // =========================================================================
  // MODULE 5 SCENARIOS
  // =========================================================================
  'sup-m5-lifecycle-gates': [
    {
      id: 'sc-m5-life-1',
      title: 'Model Alias Silently Broke Live Output With No Rollback',
      situation:
        'A team deployed `"claude-haiku-4-5"` (a moving alias) directly to production without pinning a snapshot or keeping the prior version. When the upstream alias updated overnight, formatting shifted and broke downstream parsers with no fast undo.',
      question: 'Which lifecycle phase gate in the table was skipped, and what artifact enforces it?',
      choices: [
        'Phase 1 Scoping — write a shorter business goal.',
        'Phase 5 Production Promotion & Pinning — pin a full dated model snapshot ID, gate any promotion behind passing holdout evals, and retain the previous pinned ID for instant rollback.',
        'Phase 2 — switch from Sonnet to Haiku.',
        'Phase 3 — replace holdout evals with unit tests only.',
      ],
      correctIndex: 1,
      decision: 'Phase 5 Gate: Pinned full model ID + eval promotion gate + retained rollback target',
      walkthrough:
        'Row 5 directly maps this failure: production must ship a pinned snapshot ID (never a moving alias), validate any candidate snapshot on evals first, and preserve the previous pinned version for immediate rollback.',
      examTrap:
        'Using convenience model aliases (`sonnet`, `claude-haiku-4-5`) in production configs.',
    },
    {
      id: 'sc-m5-life-2',
      title: 'Familiar Platform Rejected at Security Sign-Off After 6 Weeks of Building',
      situation:
        'An engineering team skipped formal scoping and built an EU banking assistant on the US first-party API because they already knew the SDK. Six weeks later, legal blocked launch because EU data residency is a hard pass/fail law.',
      question: 'Which early gates in the Lifecycle table prevent this 6-week rework?',
      choices: [
        'Phase 1 (written requirements record capturing EU residency) + Phase 2 (platform placement clearing pass/fail compliance BEFORE Phase 3 build starts).',
        'Phase 5 monitoring dashboards after launch.',
        'Adding a `PostToolUse` logging hook.',
        'Running more few-shot examples in Phase 3.',
      ],
      correctIndex: 0,
      decision: 'Phase 1 Requirements Record + Phase 2 Compliance Gate before Phase 3 Build',
      walkthrough:
        'Rows 1 & 2 show why regulated engagements enforce strict gating between design and build: compliance and residency are pass/fail constraints that must be cleared BEFORE writing application wiring.',
      examTrap:
        'Treating cloud platform selection as a late deployment detail rather than a Phase 1–2 gate.',
    },
  ],

  'sup-m5-requirements-matrix': [
    {
      id: 'sc-m5-req-1',
      title: 'Hospital Triage Assistant on AWS With Patient Health Data',
      situation:
        'A US hospital (already standardized on AWS with an existing BAA) asks you to "help nurses summarize intake charts faster." Summaries must stay under 3 seconds p95, contain PHI under HIPAA, and require per-user audit logs.',
      question: 'Using the Requirements Matrix, what infrastructure choices do those constraints immediately lock in?',
      choices: [
        'First-party API with a shared team API key because per-token price is similar.',
        'Amazon Bedrock (matching existing AWS cloud + BAA/HIPAA compliance + AWS IAM/audit controls) + SSE Streaming to keep perceived latency well under 3s.',
        'Message Batches API so nurses receive summaries the next morning.',
        'Third-party uncertified proxy endpoint.',
      ],
      correctIndex: 1,
      decision: 'Amazon Bedrock (AWS + BAA/HIPAA + IAM) + SSE Streaming',
      walkthrough:
        'Walk Rows 2, 3, and 4: HIPAA/PHI + existing AWS BAA locks the platform to Amazon Bedrock (clearing procurement & compliance immediately); IAM/audit identity rules out shared static keys; interactive <3s latency locks SSE streaming.',
      examTrap:
        'Comparing platforms only on headline per-token price while ignoring pass/fail HIPAA BAA and existing cloud procurement.',
    },
    {
      id: 'sc-m5-req-2',
      title: 'Turning a Vague Business Goal Into a Defensible Requirements Record',
      situation:
        'A stakeholder says: "Build an AI helper so our support team answers faster." Before choosing a model or platform, you need a requirements record that security and procurement can review.',
      question: 'Which pair of specifications belongs in that record according to the matrix?',
      choices: [
        'Only the prompt wording and chosen font size.',
        'Checkable **Functional Requirements** (exact tasks, output schema, ≥ 92% accuracy bar) PLUS derived **Infrastructure Requirements** (data residency, identity model, p95 latency target, throughput, and compliance regime).',
        'Only the per-token pricing sheet.',
        'A list of 50 possible tools the agent might use someday.',
      ],
      correctIndex: 1,
      decision: 'Checkable Functional Requirements + Derived Infrastructure Requirements',
      walkthrough:
        'A vague business goal ("answer faster") cannot be tested or defended in review. Splitting it into checkable Functional specs (Row 1) and derived Infrastructure constraints (Rows 2–4) gives every downstream choice an auditable reason.',
      examTrap:
        'Skipping derived infrastructure questions (residency, identity, egress, latency) because the stakeholder didn’t mention them explicitly.',
    },
  ],

  'sup-m5-contribution-routing': [
    {
      id: 'sc-m5-contrib-1',
      title: 'Maintainer Rejects a Clever Prompt-Caching PR',
      situation:
        'After finishing a client project, an engineer opens a PR to the Anthropic Cookbook with a working 1-pattern prompt-caching script. It still has `/home/acme/data/` hardcoded, no test, and the engineer never checked whether the client contract permits open-sourcing it.',
      question: 'Using the Packaging & Contribution Routing table, what MUST happen before technical review?',
      choices: [
        'Add more comments explaining why Acme Corp loved the script.',
        'First confirm legal IP/licensing rights to contribute, remove all hardcoded customer paths into documented parameters, and bundle a runnable example + passing test + environment assumptions.',
        'Move the PR to an MCP server repository instead.',
        'Pin a moving model alias so reviewers always get the latest model.',
      ],
      correctIndex: 1,
      decision: 'Clear IP/licensing rights first + parameterize + bundle runnable example, test & assumptions',
      walkthrough:
        'Rows 1 & 4 establish the maintainer bar: rights and attribution come BEFORE technical review, and a maintainer only accepts what they can verify cleanly (parameterized code, runnable example, test, and explicit environment assumptions).',
      examTrap:
        'Treating legal IP/licensing clearance as an afterthought or submitting unverified customer-hardcoded code.',
    },
    {
      id: 'sc-m5-contrib-2',
      title: 'Choosing the Right Channel: Focused Recipe vs. MCP Server Bug Fix',
      situation:
        'Your team created two shareable assets: (A) a focused 60-line notebook showing calibrated LLM-as-judge grading, and (B) a bug fix adding pagination support to the official GitHub MCP server.',
      question: 'Which contribution channels match Asset A and Asset B in the table?',
      choices: [
        'Put both Asset A and Asset B in the Anthropic Cookbook.',
        'Asset A → Anthropic Cookbook (focused reference pattern); Asset B → the GitHub MCP server’s own repository (tool/server fix).',
        'Put both inside `.claude/settings.local.json`.',
        'Package both as an Agent Template only.',
      ],
      correctIndex: 1,
      decision: 'Asset A → Cookbook · Asset B → MCP Server’s own repository',
      walkthrough:
        'Rows 1 & 2 match each asset to the channel built for it: standalone focused teaching examples go to the Cookbook, while fixes/features for a specific MCP server or SDK go directly to that tool’s repository.',
      examTrap:
        'Dumping a server library bug fix into the Cookbook or opening a Cookbook recipe inside a tool repo.',
    },
  ],
};
