import type { KeywordDefinition } from './types';

/**
 * Module 3: Claude Code, Permission Modes, Settings Hierarchy, Durable Context,
 * Slash Commands, Skills/Plugins, MCP Servers, Git/DevOps & Enterprise Auth.
 */
export const CLAUDE_CODE_MCP_KEYWORDS: KeywordDefinition[] = [
  {
    term: 'Claude Code',
    role: 'concept',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'Anthropic’s terminal-based AI coding agent that reads your codebase, edits files, runs shell commands, and connects to external tools via MCP.',
    summary:
      'Anthropic’s agentic coding CLI combining tools, permission modes, hooks, skills, subagents, and MCP.',
  },
  {
    term: 'explore, plan, and code',
    aliases: ['Explore-Plan-Code'],
    role: 'rule',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A 3-step engineering habit: inspect the codebase first, agree on a written plan second, and only start changing code third.',
    summary:
      'Core Claude Code discipline preventing premature edits and wasted rework.',
  },
  {
    term: 'PreToolUse',
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A hook event that runs your own script RIGHT BEFORE Claude executes a tool — acting like a security bouncer that can block risky actions.',
    example: 'A PreToolUse script checks if `tool_input.path` contains `.env` and exits with code 2 to block it.',
    summary:
      'Lifecycle hook executed before a tool runs; exiting with code 2 deterministically blocks execution.',
  },
  {
    term: 'PostToolUse',
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A hook event that runs your script RIGHT AFTER a tool finishes — great for auto-formatting edited files or writing an audit log.',
    example: 'Running `prettier` automatically every time Claude finishes an `Edit` tool call.',
    summary:
      'Lifecycle hook executed after a tool call completes (formatting, linting, audit logging).',
  },
  {
    term: 'UserPromptSubmit',
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A hook event that runs the moment you submit a prompt, before the AI starts reading it — useful for secret screening or context injection.',
    summary:
      'Lifecycle hook triggered on user prompt submission before model processing.',
  },
  {
    term: 'exit code 2',
    role: 'rule',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'In Unix/CLI programs, exit code `0` means "success"; in Claude Code hooks, exit code `2` is the special "BLOCK this tool call!" signal.',
    example: '`echo "Blocked: prod config is read-only" >&2; exit 2` stops the tool and tells Claude why.',
    summary:
      'Deterministic hook exit status that blocks a tool call and feeds stderr explanation back to Claude.',
  },
  {
    term: 'deny rule',
    aliases: ['deny rules'],
    role: 'rule',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'An explicit "never allow" ban list entry — whenever a deny rule matches, the action is blocked even if an allow rule or bypass mode says yes.',
    example: '`"deny": ["Read(.env.production)", "Bash(rm:*)"]` in `.claude/settings.json`.',
    summary:
      'Always overrides allow rules and permission modes; enterprise deny rules cannot be bypassed locally.',
  },
  {
    term: 'allow rule',
    aliases: ['allow rules'],
    role: 'rule',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A pre-approved green-list entry letting safe commands run without interrupting you with confirmation popups (unless blocked by a deny rule).',
    example: '`"allow": ["Bash(npm test:*)"]` lets tests run smoothly without asking every time.',
    summary:
      'Auto-approves matching tool invocations unless blocked by a higher-precedence deny rule.',
  },

  // Distinct Settings Files — each standalone!
  {
    term: 'settings.json',
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'The shared JSON configuration file (`.claude/settings.json`) committed to Git that defines team permission rules and hooks for a project.',
    summary:
      'Project-level Claude Code configuration in the Enterprise > Local > Project > User hierarchy.',
  },
  {
    term: 'settings.local.json',
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'Your private, un-committed local override file (`.claude/settings.local.json`) for personal rules in one project — overrides project settings without changing Git.',
    summary:
      'Gitignored per-developer repo settings overriding Project and User layers (still below Enterprise).',
  },
  {
    term: 'managed-settings.json',
    aliases: ['managed settings'],
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A read-only company-wide policy file deployed by IT administrators (`/etc/claude-code/managed-settings.json`) that developers cannot override.',
    example: 'Enterprise IT adds `"Read(/etc/shadow)"` to deny rules so nobody can bypass it.',
    summary:
      'Highest-precedence enterprise settings file enforced even in `bypassPermissions` mode.',
  },
  {
    term: '.claude.json',
    role: 'mechanism',
    tier: 'deep',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'User-level Claude Code configuration file storing personal preferences and user-scoped MCP server definitions outside any single repo.',
    summary:
      'Local user configuration file holding global user-scope MCP servers and preferences.',
  },
  {
    term: 'precedence',
    aliases: ['settings hierarchy'],
    role: 'rule',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'Priority order — the tie-breaking rule deciding which setting wins when two config files disagree.',
    example: 'Enterprise (1st) beats Local (2nd) beats Project (3rd) beats User (4th).',
    summary:
      'Enterprise managed settings beat Local, which beats Project, which beats User defaults.',
  },

  // 5 DISTINCT PERMISSION MODES — each standalone!
  {
    term: 'plan mode',
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A strict read-only safety mode where Claude can inspect files and propose a step-by-step plan, but is blocked from editing files or running shell changes.',
    example: 'Press `Shift+Tab` to enter `plan` mode before refactoring an unfamiliar legacy module.',
    summary:
      'Read-only Claude Code mode for safe exploration and plan alignment before editing.',
  },
  {
    term: 'acceptEdits',
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A permission mode that auto-approves file edits and common folder commands inside your project, while still asking before scripts, git push, or external tools.',
    example: 'Ideal for trusted local refactoring — pair with deny rules for `Bash(rm:*)` and `.env.production`.',
    summary:
      'Interactive mode auto-approving workspace edits while gating shell scripts and protected paths.',
  },
  {
    term: 'bypassPermissions',
    role: 'risk',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A hands-off mode that SKIPS almost all confirmation popups and protected-path warnings — dangerous outside an isolated throwaway sandbox!',
    example: 'Only Enterprise deny rules and PreToolUse hooks (exit 2) still block actions in `bypassPermissions`.',
    summary:
      'Unattended mode skipping confirmation prompts; only safe inside isolated throwaway sandboxes.',
  },
  {
    term: 'dontAsk',
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A strict non-interactive mode that ONLY allows read-only actions plus explicitly pre-approved `allow` rules, automatically denying everything else.',
    example: 'Perfect for automated CI/CD pipelines where no human is watching to click "Approve".',
    summary:
      'Headless least-privilege permission mode auto-denying any tool call not explicitly allow-listed.',
  },
  {
    term: 'auto mode',
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A smart middle-ground mode where a safety classifier auto-approves routine low-risk work and pauses to ask a human only for risky actions.',
    example: 'Auto-approves editing unit tests, but stops to ask before running a production deploy script.',
    summary:
      'Classifier-gated permission mode balancing speed with risk-based human escalation.',
  },

  {
    term: 'durable context',
    aliases: ['project memory'],
    role: 'concept',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'Knowledge saved in files or hooks so your team’s rules and conventions carry over automatically to every future AI session.',
    summary:
      'Choosing the right persistence layer: CLAUDE.md (always), rules (path-scoped), hooks (enforced), subagents (isolated).',
  },
  {
    term: '.claude/rules/',
    aliases: ['rules file', 'rules files'],
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A folder of targeted mini-instruction files that only turn on when Claude edits files matching their YAML `paths:` pattern.',
    example: '`.claude/rules/sql.md` with `paths: ["src/db/**/*.sql"]` costs 0 tokens when editing CSS.',
    summary:
      'Directory-scoped guidance files keeping specialized instructions out of CLAUDE.md.',
  },
  {
    term: 'isolated context',
    role: 'concept',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'Running a helper task in a completely separate, clean memory window so messy intermediate search output never pollutes your main chat.',
    example: 'A subagent reads 25 log files in isolation and hands back only a 3-bullet root cause.',
    summary:
      'Subagents start clean without parent history and return only a summary to protect main context.',
  },
  {
    term: '$CLAUDE_PROJECT_DIR',
    role: 'rule',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A built-in environment variable that automatically resolves to the root folder of the current project on ANY computer.',
    example: 'Writing `"$CLAUDE_PROJECT_DIR/scripts/guard.sh"` instead of `"/Users/alex/myrepo/scripts/guard.sh"`.',
    summary:
      'Portable path anchor ensuring shared hooks and plugins work across all developer machines.',
  },
  {
    term: 'portability',
    aliases: ['portable'],
    role: 'rule',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'Designing code, scripts, or configs so they work smoothly on any teammate’s computer or CI server without hardcoded personal paths.',
    example: 'No `/Users/john/...` paths and no hardcoded personal API keys.',
    summary:
      'Core packaging standard for shareable skills, hooks, plugins, and accelerators.',
  },
  {
    term: 'custom command',
    aliases: ['custom commands', 'slash command', 'slash commands'],
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A shortcut starting with `/` (like `/review` or `/context`) that triggers a built-in CLI tool or a saved team workflow.',
    summary: 'Explicitly invoked `/command` entry point inside Claude Code.',
  },

  // 8 DISTINCT SLASH COMMANDS — each standalone!
  {
    term: '/compact',
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A Claude Code slash command that summarizes older chat turns to shrink token usage and free up context window space.',
    example: '`/compact focus on the auth bug fix` keeps auth details while compressing older chatter.',
    summary: 'Built-in command compressing active conversation history into a concise state summary.',
  },
  {
    term: '/permissions',
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A Claude Code command that displays all active allow/deny rules merged across Enterprise, Local, Project, and User settings.',
    summary: 'Diagnostic command inspecting the effective 4-level permission hierarchy.',
  },
  {
    term: '/hooks',
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A Claude Code command that lists every configured lifecycle hook (`PreToolUse`, `PostToolUse`, `Stop`) and which scripts they run.',
    summary: 'Inspection command verifying active deterministic lifecycle guardrails.',
  },
  {
    term: '/mcp',
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A Claude Code command that shows all connected MCP servers, their transport (stdio/HTTP), status, and how many tool tokens they consume.',
    summary: 'Diagnostic command inspecting connected MCP servers and tool context cost.',
  },
  {
    term: '/context',
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A Claude Code command that shows a live pie-chart breakdown of what is filling your context window right now (CLAUDE.md, MCP schemas, history, tool results).',
    summary: 'Token budget inspector surfacing CLAUDE.md dilution and active scoped rules.',
  },
  {
    term: '/init',
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A Claude Code command that scans your project files and generates a starter `CLAUDE.md` file (which you should then trim to essentials).',
    summary: 'Starter generator for project memory; always refine output to keep CLAUDE.md concise.',
  },
  {
    term: '/agents',
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A Claude Code command that lists built-in subagents (Explore, Plan, general-purpose) and any custom subagents defined in `.claude/agents/`.',
    summary: 'Command for inspecting and managing isolated subagent definitions.',
  },
  {
    term: '/skills',
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A Claude Code command that lists available reusable `SKILL.md` playbooks in your workspace and plugins.',
    summary: 'Command listing on-demand skill workflows available to the session.',
  },

  {
    term: 'marketplace',
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'An app-store style catalog where teams or vendors publish versioned Claude Code plugins that others can install in one step.',
    summary:
      'Distribution channel for installing versioned plugins (skills, hooks, subagents, MCP configs).',
  },
  {
    term: 'MCP server',
    aliases: ['MCP servers'],
    role: 'concept',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A small adapter program or web service that exposes external tools (like GitHub, Jira, or Postgres) using the standard Model Context Protocol.',
    example: 'Running a GitHub MCP server so Claude can list PRs and create issues without custom glue code.',
    summary:
      'Reusable protocol server exposing tools, resources, and prompts to any MCP client.',
  },
  {
    term: 'MCP client',
    role: 'concept',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'The AI host app (such as Claude Code or your custom app) that connects to MCP servers, discovers their tools, and calls them.',
    summary:
      'Client side of the Model Context Protocol connecting to local (stdio) or remote (HTTP) MCP servers.',
  },
  {
    term: 'resources and prompts',
    role: 'concept',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'Two extra things an MCP server can share besides clickable tools: read-only data/files (`resources`) and reusable prompt templates (`prompts`).',
    summary:
      'Non-tool MCP primitives enabling structured read-only context and reusable workflows.',
  },
  {
    term: 'stdio',
    aliases: ['local subprocess'],
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'Standard Input/Output — a local communication pipe where one program launches another program on the SAME computer and exchanges text directly (no network needed).',
    example: 'Claude Code starts `npx @modelcontextprotocol/server-filesystem` locally over stdio.',
    summary:
      'Local subprocess MCP transport for single-machine tools with no remote server required.',
  },
  {
    term: 'Streamable HTTP',
    role: 'mechanism',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A network transport that connects an MCP client over HTTPS to a remotely hosted MCP server so an entire team can share one central server.',
    example: 'Connecting Claude Code to `https://mcp.company.internal/github` with OAuth login.',
    summary:
      'Remote network MCP transport for shared team or organization-wide hosted servers.',
  },
  {
    term: 'transport and scope',
    aliases: ['local scope', 'project scope', 'user scope'],
    role: 'rule',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'Two independent config choices: **transport** = HOW you talk to a server (local stdio vs remote HTTP); **scope** = WHO shares that config (just you vs whole repo vs company).',
    summary:
      'Independent MCP setup axes with linked security and sharing consequences.',
  },
  {
    term: 'secret hygiene',
    aliases: ['scoped secrets', 'secret rotation'],
    role: 'risk',
    tier: 'core',
    category: 'Security & Guardrails',
    simpleEnglish:
      'Good security habits for passwords and API keys: never store them in code/Git, give each key minimal access, and replace (rotate) them regularly.',
    example: 'Using `"${GITHUB_TOKEN}"` in `.mcp.json` instead of pasting `ghp_12345...` directly.',
    summary:
      'Separating credentials from config files via environment variables or secret managers with rotation.',
  },
  {
    term: 'environment variable',
    aliases: ['environment variables'],
    role: 'mechanism',
    tier: 'core',
    category: 'Security & Guardrails',
    simpleEnglish:
      'A named setting stored by your operating system outside your code files — commonly used to pass secrets, API keys, or folder paths safely.',
    example: '`export ANTHROPIC_API_KEY="sk-..."` in your shell instead of writing the key inside `app.py`.',
    summary:
      'Standard runtime injection mechanism keeping credentials out of committed config files.',
  },
  {
    term: 'OAuth',
    role: 'mechanism',
    tier: 'core',
    category: 'Enterprise & IP',
    simpleEnglish:
      'An open login standard ("Sign in with Google/GitHub") that grants an app a limited, revocable access token without ever handing over your password.',
    example: 'Signing into a remote GitHub MCP server with OAuth so actions run under your own user identity.',
    summary:
      'Delegated user authentication standard preferred for SaaS and cloud integrations.',
  },
  {
    term: 'user identity',
    role: 'concept',
    tier: 'core',
    category: 'Enterprise & IP',
    simpleEnglish:
      'Authenticating as the specific human using the app so audit logs record WHO did what and the AI inherits only that person’s permissions.',
    summary:
      'Per-user OAuth/SSO identity model required for interactive SaaS and regulated auditability.',
  },
  {
    term: 'service identity',
    role: 'concept',
    tier: 'core',
    category: 'Enterprise & IP',
    simpleEnglish:
      'A dedicated machine/bot account (like an IAM role or service account) used when automated backend jobs talk to internal APIs with no human logged in.',
    summary:
      'Non-human workload identity scoped with least privilege for internal backend or CI automation.',
  },
  {
    term: 'code modernization',
    aliases: ['legacy modernization'],
    role: 'concept',
    tier: 'core',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'Updating older software (old frameworks, languages, or tangled code) to modern, maintainable standards safely without breaking current behavior.',
    summary:
      'Applying explore-plan-code, hooks, tests, and human review gates to refactor legacy systems safely.',
  },
  {
    term: 'deterministic',
    aliases: ['deterministically', 'enforced control', 'enforcement, not convention'],
    role: 'rule',
    tier: 'core',
    category: 'Security & Guardrails',
    simpleEnglish:
      '100% predictable and guaranteed every single time — like a math formula or locked door, never relying on luck or hoping an AI remembers a prompt.',
    example: 'A `PreToolUse` hook blocking `.env` reads is deterministic; writing "please don’t read .env" in a prompt is not.',
    summary:
      'Hard code-enforced guarantees (hooks, deny rules, sandboxes) vs probabilistic prompt instructions.',
  },

  // Deep M3 DevOps, Config, Auth & CLI Terms
  {
    term: 'mcp_toolset',
    role: 'mechanism',
    tier: 'deep',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A config block that attaches a whole group of tools from a connected MCP server at once, letting you filter which specific tools are allowed.',
    summary:
      'API/SDK configuration attaching filtered MCP server tools directly to a request.',
  },
  {
    term: 'setting_sources',
    role: 'mechanism',
    tier: 'deep',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'An option in the Claude Agent SDK specifying which settings scopes (`project`, `user`, `local`) should be loaded when running programmatically.',
    summary:
      'SDK config controlling whether CLAUDE.md and settings files load in headless runs.',
  },
  {
    term: '.env.production',
    aliases: ['.env'],
    role: 'risk',
    tier: 'deep',
    category: 'Security & Guardrails',
    simpleEnglish:
      'A hidden text file holding live secrets (database passwords, Stripe keys, API keys) — must NEVER be committed to Git or read by untrusted tools.',
    example: 'Add `"Read(.env.production)"` to `permissions.deny` so Claude cannot accidentally leak secrets into context.',
    summary:
      'Secrets file requiring explicit Read/Edit deny rules and `.gitignore` protection.',
  },
  {
    term: 'terminal',
    role: 'mechanism',
    tier: 'deep',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'The text console window (like macOS Terminal or VS Code Terminal) where developers type shell commands, run tests, and interact with CLI tools.',
    summary:
      'Interactive command window where Claude Code executes Bash commands subject to permission rules.',
  },
  {
    term: 'shell command',
    aliases: ['shell commands', 'shell script'],
    role: 'mechanism',
    tier: 'deep',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A text instruction executed directly by your operating system’s command processor (like `ls`, `git status`, `npm test`, or `rm`).',
    summary:
      'OS command executed via the Bash tool, governed by allow/deny rules and permission modes.',
  },
  {
    term: 'filesystem',
    role: 'concept',
    tier: 'deep',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'The tree of folders and files stored on a computer’s drive (like `/Users/MAC/Documents/...`).',
    summary:
      'Host directory tree accessed by Read/Write/Edit tools and constrained by deny rules or OS sandboxes.',
  },
  {
    term: 'permissions',
    role: 'rule',
    tier: 'deep',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'Access rules defining who (or which AI tool) is allowed to read, edit, run, or delete specific resources.',
    summary:
      'Allow/deny rules and permission modes governing tool execution across Claude Code and the Agent SDK.',
  },
  {
    term: 'transport',
    role: 'mechanism',
    tier: 'deep',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'The underlying communication channel that carries messages between two programs (for example, local pipes `stdio` vs network `HTTP`).',
    summary:
      'Wire channel (stdio or Streamable HTTP) carrying JSON-RPC messages between MCP client and server.',
  },
  {
    term: 'codebase',
    aliases: ['repository', 'repositories', 'repo'],
    role: 'concept',
    tier: 'deep',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'The complete collection of source code files, configs, tests, and Git history that make up a software project.',
    summary:
      'Version-controlled project folder where CLAUDE.md, `.claude/rules/`, and tests live alongside code.',
  },
  {
    term: 'pull request',
    role: 'mechanism',
    tier: 'deep',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A formal request on GitHub/GitLab asking teammates or project maintainers to review your proposed code changes before merging them into the main branch.',
    summary:
      'Code review unit requiring focused scope, passing tests, and verified rights for maintainer acceptance.',
  },
  {
    term: 'commit',
    role: 'mechanism',
    tier: 'deep',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A saved checkpoint snapshot of your file changes recorded in Git history with a message explaining why you made the change.',
    example: '`git commit -m "Fix retry backoff on HTTP 429"`',
    summary:
      'Atomic Git history record enabling safe tracking, review, and rollback.',
  },
  {
    term: 'PR',
    aliases: ['PRs'],
    role: 'mechanism',
    tier: 'deep',
    caseSensitive: true,
    category: 'Claude Code & MCP',
    simpleEnglish:
      'Short for Pull Request — a bundle of proposed code changes opened for review and automated testing before merging.',
    summary:
      'Code review artifact requiring focused scope, passing tests, and verified rights.',
  },
  {
    term: 'CI',
    aliases: ['CI/CD'],
    role: 'mechanism',
    tier: 'deep',
    caseSensitive: true,
    category: 'Evals & Testing',
    simpleEnglish:
      'Continuous Integration / Continuous Delivery — an automated build server (like GitHub Actions) that runs tests and checks every time code is pushed.',
    example: 'Running `npm test` and your eval suite automatically on every pull request.',
    summary:
      'Automated pipeline running unit tests, eval gates, and headless Claude checks.',
  },
  {
    term: 'credential',
    aliases: ['credentials', 'secret', 'secrets'],
    role: 'risk',
    tier: 'deep',
    category: 'Security & Guardrails',
    simpleEnglish:
      'Any private key, password, API token, or certificate that proves identity and unlocks access to a system.',
    summary:
      'Authentication material requiring least-privilege scoping, environment injection, and rotation.',
  },
  {
    term: 'IAM',
    role: 'mechanism',
    tier: 'deep',
    caseSensitive: true,
    category: 'Enterprise & IP',
    simpleEnglish:
      'Identity and Access Management — a cloud security system (like AWS IAM) that controls which users or services are allowed to touch which cloud resources.',
    example: 'Granting a Lambda function an IAM role to call Amazon Bedrock without any hardcoded API key.',
    summary:
      'Cloud-native identity and permission system authenticating Bedrock and Vertex workloads securely.',
  },
  {
    term: 'ARN',
    role: 'mechanism',
    tier: 'deep',
    caseSensitive: true,
    category: 'Enterprise & IP',
    simpleEnglish:
      'Amazon Resource Name — a globally unique address string AWS gives to every single cloud resource (like a specific role, bucket, or Bedrock model).',
    example: '`arn:aws:bedrock:eu-central-1::foundation-model/anthropic.claude-sonnet-4-6`',
    summary:
      'Unique AWS identifier used in IAM policies and Bedrock deployment configs.',
  },
  {
    term: 'SSO',
    role: 'mechanism',
    tier: 'deep',
    caseSensitive: true,
    category: 'Enterprise & IP',
    simpleEnglish:
      'Single Sign-On — signing in once with your company account (like Okta or Google Workspace) to access all approved work tools safely.',
    summary:
      'Centralized enterprise login (SAML/OIDC) required for user-level access control and auditing.',
  },
  {
    term: 'staging',
    role: 'concept',
    tier: 'deep',
    category: 'Evals & Testing',
    simpleEnglish:
      'A private dress-rehearsal copy of your production environment where you test real behavior safely before releasing to actual customers.',
    example: 'Testing an OAuth flow in staging before pushing it live to production.',
    summary:
      'Pre-production environment used to verify OAuth, permissions, and evals prior to rollout.',
  },
  {
    term: 'dependency',
    aliases: ['dependencies'],
    role: 'concept',
    tier: 'deep',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'Any external code package, library, or service your project needs installed in order to run.',
    example: '`react`, `vite`, and `@anthropic-ai/sdk` listed in `package.json` are dependencies.',
    summary:
      'External packages or runtimes that must be documented in environment assumptions for reuse.',
  },
  {
    term: 'migration',
    role: 'concept',
    tier: 'deep',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'The planned process of moving data, code, or apps from an older version or platform to a newer one without disrupting users.',
    example: 'Migrating a service from a deprecated model snapshot to a newer pinned model ID after evals pass.',
    summary:
      'Structured upgrade gated by holdout evals and rollback targets.',
  },
  {
    term: 'headless',
    role: 'mechanism',
    tier: 'deep',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'Running software automatically in the background with NO screen or human clicking buttons (driven entirely by scripts or APIs).',
    example: 'Running Claude Code inside a nightly GitHub Actions CI workflow with `dontAsk` mode.',
    summary:
      'Non-interactive execution mode requiring explicit allow/deny rules since no human can answer prompts.',
  },
  {
    term: 'interactive',
    role: 'mechanism',
    tier: 'deep',
    category: 'Claude Code & MCP',
    simpleEnglish:
      'A live session where a human sits at the screen typing prompts, reading streamed replies, and approving actions in real time.',
    summary:
      'Human-present session mode suited for streaming UIs and interactive permission gates.',
  },
];
