import type { CourseModule, CourseScreen, ReferenceTableEntry } from '../types/curriculum';

export type MindMapTone = 'terracotta' | 'sage' | 'sky' | 'amber' | 'rose' | 'violet';

export interface MindMapLeaf {
  label?: string;
  text: string;
  tone?: 'default' | 'warn' | 'rule' | 'code';
}

export interface MindMapBranch {
  id: string;
  title: string;
  subtitle?: string;
  tone: MindMapTone;
  badge?: string;
  leaves: MindMapLeaf[];
  children?: MindMapBranch[];
}

export interface StructuredMindMap {
  id: string;
  title: string;
  subtitle: string;
  moduleId: string;
  screenId: string;
  topicCluster: string;
  kind: 'table' | 'section';
  branches: MindMapBranch[];
}

const BRANCH_TONES: MindMapTone[] = ['terracotta', 'sky', 'sage', 'amber', 'violet', 'rose'];
const TRAP_HEADER_RE = /trap|mistake|failure|anti-pattern|watch-out|cannot catch|blocker|tempting|unreliable|what you lose/i;

function truncate(text: string, maxLen = 220): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

/**
 * Builds a structured Mind Map directly from any Decision Table:
 * Root = Table Title -> Branches = Each Row (+ Exam Rule + Code Pattern) -> Leaves = Column Details.
 */
export function buildTableMindMap(table: ReferenceTableEntry): StructuredMindMap {
  const branches: MindMapBranch[] = table.rows.map((row, rIdx) => {
    const rowTitle = (row[0] ?? '').trim() || `Row ${rIdx + 1}`;
    const leaves: MindMapLeaf[] = [];

    for (let c = 1; c < table.headers.length; c++) {
      const val = (row[c] ?? '').trim();
      if (!val) continue;
      const header = (table.headers[c] ?? '').trim();
      const isTrap = TRAP_HEADER_RE.test(header);
      leaves.push({
        label: header || undefined,
        text: val,
        tone: isTrap ? 'warn' : 'default',
      });
    }

    return {
      id: `${table.id}-br-${rIdx}`,
      title: rowTitle,
      subtitle: table.headers[0] || undefined,
      tone: BRANCH_TONES[rIdx % BRANCH_TONES.length],
      leaves,
    };
  });

  if (table.examTip) {
    branches.push({
      id: `${table.id}-exam-rule`,
      title: 'Exam Rule & Core Takeaway',
      tone: 'amber',
      badge: 'MUST KNOW',
      leaves: [{ text: table.examTip, tone: 'rule' }],
    });
  }

  if (table.codeExample) {
    branches.push({
      id: `${table.id}-code`,
      title: `Code Pattern: ${table.codeExample.filename || table.codeExample.language}`,
      tone: 'violet',
      badge: table.codeExample.language.toUpperCase(),
      leaves: [
        {
          label: table.codeExample.title,
          text: table.codeExample.caption || 'Copyable production snippet available in the Code Example drawer.',
          tone: 'code',
        },
      ],
    });
  }

  return {
    id: `mm-tbl-${table.id}`,
    title: table.title,
    subtitle: `${table.moduleId.toUpperCase()} · ${table.topicCluster} (${table.rows.length} rows × ${table.headers.length} columns)`,
    moduleId: table.moduleId,
    screenId: table.screenId,
    topicCluster: table.topicCluster,
    kind: 'table',
    branches,
  };
}

/**
 * Builds Detailed Interactive Mind Maps for EVERY Big Section (topic cluster containing teaching/watch-out screens)
 * across all 5 modules (29 rich multi-level section mind maps).
 */
export function buildSectionMindMaps(
  modules: CourseModule[],
  tables: ReferenceTableEntry[]
): StructuredMindMap[] {
  const results: StructuredMindMap[] = [];

  for (const mod of modules) {
    const modTables = tables.filter((t) => t.moduleId === mod.id);

    for (const cluster of mod.clusters) {
      const clusterScreens = cluster.screenIds
        .map((id) => mod.screens.find((s) => s.id === id))
        .filter((s): s is CourseScreen => Boolean(s));

      const teachingScreens = clusterScreens.filter((s) => s.kind === 'teaching');
      const watchOutScreens = clusterScreens.filter((s) => s.kind === 'watch-out');
      const checkpointScreens = clusterScreens.filter(
        (s) => s.kind === 'checkpoint' || s.kind === 'exercise'
      );

      // Include every "big section" (any topic cluster with teaching or watch-out lessons)
      if (teachingScreens.length === 0 && watchOutScreens.length === 0) continue;

      const screenIdSet = new Set(clusterScreens.map((s) => s.id));
      const clusterLower = cluster.title.toLowerCase();

      // Match all curated cheat-sheets & course tables belonging to this big section
      const sectionTables = modTables.filter(
        (t) => screenIdSet.has(t.screenId) || t.topicCluster.toLowerCase() === clusterLower
      );
      // Prioritize curated supplemental cheat-sheets first, then course tables
      const sortedTables = [...sectionTables].sort((a, b) =>
        Boolean(a.isSupplemental) === Boolean(b.isSupplemental) ? 0 : a.isSupplemental ? -1 : 1
      );

      const branches: MindMapBranch[] = [];

      // 1) Detailed Decision Matrix branches (every row becomes a detailed child sub-branch!)
      sortedTables.forEach((tbl, tIdx) => {
        const rowChildren: MindMapBranch[] = tbl.rows.map((row, rIdx) => {
          const leaves: MindMapLeaf[] = [];
          for (let c = 1; c < tbl.headers.length; c++) {
            const val = (row[c] ?? '').trim();
            if (!val) continue;
            const hdr = (tbl.headers[c] ?? '').trim();
            leaves.push({
              label: hdr || undefined,
              text: truncate(val, 200),
              tone: TRAP_HEADER_RE.test(hdr) ? 'warn' : 'default',
            });
          }
          return {
            id: `sec-${cluster.id}-${tbl.id}-r${rIdx}`,
            title: (row[0] ?? '').trim() || `Option ${rIdx + 1}`,
            tone: BRANCH_TONES[(tIdx + rIdx) % BRANCH_TONES.length],
            leaves,
          };
        });

        const topLeaves: MindMapLeaf[] = [];
        if (tbl.examTip) {
          topLeaves.push({ label: 'Exam Rule', text: tbl.examTip, tone: 'rule' });
        }
        if (tbl.codeExample) {
          topLeaves.push({
            label: `Code (${tbl.codeExample.filename || tbl.codeExample.language})`,
            text: tbl.codeExample.title,
            tone: 'code',
          });
        }

        branches.push({
          id: `sec-${cluster.id}-tbl-${tbl.id}`,
          title: tbl.title,
          tone: tbl.isSupplemental ? 'terracotta' : 'sage',
          badge: tbl.isSupplemental ? 'DECISION MATRIX' : 'TABLE',
          leaves: topLeaves,
          children: rowChildren,
        });
      });

      // 2) Exam Traps & Applied Scenarios branch (synthesizes Watch-Outs & scenario traps in this section)
      const sectionTraps: MindMapLeaf[] = [];
      for (const tbl of sortedTables) {
        for (const sc of (tbl.scenarios ?? []).slice(0, 2)) {
          if (sc.examTrap) {
            sectionTraps.push({
              label: sc.title,
              text: truncate(sc.examTrap, 200),
              tone: 'warn',
            });
          }
        }
      }
      if (watchOutScreens.length > 0 || sectionTraps.length > 0) {
        const watchTitle =
          watchOutScreens.length > 0
            ? `Watch-Out & Exam Traps · ${watchOutScreens[0].title}`
            : `Common Exam Traps · ${cluster.title}`;
        branches.push({
          id: `sec-${cluster.id}-watch-traps`,
          title: watchTitle,
          tone: 'rose',
          badge: 'EXAM TRAPS',
          leaves: sectionTraps.slice(0, 6),
        });
      }

      // 3) Checkpoints & Practice Labs branch
      const relatedLabIds = Array.from(
        new Set(clusterScreens.flatMap((s) => s.relatedLabIds ?? []))
      );
      if (checkpointScreens.length > 0 || relatedLabIds.length > 0) {
        const practiceLeaves: MindMapLeaf[] = [
          ...checkpointScreens.map((cp) => ({
            label: `Checkpoint ${cp.code}`,
            text: cp.title,
            tone: 'default' as const,
          })),
          ...(relatedLabIds.length > 0
            ? [
                {
                  label: 'Claude Code Studio Labs',
                  text: relatedLabIds.map((id) => id.toUpperCase()).join(' · '),
                  tone: 'code' as const,
                },
              ]
            : []),
        ];
        branches.push({
          id: `sec-${cluster.id}-practice`,
          title: 'Verification, Checkpoints & Hands-On Labs',
          tone: 'violet',
          badge: 'PRACTICE',
          leaves: practiceLeaves,
        });
      }

      const totalMinutes = clusterScreens.reduce((sum, s) => sum + s.durationMin, 0);
      const firstScreen = teachingScreens[0] ?? clusterScreens[0];

      results.push({
        id: `mm-sec-${mod.id}-${cluster.id}`,
        title: `${mod.shortLabel} · ${cluster.title}`,
        subtitle: `${clusterScreens.length} screens · ${totalMinutes} min · ${sortedTables.length} decision table${sortedTables.length === 1 ? '' : 's'}${watchOutScreens.length > 0 ? ` · ${watchOutScreens.length} Watch-Out` : ''}`,
        moduleId: mod.id,
        screenId: firstScreen.id,
        topicCluster: cluster.title,
        kind: 'section',
        branches,
      });
    }
  }

  return results;
}

/**
 * Exports any StructuredMindMap as an indented Markdown outline (compatible with XMind, Obsidian, Markmap).
 */
export function exportMindMapToMarkdown(mm: StructuredMindMap): string {
  const lines: string[] = [`# ${mm.title}`, `> ${mm.subtitle}`, ''];

  const renderBranch = (br: MindMapBranch, depth: number) => {
    const indent = '  '.repeat(depth);
    lines.push(`${indent}- **${br.title}**${br.badge ? ` _[${br.badge}]_` : ''}`);
    for (const leaf of br.leaves) {
      const prefix = leaf.label ? `**${leaf.label}**: ` : '';
      lines.push(`${indent}  - ${prefix}${leaf.text}`);
    }
    if (br.children) {
      for (const child of br.children) {
        renderBranch(child, depth + 1);
      }
    }
  };

  for (const br of mm.branches) {
    renderBranch(br, 0);
  }
  return lines.join('\n');
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const SVG_TONE_COLORS: Record<MindMapTone, { stroke: string; fill: string; text: string }> = {
  terracotta: { stroke: '#D97757', fill: '#FDF1EC', text: '#9A3F24' },
  sky: { stroke: '#2563EB', fill: '#EFF6FF', text: '#1E40AF' },
  sage: { stroke: '#2F7D57', fill: '#ECFDF5', text: '#1F5C3F' },
  amber: { stroke: '#D97706', fill: '#FFFBEB', text: '#92400E' },
  rose: { stroke: '#E11D48', fill: '#FFF1F2', text: '#9F1239' },
  violet: { stroke: '#7C3AED', fill: '#F5F3FF', text: '#5B21B6' },
};

/**
 * Generates a clean vector SVG mind-map diagram with curved Bezier branches for offline download.
 */
export function exportMindMapToSvg(mm: StructuredMindMap): string {
  interface RowItem {
    branch: MindMapBranch;
    subLines: string[];
  }

  const items: RowItem[] = mm.branches.map((br) => {
    const subLines: string[] = [];
    for (const lf of br.leaves.slice(0, 3)) {
      subLines.push(truncate(lf.label ? `${lf.label}: ${lf.text}` : lf.text, 78));
    }
    if (br.children && br.children.length > 0) {
      for (const ch of br.children.slice(0, 5)) {
        const firstLeaf = ch.leaves[0] ? ` — ${ch.leaves[0].text}` : '';
        subLines.push(truncate(`${ch.title}${firstLeaf}`, 78));
      }
    }
    return { branch: br, subLines };
  });

  const width = 1280;
  const rootX = 36;
  const rootW = 280;
  const branchX = 390;
  const branchW = 310;
  const leafX = 760;
  const leafW = 485;

  let curY = 48;
  const positioned = items.map((item) => {
    const subCount = Math.max(1, item.subLines.length);
    const blockH = Math.max(54, subCount * 26 + 22);
    const centerY = curY + blockH / 2;
    const startY = curY;
    curY += blockH + 18;
    return { ...item, startY, blockH, centerY };
  });

  const totalHeight = Math.max(320, curY + 36);
  const rootCenterY = totalHeight / 2;
  const rootH = 92;
  const rootTop = rootCenterY - rootH / 2;

  const svgParts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${totalHeight}" viewBox="0 0 ${width} ${totalHeight}" font-family="system-ui, -apple-system, Segoe UI, sans-serif">`,
    `<rect width="100%" height="100%" fill="#FAF9F5"/>`,
    `<rect x="${rootX}" y="${rootTop}" width="${rootW}" height="${rootH}" rx="16" fill="#18181B" stroke="#D97757" stroke-width="2.5"/>`,
    `<text x="${rootX + 18}" y="${rootTop + 34}" fill="#F29D80" font-size="11" font-weight="700" letter-spacing="0.06em">${escapeXml(mm.moduleId.toUpperCase() + ' · ' + mm.topicCluster.toUpperCase())}</text>`,
    `<text x="${rootX + 18}" y="${rootTop + 58}" fill="#FAF9F5" font-size="15" font-weight="700">${escapeXml(truncate(mm.title, 34))}</text>`,
    `<text x="${rootX + 18}" y="${rootTop + 78}" fill="#A1A1AA" font-size="11">${escapeXml(truncate(mm.subtitle, 42))}</text>`,
  ];

  for (const p of positioned) {
    const pal = SVG_TONE_COLORS[p.branch.tone] ?? SVG_TONE_COLORS.terracotta;
    const brBoxH = 44;
    const brTop = p.centerY - brBoxH / 2;
    const midX1 = rootX + rootW + 38;

    // Curve Root -> Branch
    svgParts.push(
      `<path d="M ${rootX + rootW} ${rootCenterY} C ${midX1} ${rootCenterY}, ${branchX - 38} ${p.centerY}, ${branchX} ${p.centerY}" fill="none" stroke="${pal.stroke}" stroke-width="2.2" opacity="0.85"/>`
    );

    // Branch Node
    svgParts.push(
      `<rect x="${branchX}" y="${brTop}" width="${branchW}" height="${brBoxH}" rx="11" fill="${pal.fill}" stroke="${pal.stroke}" stroke-width="1.6"/>`
    );
    svgParts.push(
      `<text x="${branchX + 14}" y="${p.centerY + 4}" fill="${pal.text}" font-size="12.5" font-weight="700">${escapeXml(truncate(p.branch.title, 40))}</text>`
    );

    // Leaf Box
    const leafTop = p.startY + 4;
    const leafH = p.blockH - 8;
    const midX2 = branchX + branchW + 28;
    svgParts.push(
      `<path d="M ${branchX + branchW} ${p.centerY} C ${midX2} ${p.centerY}, ${leafX - 28} ${p.centerY}, ${leafX} ${p.centerY}" fill="none" stroke="${pal.stroke}" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.7"/>`
    );
    svgParts.push(
      `<rect x="${leafX}" y="${leafTop}" width="${leafW}" height="${leafH}" rx="10" fill="#FFFFFF" stroke="#E5E2D9" stroke-width="1.2"/>`
    );

    p.subLines.forEach((line, li) => {
      const ly = leafTop + 22 + li * 24;
      svgParts.push(
        `<text x="${leafX + 14}" y="${ly}" fill="#3F3F46" font-size="11.5">• ${escapeXml(line)}</text>`
      );
    });
  }

  svgParts.push('</svg>');
  return svgParts.join('\n');
}
