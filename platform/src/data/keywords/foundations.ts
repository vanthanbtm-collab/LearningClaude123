import type { KeywordDefinition } from './types';

/**
 * Module 1 (MSO Foundations) + core Web, API, and LLM fundamentals.
 * Rule: Every distinct technical term gets its own standalone entry with
 * a clear general-English explanation and a concrete example where helpful.
 */
export const FOUNDATIONS_KEYWORDS: KeywordDefinition[] = [
  {
    term: 'fixed budget',
    aliases: ['fixed token budget', 'context budget', 'token budget'],
    role: 'rule',
    tier: 'core',
    category: 'Foundations',
    simpleEnglish:
      'A strict upper limit on total size — everything you send in plus everything the AI writes back must fit inside one fixed capacity.',
    example: 'If your limit is 200k tokens and your chat + files already use 195k, only 5k tokens remain for the reply.',
    summary:
      'The context window holds prompt, history, tools, results, and output inside one fixed ceiling.',
  },
  {
    term: 'validation error',
    role: 'risk',
    tier: 'core',
    category: 'Foundations',
    simpleEnglish:
      'An automatic rejection that happens BEFORE a server does any work because your input broke a rule (too big, missing field, or wrong format).',
    example: 'Sending a 250k-token prompt to a 200k-token model immediately returns a 400 validation error.',
    summary:
      'Oversized or invalid inputs are rejected before generation starts rather than truncated silently.',
  },
  {
    term: 'model_context_window_exceeded',
    role: 'risk',
    tier: 'core',
    category: 'Foundations',
    simpleEnglish:
      'A status code meaning your input fit at the start, but the AI ran out of memory space halfway through writing its reply and had to stop early.',
    example: 'Your code checks `if response.stop_reason == "model_context_window_exceeded"` and summarizes older chat turns.',
    summary:
      'Stop reason returned when a request fits on input but hits the context ceiling mid-generation.',
  },
  {
    term: 'sampling',
    role: 'concept',
    tier: 'core',
    category: 'Foundations',
    simpleEnglish:
      'How an AI chooses each next word — instead of picking one fixed answer from a lookup table, it picks randomly weighted by probability.',
    example: 'After "The sky is", the AI might assign 70% to "blue", 20% to "clear", 10% to "gray" and sample from those odds.',
    summary:
      'Selecting the next token from a probability distribution rather than returning deterministic text.',
  },
  {
    term: 'probability distribution',
    role: 'concept',
    tier: 'core',
    category: 'Foundations',
    simpleEnglish:
      'A math list assigning a percentage chance (adding up to 100%) to every possible outcome before one is picked.',
    example: 'Next-word odds: {"blue": 0.70, "clear": 0.20, "bright": 0.10}.',
    summary:
      'Model assigns likelihoods over candidate next tokens and samples from them at every step.',
  },
  {
    term: 'non-determinism',
    aliases: ['non-deterministic'],
    role: 'concept',
    tier: 'core',
    category: 'Foundations',
    simpleEnglish:
      'Running the exact same input twice does NOT guarantee the exact same output every time — results can vary slightly between runs.',
    example: 'Asking "Summarize this email" twice gives two valid summaries with slightly different wording.',
    summary:
      'Same prompt can produce different wording across runs; evals must assert properties, not exact strings.',
  },
  {
    term: 'temperature',
    role: 'mechanism',
    tier: 'core',
    category: 'Foundations',
    simpleEnglish:
      'A randomness dial (typically 0 to 1): lower values make outputs steadier and more focused; higher values make outputs more creative and varied.',
    example: 'Temperature 0 favors the top likely words; temperature 0.9 allows more surprising phrasing.',
    summary:
      'Sampling parameter controlling randomness; even temperature 0 does not guarantee identical outputs.',
  },
  {
    term: 'top_p',
    role: 'mechanism',
    tier: 'deep',
    category: 'Foundations',
    simpleEnglish:
      'Nucleus sampling — only lets the AI pick from the smallest set of top next words whose combined probability adds up to `p` (like 90%).',
    example: 'With `top_p = 0.9`, unlikely long-tail words in the bottom 10% are filtered out before sampling.',
    summary:
      'Probability-mass cutoff restricting candidate tokens at each decoding step.',
  },
  {
    term: 'top_k',
    role: 'mechanism',
    tier: 'deep',
    category: 'Foundations',
    simpleEnglish:
      'Limits the AI to choose each next word ONLY from the `k` most likely candidates (ignoring every word ranked below `k`).',
    example: 'With `top_k = 40`, only the top 40 most probable next tokens are considered.',
    summary:
      'Fixed-count cutoff limiting sampling to the top-k highest-probability tokens.',
  },
  {
    term: 'tokenizer',
    role: 'mechanism',
    tier: 'core',
    category: 'Foundations',
    simpleEnglish:
      'A text splitter that chops sentences into numbered pieces ("tokens") so an AI model can process and count them.',
    example: '"unbelievable" might be split into 3 tokens: ["un", "believ", "able"].',
    summary:
      'Model-specific algorithm splitting text into tokens; chars-per-token varies by model generation.',
  },
  {
    term: 'conversation history',
    role: 'concept',
    tier: 'core',
    category: 'Foundations',
    simpleEnglish:
      'The full list of previous user and AI messages in a chat. Because APIs are stateless, your app must resend this history on every turn.',
    example: 'Turn 3 sends [User 1, Assistant 1, User 2, Assistant 2, User 3] so the AI remembers earlier context.',
    summary:
      'Prior turns resent on every request; long sessions must trim or summarize it to stay in budget.',
  },
  {
    term: 'capability tiers',
    aliases: ['model family', 'model choice', 'model selection'],
    role: 'concept',
    tier: 'core',
    category: 'Foundations',
    simpleEnglish:
      'Different sizes of AI models offered in a lineup — trading off speed and low cost against deeper intelligence.',
    example: 'Haiku (fast & cheap) → Sonnet (balanced default) → Opus (deepest reasoning).',
    summary:
      'Choosing between Claude tiers (Haiku, Sonnet, Opus) based on task complexity, latency, and cost.',
  },
  {
    term: 'Haiku',
    aliases: ['Claude Haiku'],
    role: 'mechanism',
    tier: 'core',
    category: 'Foundations',
    simpleEnglish:
      'Anthropic’s smallest, fastest, and lowest-cost Claude model — built for quick, high-volume tasks.',
    example: 'Routing incoming support tickets into 4 categories in under 300ms.',
    summary:
      'Fastest, lowest-cost Claude model tier suited for high-volume, low-latency, well-scoped tasks.',
  },
  {
    term: 'Sonnet',
    aliases: ['Claude Sonnet'],
    role: 'mechanism',
    tier: 'core',
    category: 'Foundations',
    simpleEnglish:
      'Anthropic’s balanced everyday workhorse Claude model — strong intelligence at practical speed and cost.',
    example: 'Default model for coding assistants, production tool-use agents, and customer apps.',
    summary:
      'Balanced default Claude model tier for production engineering, coding, and agentic workloads.',
  },
  {
    term: 'Opus',
    aliases: ['Claude Opus'],
    role: 'mechanism',
    tier: 'core',
    category: 'Foundations',
    simpleEnglish:
      'Anthropic’s highest-capability flagship Claude model — slower and pricier, saved for the hardest reasoning problems.',
    example: 'Complex multi-service architecture design or tricky root-cause debugging.',
    summary:
      'Highest-capability Claude tier reserved for complex reasoning, subtle synthesis, and hard judgment.',
  },
  {
    term: 'reasoning mode',
    aliases: ['reasoning modes'],
    role: 'rule',
    tier: 'core',
    category: 'Foundations',
    simpleEnglish:
      'An optional setting that lets an AI spend extra time thinking step-by-step before answering — separate from which model you pick.',
    example: 'You can run Sonnet with thinking OFF for fast lookups, or Sonnet with thinking HIGH for tricky debugging.',
    summary:
      'Reasoning depth (adaptive/extended thinking) is a separate, composable lever from model choice.',
  },
  {
    term: 'extended thinking',
    role: 'mechanism',
    tier: 'core',
    category: 'Prompting & Reasoning',
    simpleEnglish:
      'A mode where the AI writes out hidden step-by-step scratchpad thoughts to work through a hard problem before giving its final reply.',
    example: 'Solving a multi-constraint scheduling puzzle before returning the final timetable.',
    summary:
      'Reasoning mode where Claude emits internal thinking blocks before producing its final answer.',
  },
  {
    term: 'effort',
    aliases: ['effort setting', 'reasoning depth'],
    role: 'mechanism',
    tier: 'core',
    category: 'Prompting & Reasoning',
    simpleEnglish:
      'A simple level dial (`low`, `medium`, `high`) telling the AI how deeply to think before answering.',
    example: 'Set `effort="low"` for quick extraction and `effort="high"` for complex code analysis.',
    summary:
      'Control used to calibrate how deeply Claude reasons on a call without switching models.',
  },
  {
    term: 'budget_tokens',
    role: 'mechanism',
    tier: 'core',
    category: 'Prompting & Reasoning',
    simpleEnglish:
      'An older numeric setting that capped internal thinking to an exact token number — now superseded by the simpler `effort` setting.',
    example: 'Older API code passed `thinking: { budget_tokens: 4096 }`; newer adaptive thinking uses `effort`.',
    summary:
      'Deprecated explicit thinking token cap superseded by adaptive thinking effort calibration.',
  },
  {
    term: 'zero-shot',
    role: 'concept',
    tier: 'core',
    category: 'Prompting & Reasoning',
    simpleEnglish:
      'Giving an AI only plain instructions with NO worked examples — fastest and cheapest when the task is already clear.',
    example: '"Classify this email as Billing, Tech, or Spam." (0 examples shown).',
    summary:
      'Prompting with instructions alone and no examples — lowest token cost, best for clear tasks.',
  },
  {
    term: 'one-shot',
    role: 'concept',
    tier: 'core',
    category: 'Prompting & Reasoning',
    simpleEnglish:
      'Showing the AI exactly ONE completed example alongside your instructions so it mirrors your format or style.',
    example: 'Giving 1 sample customer ticket + its expected JSON output before the real ticket.',
    summary:
      'Prompting with a single worked example to anchor format, tone, or output schema.',
  },
  {
    term: 'multi-shot',
    aliases: ['few-shot', 'few-shot examples'],
    role: 'concept',
    tier: 'core',
    category: 'Prompting & Reasoning',
    simpleEnglish:
      'Showing the AI several worked examples (usually 2–5, including tricky cases) so it learns your exact pattern accurately.',
    example: 'Showing 4 labeled tickets — including an ambiguous edge case — before asking Claude to label a new one.',
    summary:
      'Prompting with multiple examples (including edge cases) to boost consistency at higher token cost.',
  },
  {
    term: 'cost and quality trade-off',
    aliases: ['cost/quality trade-off'],
    role: 'rule',
    tier: 'core',
    category: 'Foundations',
    simpleEnglish:
      'Higher accuracy usually requires more tokens, bigger models, or longer wait times — engineering means finding the best balance.',
    example: 'Adding 5 examples boosts accuracy from 82% to 95%, while adding 400 extra input tokens per call.',
    summary:
      'Adding examples, higher model tiers, or deeper reasoning improves quality at extra token/latency cost.',
  },
  {
    term: 'Anthropic SDK',
    role: 'mechanism',
    tier: 'core',
    category: 'Foundations',
    simpleEnglish:
      'Anthropic’s official Python and TypeScript library that wraps raw web requests into clean functions with built-in types, retries, and streaming.',
    example: '`client.messages.create(model="claude-sonnet-4-6", ...)` instead of hand-building raw HTTP JSON requests.',
    summary:
      'Official client wrapper over the REST Messages API (thin wrapper — does not run an agent loop).',
  },
  {
    term: 'Messages API',
    role: 'mechanism',
    tier: 'core',
    category: 'Foundations',
    simpleEnglish:
      'Anthropic’s main web endpoint (`POST /v1/messages`) where apps send prompts/conversations and receive Claude’s replies.',
    summary:
      'Core HTTP API endpoint powering single-turn, multi-turn, streaming, and tool-use Claude requests.',
  },
  {
    term: 'REST API',
    aliases: ['raw REST'],
    role: 'mechanism',
    tier: 'core',
    category: 'Foundations',
    simpleEnglish:
      'A standard web service that accepts HTTP requests (like `POST` with a JSON body) at a URL and returns a JSON response.',
    example: 'Calling `https://api.anthropic.com/v1/messages` with `curl` or `fetch()`.',
    summary:
      'Underlying HTTP JSON interface that any language can call directly or via the Anthropic SDK.',
  },
  {
    term: 'synchronous',
    aliases: ['synchronous request', 'synchronous responses'],
    role: 'mechanism',
    tier: 'core',
    category: 'Foundations',
    simpleEnglish:
      'Blocking step-by-step execution: your program sends a request and pauses until the ENTIRE response finishes coming back.',
    example: 'Like making a phone call and staying on hold until the person finishes reading the whole report.',
    summary:
      'Waiting for the complete response before returning — simple for short backend jobs, poor for long live UI replies.',
  },
  {
    term: 'streaming',
    role: 'mechanism',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'Sending data continuously in small pieces as it is created — like watching a video load live instead of downloading the whole file first.',
    example: 'Words appear on screen in real time as Claude generates them instead of a 10-second blank screen.',
    summary:
      'Delivering incremental SSE events as tokens generate to reduce perceived latency in interactive UIs.',
  },
  {
    term: 'Server-Sent Events',
    aliases: ['SSE'],
    role: 'mechanism',
    tier: 'core',
    category: 'Tools & Streaming',
    simpleEnglish:
      'A standard web technology where a server keeps one HTTP connection open and pushes small text updates to your app in real time.',
    example: 'Each update arrives as an `event: content_block_delta` line over HTTP.',
    summary:
      'One-way HTTP streaming protocol used by Claude to emit ordered message and content-block events.',
  },
  {
    term: 'asynchronous',
    aliases: ['asynchronous patterns', 'asynchronous processing'],
    role: 'mechanism',
    tier: 'core',
    category: 'Foundations',
    simpleEnglish:
      'Non-blocking work: you start a task and move on to other work while it runs in the background, then handle the result when it’s ready.',
    example: 'Like ordering food at a counter and getting a buzzer instead of standing frozen at the register.',
    summary:
      'Decoupled execution via async clients (concurrency) or Message Batches API (bulk offline workloads).',
  },
  {
    term: 'system prompt',
    aliases: ['system prompts'],
    role: 'concept',
    tier: 'core',
    category: 'Prompting & Reasoning',
    simpleEnglish:
      'Hidden top-level instructions set by the developer before the user speaks — defining the AI’s role, rules, tone, and output format.',
    example: '`"You are a strict SQL reviewer. Only return JSON with fields: safe, issues."`',
    summary:
      'Top-level instructions setting role, boundaries, and format constraints across an entire session.',
  },

  // Foundational Web / API / Dev Terms ('deep' tier)
  {
    term: 'API',
    aliases: ['APIs'],
    role: 'mechanism',
    tier: 'deep',
    caseSensitive: true,
    category: 'Foundations',
    simpleEnglish:
      'Application Programming Interface — a defined doorway that lets one software program send requests to another program and get structured data back.',
    example: 'Your weather app calls a weather server’s API to fetch today’s forecast automatically.',
    summary:
      'Structured programmatic interface used by applications to call Claude and external services.',
  },
  {
    term: 'SDK',
    aliases: ['SDKs'],
    role: 'mechanism',
    tier: 'deep',
    caseSensitive: true,
    category: 'Foundations',
    simpleEnglish:
      'Software Development Kit — a pre-built code library you install (e.g. via `pip` or `npm`) so you can use a service cleanly without writing low-level plumbing.',
    example: '`npm install @anthropic-ai/sdk` gives you typed TypeScript helpers out of the box.',
    summary:
      'Language-specific client package providing typed methods, retry logic, and streaming helpers.',
  },
  {
    term: 'HTTP',
    role: 'mechanism',
    tier: 'deep',
    caseSensitive: true,
    category: 'Foundations',
    simpleEnglish:
      'Hypertext Transfer Protocol — the basic messaging language computers use to send requests (`GET`, `POST`) and receive replies (`200 OK`, `404`, `429`) on the web.',
    example: 'Your browser sends an HTTP `GET` request to load a webpage; apps send HTTP `POST` to call an API.',
    summary:
      'Network transport protocol underlying REST API calls, remote MCP servers, headers, and status codes.',
  },
  {
    term: 'HTTPS',
    role: 'mechanism',
    tier: 'deep',
    caseSensitive: true,
    category: 'Foundations',
    simpleEnglish:
      'The encrypted, secure version of HTTP (the padlock icon in your browser) so nobody spying on the network can read your API keys or data.',
    summary:
      'TLS-encrypted HTTP required for all production API calls and remote MCP server connections.',
  },
  {
    term: 'REST',
    role: 'mechanism',
    tier: 'deep',
    caseSensitive: true,
    category: 'Foundations',
    simpleEnglish:
      'A popular, stateless web API design style where each request carries everything needed (URL + method + headers + JSON body) without hidden server memory.',
    example: '`POST /v1/messages` sends your JSON body and returns a JSON message.',
    summary:
      'Stateless HTTP API architecture using standard verbs, headers, and JSON request/response bodies.',
  },
  {
    term: 'JSON',
    role: 'mechanism',
    tier: 'deep',
    caseSensitive: true,
    category: 'Foundations',
    simpleEnglish:
      'JavaScript Object Notation — a lightweight, universal text format for structured data using `{"key": "value"}` pairs and `[lists]`.',
    example: '`{"order_id": 42, "status": "paid", "items": ["book", "pen"]}`',
    summary:
      'Standard structured data format for API payloads, tool schemas, settings files, and structured outputs.',
  },
  {
    term: 'XML',
    role: 'mechanism',
    tier: 'deep',
    caseSensitive: true,
    category: 'Prompting & Reasoning',
    simpleEnglish:
      'A structured text format that wraps pieces of content inside matching opening and closing tags like `<tag>content</tag>`.',
    example: '`<ticket>My card was charged twice.</ticket>` cleanly marks where user text begins and ends.',
    summary:
      'Tag-based markup widely used in Claude prompts to separate instructions, examples, and untrusted input.',
  },
  {
    term: 'YAML',
    role: 'mechanism',
    tier: 'deep',
    caseSensitive: true,
    category: 'Foundations',
    simpleEnglish:
      'A clean, human-readable config file format that uses spaces/indentation instead of curly braces or quotes.',
    example: '`paths:\n  - "src/db/**/*.sql"` at the top of a `.claude/rules/` file.',
    summary:
      'Indentation-based config format used for skill/rule frontmatter, CI pipelines, and deployment manifests.',
  },
  {
    term: 'CLI',
    role: 'mechanism',
    tier: 'deep',
    caseSensitive: true,
    category: 'Foundations',
    simpleEnglish:
      'Command-Line Interface — a text-only program you operate by typing commands in a terminal instead of clicking graphical menus.',
    example: 'Typing `git status`, `npm test`, or `claude` directly in your terminal.',
    summary:
      'Terminal-based interface (such as Claude Code) enabling scriptable, interactive developer workflows.',
  },
  {
    term: 'LLM',
    aliases: ['LLMs'],
    role: 'concept',
    tier: 'deep',
    caseSensitive: true,
    category: 'Foundations',
    simpleEnglish:
      'Large Language Model — a neural network trained on massive amounts of text and code to predict text, answer questions, write code, and call tools.',
    example: 'Claude Sonnet, Claude Opus, and Claude Haiku are LLMs.',
    summary:
      'Probabilistic next-token language model whose token budget, sampling, and latency shape system design.',
  },
  {
    term: 'MSO',
    role: 'concept',
    tier: 'deep',
    caseSensitive: true,
    category: 'Foundations',
    simpleEnglish:
      'Model, System, and Operations — the foundational building blocks of how AI models behave, how systems connect to them, and how they run reliably.',
    summary:
      'Foundational mental model covering tokens, context windows, sampling, model tiers, and API substrate.',
  },
  {
    term: 'URL',
    aliases: ['URLs'],
    role: 'mechanism',
    tier: 'deep',
    caseSensitive: true,
    category: 'Foundations',
    simpleEnglish:
      'Uniform Resource Locator — a full web address telling a computer where to find a webpage, file, or API server on the internet.',
    example: '`https://api.anthropic.com/v1/messages`',
    summary:
      'Web address pointing to API endpoints, hosted MCP servers, or remote media.',
  },
  {
    term: 'URI',
    aliases: ['URIs'],
    role: 'mechanism',
    tier: 'deep',
    caseSensitive: true,
    category: 'Foundations',
    simpleEnglish:
      'Uniform Resource Identifier — a general name or address that uniquely identifies ANY resource (including web URLs, files like `file:///...`, or database records).',
    example: '`file:///workspace/README.md` or `postgres://db/users`',
    summary:
      'Standard identifier used by MCP servers to address readable resources.',
  },
  {
    term: 'endpoint',
    aliases: ['endpoints'],
    role: 'mechanism',
    tier: 'deep',
    category: 'Foundations',
    simpleEnglish:
      'A specific web address (URL) on a server that accepts one type of API request — like a dedicated service window at a bank.',
    example: '`/v1/messages` is the endpoint for chatting; `/v1/messages/batches` is the endpoint for bulk jobs.',
    summary:
      'Target API URL receiving HTTP requests (varies by deployment platform: Anthropic API, Bedrock, Vertex).',
  },
  {
    term: 'API key',
    aliases: ['API keys'],
    role: 'risk',
    tier: 'deep',
    category: 'Security & Guardrails',
    simpleEnglish:
      'A secret token string acting like a password for your program so the server knows who is calling and which account to bill.',
    example: '`ANTHROPIC_API_KEY=sk-ant-...` stored in an environment variable, never committed to Git.',
    summary:
      'Bearer credential authenticating API requests; must stay in environment variables or a secret manager.',
  },
  {
    term: 'payload',
    aliases: ['payloads'],
    role: 'mechanism',
    tier: 'deep',
    category: 'Foundations',
    simpleEnglish:
      'The actual cargo of data inside a network message (usually JSON) — separate from the routing address and envelope headers.',
    example: 'The JSON body containing `model`, `max_tokens`, and `messages` sent to an API.',
    summary:
      'Request or response body containing messages, tool definitions, parameters, and generated content blocks.',
  },
  {
    term: 'header',
    aliases: ['headers'],
    role: 'mechanism',
    tier: 'deep',
    caseSensitive: false,
    category: 'Foundations',
    simpleEnglish:
      'Metadata key-value labels attached to the outside of an HTTP request or response — like the sender, stamp, and handling instructions on an envelope.',
    example: '`x-api-key: ...`, `content-type: application/json`, or `retry-after: 5`.',
    summary:
      'HTTP metadata carrying authentication tokens, beta flags, and rate-limit guidance.',
  },
  {
    term: 'AsyncAnthropic',
    role: 'mechanism',
    tier: 'deep',
    category: 'Foundations',
    simpleEnglish:
      'The asynchronous Python client class in the Anthropic SDK that lets your app run many Claude API calls concurrently using `await`.',
    example: '`client = AsyncAnthropic(); res = await client.messages.create(...)`',
    summary:
      'Non-blocking Python SDK client preventing worker threads from stalling during concurrent API calls.',
  },
  {
    term: 'async/await',
    role: 'mechanism',
    tier: 'deep',
    category: 'Foundations',
    simpleEnglish:
      'A modern programming syntax that lets your code pause one slow operation (like a network call) without freezing the rest of the app.',
    example: '`const reply = await fetch(url);` — other tasks keep running while waiting for `fetch`.',
    summary:
      'Language feature in Python and TypeScript for clean non-blocking concurrent API calls.',
  },
  {
    term: 'Promise',
    aliases: ['Promise-based'],
    role: 'mechanism',
    tier: 'deep',
    category: 'Foundations',
    simpleEnglish:
      'A JavaScript/TypeScript object representing a future result that isn’t ready yet (like a receipt for an order that will either succeed or fail later).',
    example: '`Promise.all([call1(), call2()])` runs two API calls at the same time and waits for both.',
    summary:
      'Asynchronous result container returned by every method on the TypeScript Anthropic SDK.',
  },
  {
    term: 'non-blocking',
    role: 'mechanism',
    tier: 'deep',
    category: 'Foundations',
    simpleEnglish:
      'Code that starts a slow task (like reading a disk or calling an API) and immediately frees the CPU to serve other users instead of sitting idle.',
    summary:
      'Concurrency property required for high-throughput servers handling many simultaneous requests.',
  },
  {
    term: 'polling',
    aliases: ['poll for completion'],
    role: 'mechanism',
    tier: 'deep',
    category: 'Foundations',
    simpleEnglish:
      'Repeatedly asking a server "Is this background job finished yet?" on a timer until the status changes to complete.',
    example: 'Checking `batches.retrieve(batch_id)` every 60 seconds until `processing_status == "ended"`.',
    summary:
      'Status-check loop used to collect finished results from asynchronous Message Batches jobs.',
  },
  {
    term: 'batching',
    aliases: ['batch job', 'batch jobs'],
    role: 'mechanism',
    tier: 'deep',
    category: 'Reliability & Cost',
    simpleEnglish:
      'Bundling many independent jobs together into one bulk submission to process offline — slower turnaround, much lower cost.',
    example: 'Submitting 5,000 customer reviews overnight in one batch instead of 5,000 live calls.',
    summary:
      'Submitting bulk offline requests via the Message Batches API for ~50% lower per-token cost.',
  },
  {
    term: 'inference',
    role: 'concept',
    tier: 'deep',
    category: 'Foundations',
    simpleEnglish:
      'Using an already-trained AI model to answer a live input (as opposed to "training", which is teaching the model from scratch).',
    example: 'Every time Claude reads your prompt and generates a reply, that’s one inference call.',
    summary:
      'Live forward-pass execution of a model to produce tokens; billed by input and output tokens.',
  },
  {
    term: 'generation',
    aliases: ['completion'],
    role: 'concept',
    tier: 'deep',
    category: 'Foundations',
    simpleEnglish:
      'The act of an AI model producing output text one token at a time after reading your prompt.',
    summary:
      'Model output phase that stops on end_turn, tool_use, max_tokens, refusal, or context ceiling.',
  },
  {
    term: 'prefix',
    role: 'concept',
    tier: 'deep',
    category: 'Context & Memory',
    simpleEnglish:
      'The exact starting portion of a piece of text or prompt — keeping the prefix identical across calls lets caching reuse it.',
    example: 'System prompt + tool definitions placed at the very top of every request form the stable prefix.',
    summary:
      'Leading unchanged portion of a prompt whose exact match enables server-side prompt caching.',
  },
  {
    term: 'per-token',
    aliases: ['per-token rate'],
    role: 'concept',
    tier: 'deep',
    category: 'Reliability & Cost',
    simpleEnglish:
      'Usage-based pricing calculated by the exact count of text tokens sent in and generated out — like paying for water per gallon.',
    example: 'e.g., \$3 per 1 million input tokens and \$15 per 1 million output tokens.',
    summary:
      'Unit pricing basis for Claude API calls; separate rates apply to input, output, and cached tokens.',
  },
  {
    term: 'runtime',
    role: 'mechanism',
    tier: 'deep',
    category: 'Foundations',
    simpleEnglish:
      'The active environment that executes your program while it is running (for example, Node.js, Python, a browser, or a cloud container).',
    example: 'Node.js is the JavaScript runtime running Vite on your Mac.',
    summary:
      'Execution environment hosting application code, tools, hooks, or the agent loop.',
  },
  {
    term: 'Markdown',
    role: 'mechanism',
    tier: 'deep',
    category: 'Foundations',
    simpleEnglish:
      'A simple plain-text writing format that uses lightweight symbols (`#` for headings, `**bold**`, `-` for bullets) so files stay readable everywhere.',
    example: '`CLAUDE.md`, `SKILL.md`, and `README.md` are all Markdown files.',
    summary:
      'Readable plain-text markup format for project memory files, skills, and documentation.',
  },
];
