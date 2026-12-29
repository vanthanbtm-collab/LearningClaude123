import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Download,
  Info,
  Maximize2,
  Network,
  RotateCcw,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  exportMindMapToMarkdown,
  exportMindMapToSvg,
  SVG_TONE_PALETTE,
  toKeywordPhrase,
  wrapMindMapLines,
  type MindMapBranch,
  type MindMapTone,
  type StructuredMindMap,
} from '../../utils/mindmap-builder';
import { AutoKeywordText } from './KeywordHighlight';

interface DetailEntry {
  label: string;
  tag?: string;
  text: string;
  tone?: 'default' | 'warn' | 'rule' | 'code';
}

interface VisualNode {
  id: string;
  label: string;
  tag?: string;
  fullTitle: string;
  detail: string;
  detailsList?: DetailEntry[];
  badge?: string;
  tone: MindMapTone;
  leafTone?: 'default' | 'warn' | 'rule' | 'code';
  children: VisualNode[];
}

interface PositionedNode {
  node: VisualNode;
  lines: string[];
  tagWidth: number;
  depth: number;
  side: 'left' | 'right' | 'center';
  x: number;
  y: number;
  w: number;
  h: number;
  parentX?: number;
  parentY?: number;
  hasHiddenChildren: boolean;
  totalChildren: number;
}

function measureNodeBox(
  node: VisualNode,
  depth: number
): { lines: string[]; w: number; h: number; tagWidth: number } {
  if (depth === 0) {
    const lines = wrapMindMapLines(node.label, 22);
    const maxLen = Math.max(...lines.map((l) => l.length), 10);
    const w = Math.min(260, Math.max(195, Math.round(maxLen * 8.2 + 38)));
    const h = lines.length > 1 ? 74 : 58;
    return { lines, w, h, tagWidth: 0 };
  }

  const isLevel1 = depth === 1;
  const maxCharsPerLine = isLevel1 ? 24 : 32;
  const lines = wrapMindMapLines(node.label, maxCharsPerLine);
  const maxLen = Math.max(...lines.map((l) => l.length), 6);

  const tagWidth = !isLevel1 && node.tag ? Math.max(42, node.tag.length * 6.4 + 14) : 0;
  const charPx = isLevel1 ? 7.2 : 6.5;
  const leftPad = isLevel1 ? 26 : tagWidth > 0 ? tagWidth + 18 : 24;
  const rightPad = 16;

  const minW = isLevel1 ? 150 : 145;
  const maxW = isLevel1 ? 245 : 335;
  const w = Math.min(maxW, Math.max(minW, Math.round(maxLen * charPx + leftPad + rightPad)));
  const h = isLevel1
    ? lines.length > 1
      ? 48
      : 36
    : lines.length > 1
      ? 44
      : 30;

  return { lines, w, h, tagWidth };
}

function buildVisualTree(mm: StructuredMindMap): VisualNode {
  const convertBranch = (br: MindMapBranch): VisualNode => {
    const childNodes: VisualNode[] = [];

    if (br.children && br.children.length > 0) {
      for (const ch of br.children) {
        childNodes.push(convertBranch(ch));
      }
    }

    for (let i = 0; i < br.leaves.length; i++) {
      const lf = br.leaves[i];
      childNodes.push({
        id: `${br.id}-lf-${i}`,
        label: lf.keyword,
        tag: lf.tag,
        fullTitle: lf.label ? `${br.fullTitle ?? br.title} · ${lf.label}` : (br.fullTitle ?? br.title),
        detail: lf.text,
        detailsList: [
          {
            label: lf.label || 'Key Point',
            tag: lf.tag,
            text: lf.text,
            tone: lf.tone,
          },
        ],
        tone:
          lf.tone === 'warn'
            ? 'rose'
            : lf.tone === 'rule'
              ? 'amber'
              : lf.tone === 'code'
                ? 'violet'
                : br.tone,
        leafTone: lf.tone ?? 'default',
        children: [],
      });
    }

    const detailsList: DetailEntry[] = br.leaves.map((l) => ({
      label: l.label || 'Detail',
      tag: l.tag,
      text: l.text,
      tone: l.tone,
    }));

    const detailSummary =
      br.leaves.map((l) => (l.label ? `${l.label}: ${l.text}` : l.text)).join(' · ') ||
      (br.children
        ? `${br.children.length} sub-topics — click +/− to expand or click any keyword leaf.`
        : br.title);

    return {
      id: br.id,
      label: br.title,
      fullTitle: br.fullTitle ?? br.title,
      detail: detailSummary,
      detailsList: detailsList.length > 0 ? detailsList : undefined,
      badge: br.badge,
      tone: br.tone,
      children: childNodes,
    };
  };

  return {
    id: mm.id,
    label: toKeywordPhrase(mm.shortTitle, 38),
    fullTitle: mm.title,
    detail: mm.examRule || mm.subtitle,
    tone: 'terracotta',
    children: mm.branches.map(convertBranch),
  };
}

function computeTreeLayout(
  root: VisualNode,
  collapsed: Record<string, boolean>,
  layout: 'radial' | 'tree'
): { nodes: PositionedNode[]; width: number; height: number } {
  const H_GAP = 46;
  const V_GAP = 9;
  const BRANCH_GAP = 16;
  const PADDING_X = 24;
  const PADDING_Y = 20;

  const getVisibleChildren = (n: VisualNode) => (collapsed[n.id] ? [] : n.children);

  const measureHeight = (n: VisualNode, depth: number): number => {
    const { h } = measureNodeBox(n, depth);
    const kids = getVisibleChildren(n);
    if (kids.length === 0) return h;
    const gap = depth === 0 ? BRANCH_GAP : V_GAP;
    const kidsH =
      kids.reduce((sum, k) => sum + measureHeight(k, depth + 1), 0) +
      Math.max(0, kids.length - 1) * gap;
    return Math.max(h, kidsH);
  };

  const nodes: PositionedNode[] = [];

  if (layout === 'tree' || root.children.length < 3) {
    const placeRight = (
      n: VisualNode,
      depth: number,
      x: number,
      topY: number,
      parentAnchor?: { x: number; y: number }
    ): number => {
      const { lines, w, h, tagWidth } = measureNodeBox(n, depth);
      const kids = getVisibleChildren(n);
      const subtreeH = measureHeight(n, depth);
      const cy = topY + subtreeH / 2;

      nodes.push({
        node: n,
        lines,
        tagWidth,
        depth,
        side: depth === 0 ? 'center' : 'right',
        x,
        y: cy - h / 2,
        w,
        h,
        parentX: parentAnchor?.x,
        parentY: parentAnchor?.y,
        hasHiddenChildren: Boolean(collapsed[n.id]) && n.children.length > 0,
        totalChildren: n.children.length,
      });

      if (kids.length > 0) {
        const gap = depth === 0 ? BRANCH_GAP : V_GAP;
        const kidsTotalH =
          kids.reduce((sum, k) => sum + measureHeight(k, depth + 1), 0) +
          Math.max(0, kids.length - 1) * gap;
        let childY = cy - kidsTotalH / 2;
        for (const k of kids) {
          const kh = measureHeight(k, depth + 1);
          placeRight(k, depth + 1, x + w + H_GAP, childY, { x: x + w, y: cy });
          childY += kh + gap;
        }
      }

      return subtreeH;
    };

    const totalH = placeRight(root, 0, PADDING_X, PADDING_Y);
    const maxX = Math.max(...nodes.map((n) => n.x + n.w), 680);
    return {
      nodes,
      width: maxX + PADDING_X,
      height: Math.max(260, totalH + PADDING_Y * 2),
    };
  }

  // SYMMETRIC BALANCED RADIAL (Center Hub -> Right half flows right, Left half flows left)
  const rightCount = Math.ceil(root.children.length / 2);
  const rightKids = root.children.slice(0, rightCount);
  const leftKids = root.children.slice(rightCount);

  const measureSideWidth = (n: VisualNode, depth: number): number => {
    const { w } = measureNodeBox(n, depth);
    const kids = getVisibleChildren(n);
    if (kids.length === 0) return w;
    return w + H_GAP + Math.max(...kids.map((k) => measureSideWidth(k, depth + 1)));
  };

  const leftSpanW =
    leftKids.length > 0 ? Math.max(...leftKids.map((k) => measureSideWidth(k, 1))) : 0;
  const rightSpanW =
    rightKids.length > 0 ? Math.max(...rightKids.map((k) => measureSideWidth(k, 1))) : 0;

  const rootBox = measureNodeBox(root, 0);
  const rootX = PADDING_X + leftSpanW + (leftSpanW > 0 ? H_GAP : 0);

  const leftTotalH =
    leftKids.reduce((s, k) => s + measureHeight(k, 1), 0) +
    Math.max(0, leftKids.length - 1) * BRANCH_GAP;
  const rightTotalH =
    rightKids.reduce((s, k) => s + measureHeight(k, 1), 0) +
    Math.max(0, rightKids.length - 1) * BRANCH_GAP;

  const bodyH = Math.max(rootBox.h + 40, leftTotalH, rightTotalH, 220);
  const rootCY = PADDING_Y + bodyH / 2;

  nodes.push({
    node: root,
    lines: rootBox.lines,
    tagWidth: 0,
    depth: 0,
    side: 'center',
    x: rootX,
    y: rootCY - rootBox.h / 2,
    w: rootBox.w,
    h: rootBox.h,
    hasHiddenChildren: false,
    totalChildren: root.children.length,
  });

  const placeSide = (
    n: VisualNode,
    depth: number,
    anchorX: number,
    topY: number,
    side: 'left' | 'right',
    parentAnchor: { x: number; y: number }
  ) => {
    const { lines, w, h, tagWidth } = measureNodeBox(n, depth);
    const kids = getVisibleChildren(n);
    const subtreeH = measureHeight(n, depth);
    const cy = topY + subtreeH / 2;
    const x = side === 'right' ? anchorX : anchorX - w;

    nodes.push({
      node: n,
      lines,
      tagWidth,
      depth,
      side,
      x,
      y: cy - h / 2,
      w,
      h,
      parentX: parentAnchor.x,
      parentY: parentAnchor.y,
      hasHiddenChildren: Boolean(collapsed[n.id]) && n.children.length > 0,
      totalChildren: n.children.length,
    });

    if (kids.length > 0) {
      const kidsTotalH =
        kids.reduce((sum, k) => sum + measureHeight(k, depth + 1), 0) +
        Math.max(0, kids.length - 1) * V_GAP;
      let childY = cy - kidsTotalH / 2;
      for (const k of kids) {
        const kh = measureHeight(k, depth + 1);
        const nextAnchorX = side === 'right' ? x + w + H_GAP : x - H_GAP;
        const outX = side === 'right' ? x + w : x;
        placeSide(k, depth + 1, nextAnchorX, childY, side, { x: outX, y: cy });
        childY += kh + V_GAP;
      }
    }
  };

  let ry = rootCY - rightTotalH / 2;
  for (const rk of rightKids) {
    const kh = measureHeight(rk, 1);
    placeSide(rk, 1, rootX + rootBox.w + H_GAP, ry, 'right', {
      x: rootX + rootBox.w,
      y: rootCY,
    });
    ry += kh + BRANCH_GAP;
  }

  let ly = rootCY - leftTotalH / 2;
  for (const lk of leftKids) {
    const kh = measureHeight(lk, 1);
    placeSide(lk, 1, rootX - H_GAP, ly, 'left', { x: rootX, y: rootCY });
    ly += kh + BRANCH_GAP;
  }

  return {
    nodes,
    width: rootX + rootBox.w + (rightSpanW > 0 ? H_GAP + rightSpanW : 0) + PADDING_X,
    height: Math.max(280, bodyH + PADDING_Y * 2),
  };
}

interface InteractiveMindMapProps {
  mindMap: StructuredMindMap;
  defaultExpandedLevel?: 'all' | 'top';
  compact?: boolean;
  onJumpToLesson?: (moduleId: string, screenId: string) => void;
}

function buildInitialCollapsed(root: VisualNode, level: 'all' | 'top'): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  if (level === 'all') return map;
  const walk = (n: VisualNode, depth: number) => {
    if (depth >= 2 && n.children.length > 0) {
      map[n.id] = true;
    }
    n.children.forEach((c) => walk(c, depth + 1));
  };
  walk(root, 0);
  return map;
}

export const InteractiveMindMap: React.FC<InteractiveMindMapProps> = ({
  mindMap,
  defaultExpandedLevel = 'all',
  compact = false,
  onJumpToLesson,
}) => {
  const rootNode = useMemo(() => buildVisualTree(mindMap), [mindMap]);
  // Left-to-Right Tree is the default for BOTH tables and sections:
  // natural left-to-right reading order + crisp vertical & horizontal screen fill!
  const [layoutMode, setLayoutMode] = useState<'tree' | 'radial'>('tree');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>(() =>
    buildInitialCollapsed(rootNode, defaultExpandedLevel)
  );
  const [selectedNode, setSelectedNode] = useState<VisualNode | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [copiedMd, setCopiedMd] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const modalCanvasRef = useRef<HTMLDivElement>(null);
  const panRef = useRef<{ active: boolean; x: number; y: number; sl: number; st: number }>({
    active: false,
    x: 0,
    y: 0,
    sl: 0,
    st: 0,
  });

  useEffect(() => {
    setCollapsed(buildInitialCollapsed(rootNode, defaultExpandedLevel));
    setSelectedNode(null);
  }, [rootNode, defaultExpandedLevel]);

  useEffect(() => {
    if (!fullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
      else if (e.key === '+' || e.key === '=')
        setZoom((z) => Math.min(2.4, Number((z + 0.2).toFixed(2))));
      else if (e.key === '-') setZoom((z) => Math.max(0.5, Number((z - 0.2).toFixed(2))));
      else if (e.key === '0') setZoom(1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [fullscreen]);

  const { nodes, width, height } = useMemo(
    () => computeTreeLayout(rootNode, collapsed, layoutMode),
    [rootNode, collapsed, layoutMode]
  );

  const toggleCollapse = (id: string) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = () => setCollapsed({});

  const collapseToBranches = () => {
    const next: Record<string, boolean> = {};
    const walk = (n: VisualNode, depth: number) => {
      if (depth >= 1 && n.children.length > 0) next[n.id] = true;
      n.children.forEach((c) => walk(c, depth + 1));
    };
    walk(rootNode, 0);
    setCollapsed(next);
  };

  const handleCopyMarkdown = () => {
    navigator.clipboard?.writeText(exportMindMapToMarkdown(mindMap)).catch(() => {});
    setCopiedMd(true);
    setTimeout(() => setCopiedMd(false), 1800);
  };

  const handleDownloadSvg = () => {
    const svg = exportMindMapToSvg(mindMap);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${mindMap.id}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const renderSvgCanvas = (isModal = false) => {
    const scaledW = Math.round(width * zoom);
    const scaledH = Math.round(height * zoom);
    const dotPatternId = `dotgrid-${mindMap.id}-${isModal ? 'm' : 'i'}`;

    return (
      <div
        ref={isModal ? modalCanvasRef : undefined}
        onMouseDown={(e) => {
          if (!isModal || !modalCanvasRef.current) return;
          if ((e.target as HTMLElement).closest('g.cursor-pointer')) return;
          panRef.current = {
            active: true,
            x: e.clientX,
            y: e.clientY,
            sl: modalCanvasRef.current.scrollLeft,
            st: modalCanvasRef.current.scrollTop,
          };
        }}
        onMouseMove={(e) => {
          if (!isModal || !panRef.current.active || !modalCanvasRef.current) return;
          modalCanvasRef.current.scrollLeft = panRef.current.sl - (e.clientX - panRef.current.x);
          modalCanvasRef.current.scrollTop = panRef.current.st - (e.clientY - panRef.current.y);
        }}
        onMouseUp={() => {
          panRef.current.active = false;
        }}
        onMouseLeave={() => {
          panRef.current.active = false;
        }}
        className={`overflow-auto bg-[var(--bg-canvas)] ${
          isModal
            ? 'flex-1 min-h-0 p-4 sm:p-6 flex items-center justify-center cursor-grab active:cursor-grabbing'
            : compact
              ? 'max-h-[540px] p-2.5'
              : 'max-h-[660px] p-3.5'
        }`}
      >
        <svg
          width={zoom === 1 ? undefined : scaledW}
          height={zoom === 1 ? undefined : scaledH}
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="xMidYMid meet"
          style={
            zoom === 1
              ? isModal
                ? { width: '100%', height: '100%', maxHeight: '100%', maxWidth: '100%' }
                : { width: '100%', maxWidth: `${width}px`, height: 'auto' }
              : { minWidth: `${scaledW}px`, minHeight: `${scaledH}px` }
          }
          className="mx-auto select-none block shrink-0"
          role="img"
          aria-label={`${mindMap.title} Mind Map`}
        >
          <defs>
            <pattern id={dotPatternId} width="20" height="20" patternUnits="userSpaceOnUse">
              <circle
                cx="2"
                cy="2"
                r="1"
                fill="currentColor"
                className="text-zinc-300/80 dark:text-zinc-700/70"
              />
            </pattern>
            <filter id={`shadow-${dotPatternId}`} x="-10%" y="-15%" width="120%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#000000" floodOpacity="0.07" />
            </filter>
          </defs>

          {/* Subtle Dot Grid Background */}
          <rect width={width} height={height} fill={`url(#${dotPatternId})`} rx="12" />

          {/* Curved Bezier Connectors */}
          <g>
            {nodes.map((pn) => {
              if (pn.parentX === undefined || pn.parentY === undefined) return null;
              const pal = SVG_TONE_PALETTE[pn.node.tone] ?? SVG_TONE_PALETTE.terracotta;
              const targetX = pn.side === 'left' ? pn.x + pn.w : pn.x;
              const targetY = pn.y + pn.h / 2;
              const dx = (targetX - pn.parentX) * 0.52;
              const d = `M ${pn.parentX} ${pn.parentY} C ${pn.parentX + dx} ${pn.parentY}, ${targetX - dx} ${targetY}, ${targetX} ${targetY}`;
              const isHighlighted = hoveredId === pn.node.id || selectedNode?.id === pn.node.id;

              return (
                <path
                  key={`edge-${pn.node.id}`}
                  d={d}
                  fill="none"
                  stroke={pal.stroke}
                  strokeWidth={pn.depth === 1 ? (isHighlighted ? 3 : 2.3) : isHighlighted ? 2.2 : 1.5}
                  strokeLinecap="round"
                  opacity={isHighlighted ? 1 : pn.depth === 1 ? 0.88 : 0.65}
                />
              );
            })}
          </g>

          {/* Multi-Line Pill Nodes */}
          <g>
            {nodes.map((pn) => {
              const pal = SVG_TONE_PALETTE[pn.node.tone] ?? SVG_TONE_PALETTE.terracotta;
              const isSelected = selectedNode?.id === pn.node.id;
              const isHovered = hoveredId === pn.node.id;
              const cy = pn.y + pn.h / 2;

              if (pn.depth === 0) {
                const startY = pn.lines.length > 1 ? pn.y + 39 : pn.y + 41;
                return (
                  <g
                    key={pn.node.id}
                    onClick={() => setSelectedNode(pn.node)}
                    onMouseEnter={() => setHoveredId(pn.node.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    className="cursor-pointer"
                    filter={`url(#shadow-${dotPatternId})`}
                  >
                    <rect
                      x={pn.x}
                      y={pn.y}
                      width={pn.w}
                      height={pn.h}
                      rx={16}
                      fill="#18181B"
                      stroke={isSelected || isHovered ? '#F29D80' : '#D97757'}
                      strokeWidth={isSelected ? 3 : 2.2}
                    />
                    <text
                      x={pn.x + pn.w / 2}
                      y={pn.y + 20}
                      textAnchor="middle"
                      fill="#F29D80"
                      fontSize="9.5"
                      fontWeight="700"
                      letterSpacing="0.08em"
                    >
                      {mindMap.moduleId.toUpperCase()} · {mindMap.kind === 'section' ? 'SECTION' : 'DECISION MAP'}
                    </text>
                    <text
                      x={pn.x + pn.w / 2}
                      y={startY}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="13"
                      fontWeight="700"
                    >
                      {pn.lines.map((line, li) => (
                        <tspan key={li} x={pn.x + pn.w / 2} dy={li === 0 ? 0 : 16}>
                          {line}
                        </tspan>
                      ))}
                    </text>
                  </g>
                );
              }

              const isLevel1 = pn.depth === 1;
              const rx = isLevel1 ? 14 : 11;
              const toggleX = pn.side === 'left' ? pn.x - 1 : pn.x + pn.w + 1;
              const hasTag = !isLevel1 && Boolean(pn.node.tag) && pn.tagWidth > 0;
              const textX = isLevel1
                ? pn.x + 23
                : hasTag
                  ? pn.x + 8 + pn.tagWidth + 8
                  : pn.x + 21;
              const lineHeight = isLevel1 ? 14.5 : 13.5;
              const firstLineY =
                pn.lines.length > 1 ? cy - lineHeight / 2 + 4 : cy + 4;

              return (
                <g
                  key={pn.node.id}
                  onMouseEnter={() => setHoveredId(pn.node.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className="cursor-pointer"
                >
                  <g onClick={() => setSelectedNode(pn.node)}>
                    <rect
                      x={pn.x}
                      y={pn.y}
                      width={pn.w}
                      height={pn.h}
                      rx={rx}
                      fill={isLevel1 ? pal.fill : '#FFFFFF'}
                      className={isLevel1 ? 'dark:fill-[#222227]' : 'dark:fill-[#1A1A1E]'}
                      stroke={isSelected ? pal.stroke : isLevel1 ? pal.stroke : pal.pillBorder}
                      strokeWidth={isSelected ? 2.5 : isHovered ? 2 : isLevel1 ? 1.6 : 1.2}
                      filter={isLevel1 ? `url(#shadow-${dotPatternId})` : undefined}
                    />

                    {/* Role Micro-Badge on Leaves OR Colored Dot on Branches */}
                    {hasTag ? (
                      <g>
                        <rect
                          x={pn.x + 7}
                          y={cy - 9}
                          width={pn.tagWidth}
                          height={18}
                          rx={6}
                          fill={pal.tagBg}
                          className="dark:fill-[#2B2B32]"
                        />
                        <text
                          x={pn.x + 7 + pn.tagWidth / 2}
                          y={cy + 3}
                          textAnchor="middle"
                          fontSize="8.5"
                          fontWeight="800"
                          letterSpacing="0.04em"
                          fill={pal.text}
                          className="dark:fill-zinc-200"
                        >
                          {pn.node.tag}
                        </text>
                      </g>
                    ) : (
                      <circle cx={pn.x + 13} cy={cy} r={isLevel1 ? 4 : 3} fill={pal.stroke} />
                    )}

                    {/* Multi-line crisp keyword text */}
                    <text
                      x={textX}
                      y={firstLineY}
                      fontSize={isLevel1 ? '11.5' : '11'}
                      fontWeight={isLevel1 ? '700' : '500'}
                      fill={isLevel1 ? pal.text : '#1F1F23'}
                      className={isLevel1 ? 'dark:fill-zinc-100' : 'dark:fill-zinc-200'}
                    >
                      {pn.lines.map((line, li) => (
                        <tspan key={li} x={textX} dy={li === 0 ? 0 : lineHeight}>
                          {line}
                        </tspan>
                      ))}
                    </text>
                  </g>

                  {/* Interactive Expand/Collapse + / - Dot on Nodes With Children */}
                  {pn.totalChildren > 0 && (
                    <g
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleCollapse(pn.node.id);
                      }}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={toggleX}
                        cy={cy}
                        r={8}
                        fill={pn.hasHiddenChildren ? pal.stroke : '#FFFFFF'}
                        stroke={pal.stroke}
                        strokeWidth={1.6}
                      />
                      <text
                        x={toggleX}
                        y={cy + 3.5}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="800"
                        fill={pn.hasHiddenChildren ? '#FFFFFF' : pal.stroke}
                      >
                        {pn.hasHiddenChildren ? '+' : '−'}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    );
  };

  const renderInspectorBar = (isModal = false) => (
    <div
      className={`px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] shrink-0 ${
        isModal ? 'max-h-[30vh] overflow-y-auto' : ''
      }`}
    >
      <div className="max-w-5xl mx-auto">
        {selectedNode ? (
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="font-mono-code text-[10.5px] font-bold uppercase px-2 py-0.5 rounded bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]">
                  Selected Node
                </span>
                <strong className="text-[13.5px] text-[var(--ink-primary)]">
                  {selectedNode.fullTitle}
                </strong>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {onJumpToLesson && (
                  <button
                    type="button"
                    onClick={() => {
                      setFullscreen(false);
                      onJumpToLesson(mindMap.moduleId, mindMap.screenId);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-terracotta)] hover:underline cursor-pointer"
                  >
                    View Decision Table
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedNode(null)}
                  className="p-1 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                  title="Close detail"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {selectedNode.detailsList && selectedNode.detailsList.length > 0 ? (
              <div className="grid sm:grid-cols-1 gap-1.5">
                {selectedNode.detailsList.map((entry, idx) => (
                  <div
                    key={idx}
                    className={`rounded-lg px-3 py-1.5 text-[12.5px] leading-relaxed border ${
                      entry.tone === 'warn'
                        ? 'bg-[var(--accent-rose-soft)]/60 border-[var(--accent-rose)]/25'
                        : 'bg-[var(--bg-subtle)]/65 border-[var(--border-subtle)]'
                    }`}
                  >
                    <span className="font-mono-code text-[10px] font-bold uppercase mr-2 px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-[var(--ink-secondary)] border border-[var(--border-subtle)]">
                      {entry.tag || 'DETAIL'}
                    </span>
                    <strong className="text-[var(--ink-primary)] mr-1.5">{entry.label}:</strong>
                    <span className="text-[var(--ink-secondary)]">
                      <AutoKeywordText text={entry.text} />
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[13px] text-[var(--ink-secondary)] leading-relaxed">
                <AutoKeywordText text={selectedNode.detail} />
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
            <div className="flex-1 min-w-0 space-y-1">
              {mindMap.examRule ? (
                <div className="flex items-start gap-2 text-[12.5px] leading-snug">
                  <span className="inline-flex items-center gap-1 font-mono-code text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] shrink-0 mt-0.5">
                    <Sparkles className="w-3 h-3" />
                    Exam Rule
                  </span>
                  <span className="text-[var(--ink-secondary)]">
                    <AutoKeywordText text={mindMap.examRule} />
                  </span>
                </div>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[var(--ink-muted)]">
                  <Info className="w-3.5 h-3.5 text-[var(--accent-terracotta)] shrink-0" />
                  Click any node to inspect the full rule · Click <strong>+ / −</strong> dots to fold/unfold branches.
                </span>
              )}
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {mindMap.codePattern && (
                <span
                  className="inline-flex items-center gap-1 font-mono-code text-[10.5px] px-2 py-0.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--ink-secondary)]"
                  title={mindMap.codePattern.title}
                >
                  <Code2 className="w-3 h-3 text-violet-600 dark:text-violet-400" />
                  {mindMap.codePattern.filename}
                </span>
              )}
              {onJumpToLesson && (
                <button
                  type="button"
                  onClick={() => {
                    setFullscreen(false);
                    onJumpToLesson(mindMap.moduleId, mindMap.screenId);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-terracotta)] hover:underline cursor-pointer"
                >
                  View Decision Table
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden shadow-xs">
        {/* Compact Mind Map Toolbar */}
        <div className="px-4 py-2.5 bg-[var(--bg-subtle)]/75 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 font-mono-code text-[10.5px] font-bold px-2 py-0.5 rounded bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] shrink-0">
              <Network className="w-3 h-3" />
              {mindMap.moduleId.toUpperCase()}
            </span>
            <span className="text-xs font-semibold text-[var(--ink-primary)] truncate">
              {mindMap.title}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Tree vs Radial Layout Switcher */}
            <div className="inline-flex rounded-lg p-0.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setLayoutMode('tree')}
                className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold cursor-pointer transition-colors ${
                  layoutMode === 'tree'
                    ? 'bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Tree
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('radial')}
                className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold cursor-pointer transition-colors ${
                  layoutMode === 'radial'
                    ? 'bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Radial
              </button>
            </div>

            <button
              type="button"
              onClick={expandAll}
              className="px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              Expand
            </button>
            <button
              type="button"
              onClick={collapseToBranches}
              className="px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              Fold
            </button>

            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
              className="p-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              title="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono-code text-[10.5px] text-[var(--ink-muted)] w-9 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))))}
              className="p-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              title="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleCopyMarkdown}
              title="Copy keyword Markdown mind map"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              {copiedMd ? (
                <>
                  <Check className="w-3 h-3 text-[var(--accent-sage)]" />
                  <span className="text-[var(--accent-sage)]">MD ✓</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>MD</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              title="Download vector SVG mind map"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--accent-terracotta)] cursor-pointer"
            >
              <Download className="w-3 h-3" />
              SVG
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setFullscreen(true);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-[11px] font-semibold cursor-pointer"
            >
              <Maximize2 className="w-3 h-3" />
              Full Screen
            </button>
          </div>
        </div>

        {renderSvgCanvas(false)}
        {renderInspectorBar(false)}
      </div>

      {/* Fullscreen Mind Map Lightbox (Portaled to document.body so parent overflow/stacking never blocks it) */}
      {fullscreen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] w-screen h-screen bg-black/70 backdrop-blur-xs flex flex-col p-2 sm:p-4"
            onClick={() => setFullscreen(false)}
          >
            <div
              className="w-full h-full flex flex-col rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 py-3 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono-code text-xs font-bold px-2 py-0.5 rounded bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]">
                    {mindMap.moduleId.toUpperCase()}
                  </span>
                  <h3 className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                    {mindMap.title} — Full-Screen Mind Map
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setLayoutMode((m) => (m === 'tree' ? 'radial' : 'tree'))}
                    className="px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-semibold text-[var(--ink-primary)] cursor-pointer"
                  >
                    Layout: {layoutMode === 'tree' ? 'Tree' : 'Radial'}
                  </button>
                  <button
                    type="button"
                    onClick={expandAll}
                    className="px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
                  >
                    Expand All
                  </button>
                  <button
                    type="button"
                    onClick={collapseToBranches}
                    className="px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
                  >
                    Fold
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.2).toFixed(2))))}
                    className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--ink-primary)] cursor-pointer"
                    title="Zoom out (-)"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono-code text-xs text-[var(--ink-muted)] w-12 text-center">
                    {zoom === 1 ? 'Fit' : `${Math.round(zoom * 100)}%`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.2).toFixed(2))))}
                    className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--ink-primary)] cursor-pointer"
                    title="Zoom in (+)"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom(1)}
                    className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--ink-primary)] cursor-pointer"
                    title="Fit to screen (0)"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadSvg}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--accent-terracotta)] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    SVG
                  </button>
                  <button
                    type="button"
                    onClick={() => setFullscreen(false)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] hover:bg-[var(--accent-rose-soft)] text-xs font-semibold text-[var(--ink-primary)] cursor-pointer"
                    title="Close (Esc)"
                  >
                    <X className="w-3.5 h-3.5" />
                    Close
                  </button>
                </div>
              </div>

              {renderSvgCanvas(true)}
              {renderInspectorBar(true)}
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
