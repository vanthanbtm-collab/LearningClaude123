import type { KeywordDefinition } from './types';

/**
 * Module 2: Production-Grade Prompting, Structured Outputs, Extended Thinking,
 * Tool Schemas, SSE Streaming Events, Context Engineering, Memory, Agents & Multimodal.
 */
export const AGENTS_AND_TOOLS_KEYWORDS: KeywordDefinition[] = [
  {
    term: 'XML tags',
    aliases: ['XML delimiters'],
    role: 'mechanism',
    tier: 'core',
    category: 'Prompting & Reasoning',
    simpleEnglish:
      'Labeled wrapper tags like `<document>...</document>` that cleanly separate instructions, examples, and user data so the AI never confuses them.',
    example: '`<instructions>Summarize</instructions><article>...</article>`',
    summary:
      'Structural delimiters separating instructions, examples, and untrusted input in Claude prompts.',
  },
  {
    term: 'output constraints',
    aliases: ['output shape'],
    role: 'rule',
    tier: 'core',
    category: 'Prompting & Reasoning',
    simpleEnglish:
      'Explicit rules specifying the exact format, length, or allowed labels an answer must follow so your code can read it without breaking.',
    example: '"Return ONLY one word: BILLING, TECHNICAL, or ESCALATION — no extra explanation."',
    summary:
      'Constraining format, labels, or length so downstream parsers never receive unexpected prose.',
  },
  {
    term: 'structured outputs',
    aliases: ['structured output'],
    role: 'mechanism',
    tier: 'core',
    category: 'Prompting & Reasoning',
    simpleEnglish:
      'An API mode that mathematically forces the AI’s output to match a strict JSON blueprint (schema), preventing broken syntax or missing fields.',
    example: 'Guaranteeing every reply matches `{"label": "BILLING", "confidence": 0.92}` with zero markdown prose.',
    summary:
      'API-level constrained decoding guaranteeing schema-valid JSON instead of relying on prompt wording alone.',
  },
  {
    term: 'json_schema',
    aliases: ['JSON schema', 'output_config', 'strict: true'],
    role: 'mechanism',
    tier: 'core',
    category: 'Prompting & Reasoning',
    simpleEnglish:
      'A formal JSON blueprint listing the exact field names, data types (`string`, `number`, `enum`), and required properties an object must follow.',
    example: '`{"type": "object", "properties": {"amount": {"type": "number"}}, "required": ["amount"]}`',
    summary:
      'Schema specification passed via `output_config` to enforce exact JSON structure at generation time.',
  },
  {
    term: 'iteration loop',
    aliases: ['diagnosing before re-prompting'],
    role: 'rule',
    tier: 'core',
    category: 'Prompting & Reasoning',
    simpleEnglish:
      'A disciplined fix cycle: test → find the exact reason it failed → make one targeted change → re-test, instead of blindly piling on more text.',
    summary:
      'Identify the specific failure mode first instead of piling more instructions onto a bloated prompt.',
  },
  {
    term: 'edge case',
    aliases: ['edge cases'],
    role: 'risk',
    tier: 'core',
    category: 'Prompting & Reasoning',
    simpleEnglish:
      'An unusual, extreme, or tricky input that rarely shows up in simple demos but breaks software in the real world.',
    example: 'An email containing TWO dates ("ordered March 3, delivered April 12") when your app expects only one.',
    summary:
      'Unusual real-world inputs that break prompts tested only on clean happy-path examples.',
  },
  {
    term: 'carry-back rule',
    aliases: ['thinking signature'],
    role: 'rule',
    tier: 'core',
    category: 'Prompting & Reasoning',
    simpleEnglish:
      'When Claude uses tools with thinking enabled, you must send Claude’s previous thinking blocks (and their signature) back unchanged on the next turn.',
    example: 'Keep `assistant_msg.content` intact (including the `thinking` block) when appending `tool_result`.',
    summary:
      'Prior assistant thinking blocks must be returned unchanged across tool-use turns to preserve reasoning.',
  },
  {
    term: 'thinking block',
    aliases: ['thinking blocks'],
    role: 'mechanism',
    tier: 'core',
    category: 'Prompting & Reasoning',
    simpleEnglish:
      'A separate section inside an AI’s response holding its private step-by-step reasoning before the visible answer.',
    example: '`{"type": "thinking", "thinking": "First check tax...", "signature": "..."}`',
    summary:
      'Reasoning content block emitted when extended/adaptive thinking is enabled.',
  },
  {
    term: 'multi-step reasoning',
    role: 'concept',
    tier: 'core',
    category: 'Prompting & Reasoning',
    simpleEnglish:
      'Problems that can’t be answered in one jump — you have to solve Step 1, combine it with Step 2, and check constraints before answering.',
    example: 'Debugging why a migration broke billing across three different microservices.',
    summary:
      'Dependent constraint problems (math, planning, debugging) where extended thinking earns its cost.',
  },
  {
    term: 'tool-use loop',
    aliases: ['agent loop', 'agentic loop', 'agentic loops'],
    role: 'concept',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'A repeating back-and-forth cycle: the AI asks to run a tool → your code runs it and sends the output back → the AI decides the next step until finished.',
    example: 'User asks for invoice #9 → Claude calls `get_invoice(9)` → Code returns PDF text → Claude answers.',
    summary:
      'Iterative loop running until Claude returns `stop_reason == "end_turn"` instead of `"tool_use"`.',
  },
  {
    term: 'tool_use',
    aliases: ['tool_use block', 'tool_use blocks'],
    role: 'mechanism',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'A structured request block from Claude saying: "Pause — please run THIS function with THESE inputs and send me back the result."',
    example: '`{"type": "tool_use", "id": "toolu_01", "name": "get_weather", "input": {"city": "Hanoi"}}`',
    summary:
      'Assistant block & stop_reason requesting tool execution with tool name, unique ID, and JSON arguments.',
  },
  {
    term: 'tool_use_id',
    role: 'mechanism',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'A unique tracking number (like a claim ticket) that links a tool’s returned output back to the exact tool request Claude made.',
    example: 'If Claude sends `id: "toolu_01"`, your `tool_result` MUST include `tool_use_id: "toolu_01"`.',
    summary:
      'Required unique identifier matching every tool_result block back to its originating tool_use block.',
  },
  {
    term: 'tool_result',
    aliases: ['tool_result block', 'tool_result blocks'],
    role: 'mechanism',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'The reply block your code sends back to Claude carrying whatever the tool returned (or an error message if it failed).',
    example: '`{"type": "tool_result", "tool_use_id": "toolu_01", "content": "28°C, sunny"}`',
    summary:
      'User-turn block returning tool output (or `is_error: true`) matched strictly to the originating tool_use ID.',
  },
  {
    term: 'text block',
    role: 'mechanism',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'A standard piece of normal human-readable text inside an API message (as opposed to a tool request, thinking block, or image).',
    example: '`{"type": "text", "text": "Your refund has been processed."}`',
    summary: 'Standard assistant content block carrying natural-language response text.',
  },
  {
    term: 'content block',
    aliases: ['content blocks'],
    role: 'mechanism',
    tier: 'deep',
    category: 'Tools & Streaming',
    simpleEnglish:
      'One typed piece inside a message — a single message can contain a mix of blocks (text, thinking, tool_use, images, or PDFs).',
    example: 'One assistant turn might hold `[thinking block, text block, tool_use block]` at indices 0, 1, 2.',
    summary:
      'Typed element inside the API `content` array (text, thinking, tool_use, tool_result, image, document).',
  },
  {
    term: 'end_turn',
    role: 'mechanism',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'A status signal meaning "I’m completely done answering this turn — I’m not asking to run any more tools."',
    example: 'Your agent loop exits when `response.stop_reason == "end_turn"`.',
    summary:
      'API stop_reason signaling Claude completed its answer and is not requesting additional tool calls.',
  },
  {
    term: 'max_tokens',
    role: 'risk',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'The maximum number of tokens you allow the AI to write in one reply — if it hits this cap, generation stops immediately mid-sentence.',
    example: 'Setting `max_tokens: 100` for a 500-word report cuts the reply off early (`stop_reason="max_tokens"`).',
    summary:
      'Output token cap per call; hitting it truncates output and can break JSON if unchecked.',
  },
  {
    term: 'tool schema',
    aliases: ['tool schemas', 'tool definition', 'tool definitions', 'input_schema', 'schema anatomy'],
    role: 'mechanism',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'The "manual page" you give the AI for a tool — its name, clear description of when to use it, and JSON rules for its input fields.',
    example: 'Name: `refund_order`, description: "Refunds a paid invoice", required: `["invoice_id", "amount"]`.',
    summary:
      'Tool name, description, and JSON input_schema — the primary signal Claude reads to select tools.',
  },
  {
    term: 'tool results',
    aliases: ['tool output', 'tool outputs'],
    role: 'concept',
    tier: 'core',
    category: 'Context & Memory',
    simpleEnglish:
      'The raw data returned after running a tool (like search results, database rows, or log files) — often huge and fast to fill memory.',
    example: 'A single `read_log` tool call returning 20,000 tokens of server logs.',
    summary:
      'Returned payloads from executed tools; in production loops, oversized tool outputs fill context fastest.',
  },
  {
    term: 'wrong-tool selection',
    aliases: ['wrong tool'],
    role: 'risk',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'When an AI picks the wrong function to call — almost always because two tools have vague or overlapping descriptions.',
    example: 'Having both `search_docs` and `lookup_info` without explaining which one searches policies vs FAQs.',
    summary:
      'Traces back to ambiguous, overlapping, or under-specified tool descriptions and schemas.',
  },
  {
    term: 'required fields',
    role: 'rule',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'Input fields that MUST be provided every time a tool or schema is used (cannot be left blank).',
    example: '`required: ["user_id", "amount"]` guarantees Claude always fills both in.',
    summary:
      'Mandatory parameters in a JSON schema preventing incomplete tool calls.',
  },
  {
    term: 'optional fields',
    role: 'rule',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'Extra input fields that may be omitted when not needed (using sensible defaults instead).',
    example: '`limit` or `sort_order` in a search tool — optional with defaults.',
    summary:
      'Non-mandatory parameters clearly separated from required fields so the model doesn’t invent dummy values.',
  },

  // 6 DISTINCT SSE STREAMING EVENTS — each with its OWN accurate standalone explanation!
  {
    term: 'message_start',
    role: 'mechanism',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'The VERY FIRST event sent when a live stream begins — announces a new empty message container along with its ID, model name, and initial input token count.',
    example: 'Your code receives `message_start` and creates a fresh empty message object to fill in.',
    summary:
      'Opening SSE event carrying the empty message shell and initial input usage metadata.',
  },
  {
    term: 'content_block_start',
    role: 'mechanism',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'A stream event announcing that ONE new block is opening at a specific slot number (`index`: 0, 1, 2…) and tells you its type (`text`, `thinking`, or `tool_use`).',
    example: '`content_block_start` at `index: 1` with `type: "tool_use", name: "get_weather"` tells your code to prepare a buffer for slot #1.',
    summary:
      'SSE event initializing a new typed content block at a given index before its incremental deltas arrive.',
  },
  {
    term: 'content_block_delta',
    role: 'mechanism',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'A stream event delivering ONE small piece ("delta") to append to an open block — a few words of text, a slice of thinking, or a fragment of JSON tool input.',
    example: 'Three deltas `"{\"ci"`, `"ty\": \"Ha"`, `"noi\"}"` arrive in order and get glued together into `{"city": "Hanoi"}`.',
    summary:
      'Incremental SSE payload appending text, thinking, or partial JSON string fragments to an open block.',
  },
  {
    term: 'content_block_stop',
    role: 'mechanism',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'A stream event signaling that the block at a given slot (`index`) is 100% FINISHED — now it is finally safe to parse its assembled JSON.',
    example: 'Only after `content_block_stop` for `index: 1` should your code call `JSON.parse(buffer)`.',
    summary:
      'Closing SSE event marking a content block complete and safe for JSON parsing.',
  },
  {
    term: 'message_delta',
    role: 'mechanism',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'A stream event near the end that updates top-level details of the whole message — specifically WHY it stopped (`stop_reason`) and the final output token count.',
    example: '`message_delta` delivers `{"stop_reason": "tool_use", "usage": {"output_tokens": 84}}`.',
    summary:
      'Final metadata SSE event reporting `stop_reason` and cumulative output token usage.',
  },
  {
    term: 'message_stop',
    role: 'mechanism',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'The VERY LAST event confirming the entire stream finished cleanly — only NOW should you save the assistant turn into conversation history or run tools.',
    example: 'If the network drops before `message_stop` arrives, discard the incomplete turn so history isn’t corrupted.',
    summary:
      'Terminal SSE event confirming clean stream completion; safe point to commit history and execute tools.',
  },
  {
    term: 'partial block',
    aliases: ['partial tool_use', 'partial JSON', 'dropped stream', 'stream reassembly', 'corrupting state', 'partial-state risk'],
    role: 'risk',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'An unfinished piece of text or broken half-written JSON from a live stream that hasn’t closed yet — acting on it early causes crashes or corrupted history.',
    example: 'Trying to `JSON.parse("{\"city\": \"Tok")` mid-stream crashes with a syntax error.',
    summary:
      'Never execute or commit a streamed tool_use block until content_block_stop and clean message_stop arrive.',
  },

  // Context & Memory
  {
    term: 'prompt caching',
    aliases: ['cache_control', 'cache hit', 'cache read', 'cache write', 'stable prefix'],
    role: 'mechanism',
    tier: 'core',
    category: 'Context & Memory',
    simpleEnglish:
      'Temporarily saving the unchanging start of your prompt on Anthropic’s servers so repeat calls skip re-reading it — faster replies and big input cost savings.',
    example: 'Caching a 30,000-token handbook + tool list so turns 2–10 pay a fraction of the normal input price.',
    summary:
      'Caching identical leading prompt prefixes via `cache_control` to cut latency and input token cost.',
  },
  {
    term: 'token counting',
    aliases: ['count_tokens'],
    role: 'mechanism',
    tier: 'core',
    category: 'Context & Memory',
    simpleEnglish:
      'Asking the API to measure the exact token size of a prompt BEFORE sending it for generation so you never hit surprise size errors.',
    example: '`client.messages.count_tokens(model=..., messages=...)` returns `{ input_tokens: 18420 }`.',
    summary:
      'Pre-measuring input tokens before sending to stay safely inside the context window budget.',
  },
  {
    term: 'pruning',
    role: 'rule',
    tier: 'core',
    category: 'Context & Memory',
    simpleEnglish:
      'Deleting old, bulky pieces of data (like huge log outputs from 10 turns ago) that are no longer needed so memory stays lean.',
    example: 'Replacing a 15k-token old file dump with `"[file previously inspected — omitted]"`.',
    summary:
      'Dropping stale or oversized tool outputs from older turns to reclaim context window space.',
  },
  {
    term: 'compaction',
    aliases: ['server-side compaction', 'summarizer'],
    role: 'mechanism',
    tier: 'core',
    category: 'Context & Memory',
    simpleEnglish:
      'Condensing a long chat history into a short, structured summary so the AI keeps key facts and decisions while freeing up lots of memory.',
    example: 'Turning 40 back-and-forth messages into a 1-page summary of files edited, bugs fixed, and next steps.',
    summary:
      'Summarizing earlier conversation history into a concise state checkpoint to keep long loops in budget.',
  },
  {
    term: 'clearing',
    aliases: ['/clear'],
    role: 'rule',
    tier: 'core',
    category: 'Context & Memory',
    simpleEnglish:
      'Wiping the conversation slate completely blank when starting an unrelated task so old context doesn’t distract the AI or waste tokens.',
    example: 'Running `/clear` in Claude Code after finishing a CSS bug before starting a database migration.',
    summary:
      'Starting a fresh session when switching unrelated tasks so prior context does not pollute new work.',
  },
  {
    term: 'subagent handoffs',
    role: 'rule',
    tier: 'core',
    category: 'Context & Memory',
    simpleEnglish:
      'Delegating messy, file-heavy research to a temporary helper AI in its own separate context so only a neat short summary enters your main chat.',
    example: 'A subagent reads 30 files to find an auth bug and returns a 10-line summary to the main agent.',
    summary:
      'Isolating exploratory token bloat in subagents to preserve the parent session’s context window.',
  },
  {
    term: 'context rot',
    aliases: ['context dilution', 'content weight'],
    role: 'risk',
    tier: 'core',
    category: 'Context & Memory',
    simpleEnglish:
      'The gradual drop in AI accuracy and rule-following when a prompt or chat gets stuffed with too much old, irrelevant, or conflicting text.',
    example: 'A 400-line CLAUDE.md full of old notes causes Claude to overlook a critical 1-line security rule.',
    summary:
      'Instruction adherence degrades as irrelevant tokens or oversized files accumulate in the context window.',
  },
  {
    term: 'workflow or agent',
    aliases: ['workflow-or-agent', 'deterministic workflow'],
    role: 'rule',
    tier: 'core',
    category: 'Agents & Orchestration',
    simpleEnglish:
      'A core design choice: use predictable step-by-step code (a workflow) when you know the exact path; only use an autonomous AI agent when steps depend on unpredictable inputs.',
    example: 'Invoice OCR → validate → save to DB = Workflow. Open-ended codebase debugging = Agent.',
    summary:
      'Prefer deterministic workflows when steps are enumerable in code; use agents only when paths vary dynamically.',
  },
  {
    term: 'wiring path',
    aliases: ['wiring paths'],
    role: 'concept',
    tier: 'core',
    category: 'Agents & Orchestration',
    simpleEnglish:
      'Which technical layer runs your agent loop: hand-coded Messages API loop, embedded Claude Agent SDK, or Anthropic-hosted Managed Agents.',
    summary:
      'Implementation choice determining who owns loop execution, state, and sandbox infrastructure.',
  },
  {
    term: 'Claude Managed Agents',
    aliases: ['Managed Agents'],
    role: 'mechanism',
    tier: 'core',
    category: 'Agents & Orchestration',
    simpleEnglish:
      'A fully hosted service where Anthropic runs the agent loop, servers, session storage, and secure sandboxes for you.',
    summary:
      'Hosted agent runtime offloading execution infrastructure, session state, and sandbox lifecycle.',
  },
  {
    term: 'human-in-the-loop',
    aliases: ['human checkpoint', 'human checkpoints', 'human gate', 'review gate', 'HITL gate'],
    role: 'rule',
    tier: 'core',
    category: 'Agents & Orchestration',
    simpleEnglish:
      'Designing a software system to pause and ask a real person for explicit approval before executing a high-impact or risky step.',
    example: 'Showing a "Confirm refund of \$1,200?" prompt to a support agent before calling the payment API.',
    summary:
      'Placing human approval before destructive tool calls, after planning steps, or on unexpected outputs.',
  },
  {
    term: 'destructive tool call',
    aliases: ['irreversible action', 'worst-case cost'],
    role: 'risk',
    tier: 'core',
    category: 'Agents & Orchestration',
    simpleEnglish:
      'Any action that deletes, overwrites, spends money, or sends external messages that cannot easily be undone.',
    example: '`rm -rf`, `DROP TABLE`, `git push --force`, or emailing 10,000 customers.',
    summary:
      'High-blast-radius actions requiring deterministic deny rules, PreToolUse hooks, or explicit human gates.',
  },
  {
    term: 'over-tooling',
    role: 'risk',
    tier: 'core',
    category: 'Agents & Orchestration',
    simpleEnglish:
      'Giving an AI too many tools (especially overlapping ones), which wastes context tokens and makes it pick the wrong tool more often.',
    example: 'Attaching 60 database tools when the task only needs 4.',
    summary:
      'Excessive or overlapping tool schemas inflate context and degrade tool-selection accuracy.',
  },
  {
    term: 'under-tooling',
    role: 'risk',
    tier: 'core',
    category: 'Agents & Orchestration',
    simpleEnglish:
      'Giving an AI too few tools (or missing key capabilities), forcing it to guess or fail because it cannot inspect or verify what it needs.',
    example: 'Asking a coding agent to fix failing tests without giving it a tool to run the test suite.',
    summary:
      'Insufficient tool capabilities prevent an agent from gathering facts or completing its goal.',
  },

  // Distinct Memory Patterns — each standalone!
  {
    term: 'in-context memory',
    role: 'concept',
    tier: 'core',
    category: 'Context & Memory',
    simpleEnglish:
      'Keeping information right inside the live prompt/chat window — instant access, but disappears when the session ends and uses up token budget.',
    summary:
      'Ephemeral session memory stored inside active messages; bounded by the context window.',
  },
  {
    term: 'external storage',
    role: 'concept',
    tier: 'core',
    category: 'Context & Memory',
    simpleEnglish:
      'Saving notes, user preferences, or state outside the AI in a real database or file store so they survive permanently across sessions.',
    example: 'Storing a customer’s past orders in PostgreSQL and fetching them via a tool when needed.',
    summary:
      'Durable out-of-context persistence queried on demand to avoid inflating every prompt.',
  },
  {
    term: 'summarized memory',
    role: 'concept',
    tier: 'core',
    category: 'Context & Memory',
    simpleEnglish:
      'Keeping a short, rolling condensed recap of past conversations instead of saving every single word verbatim.',
    example: 'Saving "User prefers Python 3.12 and pytest" instead of a 20-page past chat transcript.',
    summary:
      'Compressed cross-session or cross-turn memory trading verbatim fidelity for small token footprint.',
  },
  {
    term: 'stateless',
    role: 'concept',
    tier: 'core',
    category: 'Context & Memory',
    simpleEnglish:
      'Starting completely fresh with ZERO memory of past requests — every call is independent and self-contained.',
    example: 'A single-shot ticket classifier that tags each incoming email independently.',
    summary:
      'No persistent memory pattern — simplest, cheapest, and lowest privacy risk when history isn’t needed.',
  },
  {
    term: 'SKILL.md',
    role: 'mechanism',
    tier: 'core',
    category: 'Context & Memory',
    simpleEnglish:
      'A Markdown playbook file defining a reusable task procedure (with YAML metadata at the top) that Claude loads ONLY when that specific skill is needed.',
    example: '`.claude/skills/deploy-check/SKILL.md` loads only when preparing a release.',
    summary:
      'Reusable on-demand instruction bundle avoiding permanent session context bloat.',
  },

  // Distinct Multimodal Concepts — each standalone!
  {
    term: 'multimodal',
    role: 'mechanism',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'AI that understands more than one type of media — not just plain text, but also images, charts, screenshots, and PDF documents.',
    example: 'Uploading a screenshot of a broken UI along with your CSS file so Claude can spot the layout bug.',
    summary:
      'Combining text, images, and PDFs in one request while budgeting visual token costs.',
  },
  {
    term: 'base64',
    role: 'mechanism',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'A standard encoding trick that turns binary files (like PNG photos or PDFs) into plain ASCII letters and numbers so they can be embedded inside JSON text.',
    example: 'A PNG image becomes a long text string like `"iVBORw0KGgoAAAANS..."` (~33% larger than the raw file).',
    summary:
      'Inline binary-to-text encoding for private images/PDFs; use Files API instead if reusing the same file repeatedly.',
  },
  {
    term: 'Files API',
    role: 'mechanism',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'An upload storage endpoint where you upload a large PDF or image ONCE and then reference it by a short `file_id` across many future calls.',
    example: 'Upload a 40-page contract once → reference `file_id: "file_01..."` across 20 follow-up questions.',
    summary:
      'Avoids repeated base64 upload overhead when reusing documents across turns or batches.',
  },
  {
    term: 'document block',
    role: 'mechanism',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'A dedicated API content block (`type: "document"`) for sending PDFs so Claude can read both the text AND visual elements like tables and charts.',
    summary:
      'Native PDF content block; each page consumes visual and text tokens from your context budget.',
  },
  {
    term: 'image token cost',
    role: 'concept',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'How many tokens a picture uses based on its width × height in pixels — huge 4K photos cost far more tokens than neatly resized images.',
    example: 'Resizing a 4000×3000 photo down to ~1500px wide saves huge token cost while keeping text readable.',
    summary:
      'Visual token calculation proportional to pixel area; resize oversized images before sending.',
  },
  {
    term: 'idempotency',
    aliases: ['idempotent'],
    role: 'rule',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'A safety property where running the exact same operation multiple times produces the EXACT same final state as running it once.',
    example: 'Using a unique `order_id` so retrying a timed-out payment request doesn’t charge the customer’s card twice.',
    summary:
      'Ensuring retried tool calls do not create duplicate side effects.',
  },

  // Deep M2 Technical Terms & API Parameters
  {
    term: 'agent',
    aliases: ['agents'],
    role: 'concept',
    tier: 'deep',
    category: 'Agents & Orchestration',
    simpleEnglish:
      'Software powered by an AI model that can decide its own next actions, use tools, inspect the results, and loop until a goal is achieved.',
    example: 'A coding agent that reads files, edits code, runs tests, sees an error, and fixes it automatically.',
    summary:
      'LLM operating inside an iterative loop with tool access and termination control.',
  },
  {
    term: 'workflow',
    aliases: ['workflows'],
    role: 'concept',
    tier: 'deep',
    category: 'Agents & Orchestration',
    simpleEnglish:
      'A fixed, pre-programmed sequence of steps (Step 1 → Step 2 → Step 3) controlled by normal code rather than letting an AI improvise the path.',
    example: 'Always: 1) Extract fields → 2) Check database → 3) Send confirmation email.',
    summary:
      'Code-orchestrated sequence preferred over free-form agents when the execution path is predictable.',
  },
  {
    term: 'skill',
    aliases: ['skills'],
    role: 'mechanism',
    tier: 'deep',
    category: 'Context & Memory',
    simpleEnglish:
      'A modular, reusable set of instructions for one specialized task that an AI opens only when needed.',
    example: 'A "code-review" skill containing your team’s checklist and output format.',
    summary:
      'On-demand procedural guidance packaged in SKILL.md to avoid bloating always-on context.',
  },
  {
    term: 'schema',
    aliases: ['schemas'],
    role: 'mechanism',
    tier: 'deep',
    category: 'Tools & Streaming',
    simpleEnglish:
      'A formal structural blueprint defining what fields, data types, and rules a piece of data must follow — like a database table layout or form spec.',
    example: 'A user schema requiring `email` (string) and `age` (integer >= 0).',
    summary:
      'Formal JSON structure specifying parameter names, types, descriptions, and required fields.',
  },
  {
    term: 'tool call',
    aliases: ['tool calls'],
    role: 'mechanism',
    tier: 'deep',
    category: 'Tools & Streaming',
    simpleEnglish:
      'A single action where the AI asks your code to run a specific function (like searching docs, querying a DB, or editing a file) with concrete inputs.',
    example: '`get_account_balance(account_id="acc_123")`',
    summary:
      'Invocation of a registered tool requested via a tool_use content block.',
  },
  {
    term: 'disable_parallel_tool_use',
    role: 'mechanism',
    tier: 'deep',
    category: 'Tools & Streaming',
    simpleEnglish:
      'An API option that forces Claude to request at most ONE tool per turn instead of firing several tools simultaneously.',
    example: 'Useful when Tool B depends on the answer from Tool A or when each tool call needs individual human approval.',
    summary:
      'Tool-choice flag preventing multiple concurrent tool_use blocks in a single turn.',
  },
  {
    term: 'defer_loading',
    role: 'mechanism',
    tier: 'deep',
    category: 'Tools & Streaming',
    simpleEnglish:
      'Lazy-loading: keeping heavy tool descriptions out of memory at startup and fetching them only when actually needed.',
    summary:
      'Optimization that keeps large tool libraries out of the initial prompt until discovered on demand.',
  },
  {
    term: 'file_id',
    role: 'mechanism',
    tier: 'deep',
    category: 'Tools & Streaming',
    simpleEnglish:
      'A unique ID returned by the Files API after uploading a file so future API requests can point to it without re-uploading.',
    example: '`{"type": "document", "source": {"type": "file", "file_id": "file_01ABC..."}}`',
    summary: 'Uploaded asset identifier used to reuse images/PDFs efficiently across requests.',
  },
  {
    term: 'batch_id',
    role: 'mechanism',
    tier: 'deep',
    category: 'Tools & Streaming',
    simpleEnglish:
      'The tracking number returned when you submit a Message Batch job so you can check its progress and download results later.',
    example: '`msgbatch_01XYZ...`',
    summary: 'Job identifier returned by the Message Batches API for polling and result retrieval.',
  },
  {
    term: 'custom_id',
    role: 'mechanism',
    tier: 'deep',
    category: 'Tools & Streaming',
    simpleEnglish:
      'Your own label attached to each individual item inside a batch job so you can match each returned answer back to the right record.',
    example: '`custom_id: "invoice-2026-0412"` lets you match batch outputs even if they finish out of order.',
    summary: 'Caller-defined per-request key required on every item in a Message Batch.',
  },
  {
    term: 'invalid_request_error',
    role: 'risk',
    tier: 'deep',
    category: 'Tools & Streaming',
    simpleEnglish:
      'An HTTP 400 error meaning the request itself is malformed or breaks an API rule — retrying the same payload will fail identically every time.',
    example: 'Passing an unsupported parameter or missing a matching `tool_result` for a `tool_use_id`.',
    summary:
      'Terminal HTTP 400 error signaling malformed request structure, broken tool pairing, or invalid parameters.',
  },
  {
    term: 'stream',
    aliases: ['streams', 'streamed'],
    role: 'mechanism',
    tier: 'deep',
    category: 'Tools & Streaming',
    simpleEnglish:
      'A continuous sequence of data pieces arriving over time through an open connection instead of waiting for one giant chunk at the end.',
    example: 'Live audio/video streams, or Claude streaming words token-by-token over SSE.',
    summary:
      'Incremental event sequence delivered over SSE that client handlers must reassemble safely.',
  },
  {
    term: 'chunk',
    aliases: ['chunks'],
    role: 'concept',
    tier: 'deep',
    category: 'Tools & Streaming',
    simpleEnglish:
      'A smaller piece sliced out of a larger document or data stream so it is easier to search, store, or transmit.',
    example: 'Splitting a 100-page PDF manual into 500-token chunks for a RAG search index.',
    summary:
      'Segmented document slice in retrieval pipelines or data fragment in streaming.',
  },
  {
    term: 'delta',
    aliases: ['deltas'],
    role: 'concept',
    tier: 'deep',
    category: 'Tools & Streaming',
    simpleEnglish:
      'In computing and math, "delta" means ONLY the new change/difference since the previous step — not the whole thing repeated.',
    example: 'If text so far is `"Hello"`, the next delta is just `" world"`, not `"Hello world"`.',
    summary:
      'Incremental diff fragment emitted inside `content_block_delta` and `message_delta` SSE events.',
  },
  {
    term: 'parser',
    aliases: ['parsing'],
    role: 'mechanism',
    tier: 'deep',
    category: 'Tools & Streaming',
    simpleEnglish:
      'A piece of code that reads raw text (like JSON, HTML, or code) and converts it into structured objects your program can inspect.',
    example: '`JSON.parse(\'{"total": 50}\')` turns a text string into a real object where `obj.total === 50`.',
    summary:
      'Component validating and converting raw model text or streamed JSON deltas into typed objects.',
  },
  {
    term: 'assistant turn',
    role: 'concept',
    tier: 'deep',
    category: 'Context & Memory',
    simpleEnglish:
      'A message sent by the AI (`role: "assistant"`) inside a conversation — containing its reply, thinking blocks, and/or tool requests.',
    summary:
      'AI response message appended to conversation history only after clean stream completion.',
  },
  {
    term: 'user turn',
    role: 'concept',
    tier: 'deep',
    category: 'Context & Memory',
    simpleEnglish:
      'A message sent TO the AI (`role: "user"`) — carrying either a human’s question or your app’s `tool_result` blocks.',
    summary:
      'Input message role alternating with assistant turns in the Messages API.',
  },
  {
    term: 'multi-turn',
    role: 'concept',
    tier: 'deep',
    category: 'Context & Memory',
    simpleEnglish:
      'A back-and-forth conversation spanning several messages (instead of a single one-off question and answer).',
    example: 'A 12-message debugging chat or an agent calling tools across 6 rounds.',
    summary:
      'Multi-exchange session where conversation history and tool outputs accumulate token cost each turn.',
  },
  {
    term: 'timeout',
    role: 'risk',
    tier: 'deep',
    category: 'Tools & Streaming',
    simpleEnglish:
      'A safety stopwatch that cancels a network call automatically if the other server takes too long to answer.',
    example: 'Aborting an API request if no response arrives within 30 seconds.',
    summary:
      'Premature request/stream termination requiring safe cleanup of partial state and retriable handling.',
  },
  {
    term: 'client disconnect',
    aliases: ['mid-stream interruption'],
    role: 'risk',
    tier: 'deep',
    category: 'Tools & Streaming',
    simpleEnglish:
      'When a user closes the browser tab or Wi-Fi drops halfway through a live stream before the message finishes.',
    summary:
      'Stream ending before `message_stop`; requires discarding incomplete blocks rather than corrupting history.',
  },
  {
    term: 'memory',
    role: 'concept',
    tier: 'deep',
    category: 'Context & Memory',
    simpleEnglish:
      'Any mechanism an app uses to remember facts, preferences, or past events from one interaction to the next.',
    summary:
      'Persistence strategy (stateless, in-context, summarized, or external DB) chosen at agent design time.',
  },
  {
    term: 'cache',
    aliases: ['caching'],
    role: 'mechanism',
    tier: 'deep',
    category: 'Context & Memory',
    simpleEnglish:
      'A fast short-term storage copy of previously computed results so repeat requests don’t have to redo the same expensive work.',
    example: 'Your browser caches website logos so pages load faster on your second visit.',
    summary:
      'Reusing precomputed prompt prefixes or results to cut latency and repeated token spend.',
  },
  {
    term: 'classification',
    role: 'concept',
    tier: 'deep',
    category: 'Prompting & Reasoning',
    simpleEnglish:
      'Sorting an input into one or more fixed predefined categories (like sorting mail into labeled bins).',
    example: 'Labeling every support email as `BILLING`, `BUG`, or `FEATURE_REQUEST`.',
    summary:
      'Bounded label task ideal for strict output constraints, structured outputs, and exact code graders.',
  },
  {
    term: 'extraction',
    role: 'concept',
    tier: 'deep',
    category: 'Prompting & Reasoning',
    simpleEnglish:
      'Pulling specific structured facts (like names, dates, or dollar totals) out of messy unstructured text or documents.',
    example: 'Reading an invoice PDF and extracting `{ vendor: "Acme", total: 420.00, due_date: "2026-05-01" }`.',
    summary:
      'Structured field-parsing task requiring clear edge-case evals (e.g., two dates in one sentence).',
  },
  {
    term: 'orchestrator',
    role: 'concept',
    tier: 'deep',
    category: 'Agents & Orchestration',
    simpleEnglish:
      'A central coordinator ("conductor") that breaks a big job into smaller pieces, assigns them to workers, and combines the final results.',
    example: 'A lead agent splitting a market report into 3 parallel research subagents and merging their findings.',
    summary:
      'Lead agent or control loop coordinating subagents, tool routing, and final result synthesis.',
  },
  {
    term: 'parameter',
    aliases: ['parameters'],
    role: 'mechanism',
    tier: 'deep',
    category: 'Tools & Streaming',
    simpleEnglish:
      'A named input slot defined on a function, API call, or template so callers can plug in different values without rewriting the code.',
    example: 'In `def greet(name):`, `name` is the parameter.',
    summary:
      'Named input fields declared in tool schemas, API calls, or reusable accelerator templates.',
  },
  {
    term: 'arguments',
    role: 'mechanism',
    tier: 'deep',
    category: 'Tools & Streaming',
    simpleEnglish:
      'The actual concrete values you pass into a function’s parameters when you call it.',
    example: 'In `greet("Alice")`, `"Alice"` is the argument.',
    summary:
      'Concrete JSON input values Claude supplies inside a `tool_use` block when invoking a tool.',
  },
  {
    term: 'PDF',
    aliases: ['PDFs'],
    role: 'mechanism',
    tier: 'deep',
    caseSensitive: true,
    category: 'Tools & Streaming',
    simpleEnglish:
      'Portable Document Format — a fixed-layout file format for documents, forms, slides, and invoices that preserves exact page appearance.',
    summary:
      'Multimodal document input passed via `document` blocks or Files API; each page consumes visual/text tokens.',
  },
  {
    term: 'resolution',
    role: 'concept',
    tier: 'deep',
    category: 'Tools & Streaming',
    simpleEnglish:
      'The pixel dimensions (width × height) of an image — higher resolution means sharper detail but larger file size and more AI tokens.',
    example: '`1920 × 1080` (Full HD) has ~2 million pixels.',
    summary:
      'Image pixel dimensions directly determining multimodal input token cost.',
  },
  {
    term: 'validation',
    role: 'rule',
    tier: 'deep',
    category: 'Tools & Streaming',
    simpleEnglish:
      'Automatically checking whether data obeys expected rules (correct type, range, format) BEFORE using or saving it.',
    example: 'Checking that `email` contains `@` and `amount > 0` before processing a refund.',
    summary:
      'Schema and boundary checks verifying requests, tool inputs, and model outputs before execution.',
  },
  {
    term: 'checkpoint',
    aliases: ['checkpoints'],
    role: 'rule',
    tier: 'deep',
    category: 'Agents & Orchestration',
    simpleEnglish:
      'A planned pause or milestone where you verify progress, save current state, or request review before continuing.',
    summary:
      'Verification or approval stop inserted in agent workflows and lifecycle phases to limit blast radius.',
  },
  {
    term: 'beta',
    role: 'mechanism',
    tier: 'deep',
    category: 'Foundations',
    simpleEnglish:
      'A pre-release software feature available for early testing — works, but details or APIs may still change before final release.',
    example: 'Opting into a beta API capability by sending an `anthropic-beta` HTTP header.',
    summary:
      'Opt-in preview capability gated via API beta headers whose behavior may still evolve.',
  },
];
