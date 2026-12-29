export type TrackAccent = 'terracotta' | 'sky' | 'sage' | 'violet' | 'amber';

export interface CertificationTrack {
  id: string;
  code: string;
  name: string;
  shortName: string;
  level: string;
  targetAudience: string;
  status: 'active' | 'coming-soon';
  tagline: string;
  examSpec: string;
  moduleCount: number;
  accentColor: TrackAccent;
  plannedDomains: string[];
}

/**
 * Multi-exam certification registry powering Claude Cert Mastery.
 * Add any new Claude certification track here and plug its content bundle into `track-registry.ts`.
 */
export const CERTIFICATION_TRACKS: CertificationTrack[] = [
  {
    id: 'ccdv-f',
    code: 'CCDV-F',
    name: 'Claude Certified Developer — Foundations',
    shortName: 'Developer Foundations',
    level: 'Foundations · Developer',
    targetAudience: 'Application engineers building with Messages API, Tool Use, Claude Code, MCP & Evals',
    status: 'active',
    tagline:
      'Messages API, Tool Use, Prompt & Context Engineering, Claude Code, MCP, Evals, Security & Enterprise Deployment.',
    examSpec: '53 Items · 120 min · 720/1000 Pass',
    moduleCount: 5,
    accentColor: 'terracotta',
    plannedDomains: [
      'MSO Foundations & API Substrate',
      'Prompting, Agents & Tool-Use',
      'Claude Code, MCP & Integration',
      'Evals, Security & Production Ops',
      'Accelerators, Cloud & IP',
    ],
  },
  {
    id: 'cca',
    code: 'CCA',
    name: 'Claude Certified Architect',
    shortName: 'Architect',
    level: 'Architect · Systems Design',
    targetAudience: 'Solutions & AI architects designing multi-agent, high-scale enterprise Claude platforms',
    status: 'coming-soon',
    tagline:
      'Orchestrator-worker systems, Claude Agent SDK, multi-region cloud residency, cost-latency architecture & fault tolerance.',
    examSpec: 'Planned · Multi-Agent & Enterprise Systems',
    moduleCount: 5,
    accentColor: 'sky',
    plannedDomains: [
      'Agentic System Architecture',
      'Orchestrator-Worker Patterns',
      'Enterprise Cloud & Residency',
      'Scale, Caching & Cost Systems',
      'Production Resilience & SLAs',
    ],
  },
  {
    id: 'ccf',
    code: 'CCF',
    name: 'Claude Foundations',
    shortName: 'Foundations',
    level: 'Foundations · Core Fluency',
    targetAudience: 'Builders, analysts, and technical teams mastering Claude mental models & reliable prompting',
    status: 'coming-soon',
    tagline:
      'LLM behavior & token mechanics, structured XML prompting, context hygiene, Artifacts & safe AI workflows.',
    examSpec: 'Planned · Core Prompting & AI Fluency',
    moduleCount: 4,
    accentColor: 'sage',
    plannedDomains: [
      'LLM Mental Models & Sampling',
      'Structured Prompting & XML',
      'Context Hygiene & Grounding',
      'Responsible & Safe AI Use',
    ],
  },
  {
    id: 'ccp',
    code: 'CCP',
    name: 'Claude Professional',
    shortName: 'Professional',
    level: 'Professional · Engineering Ops',
    targetAudience: 'Senior developers automating CI/CD, custom MCP servers, calibrated evals & team plugins',
    status: 'coming-soon',
    tagline:
      'Advanced Claude Code workflows, custom MCP integrations, deterministic hooks, CI/CD pipelines & calibrated evals.',
    examSpec: 'Planned · Claude Code, MCP & Production Evals',
    moduleCount: 5,
    accentColor: 'violet',
    plannedDomains: [
      'Claude Code Mastery & Rules',
      'Custom MCP Server Engineering',
      'Deterministic Hooks & CI/CD',
      'Calibrated Production Evals',
      'Team Plugins & Governance',
    ],
  },
];

export const ACTIVE_TRACK = CERTIFICATION_TRACKS[0];
