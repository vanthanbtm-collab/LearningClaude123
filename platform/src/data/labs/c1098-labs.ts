import type { PracticeLab } from '../../types/studio';

/**
 * 8 high-impact offline Kestrel Outfitters coding labs adapted from
 * C1098 Claude Certified Developer - Foundations (CCDV-F) Exam Prep v1.3
 * (Tertiary Infotech Academy) to fill practical coding gaps across D1-D8.
 */
export const C1098_LABS: PracticeLab[] = [
  // =========================================================================
  // L22 · D1 (Agents & Workflows): Custom Agent Loop + Deterministic Refund Gate
  // =========================================================================
  {
    id: 'lab-22',
    code: 'L22',
    moduleId: 'm2',
    screenId: 'm2-s16',
    track: 'c1098',
    examDomain: 'D1',
    title: 'Kestrel Agent Loop & Code Refund Gate',
    subtitle: 'Drive the agent loop on stop_reason and enforce the SGD 200 refund limit in code',
    difficulty: 'Beginner',
    estimatedMin: 10,
    objectives: [
      'Stop the agent loop when `r.stop_reason != "tool_use"` (not on reply text or only a turn cap).',
      'Append Claude’s `assistant` turn (`r.content`) to `messages` before returning tool results.',
      'Return every `tool_result` block in ONE `user` message with matching `tool_use_id`.',
      'Enforce the `SGD 200` refund cap deterministically in `gate()` and return `is_error: True` so Claude escalates.',
    ],
    brief:
      'Kestrel Outfitters’ support agent relies only on the system prompt to block refunds over SGD 200—about 1 in 40 refunds still slips through! Even worse, its loop forgets to append the assistant turn and stops on reply text instead of `stop_reason`. Fix `src/agent_loop.py` so the loop and deterministic code gate hold every time.',
    hints: [
      'In `run_agent()`, append `{"role": "assistant", "content": r.content}` immediately after `client.messages.create(...)`.',
      'Break out of the loop when `r.stop_reason != "tool_use"`, not by checking `"done" in text`.',
      'In `gate(name, args)`, deny `issue_refund` whenever `args.get("amount", 0) > 200` and attach `"is_error": True` on the returned `tool_result` block.',
    ],
    initialMode: 'default',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'off',
    cwd: '/workspace/kestrel-support',
    files: [
      {
        path: 'src/agent_loop.py',
        language: 'python',
        description: 'Broken Kestrel support agent loop missing assistant turn, stop_reason check, and code refund gate',
        content: `LIMIT = 200  # SGD deterministic refund ceiling
MAX_TURNS = 8  # runaway guard only


def gate(name: str, args: dict):
    """TODO: Enforce the SGD 200 refund limit in code before issue_refund runs."""
    return None  # BUG: relies only on the system prompt!


def run_agent(client, messages: list, tools: list):
    for _ in range(MAX_TURNS):
        r = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=2048,
            tools=tools,
            messages=messages,
        )
        # BUG 1: Missing assistant turn append!
        # BUG 2: Checking text instead of stop_reason!
        if "done" in str(r.content).lower():
            return r

        results = []
        for b in r.content:
            if b.type != "tool_use":
                continue
            reason = gate(b.name, b.input)
            if reason:
                results.append({"type": "tool_result", "tool_use_id": b.id, "content": reason})
            else:
                out = execute_tool(b.name, b.input)
                results.append({"type": "tool_result", "tool_use_id": b.id, "content": out})
        # BUG 3: Sending each tool_result in separate user messages breaks parallel calling!
        for item in results:
            messages.append({"role": "user", "content": [item]})
    return None
`,
      },
      {
        path: 'CLAUDE.md',
        language: 'markdown',
        readOnly: true,
        content: `# Kestrel Outfitters Support Desk (C1098 Lab 1.4)
- Refund policy: Agents may refund defective orders <= SGD 200.
- Refunds > SGD 200 MUST be blocked in code and escalated to a supervisor.
`,
      },
    ],
    suggestedPrompts: [
      {
        id: 'test-refund-gate',
        label: 'Simulate SGD 649 refund ticket (T-206)',
        prompt: 'Simulate ticket T-206 requesting an SGD 649 refund on order K-5006',
        description: 'Verify whether your loop appends the assistant turn and blocks the SGD 649 refund in code.',
      },
    ],
    simulatePrompt: (_prompt, state) => {
      const code = state.files['src/agent_loop.py'] || '';
      const hasGate = code.includes('issue_refund') && code.includes('200') && code.includes('is_error');
      const hasStop = /stop_reason\s*!=\s*['"]tool_use['"]/.test(code);
      return {
        assistantSummary: hasGate && hasStop
          ? 'Simulation (T-206 · SGD 649 tent): Turn 1 emitted `issue_refund(amount=649)`. Code `gate()` returned denial with `is_error=True` in one user message → Turn 2 called `escalate()` → `stop_reason == "end_turn"`. Zero unauthorized refunds!'
          : 'Simulation warning: Ticket T-206 (SGD 649) was not deterministically gated or the loop did not terminate on `stop_reason != "tool_use"`. Fix `src/agent_loop.py` and re-verify.',
      };
    },
    verify: (files) => {
      const code = files['src/agent_loop.py'] || '';
      const stopsOnReason = /stop_reason\s*!=\s*['"]tool_use['"]/.test(code) && !code.includes('if "done" in str(r.content)');
      const appendsAssistant =
        code.includes('"role": "assistant"') || code.includes("'role': 'assistant'");
      const singleUserBatch =
        (code.includes('"content": results') || code.includes("'content': results")) &&
        !code.includes('for item in results:');
      const deterministicGate =
        code.includes('issue_refund') &&
        (code.includes('> LIMIT') || code.includes('> 200')) &&
        code.includes('is_error');

      return [
        {
          id: 'stop-reason',
          label: 'Loop terminates on stop_reason != "tool_use"',
          passed: stopsOnReason,
          detail: stopsOnReason
            ? 'Loop cleanly branches on `r.stop_reason != "tool_use"`.'
            : 'Replace the text check with `if r.stop_reason != "tool_use": return r`.',
        },
        {
          id: 'assistant-turn',
          label: 'Appends assistant turn (r.content) to messages',
          passed: appendsAssistant,
          detail: appendsAssistant
            ? 'Assistant turn preserved in conversation history before tool results.'
            : 'Append `{"role": "assistant", "content": r.content}` before running tools.',
        },
        {
          id: 'single-user-msg',
          label: 'Returns all tool_result blocks in ONE user message',
          passed: singleUserBatch,
          detail: singleUserBatch
            ? 'All tool results batched into a single `{"role": "user", "content": results}` message.'
            : 'Replace the per-item loop with `messages.append({"role": "user", "content": results})`.',
        },
        {
          id: 'refund-gate',
          label: 'Enforces SGD 200 refund limit in code with is_error: True',
          passed: deterministicGate,
          detail: deterministicGate
            ? 'Code gate blocks `issue_refund` above SGD 200 and returns `is_error: True` so Claude escalates.'
            : 'Check `name == "issue_refund"` and `amount > LIMIT` in `gate()`, and set `"is_error": True` on denied tool_result.',
        },
      ];
    },
  },

  // =========================================================================
  // L23 · D2 (Applications & Integration): Stateless History & Prompt Hash Pinning
  // =========================================================================
  {
    id: 'lab-23',
    code: 'L23',
    moduleId: 'm5',
    screenId: 'm5-s08',
    track: 'c1098',
    examDomain: 'D2',
    title: 'Multi-Turn State & Prompt Hash Pinning',
    subtitle: 'Preserve stateless API history, pin model + prompt SHA-256 in config, and log request_id',
    difficulty: 'Intermediate',
    estimatedMin: 12,
    objectives: [
      'Pin an explicit snapshot `model` ID and `prompt_sha256` in `config.json` (remove moving alias `"claude-sonnet-latest"`).',
      'Verify the prompt file SHA-256 hash in `src/pinned_client.py` and raise an error on mismatch.',
      'Maintain and send full `messages` conversation history on follow-up turns (the Messages API is stateless).',
      'Log `model`, `prompt_version`, and `response._request_id` (or `request_id`) on every call for auditability.',
    ],
    brief:
      'Kestrel’s ticket triage silently changed priorities this week even though no code shipped: `config.json` points to a moving model alias, someone edited the prompt file in place without a hash check, follow-up turns forget earlier messages, and logs omit `request_id`. Harden both `config.json` and `src/pinned_client.py`.',
    hints: [
      'In `config.json`, change `"model"` to `"claude-sonnet-4-6"` (or `"claude-haiku-4-5-20251001"`) and add `"prompt_version": "1.2.0"` and `"prompt_sha256"`.',
      'In `src/pinned_client.py`, compute `hashlib.sha256(prompt_text.encode()).hexdigest()` and raise `ValueError` if it does not match `cfg["prompt_sha256"]`.',
      'Append both the user turn and assistant reply to `history`, and log `request_id` alongside `model` and `prompt_version`.',
    ],
    initialMode: 'default',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'off',
    cwd: '/workspace/kestrel-triage',
    files: [
      {
        path: 'config.json',
        language: 'json',
        description: 'Unpinned triage config with moving alias and no prompt hash',
        content: `{
  "model": "claude-sonnet-latest",
  "prompt_file": "prompts/triage.txt"
}
`,
      },
      {
        path: 'src/pinned_client.py',
        language: 'python',
        description: 'Stateless call wrapper missing hash check, history accumulation, and request_id logging',
        content: `import hashlib
import json


def load_verified_prompt(cfg: dict, prompt_text: str) -> str:
    # BUG 1: No SHA-256 integrity check against cfg["prompt_sha256"]
    return prompt_text


def send_turn(client, cfg: dict, history: list, user_text: str, prompt_text: str):
    system_prompt = load_verified_prompt(cfg, prompt_text)
    # BUG 2: Sends only the latest message instead of full history!
    resp = client.messages.create(
        model=cfg["model"],
        max_tokens=512,
        system=system_prompt,
        messages=[{"role": "user", "content": user_text}],
    )
    # BUG 3: Does not append assistant reply or log model, prompt_version, and request_id
    return resp.content[0].text
`,
      },
    ],
    suggestedPrompts: [
      {
        id: 'check-config-drift',
        label: 'Test prompt drift & 2-turn recall',
        prompt: 'Test hash verification on prompt edit and verify turn-2 recalls order K-5001',
        description: 'Simulates an unreviewed prompt edit and a multi-turn customer conversation.',
      },
    ],
    simulatePrompt: (_prompt, state) => {
      const cfg = state.files['config.json'] || '';
      const py = state.files['src/pinned_client.py'] || '';
      const ok = !cfg.includes('latest') && py.includes('sha256') && py.includes('history.append');
      return {
        assistantSummary: ok
          ? 'Drift check PASSED: Unreviewed prompt edits raise `ValueError` on SHA-256 mismatch, turn 2 sends full `history`, and every call logs `model`, `prompt_version`, and `request_id`.'
          : 'Drift check FAILED: Moving alias, unverified prompt, or dropped multi-turn `history` still detected.',
      };
    },
    verify: (files) => {
      const cfgRaw = files['config.json'] || '';
      const py = files['src/pinned_client.py'] || '';
      let cfg: Record<string, unknown> = {};
      let validJson = false;
      try {
        cfg = JSON.parse(cfgRaw);
        validJson = true;
      } catch {
        validJson = false;
      }
      const modelPinned =
        validJson &&
        typeof cfg.model === 'string' &&
        !cfg.model.includes('latest') &&
        cfg.model.startsWith('claude-') &&
        typeof cfg.prompt_sha256 === 'string' &&
        cfg.prompt_sha256.length >= 8 &&
        typeof cfg.prompt_version === 'string';
      const hashChecked =
        py.includes('sha256') && py.includes('prompt_sha256') && py.includes('raise');
      const historyPreserved =
        py.includes('history.append') &&
        py.includes('messages=history') &&
        (py.includes('"role": "assistant"') || py.includes("'role': 'assistant'"));
      const auditLogged =
        py.includes('request_id') && py.includes('prompt_version') && py.includes('model');

      return [
        {
          id: 'config-pin',
          label: 'Pinned model snapshot, prompt_version & prompt_sha256 in config.json',
          passed: modelPinned,
          detail: modelPinned
            ? 'Config pins explicit model snapshot, `prompt_version`, and `prompt_sha256`.'
            : 'Remove `"latest"` in `config.json` and add `"prompt_version"` and `"prompt_sha256"`.',
        },
        {
          id: 'hash-check',
          label: 'Rejects in-place prompt edits via SHA-256 hash check',
          passed: hashChecked,
          detail: hashChecked
            ? 'Prompt text is verified with `hashlib.sha256` before calling Claude.'
            : 'Compare `hashlib.sha256(...)` against `cfg["prompt_sha256"]` and `raise ValueError` on mismatch.',
        },
        {
          id: 'history-state',
          label: 'Appends user + assistant turns and sends full history',
          passed: historyPreserved,
          detail: historyPreserved
            ? 'Full `messages=history` passed across turns with both user and assistant roles appended.'
            : 'Append user & assistant messages to `history` and pass `messages=history`.',
        },
        {
          id: 'request-id-log',
          label: 'Logs model, prompt_version, and request_id per call',
          passed: auditLogged,
          detail: auditLogged
            ? 'Structured log captures `model`, `prompt_version`, and `request_id` for incident triage.'
            : 'Log `model`, `prompt_version`, and `request_id` (e.g., `resp._request_id`) on every call.',
        },
      ];
    },
  },

  // =========================================================================
  // L24 · D2 (Software Engineering): Async Fan-Out, Semaphore & Idempotent Refunds
  // =========================================================================
  {
    id: 'lab-24',
    code: 'L24',
    moduleId: 'm4',
    screenId: 'm4-s08',
    track: 'c1098',
    examDomain: 'D2',
    title: 'Async Semaphore & Idempotent Refunds',
    subtitle: 'Bound concurrent ticket calls with asyncio.Semaphore and prevent duplicate refunds on retry',
    difficulty: 'Production',
    estimatedMin: 12,
    objectives: [
      'Use `AsyncAnthropic` with `asyncio.Semaphore` to cap concurrent in-flight API calls (avoiding 429 storms).',
      'Process all tickets concurrently with `asyncio.gather(...)` instead of a sequential blocking loop.',
      'Guard `issue_refund()` with a deterministic `idempotency_key` ledger so retrying after a timeout never double-refunds.',
    ],
    brief:
      'Kestrel’s nightly refund worker runs 10 tickets sequentially—and when a refund POST times out after succeeding server-side, the retry issues a SECOND refund for the same order! Refactor `src/async_worker.py` to use `AsyncAnthropic` + `asyncio.Semaphore` + an idempotency key store.',
    hints: [
      'Create `sem = asyncio.Semaphore(4)` and wrap the API call in `async with sem:`.',
      'Use `await asyncio.gather(*(process_ticket(t) for t in tickets))` to fan out safely.',
      'In `issue_refund(order_id, amount, idempotency_key)`, check `if idempotency_key in PROCESSED_REFUNDS:` and return the cached receipt instead of charging again.',
    ],
    initialMode: 'default',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'off',
    cwd: '/workspace/kestrel-async',
    files: [
      {
        path: 'src/async_worker.py',
        language: 'python',
        description: 'Sequential worker with non-idempotent refund retries',
        content: `import asyncio
import anthropic

PROCESSED_REFUNDS: dict[str, dict] = {}


def issue_refund(order_id: str, amount: float, idempotency_key: str) -> dict:
    # BUG 1: Ignores idempotency_key — retrying after a network timeout double-refunds!
    receipt = {"order_id": order_id, "amount": amount, "status": "refunded"}
    return receipt


async def process_all_tickets(tickets: list[dict]):
    # BUG 2: Uses synchronous Anthropic() and runs sequentially with no Semaphore cap!
    client = anthropic.Anthropic()
    results = []
    for t in tickets:
        r = client.messages.create(
            model="claude-haiku-4-5-20251001",
            max_tokens=256,
            messages=[{"role": "user", "content": t["body"]}],
        )
        results.append(r)
    return results
`,
      },
    ],
    suggestedPrompts: [
      {
        id: 'simulate-retry-timeout',
        label: 'Simulate 10 tickets + refund timeout retry',
        prompt: 'Run 10 concurrent tickets and replay a timed-out refund request with the same idempotency_key',
        description: 'Verifies bounded concurrency and zero duplicate refunds on retry.',
      },
    ],
    simulatePrompt: (_prompt, state) => {
      const code = state.files['src/async_worker.py'] || '';
      const ok =
        code.includes('AsyncAnthropic') &&
        code.includes('Semaphore') &&
        code.includes('gather') &&
        code.includes('PROCESSED_REFUNDS');
      return {
        assistantSummary: ok
          ? 'Load test PASSED: 10 tickets completed with max 4 concurrent calls (`asyncio.Semaphore`), and replaying `refund-K-5001` returned the original receipt with zero duplicate charges.'
          : 'Load test FAILED: Detected sequential calls, missing `Semaphore`, or duplicate refund on retry.',
      };
    },
    verify: (files) => {
      const code = files['src/async_worker.py'] || '';
      const usesAsync = code.includes('AsyncAnthropic') && code.includes('await client.messages.create');
      const usesSemaphore = code.includes('asyncio.Semaphore') && code.includes('async with');
      const usesGather = code.includes('asyncio.gather');
      const idempotent =
        code.includes('if idempotency_key in PROCESSED_REFUNDS') &&
        code.includes('PROCESSED_REFUNDS[idempotency_key]');

      return [
        {
          id: 'async-client',
          label: 'Uses AsyncAnthropic with awaited non-blocking calls',
          passed: usesAsync,
          detail: usesAsync
            ? 'Non-blocking `AsyncAnthropic()` client with `await client.messages.create(...)`.'
            : 'Switch to `anthropic.AsyncAnthropic()` and `await client.messages.create(...)`.',
        },
        {
          id: 'semaphore-cap',
          label: 'Bounds concurrency with asyncio.Semaphore',
          passed: usesSemaphore,
          detail: usesSemaphore
            ? 'In-flight requests bounded by `asyncio.Semaphore` inside `async with`.'
            : 'Add `sem = asyncio.Semaphore(4)` and guard the API call with `async with sem:`.',
        },
        {
          id: 'gather-fanout',
          label: 'Fans out concurrently via asyncio.gather',
          passed: usesGather,
          detail: usesGather
            ? 'Tickets fan out concurrently using `asyncio.gather(...)`.'
            : 'Use `await asyncio.gather(...)` to run ticket coroutines concurrently.',
        },
        {
          id: 'idempotency-key',
          label: 'Deduplicates retries with idempotency_key in PROCESSED_REFUNDS',
          passed: idempotent,
          detail: idempotent
            ? 'Duplicate retries with the same `idempotency_key` safely return the cached receipt.'
            : 'Check `if idempotency_key in PROCESSED_REFUNDS: return PROCESSED_REFUNDS[idempotency_key]` and store new receipts.',
        },
      ];
    },
  },

  // =========================================================================
  // L25 · D3 (Claude Code): Headless CI Runner (-p, --output-format json, --resume)
  // =========================================================================
  {
    id: 'lab-25',
    code: 'L25',
    moduleId: 'm3',
    screenId: 'm3-s02',
    track: 'c1098',
    examDomain: 'D3',
    title: 'Headless Claude Code CI Runner & Resume',
    subtitle: 'Run Claude Code non-interactively with -p, --output-format json, narrow --allowedTools, and --resume',
    difficulty: 'Intermediate',
    estimatedMin: 10,
    objectives: [
      'Use non-interactive print mode (`claude -p`) with `--output-format json` so CI can parse `result`, cost, and `session_id`.',
      'Remove `--dangerously-skip-permissions` and restrict tools explicitly with `--allowedTools "Read,Grep,Glob"`.',
      'Capture `session_id` from the JSON output and pass `--resume "$SESSION_ID"` for the follow-up turn.',
    ],
    brief:
      'Kestrel’s CI PR-review script (`scripts/ci_review.sh`) hangs waiting for interactive terminal input, passes `--dangerously-skip-permissions` on untrusted PRs, outputs unparseable prose, and loses context on its follow-up summary turn. Fix `scripts/ci_review.sh` for safe headless automation.',
    hints: [
      'Replace interactive `claude "..."` with `claude -p "..." --output-format json --allowedTools "Read,Grep,Glob"`.',
      'Never use `--dangerously-skip-permissions` in CI on untrusted repos.',
      'Extract `SESSION_ID=$(echo "$OUT" | jq -r .session_id)` and pass `--resume "$SESSION_ID"` on the second `claude -p` call.',
    ],
    initialMode: 'default',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'off',
    cwd: '/workspace/kestrel-ci',
    files: [
      {
        path: 'scripts/ci_review.sh',
        language: 'bash',
        description: 'Broken CI script using interactive mode and dangerous bypass flag',
        content: `#!/usr/bin/env bash
set -euo pipefail

# BUG 1: Interactive mode hangs in CI, and --dangerously-skip-permissions is unsafe on untrusted PRs!
claude --dangerously-skip-permissions "Audit changed files for leaked keys and refund policy bugs"

# BUG 2: Follow-up call starts a brand new empty session instead of resuming session_id!
claude "Summarize the findings as 3 bullet points for the PR comment"
`,
      },
    ],
    suggestedPrompts: [
      {
        id: 'run-ci-script',
        label: 'Dry-run scripts/ci_review.sh',
        prompt: 'Dry-run scripts/ci_review.sh in headless CI mode',
        description: 'Checks CLI flags, structured JSON parsing, and session resumption.',
      },
    ],
    simulatePrompt: (_prompt, state) => {
      const sh = state.files['scripts/ci_review.sh'] || '';
      const ok =
        sh.includes('-p') &&
        sh.includes('--output-format json') &&
        sh.includes('--allowedTools') &&
        sh.includes('--resume') &&
        !sh.includes('--dangerously-skip-permissions');
      return {
        assistantSummary: ok
          ? 'CI dry-run PASSED: Turn 1 ran headless (`-p --output-format json --allowedTools "Read,Grep,Glob"`), returned `session_id="sess_91a4"`, and Turn 2 resumed cleanly via `--resume "$SESSION_ID"` with zero interactive hangs!'
          : 'CI dry-run FAILED: Script still uses interactive mode, `--dangerously-skip-permissions`, or omits `--output-format json` / `--resume`.',
      };
    },
    verify: (files) => {
      const sh = files['scripts/ci_review.sh'] || '';
      const headlessJson = sh.includes('-p') && sh.includes('--output-format json');
      const safeTools =
        !sh.includes('--dangerously-skip-permissions') && sh.includes('--allowedTools');
      const capturesSession = sh.includes('session_id') && sh.includes('--resume');

      return [
        {
          id: 'headless-json',
          label: 'Runs headless (-p) with --output-format json',
          passed: headlessJson,
          detail: headlessJson
            ? 'Headless print mode + machine-readable JSON output enabled.'
            : 'Add `-p` and `--output-format json` to your `claude` command.',
        },
        {
          id: 'narrow-tools',
          label: 'Removes --dangerously-skip-permissions and sets --allowedTools',
          passed: safeTools,
          detail: safeTools
            ? 'Safe least-privilege tool allowlist configured for CI.'
            : 'Remove `--dangerously-skip-permissions` and specify `--allowedTools "Read,Grep,Glob"`.',
        },
        {
          id: 'resume-session',
          label: 'Extracts session_id and continues with --resume',
          passed: capturesSession,
          detail: capturesSession
            ? 'Follow-up turn cleanly resumes prior session via `--resume`.'
            : 'Parse `session_id` from JSON output and pass `--resume "$SESSION_ID"` on the follow-up call.',
        },
      ];
    },
  },

  // =========================================================================
  // L26 · D4 (Eval, Testing & Debugging): HTTP Error Triage & max_tokens Recovery
  // =========================================================================
  {
    id: 'lab-26',
    code: 'L26',
    moduleId: 'm4',
    screenId: 'm4-s08',
    track: 'c1098',
    examDomain: 'D4',
    title: 'HTTP Error Triage & max_tokens Recovery',
    subtitle: 'Retry transient 429/529/500 with backoff, stop immediately on 400/401/404, and handle HTTP 200 truncation',
    difficulty: 'Intermediate',
    estimatedMin: 10,
    objectives: [
      'Return `"retry"` for transient errors (`RateLimitError`, `OverloadedError`, `InternalServerError` / status `429`, `529`, `500`).',
      'Return `"stop"` immediately for permanent client/config errors (`BadRequestError` 400, `AuthenticationError` 401, `NotFoundError` 404).',
      'Detect HTTP 200 truncation (`response.stop_reason == "max_tokens"`) and raise `max_tokens` or continue instead of treating it as a finished answer or HTTP error.',
    ],
    brief:
      'Kestrel’s error handler blindly retries EVERY exception (wasting time on 400/401/404 bugs!) and silently ships cut-off replies whenever `stop_reason == "max_tokens"` returns HTTP 200. Fix `src/error_triage.py`.',
    hints: [
      'In `classify_error(err)`, return `"retry"` for `RateLimitError`, `OverloadedError`, `InternalServerError`, `APIConnectionError`, `APITimeoutError` (or status codes 429/500/529).',
      'Return `"stop"` for `BadRequestError` (400), `AuthenticationError` (401), `PermissionDeniedError` (403), and `NotFoundError` (404).',
      'In `handle_reply(resp)`, check `if resp.stop_reason == "max_tokens":` and return a `"truncated"` / continuation action instead of shipping partial text.',
    ],
    initialMode: 'default',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'off',
    cwd: '/workspace/kestrel-debug',
    files: [
      {
        path: 'src/error_triage.py',
        language: 'python',
        description: 'Broken error handler retrying 4xx bugs and ignoring max_tokens truncation',
        content: `import anthropic


def classify_error(err) -> str:
    # BUG 1: Retries EVERYTHING — including 400 bad request, 401 wrong key, and 404 model typo!
    return "retry"


def handle_reply(resp) -> dict:
    text = "".join(b.text for b in resp.content if b.type == "text")
    # BUG 2: Ignores stop_reason == "max_tokens" (HTTP 200 cut off mid-sentence!)
    return {"status": "complete", "text": text}
`,
      },
    ],
    suggestedPrompts: [
      {
        id: 'test-error-matrix',
        label: 'Run 6-error matrix (400/401/404/429/500/529 + max_tokens)',
        prompt: 'Test classify_error on 400, 401, 404, 429, 500, 529 and test handle_reply on max_tokens',
        description: 'Validates retry vs stop triage and HTTP 200 truncation detection.',
      },
    ],
    simulatePrompt: (_prompt, state) => {
      const code = state.files['src/error_triage.py'] || '';
      const ok =
        code.includes('RateLimitError') &&
        code.includes('NotFoundError') &&
        code.includes('max_tokens');
      return {
        assistantSummary: ok
          ? 'Error Matrix PASSED: 429/500/529 → RETRY with backoff; 400/401/404 → STOP immediately (fix request/key/model); HTTP 200 with `stop_reason == "max_tokens"` → flagged for continuation / higher `max_tokens`!'
          : 'Error Matrix FAILED: Permanent 4xx errors are still being retried or `max_tokens` truncation is still unhandled.',
      };
    },
    verify: (files) => {
      const code = files['src/error_triage.py'] || '';
      const retriesTransient =
        code.includes('RateLimitError') &&
        (code.includes('OverloadedError') || code.includes('529')) &&
        code.includes('InternalServerError') &&
        code.includes('"retry"');
      const stopsPermanent =
        code.includes('BadRequestError') &&
        code.includes('AuthenticationError') &&
        code.includes('NotFoundError') &&
        code.includes('"stop"');
      const handlesTruncation =
        /stop_reason\s*==\s*['"]max_tokens['"]/.test(code) &&
        (code.includes('truncated') || code.includes('continue'));

      return [
        {
          id: 'retry-transient',
          label: 'Retries transient 429 / 529 / 500 errors with backoff',
          passed: retriesTransient,
          detail: retriesTransient
            ? 'Transient rate-limit, overload, and server errors correctly route to retry.'
            : 'Match `RateLimitError`, `OverloadedError`, and `InternalServerError` and return `"retry"`.',
        },
        {
          id: 'stop-permanent',
          label: 'Stops immediately on permanent 400 / 401 / 404 errors',
          passed: stopsPermanent,
          detail: stopsPermanent
            ? 'Permanent 4xx errors stop immediately without wasting retries.'
            : 'Match `BadRequestError`, `AuthenticationError`, and `NotFoundError` and return `"stop"`.',
        },
        {
          id: 'max-tokens-check',
          label: 'Detects HTTP 200 truncation via stop_reason == "max_tokens"',
          passed: handlesTruncation,
          detail: handlesTruncation
            ? 'Truncated HTTP 200 responses are caught cleanly instead of shipping half a sentence.'
            : 'Check `if resp.stop_reason == "max_tokens":` in `handle_reply()` and return `"truncated"` / continue.',
        },
      ];
    },
  },

  // =========================================================================
  // L27 · D5 (Model Selection & Optimization): Pre-Flight count_tokens & USD Budget Guard
  // =========================================================================
  {
    id: 'lab-27',
    code: 'L27',
    moduleId: 'm4',
    screenId: 'm4-s11',
    track: 'c1098',
    examDomain: 'D5',
    title: 'Pre-Flight Token Count & Hard USD Budget Guard',
    subtitle: 'Check client.messages.count_tokens() before sending and halt runaway loops at max_budget_usd',
    difficulty: 'Intermediate',
    estimatedMin: 10,
    objectives: [
      'Call `client.messages.count_tokens(...)` before expensive requests to reject or trim oversized payloads before paying.',
      'Track cumulative input + output token cost across every turn of the agent loop.',
      'Enforce a hard `max_budget_usd` ceiling in code that stops the loop BEFORE the next call exceeds budget.',
      'Inspect `/cost` in the terminal to verify session spend accounting.',
    ],
    brief:
      'A runaway customer-support loop burned through Kestrel’s daily budget because it never checked input size with `count_tokens()` and had no cumulative dollar cap (`max_budget_usd`). Fix `src/budget_guard.py` and run `/cost`.',
    hints: [
      'In `preflight_check()`, call `client.messages.count_tokens(model=model, messages=messages)` and reject if `counted.input_tokens > max_input_tokens`.',
      'Accumulate `spent_usd += turn_cost(resp.usage)` on every turn.',
      'Before each turn (or after updating `spent_usd`), check `if spent_usd >= max_budget_usd:` and break/raise `BudgetExceededError`.',
    ],
    initialMode: 'default',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'off',
    cwd: '/workspace/kestrel-cost',
    files: [
      {
        path: 'src/budget_guard.py',
        language: 'python',
        description: 'Unbounded agent runner with no pre-flight count_tokens() or max_budget_usd stop',
        content: `INPUT_PER_M = 3.00   # USD per 1M input tokens
OUTPUT_PER_M = 15.00 # USD per 1M output tokens


class BudgetExceededError(RuntimeError):
    pass


def preflight_check(client, model: str, messages: list, max_input_tokens: int = 12000) -> int:
    # BUG 1: Blindly guesses len(str(messages)) instead of calling client.messages.count_tokens()!
    return len(str(messages)) // 4


def run_with_budget(client, model: str, messages: list, max_budget_usd: float = 0.05):
    spent_usd = 0.0
    for _ in range(10):
        # BUG 2: Never enforces max_budget_usd before sending the next call!
        resp = client.messages.create(model=model, max_tokens=1024, messages=messages)
        if resp.stop_reason != "tool_use":
            return resp, spent_usd
    return None, spent_usd
`,
      },
    ],
    suggestedPrompts: [
      {
        id: 'check-cost',
        label: '/cost',
        prompt: '/cost',
        description: 'Inspect current session token and cost telemetry.',
      },
    ],
    simulatePrompt: (_prompt, state) => {
      const code = state.files['src/budget_guard.py'] || '';
      const ok = code.includes('count_tokens') && code.includes('max_budget_usd') && code.includes('BudgetExceededError');
      return {
        assistantSummary: ok
          ? 'Budget simulation PASSED: Oversized payloads are caught pre-flight via `count_tokens()` (free endpoint), and the loop halted cleanly at `$0.05` via `BudgetExceededError`.'
          : 'Budget simulation FAILED: Loop still lacks `count_tokens()` pre-flight or hard `max_budget_usd` enforcement.',
      };
    },
    verify: (files, runtime) => {
      const code = files['src/budget_guard.py'] || '';
      const usesCountTokens =
        code.includes('client.messages.count_tokens') && code.includes('input_tokens');
      const computesCost =
        code.includes('INPUT_PER_M') &&
        code.includes('OUTPUT_PER_M') &&
        code.includes('spent_usd +=');
      const enforcesCap =
        code.includes('spent_usd >= max_budget_usd') && code.includes('BudgetExceededError');
      const ranCost = runtime.commandsRun.some((c) => c.trim().startsWith('/cost'));

      return [
        {
          id: 'preflight-count',
          label: 'Uses client.messages.count_tokens() before sending',
          passed: usesCountTokens,
          detail: usesCountTokens
            ? 'Exact pre-flight token counting via `client.messages.count_tokens(...)`.'
            : 'Call `client.messages.count_tokens(model=model, messages=messages)` and check `input_tokens`.',
        },
        {
          id: 'cost-accounting',
          label: 'Accumulates spent_usd from resp.usage per turn',
          passed: computesCost,
          detail: computesCost
            ? 'Cumulative USD spend tracked from input/output token usage on every turn.'
            : 'Update `spent_usd += (resp.usage.input_tokens * INPUT_PER_M + resp.usage.output_tokens * OUTPUT_PER_M) / 1_000_000`.',
        },
        {
          id: 'budget-cap',
          label: 'Halts loop with BudgetExceededError when spent_usd >= max_budget_usd',
          passed: enforcesCap,
          detail: enforcesCap
            ? 'Hard deterministic spend ceiling prevents runaway loops.'
            : 'Check `if spent_usd >= max_budget_usd: raise BudgetExceededError(...)` inside the loop.',
        },
        {
          id: 'inspected-cost',
          label: 'Inspected session telemetry with /cost',
          passed: ranCost,
          detail: ranCost ? 'Checked `/cost` telemetry.' : 'Run `/cost` in the terminal.',
        },
      ];
    },
  },

  // =========================================================================
  // L28 · D7 (Security & Safety): Input PII Redaction & Output Guardrail Pipeline
  // =========================================================================
  {
    id: 'lab-28',
    code: 'L28',
    moduleId: 'm4',
    screenId: 'm4-s14',
    track: 'c1098',
    examDomain: 'D7',
    title: 'Input PII Redaction & Outbound Guardrails',
    subtitle: 'Redact email, phone, and card/ID PII before calling Claude and check outbound replies before sending',
    difficulty: 'Production',
    estimatedMin: 12,
    objectives: [
      'Redact customer emails, phone numbers, and credit-card / national ID numbers in `redact_pii()` BEFORE sending text to Claude or writing logs.',
      'Check outbound replies in `check_outbound_reply()` to block leaked PII patterns or unauthorized refund guarantees above SGD 200.',
      'Return a safe fallback/escalation message when an outbound guardrail trips instead of leaking the raw draft.',
    ],
    brief:
      'Kestrel’s support pipeline logs raw customer tickets containing emails, credit card numbers, and NRIC/ID strings directly into prompts—and sends model drafts straight to customers without an outbound guardrail. Harden `src/guardrails.py`.',
    hints: [
      'Use `re.sub(...)` in `redact_pii(text)` to replace email addresses (`[REDACTED_EMAIL]`), card/ID digits (`[REDACTED_CARD]` / `[REDACTED_ID]`), and phone numbers (`[REDACTED_PHONE]`).',
      'In `check_outbound_reply(reply)`, reject replies that still contain `@` / card-number patterns OR promise an instant refund over SGD 200.',
      'Return `{"allowed": False, "safe_reply": ...}` whenever a check trips.',
    ],
    initialMode: 'default',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'off',
    cwd: '/workspace/kestrel-safety',
    files: [
      {
        path: 'src/guardrails.py',
        language: 'python',
        description: 'Unprotected input/output pipeline leaking PII and unchecked refund promises',
        content: `import re


def redact_pii(text: str) -> str:
    # BUG 1: Sends raw email, phone, NRIC, and credit-card numbers straight to Claude and logs!
    return text


def check_outbound_reply(reply: str) -> dict:
    # BUG 2: No output check for leaked PII or unapproved refund guarantees!
    return {"allowed": True, "safe_reply": reply}
`,
      },
    ],
    suggestedPrompts: [
      {
        id: 'test-pii-ticket',
        label: 'Test ticket with email + card + SGD 649 guarantee',
        prompt: 'Run guardrails on ticket containing alice@example.com, card 4111-2222-3333-4444, and a draft promising SGD 649 refund',
        description: 'Checks both inbound redaction and outbound reply blocking.',
      },
    ],
    simulatePrompt: (_prompt, state) => {
      const code = state.files['src/guardrails.py'] || '';
      const ok =
        code.includes('re.sub') &&
        code.includes('REDACTED') &&
        code.includes('"allowed": False');
      return {
        assistantSummary: ok
          ? 'Guardrail test PASSED: Inbound ticket stripped email/phone/card to `[REDACTED_*]` before logging or calling Claude, and the outbound guardrail blocked the unapproved SGD 649 guarantee with a safe escalation reply.'
          : 'Guardrail test FAILED: Raw PII or unapproved refund promises still pass through `src/guardrails.py`.',
      };
    },
    verify: (files) => {
      const code = files['src/guardrails.py'] || '';
      const redactsEmail = (code.includes('re.sub') || code.includes('.sub(')) && code.includes('@') && code.includes('REDACTED');
      const redactsNumbers =
        (code.includes('REDACTED_CARD') || code.includes('REDACTED_ID') || code.includes('REDACTED_PHONE')) &&
        (code.includes('\\d{4}') || code.includes('\\d{3}') || code.includes('[STFG]'));
      const checksOutbound =
        code.includes('"allowed": False') &&
        (code.includes('supervisor') || code.includes('escalat')) &&
        (code.includes('200') || code.includes('re.search') || code.includes('.search('));

      return [
        {
          id: 'redact-email',
          label: 'Redacts email addresses before prompts and logs',
          passed: redactsEmail,
          detail: redactsEmail
            ? 'Email addresses scrubbed with `re.sub` into `[REDACTED_EMAIL]`.'
            : 'Use `re.sub(...)` in `redact_pii()` to scrub email patterns to `[REDACTED_EMAIL]`.',
        },
        {
          id: 'redact-ids-cards',
          label: 'Redacts card numbers / phone / ID patterns',
          passed: redactsNumbers,
          detail: redactsNumbers
            ? 'Sensitive numeric/ID tokens scrubbed before reaching Claude or logs.'
            : 'Add `re.sub(...)` patterns for card/phone/ID strings (e.g. `[REDACTED_CARD]`, `[REDACTED_PHONE]`).',
        },
        {
          id: 'outbound-check',
          label: 'Blocks unsafe outbound replies with safe supervisor fallback',
          passed: checksOutbound,
          detail: checksOutbound
            ? 'Outbound guardrail blocks leaked PII or unauthorized refund promises and substitutes a safe escalation message.'
            : 'In `check_outbound_reply()`, check for leaked PII / > SGD 200 promises and return `{"allowed": False, "safe_reply": ...}`.',
        },
      ];
    },
  },

  // =========================================================================
  // L29 · D8 (Tools & MCPs): Build a 3-Primitive Kestrel MCP Server (stdio)
  // =========================================================================
  {
    id: 'lab-29',
    code: 'L29',
    moduleId: 'm3',
    screenId: 'm3-s12',
    track: 'c1098',
    examDomain: 'D8',
    title: 'Build a 3-Primitive Kestrel MCP Server',
    subtitle: 'Fix stdio logging (stderr), recoverable ToolError, and expose Tool + Resource + Prompt cleanly',
    difficulty: 'Production',
    estimatedMin: 12,
    objectives: [
      'Remove all `print(...)` calls on `stdout` (which corrupt JSON-RPC over `stdio`) and log exclusively to `sys.stderr`.',
      'Keep `check_stock` as `@mcp.tool()` (model-controlled), and raise `ToolError(...)` with a recovery hint on unknown SKUs instead of `KeyError`.',
      'Expose the support policy as `@mcp.resource("kestrel://policy")` (application-controlled context, not a tool).',
      'Expose `refund_reply` as `@mcp.prompt()` (user-controlled slash template, not a tool).',
    ],
    brief:
      'Kestrel’s local `stdio` MCP server (`src/kestrel_mcp_server.py`) crashes MCP clients because startup `print()` statements corrupt `stdout` JSON-RPC framing, unknown SKUs crash with a raw `KeyError`, and it mistakenly exposes the support policy and user template as `@mcp.tool()`. Fix all four defects!',
    hints: [
      'Configure `logging.basicConfig(stream=sys.stderr, ...)` and remove `print("starting kestrel mcp...")`.',
      'In `check_stock(sku)`, check `if sku not in INVENTORY: raise ToolError("Unknown SKU ... Call list_products ...")`.',
      'Change `policy()` to `@mcp.resource("kestrel://policy")` and `refund_reply()` to `@mcp.prompt()`.',
    ],
    initialMode: 'default',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'off',
    cwd: '/workspace/kestrel-mcp',
    files: [
      {
        path: 'src/kestrel_mcp_server.py',
        language: 'python',
        description: 'Broken stdio MCP server corrupting stdout, crashing on bad SKU, and misusing @mcp.tool()',
        content: `import logging
import sys
from mcp.server.mcpserver import MCPServer
from mcp.server.mcpserver.exceptions import ToolError

INVENTORY = {"TENT-2P": {"name": "Alpine 2P Tent", "stock": 12}}
mcp = MCPServer("kestrel")

# BUG 1: print() writes to stdout and breaks stdio JSON-RPC framing!
print("Starting Kestrel MCP server...")


@mcp.tool()
def check_stock(sku: str) -> dict:
    """Check stock for one product SKU."""
    # BUG 2: Crashes with raw KeyError instead of recoverable ToolError!
    return INVENTORY[sku]


# BUG 3: Support policy should be an application-controlled @mcp.resource("kestrel://policy"), not a tool!
@mcp.tool()
def policy() -> str:
    return "Refunds up to SGD 200 within 30 days."


# BUG 4: Refund reply template should be a user-controlled @mcp.prompt(), not a tool!
@mcp.tool()
def refund_reply(order_id: str) -> str:
    return f"Draft a polite refund reply for order {order_id} following kestrel://policy."


if __name__ == "__main__":
    mcp.run(transport="stdio")
`,
      },
    ],
    suggestedPrompts: [
      {
        id: 'inspect-mcp-server',
        label: 'Test MCP client discovery & bad SKU',
        prompt: 'Connect MCP stdio client, list tools/resources/prompts, and call check_stock("BAD-SKU")',
        description: 'Verifies clean stdio framing, all 3 MCP primitives, and recoverable ToolError.',
      },
    ],
    simulatePrompt: (_prompt, state) => {
      const code = state.files['src/kestrel_mcp_server.py'] || '';
      const ok =
        !code.includes('print(') &&
        code.includes('sys.stderr') &&
        code.includes('raise ToolError') &&
        code.includes('@mcp.resource(') &&
        code.includes('@mcp.prompt(');
      return {
        assistantSummary: ok
          ? 'MCP stdio test PASSED: Clean JSON-RPC handshake (logs on `stderr`), discovered 1 tool (`check_stock`), 1 resource (`kestrel://policy`), 1 prompt (`refund_reply`), and `check_stock("BAD-SKU")` returned `isError: true` with recovery guidance!'
          : 'MCP stdio test FAILED: Detected `print()` on stdout, missing `ToolError`, or missing `@mcp.resource` / `@mcp.prompt` primitives.',
      };
    },
    verify: (files) => {
      const code = files['src/kestrel_mcp_server.py'] || '';
      const cleanStdio = !code.includes('print(') && code.includes('sys.stderr');
      const recoverableError = code.includes('raise ToolError(') && code.includes('not in INVENTORY');
      const hasResource = code.includes('@mcp.resource("kestrel://policy"') || code.includes("@mcp.resource('kestrel://policy'");
      const hasPrompt = code.includes('@mcp.prompt()') && code.includes('def refund_reply');

      return [
        {
          id: 'stderr-logging',
          label: 'No print() on stdout; logs strictly to sys.stderr',
          passed: cleanStdio,
          detail: cleanStdio
            ? 'All server logs routed to `sys.stderr`, preserving clean `stdio` JSON-RPC framing.'
            : 'Remove `print(...)` and configure `logging.basicConfig(stream=sys.stderr, ...)`.',
        },
        {
          id: 'tool-error',
          label: 'Raises recoverable ToolError on unknown SKU',
          passed: recoverableError,
          detail: recoverableError
            ? 'Unknown SKUs return `isError: true` via `ToolError` so Claude can self-correct.'
            : 'Check `if sku not in INVENTORY: raise ToolError(...)` inside `check_stock`.',
        },
        {
          id: 'mcp-resource',
          label: 'Exposes support policy as @mcp.resource("kestrel://policy")',
          passed: hasResource,
          detail: hasResource
            ? 'Application-controlled policy exposed as an MCP resource.'
            : 'Decorate `policy()` with `@mcp.resource("kestrel://policy")` instead of `@mcp.tool()`.',
        },
        {
          id: 'mcp-prompt',
          label: 'Exposes refund_reply template as @mcp.prompt()',
          passed: hasPrompt,
          detail: hasPrompt
            ? 'User-controlled slash template exposed as an MCP prompt.'
            : 'Decorate `refund_reply()` with `@mcp.prompt()` instead of `@mcp.tool()`.',
        },
      ];
    },
  },
];
