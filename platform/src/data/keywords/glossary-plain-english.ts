/**
 * Simple-English explanations for every official Master Glossary term
 * (keyed by lowercased term).
 */
export const GLOSSARY_SIMPLE_ENGLISH: Record<string, string> = {
  accelerator:
    'A ready-to-reuse starter kit built from a finished project so the next team can just change settings instead of building from scratch.',
  'adaptive thinking':
    'A smart "think harder when needed" mode where Claude automatically decides how much quiet thinking to do before answering.',
  'agentic search':
    'Letting the AI search, read what it found, and run follow-up searches by itself instead of only looking up documents once.',
  'claude agent sdk':
    'A software toolkit that lets your own app run the same automatic "think → use tool → check result" loop that powers Claude Code.',
  'claude.md':
    'A project instruction sheet that Claude reads at the start of every session — like a team handbook pinned to the wall.',
  'context window':
    'The AI’s short-term working memory for one request — like a desk with a fixed size where your prompt, chat history, files, and reply all have to fit.',
  'contribution readiness':
    'A checklist that proves your shared code is easy for someone else to trust and test: clean code, an example, a test, setup notes, and legal permission.',
  'deployment platform':
    'Which cloud or service actually hosts Claude for you (Anthropic directly, AWS Bedrock, Google Vertex AI, etc.), affecting speed, privacy, and billing.',
  eval:
    'An automated report card made of real test cases that gives your AI feature a clear score so you know if a change made it better or worse.',
  'exponential backoff':
    'When a server is busy, wait a bit longer after each failed try (like 1s, 2s, 4s) instead of hammering it nonstop.',
  'function signature':
    'A function’s "label" showing its name and the exact inputs it expects — like a form listing which boxes you must fill in.',
  hitl:
    'Human-in-the-loop: pausing to ask a real person for a "yes/no" approval before the AI takes an important or risky action.',
  hook:
    'An automatic script that runs at a fixed moment (like right before a tool runs) — it always fires, even if the AI forgets an instruction.',
  'hook-based guardrail':
    'A hard safety checkpoint written in code that can block and log a risky AI action before it happens, rather than just hoping the AI obeys a prompt.',
  'integration test':
    'A test that checks the handoff between two parts working together (like search results going into Claude), catching bugs that happen at the connection point.',
  'llm-as-judge':
    'Using a second AI call with a clear scoring guide to grade open-ended written answers that simple code rules cannot easily check.',
  'mcp (model context protocol)':
    'A universal "USB-C plug" standard that lets Claude connect to external tools, databases, and apps without rewriting custom glue code each time.',
  'mcp transport':
    'How Claude talks to an MCP tool server — either directly on your own computer (stdio) or over the internet/network (HTTP).',
  'message batches api':
    'A bulk drop-off box for thousands of non-urgent AI jobs: you wait longer (up to 24 hours) in exchange for a much lower bill.',
  'model alias versus pinned id':
    'An alias (like "sonnet") is a nickname that automatically updates to newer models; a pinned ID locks you to one exact version so nothing changes by surprise.',
  'orchestrator-worker pattern':
    'A manager AI splits a big task into pieces, hands each piece to separate helper AIs working in parallel, and combines their results.',
  'permission mode':
    'A safety dial in Claude Code controlling how often it stops to ask your permission before editing files or running terminal commands.',
  plugin:
    'A neatly packaged bundle of Claude Code skills, hooks, tools, and settings that teammates can install in one step.',
  'prompt injection':
    'A trick where hidden instructions inside a webpage, email, or file try to hijack the AI into obeying that untrusted text instead of you.',
  refactor:
    'Cleaning up and reorganizing how code is written on the inside without changing what the program does on the outside.',
  'retriable versus terminal error':
    'Knowing whether a failed request is a temporary traffic jam (worth retrying later) or a permanent mistake in your request (stop immediately and fix it).',
  'rules instruction file':
    'Extra instructions that only turn on when Claude is editing files in a specific folder, keeping your main CLAUDE.md short and focused.',
  'sampling & non-determinism':
    'AI picks each next word by rolling weighted dice rather than following a fixed script, so asking twice can give slightly different wording.',
  'soc 2':
    'A widely trusted independent security audit proving a cloud company handles customer data safely and responsibly.',
  state:
    'All the running info an agent needs to remember from turn to turn — what you asked, what happened so far, and what tools returned.',
  stop_reason:
    'A short status tag from the API telling your code why Claude stopped talking (e.g., it finished normally, wants to run a tool, or hit a limit).',
  subagent:
    'A temporary helper AI spun up with a clean desk to do one side-task (like searching a huge codebase) and bring back only a short summary.',
  token:
    'A small piece of text (roughly a word or part of a word) that AI uses to read, write, measure memory limits, and calculate price.',
  tool_use_block:
    'A structured request from Claude saying "please run this specific tool with these inputs and send me back the result with this matching ID."',
  'trust boundary':
    'A security border between two parts of an app where data crossing over must be treated as untrusted text, never as trusted commands.',
};
