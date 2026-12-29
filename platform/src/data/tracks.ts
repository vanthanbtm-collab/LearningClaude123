export interface CertificationTrack {
  id: string;
  code: string;
  name: string;
  shortName: string;
  status: 'active' | 'coming-soon';
  tagline: string;
  examSpec?: string;
  moduleCount: number;
  accentColor: string;
}

/**
 * Multi-exam track registry powering Claude Cert Mastery.
 * Track 1 (CCDV-F) is active today; Tracks 2–5 reserve clean slots for future Claude certifications.
 */
export const CERTIFICATION_TRACKS: CertificationTrack[] = [
  {
    id: 'ccdv-f',
    code: 'CCDV-F',
    name: 'Claude Certified Developer — Foundations',
    shortName: 'Developer Foundations',
    status: 'active',
    tagline: 'Messages API, Tool Use, Prompt & Context Engineering, Claude Code, MCP, Evals, Security & Enterprise Deployment.',
    examSpec: '53 Items · 120 min · 720/1000 Pass',
    moduleCount: 5,
    accentColor: 'terracotta',
  },
  {
    id: 'ccaa',
    code: 'CCAA',
    name: 'Claude Agentic Architecture & Multi-Agent Systems',
    shortName: 'Agentic Architecture',
    status: 'coming-soon',
    tagline: 'Orchestrator-worker systems, Claude Agent SDK, Managed Agents, durable state, and long-horizon verification.',
    moduleCount: 5,
    accentColor: 'sky',
  },
  {
    id: 'cccode',
    code: 'CC-CODE',
    name: 'Claude Code & Enterprise DevOps Automation',
    shortName: 'Claude Code & CI/CD',
    status: 'coming-soon',
    tagline: 'Headless CI pipelines, custom plugins, skills portability, enterprise managed policies, and legacy modernization.',
    moduleCount: 4,
    accentColor: 'sage',
  },
  {
    id: 'ccsec',
    code: 'CC-SEC',
    name: 'Claude Security, Governance & Regulated Cloud',
    shortName: 'Security & Compliance',
    status: 'coming-soon',
    tagline: 'Prompt-injection defense, OS sandboxing, Bedrock/Vertex/Foundry residency, HIPAA BAA, ZDR & audit trails.',
    moduleCount: 4,
    accentColor: 'amber',
  },
  {
    id: 'cceval',
    code: 'CC-EVAL',
    name: 'Production Evals, Observability & Cost Engineering',
    shortName: 'Evals & Optimization',
    status: 'coming-soon',
    tagline: 'Calibrated LLM judges, holdout regression harnesses, distributed tracing, prompt caching & batch economics.',
    moduleCount: 4,
    accentColor: 'violet',
  },
];

export const ACTIVE_TRACK = CERTIFICATION_TRACKS[0];
