import type { CourseModule, CourseScreen, ReferenceTableEntry } from '../types/curriculum';

export type MindMapTone = 'terracotta' | 'sage' | 'sky' | 'amber' | 'rose' | 'violet';

export interface MindMapLeaf {
  /** Full column header for the detail inspector */
  label?: string;
  /** Short 1-word uppercase role badge shown inside the leaf pill (e.g. AUTH, AUDIT, TRAP, COST, WHEN, FIX) */
  tag?: string;
  /** Concise, complete keyword phrase displayed directly on the visual mind map (no abrupt mid-thought cutoffs) */
  keyword: string;
  /** Full explanation shown in the Inspector panel when the user clicks the node */
  text: string;
  tone?: 'default' | 'warn' | 'rule' | 'code';
}

export interface MindMapBranch {
  id: string;
  /** Concise, complete branch title displayed on the mind map */
  title: string;
  /** Full unshortened title for tooltip/inspector */
  fullTitle?: string;
  subtitle?: string;
  tone: MindMapTone;
  badge?: string;
  leaves: MindMapLeaf[];
  children?: MindMapBranch[];
}

export interface StructuredMindMap {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  moduleId: string;
  screenId: string;
  topicCluster: string;
  kind: 'table' | 'section';
  /** Core exam rule shown cleanly in the summary bar instead of cluttering branches */
  examRule?: string;
  /** Linked code pattern metadata shown cleanly in the summary bar */
  codePattern?: {
    title: string;
    filename?: string;
    caption?: string;
  };
  branches: MindMapBranch[];
}

const BRANCH_TONES: MindMapTone[] = ['terracotta', 'sky', 'sage', 'amber', 'violet', 'rose'];
const TRAP_HEADER_RE =
  /trap|mistake|failure|anti-pattern|watch-out|cannot catch|blocker|tempting|unreliable|what you lose|bug|misconfig|corruption|violated|where it breaks|why .* fail/i;

/** Maps any verbose table column header into a crisp 1-word mind-map tag. */
export function headerToRoleTag(header: string): string {
  const h = header.toLowerCase();
  if (TRAP_HEADER_RE.test(h)) return 'TRAP';
  if (/auth|secret|credential/.test(h)) return 'AUTH';
  if (/audit|govern|security|enforce|control|guard|trust|gate|block/.test(h)) return 'CONTROL';
  if (/cost|latency|speed|token|freshness/.test(h)) return 'COST';
  if (/when|fit|use case|scenario|workload|trigger|corpus/.test(h)) return 'WHEN';
  if (/fix|handler|action|practice|setup|choice|default|pinning/.test(h)) return 'FIX';
  if (/rule|trade-off|implication|meaning|why it matters|impact/.test(h)) return 'RULE';
  if (/file|path|git|packaging|channel|where/.test(h)) return 'SCOPE';
  if (/state|persist|artifact|doc|measure|verify|isolat/.test(h)) return 'VERIFY';
  if (/how|mechanism|behavior|pattern|syntax|transport|technique|load/.test(h)) return 'HOW';
  if (/example|media|field|question|role|class/.test(h)) return 'SPEC';
  return 'KEY';
}

const FILLER_PREFIX_RE =
  /^(always |never default to |prefer |use |choose |start with |reserve for |requires? |adds? |returns? |when |if |the |a |an |must |only |ensure |make sure |keep |place |put |run |set |check |verify |confirm |apply |move |switch |track |build |write |turn on |enable |leave |send |store |scope |mark )/i;

/**
 * Distills a verbose sentence or table cell into a crisp, COMPLETE, self-contained keyword phrase.
 * Avoids meaningless mid-sentence "..." cutoffs by prioritizing semantic clauses and clean phrasing.
 */
export function toKeywordPhrase(
  raw: string,
  maxChars = 50,
  opts?: { isTrap?: boolean; isBranchKey?: boolean }
): string {
  let cleaned = raw
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return '';

  // Cleanly compress verbose sibling prefixes in branch keys so sibling nodes stay distinct!
  if (opts?.isBranchKey) {
    cleaned = cleaned
      .replace(/^Remote service with\s+/i, 'Remote · ')
      .replace(/^Local service with\s+/i, 'Local · ')
      .replace(/^Enterprise\s+/i, 'Enterprise ')
      .replace(/\s*\([^)]*\/[^)]*\)\s*$/g, (m) => {
        // Keep short first term inside slash-parens like "(SaaS / Cloud)" -> "(SaaS)"
        const first = m.trim().slice(1, -1).split('/')[0].trim();
        return first.length <= 14 ? ` (${first})` : '';
      })
      .trim();
  }

  // For failure traps with "X, then Y..." (e.g. "Staging passes, then prod loops on redirect URI mismatch..."),
  // jump straight to the actual failure consequence Y instead of showing only the harmless setup X!
  if (opts?.isTrap) {
    const thenMatch = cleaned.match(/,\s*then\s+(.+)$/i);
    if (thenMatch && thenMatch[1].trim().length >= 12) {
      const consequence = thenMatch[1].trim();
      cleaned = consequence.charAt(0).toUpperCase() + consequence.slice(1);
    }
    // Compress "Treating X as Y instead of Z" -> "X ≠ Z"
    const treatingMatch = cleaned.match(/^Treating\s+(.+?)\s+as\s+.+?\s+instead of\s+(.+?)\.?$/i);
    if (treatingMatch) {
      const left = treatingMatch[1].trim();
      const right = treatingMatch[2].trim();
      const compact = `${left.charAt(0).toUpperCase() + left.slice(1)} ≠ ${right}`;
      if (compact.length <= maxChars + 6) cleaned = compact;
    }
  }

  // Compress numbered inline lists "1) A; 2) B; 3) C" -> concise "A → B → C"
  if (/^1\)\s/.test(cleaned) && cleaned.includes(';')) {
    const parts = cleaned
      .split(/\s*;\s*/)
      .map((p) => p.replace(/^\d+\)\s*/, '').trim())
      .map((p) => p.split(/\s*→\s*|\s*,\s*/)[0].trim())
      .map((p) => p.split(/\s+/).slice(0, 3).join(' '));
    const joined = parts.join(' → ');
    if (joined.length <= maxChars + 6) cleaned = joined;
  }

  // Strip trailing punctuation
  cleaned = cleaned.replace(/[.!]+$/, '').trim();
  if (cleaned.length <= maxChars) return cleaned;

  // Step 1: Take first complete clause before strong delimiters (; — – or sentence period)
  let chunk = cleaned.split(/\s*[;—–]\s*|\.\s+/)[0].trim();

  // Step 2: Strip long explanatory tail after "because", "so that", "which causes", etc.
  if (chunk.length > maxChars) {
    const sub = chunk
      .split(/\s+(?:because|so that|so it|so you|which causes|which makes|that makes|where the|while keeping|rather than)\s+/i)[0]
      .trim();
    if (sub.length >= 14) chunk = sub;
  }

  // Step 3: Strip verbose parenthetical remarks if still too long
  if (chunk.length > maxChars) {
    const noParen = chunk.replace(/\s*\([^)]{14,}\)/g, '').replace(/\s+/g, ' ').trim();
    if (noParen.length >= 12) chunk = noParen;
  }

  // Step 4: Split on comma ONLY if the first half is substantial (>= 18 chars)
  if (chunk.length > maxChars) {
    const commaPart = chunk.split(/\s*,\s*/)[0].trim();
    if (commaPart.length >= 18) chunk = commaPart;
  }

  // Step 5: Trim verbose leading verb filler (preserving NO / NEVER / DO NOT negations!)
  if (chunk.length > maxChars && !/^(no |never |do not |don't )/i.test(chunk)) {
    const stripped = chunk.replace(FILLER_PREFIX_RE, '').trim();
    if (stripped.length >= 12) {
      chunk = stripped.charAt(0).toUpperCase() + stripped.slice(1);
    }
  }

  // Step 6: Clean word-boundary trim (prefer keeping a clean complete phrase over cutting mid-word)
  if (chunk.length > maxChars) {
    const words = chunk.split(/\s+/);
    let out = '';
    for (const w of words) {
      const next = out ? `${out} ${w}` : w;
      if (next.length > maxChars - 1) break;
      out = next;
    }
    // Strip dangling prepositions/conjunctions and unclosed parentheses so phrases never break awkwardly
    let cleanedOut = (out || chunk.slice(0, maxChars - 1))
      .replace(/\s+(?:with|in|on|for|per|to|of|by|as|at|into|from|and|or|the|a|an)$/i, '')
      .replace(/[,:;·&\-–—→(]+$/, '')
      .trim();
    const openParens = (cleanedOut.match(/\(/g) || []).length;
    const closeParens = (cleanedOut.match(/\)/g) || []).length;
    if (openParens > closeParens) {
      const strippedParen = cleanedOut.replace(/\s*\([^)]*$/, '').trim();
      if (strippedParen.length >= 8) cleanedOut = strippedParen;
    }
    chunk = cleanedOut || out;
    if (chunk.length < cleaned.length && !chunk.endsWith('…')) {
      chunk = `${chunk}…`;
    }
  }

  return chunk.replace(/[.!]+$/, '').trim();
}

function shortenTitle(title: string, maxChars = 40): string {
  const clean = title
    .replace(/\s+Decision Matrix$/i, '')
    .replace(/\s+Matrix$/i, '')
    .replace(/^CCDV-F\s+/i, '')
    .replace(/\s*—\s*Best Answer vs\. Tempting Trap$/i, ' Traps')
    .replace(/\s+/g, ' ')
    .trim();
  return toKeywordPhrase(clean, maxChars);
}

/**
 * Extracts crisp, role-tagged keyword leaves from a table row, keeping max 4 punchy keywords per branch
 * while preserving the full text in `leaf.text` for click-to-inspect.
 */
function buildRowKeywordLeaves(headers: string[], row: string[]): MindMapLeaf[] {
  const leaves: MindMapLeaf[] = [];
  const seen = new Set<string>();

  for (let c = 1; c < headers.length; c++) {
    const val = (row[c] ?? '').trim();
    if (!val) continue;
    const header = (headers[c] ?? '').trim();
    const isTrap = TRAP_HEADER_RE.test(header);
    const tag = headerToRoleTag(header);
    const kw = toKeywordPhrase(val, 52, { isTrap });
    const norm = kw.toLowerCase();
    if (!kw || seen.has(norm)) continue;
    seen.add(norm);
    leaves.push({
      label: header || undefined,
      tag,
      keyword: kw,
      text: val,
      tone: isTrap ? 'warn' : 'default',
    });
  }

  return leaves.slice(0, 4);
}

/**
 * Builds a clean, semantically pure Mind Map from any Decision Table:
 * Root = Short Table Title -> Branches = Table Rows ONLY -> Leaves = Role-Tagged Complete Keywords.
 * Exam Rule & Code Pattern are kept in structured summary metadata so they never masquerade as rows.
 */
export function buildTableMindMap(table: ReferenceTableEntry): StructuredMindMap {
  const branches: MindMapBranch[] = table.rows.map((row, rIdx) => {
    const rawKey = (row[0] ?? '').trim() || `Row ${rIdx + 1}`;
    return {
      id: `${table.id}-br-${rIdx}`,
      title: toKeywordPhrase(rawKey, 36, { isBranchKey: true }),
      fullTitle: rawKey,
      subtitle: table.headers[0] || undefined,
      tone: BRANCH_TONES[rIdx % BRANCH_TONES.length],
      leaves: buildRowKeywordLeaves(table.headers, row),
    };
  });

  return {
    id: `mm-tbl-${table.id}`,
    title: table.title,
    shortTitle: shortenTitle(table.title, 38),
    subtitle: `${table.moduleId.toUpperCase()} · ${table.topicCluster}`,
    moduleId: table.moduleId,
    screenId: table.screenId,
    topicCluster: table.topicCluster,
    kind: 'table',
    examRule: table.examTip || undefined,
    codePattern: table.codeExample
      ? {
          title: table.codeExample.title,
          filename: table.codeExample.filename || table.codeExample.language.toUpperCase(),
          caption: table.codeExample.caption,
        }
      : undefined,
    branches,
  };
}

/**
 * Builds Keyword-First Interactive Mind Maps for all 29 Big Sections across M1–M5:
 * Root = Section Name -> Main Branches = Decision Matrices & Exam Traps -> Leaves = Crisp Row Keywords.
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

      if (teachingScreens.length === 0 && watchOutScreens.length === 0) continue;

      const screenIdSet = new Set(clusterScreens.map((s) => s.id));
      const clusterLower = cluster.title.toLowerCase();

      const sectionTables = modTables.filter(
        (t) => screenIdSet.has(t.screenId) || t.topicCluster.toLowerCase() === clusterLower
      );

      const branches: MindMapBranch[] = [];

      // 1) Each Decision Table in this Big Section -> Clean Branch with crisp Row-Key children
      sectionTables.forEach((tbl, tIdx) => {
        const rowChildren: MindMapBranch[] = tbl.rows.map((row, rIdx) => {
          const rawKey = (row[0] ?? '').trim() || `Item ${rIdx + 1}`;
          const leaves = buildRowKeywordLeaves(tbl.headers, row).slice(0, 2);
          return {
            id: `sec-${cluster.id}-${tbl.id}-r${rIdx}`,
            title: toKeywordPhrase(rawKey, 34, { isBranchKey: true }),
            fullTitle: rawKey,
            tone: BRANCH_TONES[(tIdx + rIdx) % BRANCH_TONES.length],
            leaves,
          };
        });

        const topLeaves: MindMapLeaf[] = [];
        if (tbl.examTip) {
          topLeaves.push({
            label: 'Exam Rule',
            tag: 'RULE',
            keyword: toKeywordPhrase(tbl.examTip, 48),
            text: tbl.examTip,
            tone: 'rule',
          });
        }

        branches.push({
          id: `sec-${cluster.id}-tbl-${tbl.id}`,
          title: shortenTitle(tbl.title, 34),
          fullTitle: tbl.title,
          tone: BRANCH_TONES[tIdx % BRANCH_TONES.length],
          badge: `${tbl.rows.length} ROWS`,
          leaves: topLeaves,
          children: rowChildren,
        });
      });

      // 2) Exam Traps & Watch-Out Branch (clean consequence keywords!)
      const trapLeaves: MindMapLeaf[] = [];
      for (const tbl of sectionTables) {
        for (const sc of (tbl.scenarios ?? []).slice(0, 2)) {
          if (sc.examTrap) {
            trapLeaves.push({
              label: sc.title,
              tag: 'TRAP',
              keyword: toKeywordPhrase(sc.examTrap, 48, { isTrap: true }),
              text: sc.examTrap,
              tone: 'warn',
            });
          }
        }
      }
      if (trapLeaves.length > 0) {
        branches.push({
          id: `sec-${cluster.id}-traps`,
          title: 'Exam Traps',
          fullTitle:
            watchOutScreens.length > 0
              ? `Watch-Out: ${watchOutScreens[0].title}`
              : `Exam Traps · ${cluster.title}`,
          tone: 'rose',
          badge: 'TRAP',
          leaves: trapLeaves.slice(0, 4),
        });
      }

      // 3) Linked Studio Labs Branch (if any)
      const relatedLabIds = Array.from(
        new Set(clusterScreens.flatMap((s) => s.relatedLabIds ?? []))
      );
      if (relatedLabIds.length > 0) {
        branches.push({
          id: `sec-${cluster.id}-labs`,
          title: 'Studio Labs',
          fullTitle: 'Hands-On Claude Code Studio Labs',
          tone: 'violet',
          badge: 'LABS',
          leaves: relatedLabIds.map((id) => ({
            label: 'Claude Code Studio',
            tag: 'LAB',
            keyword: id.toUpperCase(),
            text: `Practice this section interactively in Claude Code Studio (${id.toUpperCase()}).`,
            tone: 'code' as const,
          })),
        });
      }

      const firstScreen = teachingScreens[0] ?? clusterScreens[0];

      results.push({
        id: `mm-sec-${mod.id}-${cluster.id}`,
        title: `${mod.shortLabel} · ${cluster.title}`,
        shortTitle: cluster.title,
        subtitle: `${mod.shortLabel} · ${sectionTables.length} matrices · ${branches.length} branches`,
        moduleId: mod.id,
        screenId: firstScreen.id,
        topicCluster: cluster.title,
        kind: 'section',
        examRule: sectionTables[0]?.examTip,
        branches,
      });
    }
  }

  return results;
}

/**
 * Exports any StructuredMindMap as a clean keyword Markdown outline (XMind / Obsidian / Markmap).
 */
export function exportMindMapToMarkdown(mm: StructuredMindMap): string {
  const lines: string[] = [`# ${mm.shortTitle}`, `> ${mm.subtitle}`, ''];

  const renderBranch = (br: MindMapBranch, depth: number) => {
    const indent = '  '.repeat(depth);
    lines.push(`${indent}- **${br.title}**`);
    for (const leaf of br.leaves) {
      const prefix = leaf.tag ? `[${leaf.tag}] ` : '';
      lines.push(`${indent}  - ${prefix}${leaf.keyword}`);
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
  if (mm.examRule) {
    lines.push('', `> **Exam Rule:** ${mm.examRule}`);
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

export const SVG_TONE_PALETTE: Record<
  MindMapTone,
  {
    stroke: string;
    fill: string;
    fillDark: string;
    text: string;
    textDark: string;
    pillBorder: string;
    tagBg: string;
    tagBgDark: string;
  }
> = {
  terracotta: {
    stroke: '#D97757',
    fill: '#FDF2EE',
    fillDark: '#2A1B16',
    text: '#9A3F24',
    textDark: '#F6B299',
    pillBorder: '#E9A58D',
    tagBg: '#FBE3D8',
    tagBgDark: '#3B231B',
  },
  sky: {
    stroke: '#0284C7',
    fill: '#F0F9FF',
    fillDark: '#12222E',
    text: '#075985',
    textDark: '#7DD3FC',
    pillBorder: '#7DD3FC',
    tagBg: '#E0F2FE',
    tagBgDark: '#163145',
  },
  sage: {
    stroke: '#2F7D57',
    fill: '#ECFDF5',
    fillDark: '#13261E',
    text: '#166534',
    textDark: '#86EFAC',
    pillBorder: '#86EFAC',
    tagBg: '#D1FAE5',
    tagBgDark: '#163628',
  },
  amber: {
    stroke: '#D97706',
    fill: '#FFFBEB',
    fillDark: '#2A2112',
    text: '#92400E',
    textDark: '#FCD34D',
    pillBorder: '#FCD34D',
    tagBg: '#FEF3C7',
    tagBgDark: '#3D2E14',
  },
  rose: {
    stroke: '#E11D48',
    fill: '#FFF1F2',
    fillDark: '#2C141A',
    text: '#9F1239',
    textDark: '#FDA4AF',
    pillBorder: '#FDA4AF',
    tagBg: '#FFE4E6',
    tagBgDark: '#421923',
  },
  violet: {
    stroke: '#7C3AED',
    fill: '#F5F3FF',
    fillDark: '#201830',
    text: '#5B21B6',
    textDark: '#C4B5FD',
    pillBorder: '#C4B5FD',
    tagBg: '#EDE9FE',
    tagBgDark: '#2E2147',
  },
};

/** Wraps a concise string onto 1 or 2 balanced lines for crisp SVG pills (zero awkward truncation). */
export function wrapMindMapLines(text: string, maxCharsPerLine: number): string[] {
  const clean = text.trim();
  if (clean.length <= maxCharsPerLine) return [clean];

  const words = clean.split(/\s+/);
  if (words.length <= 1) return [clean];

  // Try balanced 2-line split around midpoint
  const target = Math.min(maxCharsPerLine, Math.ceil(clean.length / 2) + 2);
  let line1 = '';
  let splitIdx = 0;
  for (let i = 0; i < words.length; i++) {
    const next = line1 ? `${line1} ${words[i]}` : words[i];
    if (next.length > maxCharsPerLine && line1) break;
    line1 = next;
    splitIdx = i + 1;
    if (line1.length >= target && i < words.length - 1) break;
  }

  const line2 = words.slice(splitIdx).join(' ').trim();
  if (!line2) return [line1];
  return [line1, line2];
}

/**
 * Computes a clean vector SVG layout for offline download (keyword-only XMind style).
 */
export function exportMindMapToSvg(mm: StructuredMindMap): string {
  interface BranchGroup {
    branch: MindMapBranch;
    items: { tag?: string; text: string; tone: MindMapTone }[];
  }

  const groups: BranchGroup[] = mm.branches.map((br) => {
    const items: { tag?: string; text: string; tone: MindMapTone }[] = [];
    if (br.children && br.children.length > 0) {
      for (const ch of br.children) {
        items.push({ text: ch.title, tone: ch.tone });
      }
      if (br.leaves[0]) {
        items.push({ tag: br.leaves[0].tag, text: br.leaves[0].keyword, tone: 'amber' });
      }
    } else {
      for (const lf of br.leaves) {
        items.push({
          tag: lf.tag,
          text: lf.keyword,
          tone: lf.tone === 'warn' ? 'rose' : lf.tone === 'rule' ? 'amber' : br.tone,
        });
      }
    }
    return { branch: br, items: items.length > 0 ? items : [{ text: br.title, tone: br.tone }] };
  });

  const rootW = 230;
  const rootH = 68;
  const brW = 225;
  const brH = 38;
  const leafW = 320;
  const leafH = 32;
  const leafGap = 8;
  const groupGap = 22;

  const rootX = 36;
  const brX = rootX + rootW + 76;
  const leafX = brX + brW + 64;
  const width = leafX + leafW + 40;

  let curY = 36;
  const laid = groups.map((g) => {
    const leavesHeight = g.items.length * leafH + Math.max(0, g.items.length - 1) * leafGap;
    const blockH = Math.max(brH + 8, leavesHeight);
    const centerY = curY + blockH / 2;
    const leafStartY = centerY - leavesHeight / 2;
    curY += blockH + groupGap;
    return { ...g, centerY, leafStartY };
  });

  const height = Math.max(280, curY + 24);
  const rootCY = height / 2;

  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="Inter, system-ui, -apple-system, sans-serif">`,
    `<rect width="100%" height="100%" fill="#FAF9F5"/>`,
    `<rect x="${rootX}" y="${rootCY - rootH / 2}" width="${rootW}" height="${rootH}" rx="16" fill="#18181B" stroke="#D97757" stroke-width="2.4"/>`,
    `<text x="${rootX + rootW / 2}" y="${rootCY - 8}" text-anchor="middle" fill="#F29D80" font-size="10" font-weight="700" letter-spacing="0.08em">${escapeXml(mm.moduleId.toUpperCase())}</text>`,
    `<text x="${rootX + rootW / 2}" y="${rootCY + 14}" text-anchor="middle" fill="#FFFFFF" font-size="13.5" font-weight="700">${escapeXml(toKeywordPhrase(mm.shortTitle, 28))}</text>`,
  ];

  for (const g of laid) {
    const pal = SVG_TONE_PALETTE[g.branch.tone] ?? SVG_TONE_PALETTE.terracotta;
    const c1x = rootX + rootW + 38;
    const c2x = brX - 38;

    parts.push(
      `<path d="M ${rootX + rootW} ${rootCY} C ${c1x} ${rootCY}, ${c2x} ${g.centerY}, ${brX} ${g.centerY}" fill="none" stroke="${pal.stroke}" stroke-width="2.2" stroke-linecap="round" opacity="0.9"/>`
    );
    parts.push(
      `<rect x="${brX}" y="${g.centerY - brH / 2}" width="${brW}" height="${brH}" rx="16" fill="${pal.fill}" stroke="${pal.stroke}" stroke-width="1.6"/>`
    );
    parts.push(
      `<text x="${brX + 16}" y="${g.centerY + 4}" fill="${pal.text}" font-size="12" font-weight="700">${escapeXml(toKeywordPhrase(g.branch.title, 30))}</text>`
    );

    g.items.forEach((item, ki) => {
      const lPal = SVG_TONE_PALETTE[item.tone] ?? pal;
      const ly = g.leafStartY + ki * (leafH + leafGap) + leafH / 2;
      const lc1x = brX + brW + 30;
      const lc2x = leafX - 30;
      const labelText = item.tag ? `[${item.tag}] ${item.text}` : item.text;
      parts.push(
        `<path d="M ${brX + brW} ${g.centerY} C ${lc1x} ${g.centerY}, ${lc2x} ${ly}, ${leafX} ${ly}" fill="none" stroke="${lPal.stroke}" stroke-width="1.4" opacity="0.7"/>`
      );
      parts.push(
        `<rect x="${leafX}" y="${ly - leafH / 2}" width="${leafW}" height="${leafH}" rx="14" fill="#FFFFFF" stroke="${lPal.pillBorder}" stroke-width="1.2"/>`
      );
      parts.push(
        `<text x="${leafX + 12}" y="${ly + 4}" fill="#27272A" font-size="11" font-weight="500">${escapeXml(toKeywordPhrase(labelText, 48))}</text>`
      );
    });
  }

  parts.push('</svg>');
  return parts.join('\n');
}
