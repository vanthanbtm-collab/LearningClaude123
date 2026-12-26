import { AGENTS_AND_TOOLS_KEYWORDS } from './agents-and-tools';
import { CLAUDE_CODE_MCP_KEYWORDS } from './claude-code-mcp';
import { FOUNDATIONS_KEYWORDS } from './foundations';
import { PRODUCTION_SECURITY_ENTERPRISE_KEYWORDS } from './production-security-enterprise';
import type { KeywordDefinition } from './types';

export { GLOSSARY_SIMPLE_ENGLISH } from './glossary-plain-english';
export * from './types';

export const ALL_CURATED_KEYWORDS: KeywordDefinition[] = [
  ...FOUNDATIONS_KEYWORDS,
  ...AGENTS_AND_TOOLS_KEYWORDS,
  ...CLAUDE_CODE_MCP_KEYWORDS,
  ...PRODUCTION_SECURITY_ENTERPRISE_KEYWORDS,
];
