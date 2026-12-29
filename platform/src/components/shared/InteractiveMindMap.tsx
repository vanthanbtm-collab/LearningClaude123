import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  Download,
  GitBranch,
  Info,
  LayoutGrid,
  Maximize2,
  Network,
  RotateCcw,
  Search,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  exportMindMapToMarkdown,
  exportMindMapToSvg,
  SVG_TONE_PALETTE,
  type MindMapBranch,
  type MindMapLeaf,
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

interface SelectedCardInfo {
  id: string;
  title: string;
  subtitle?: string;
  tone: MindMapTone;
  details: DetailEntry[];
}

interface TreeEdge {
  id: string;
  fromId: string;
  toId: string;
  tone: MindMapTone;
  d: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const TONE_STYLES: Record<
  MindMapTone,
  {
    accentBar: string;
    dot: string;
    ring: string;
    softBg: string;
    tagPill: string;
    stroke: string;
  }
> = {
  terracotta: {
    accentBar: 'bg-[#D97757]',
    dot: 'bg-[#D97757]',
    ring: 'ring-[#D97757]/50 border-[#D97757]',
    softBg: 'bg-[#FDF2EE] dark:bg-[#2A1B16]/75',
    tagPill: 'bg-[#FBE3D8] text-[#9A3F24] dark:bg-[#3B231B] dark:text-[#F6B299]',
    stroke: '#D97757',
  },
  sky: {
    accentBar: 'bg-[#0284C7]',
    dot: 'bg-[#0284C7]',
    ring: 'ring-[#0284C7]/50 border-[#0284C7]',
    softBg: 'bg-[#F0F9FF] dark:bg-[#12222E]/75',
    tagPill: 'bg-[#E0F2FE] text-[#075985] dark:bg-[#163145] dark:text-[#7DD3FC]',
    stroke: '#0284C7',
  },
  sage: {
    accentBar: 'bg-[#2F7D57]',
    dot: 'bg-[#2F7D57]',
    ring: 'ring-[#2F7D57]/50 border-[#2F7D57]',
    softBg: 'bg-[#ECFDF5] dark:bg-[#13261E]/75',
    tagPill: 'bg-[#D1FAE5] text-[#166534] dark:bg-[#163628] dark:text-[#86EFAC]',
    stroke: '#2F7D57',
  },
  amber: {
    accentBar: 'bg-[#D97706]',
    dot: 'bg-[#D97706]',
    ring: 'ring-[#D97706]/50 border-[#D97706]',
    softBg: 'bg-[#FFFBEB] dark:bg-[#2A2112]/75',
    tagPill: 'bg-[#FEF3C7] text-[#92400E] dark:bg-[#3D2E14] dark:text-[#FCD34D]',
    stroke: '#D97706',
  },
  rose: {
    accentBar: 'bg-[#E11D48]',
    dot: 'bg-[#E11D48]',
    ring: 'ring-[#E11D48]/50 border-[#E11D48]',
    softBg: 'bg-[#FFF1F2] dark:bg-[#2C141A]/75',
    tagPill: 'bg-[#FFE4E6] text-[#9F1239] dark:bg-[#421923] dark:text-[#FDA4AF]',
    stroke: '#E11D48',
  },
  violet: {
    accentBar: 'bg-[#7C3AED]',
    dot: 'bg-[#7C3AED]',
    ring: 'ring-[#7C3AED]/50 border-[#7C3AED]',
    softBg: 'bg-[#F5F3FF] dark:bg-[#201830]/75',
    tagPill: 'bg-[#EDE9FE] text-[#5B21B6] dark:bg-[#2E2147] dark:text-[#C4B5FD]',
    stroke: '#7C3AED',
  },
};

function leafToneToMindMapTone(leaf: MindMapLeaf, fallback: MindMapTone): MindMapTone {
  if (leaf.tone === 'warn') return 'rose';
  if (leaf.tone === 'rule') return 'amber';
  if (leaf.tone === 'code') return 'violet';
  return fallback;
}

interface MiniBox {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  tone: MindMapTone;
}

interface CardTreeStageProps {
  mindMap: StructuredMindMap;
  treeStyle: 'cards' | 'leaves';
  collapsed: Record<string, boolean>;
  onToggleCollapse: (id: string) => void;
  selectedCard: SelectedCardInfo | null;
  onSelectCard: (info: SelectedCardInfo | null) => void;
  hoveredId: string | null;
  onHoverId: (id: string | null) => void;
  zoom: number;
  onZoomChange: (nextZoom: number) => void;
  searchQuery?: string;
  isModal: boolean;
  compact: boolean;
  onAutoFitScale?: (fitZoom: number) => void;
}

const CardTreeStage: React.FC<CardTreeStageProps> = ({
  mindMap,
  treeStyle,
  collapsed,
  onToggleCollapse,
  selectedCard,
  onSelectCard,
  hoveredId,
  onHoverId,
  zoom,
  onZoomChange,
  searchQuery = '',
  isModal,
  compact,
  onAutoFitScale,
}) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const nodeElMap = useRef<Map<string, HTMLElement>>(new Map());
  const panRef = useRef<{ active: boolean; x: number; y: number; sl: number; st: number }>({
    active: false,
    x: 0,
    y: 0,
    sl: 0,
    st: 0,
  });

  const [edges, setEdges] = useState<TreeEdge[]>([]);
  const [miniBoxes, setMiniBoxes] = useState<MiniBox[]>([]);
  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [vpRect, setVpRect] = useState<{ x: number; y: number; w: number; h: number }>({
    x: 0,
    y: 0,
    w: 1,
    h: 1,
  });

  const registerNode = useCallback((id: string) => {
    return (el: HTMLElement | null) => {
      if (el) nodeElMap.current.set(id, el);
      else nodeElMap.current.delete(id);
    };
  }, []);

  // Build expected edge pairs & ancestry map for hover highlighting
  const { edgeSpecs, parentOf } = useMemo(() => {
    const specs: { id: string; fromId: string; toId: string; tone: MindMapTone }[] = [];
    const parents: Record<string, string> = {};
    const rootId = mindMap.id;

    for (const br of mindMap.branches) {
      specs.push({ id: `${rootId}->${br.id}`, fromId: rootId, toId: br.id, tone: br.tone });
      parents[br.id] = rootId;

      if (collapsed[br.id]) continue;

      // Section Mind Maps with sub-branches (row cards)
      if (br.children && br.children.length > 0) {
        for (const ch of br.children) {
          specs.push({ id: `${br.id}->${ch.id}`, fromId: br.id, toId: ch.id, tone: ch.tone });
          parents[ch.id] = br.id;

          if (treeStyle === 'leaves' && !collapsed[ch.id]) {
            ch.leaves.forEach((lf, li) => {
              const lfId = `${ch.id}-lf-${li}`;
              specs.push({
                id: `${ch.id}->${lfId}`,
                fromId: ch.id,
                toId: lfId,
                tone: leafToneToMindMapTone(lf, ch.tone),
              });
              parents[lfId] = ch.id;
            });
          }
        }
      } else if (treeStyle === 'leaves') {
        // Table Mind Maps in Expanded Leaf Tree mode
        br.leaves.forEach((lf, li) => {
          const lfId = `${br.id}-lf-${li}`;
          specs.push({
            id: `${br.id}->${lfId}`,
            fromId: br.id,
            toId: lfId,
            tone: leafToneToMindMapTone(lf, br.tone),
          });
          parents[lfId] = br.id;
        });
      }
    }
    return { edgeSpecs: specs, parentOf: parents };
  }, [mindMap, treeStyle, collapsed]);

  // Measure DOM card edges and compute live cubic Bezier connectors
  const recomputeEdges = useCallback(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const stageRect = stageEl.getBoundingClientRect();
    const rawW = stageEl.offsetWidth;
    const rawH = stageEl.offsetHeight;
    if (rawW === 0 || rawH === 0) return;

    const scaleX = stageRect.width / rawW || 1;
    const scaleY = stageRect.height / rawH || 1;

    setStageSize((prev) => (prev.w === rawW && prev.h === rawH ? prev : { w: rawW, h: rawH }));

    const nextEdges: TreeEdge[] = [];
    const toneByNodeId: Record<string, MindMapTone> = { [mindMap.id]: 'terracotta' };
    for (const spec of edgeSpecs) {
      toneByNodeId[spec.toId] = spec.tone;
      const fromEl = nodeElMap.current.get(spec.fromId);
      const toEl = nodeElMap.current.get(spec.toId);
      if (!fromEl || !toEl) continue;

      const fRect = fromEl.getBoundingClientRect();
      const tRect = toEl.getBoundingClientRect();

      const x1 = (fRect.right - stageRect.left) / scaleX;
      const y1 = (fRect.top + fRect.height / 2 - stageRect.top) / scaleY;
      const x2 = (tRect.left - stageRect.left) / scaleX;
      const y2 = (tRect.top + tRect.height / 2 - stageRect.top) / scaleY;

      const dx = Math.max(24, (x2 - x1) * 0.52);
      const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${(x1 + dx).toFixed(1)} ${y1.toFixed(1)}, ${(x2 - dx).toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      nextEdges.push({ ...spec, d, x1, y1, x2, y2 });
    }
    setEdges(nextEdges);

    if (isModal) {
      const nextBoxes: MiniBox[] = [];
      nodeElMap.current.forEach((el, id) => {
        const r = el.getBoundingClientRect();
        nextBoxes.push({
          id,
          x: (r.left - stageRect.left) / scaleX,
          y: (r.top - stageRect.top) / scaleY,
          w: r.width / scaleX,
          h: r.height / scaleY,
          tone: toneByNodeId[id] ?? 'terracotta',
        });
      });
      setMiniBoxes(nextBoxes);
    }
  }, [edgeSpecs, isModal, mindMap.id]);

  const syncViewportIndicator = useCallback(() => {
    const vp = viewportRef.current;
    if (!vp || stageSize.w === 0 || stageSize.h === 0) return;
    const totalW = Math.max(1, stageSize.w * zoom);
    const totalH = Math.max(1, stageSize.h * zoom);
    setVpRect({
      x: Math.min(1, vp.scrollLeft / totalW),
      y: Math.min(1, vp.scrollTop / totalH),
      w: Math.min(1, vp.clientWidth / totalW),
      h: Math.min(1, vp.clientHeight / totalH),
    });
  }, [stageSize.w, stageSize.h, zoom]);

  useEffect(() => {
    if (isModal) syncViewportIndicator();
  }, [isModal, syncViewportIndicator]);

  // Compute node search matches when searchQuery is active in Full Screen
  const searchMatchedIds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;
    const matched = new Set<string>();
    if (`${mindMap.title} ${mindMap.shortTitle} ${mindMap.topicCluster}`.toLowerCase().includes(q)) {
      matched.add(mindMap.id);
    }
    for (const br of mindMap.branches) {
      const brHay = `${br.fullTitle ?? br.title} ${br.leaves.map((l) => `${l.tag ?? ''} ${l.text}`).join(' ')}`.toLowerCase();
      if (brHay.includes(q)) matched.add(br.id);
      br.leaves.forEach((lf, li) => {
        if (`${lf.tag ?? ''} ${lf.label ?? ''} ${lf.text}`.toLowerCase().includes(q)) {
          matched.add(`${br.id}-lf-${li}`);
        }
      });
      for (const ch of br.children ?? []) {
        const chHay = `${ch.fullTitle ?? ch.title} ${ch.leaves.map((l) => `${l.tag ?? ''} ${l.text}`).join(' ')}`.toLowerCase();
        if (chHay.includes(q)) matched.add(ch.id);
        ch.leaves.forEach((lf, li) => {
          if (`${lf.tag ?? ''} ${lf.label ?? ''} ${lf.text}`.toLowerCase().includes(q)) {
            matched.add(`${ch.id}-lf-${li}`);
          }
        });
      }
    }
    return matched;
  }, [mindMap, searchQuery]);

  // Smoothly scroll first matched node into view when searching
  useEffect(() => {
    if (!searchMatchedIds || searchMatchedIds.size === 0) return;
    const firstId = Array.from(searchMatchedIds)[0];
    const el = nodeElMap.current.get(firstId);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
  }, [searchMatchedIds]);

  useLayoutEffect(() => {
    recomputeEdges();
    const raf = window.requestAnimationFrame(recomputeEdges);
    return () => window.cancelAnimationFrame(raf);
  }, [recomputeEdges, zoom, isModal]);

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => recomputeEdges());
    ro.observe(stageEl);
    window.addEventListener('resize', recomputeEdges);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', recomputeEdges);
    };
  }, [recomputeEdges]);

  // Expose ideal fit zoom for Full Screen / Fit button
  useEffect(() => {
    if (!onAutoFitScale || !viewportRef.current || stageSize.w === 0 || stageSize.h === 0) return;
    const vp = viewportRef.current;
    const availW = Math.max(320, vp.clientWidth - 24);
    const availH = Math.max(240, vp.clientHeight - 24);
    const fit = Math.min(1, availW / stageSize.w, availH / stageSize.h);
    onAutoFitScale(Math.max(0.55, Number(fit.toFixed(2))));
  }, [stageSize.w, stageSize.h, onAutoFitScale]);

  // Compute active path nodes for hover/selection focus
  const activeNodeSet = useMemo(() => {
    const focusId = hoveredId ?? selectedCard?.id ?? null;
    if (!focusId) return null;
    const set = new Set<string>([focusId]);
    let cur: string | undefined = focusId;
    while (cur && parentOf[cur]) {
      set.add(parentOf[cur]);
      cur = parentOf[cur];
    }
    // Also include direct children of focused node
    for (const spec of edgeSpecs) {
      if (spec.fromId === focusId) set.add(spec.toId);
    }
    return set;
  }, [hoveredId, selectedCard?.id, parentOf, edgeSpecs]);

  const selectBranchCard = (br: MindMapBranch) => {
    const details: DetailEntry[] = br.leaves.map((l) => ({
      label: l.label || 'Key Point',
      tag: l.tag,
      text: l.text,
      tone: l.tone,
    }));
    if (details.length === 0 && br.children && br.children.length > 0) {
      for (const ch of br.children) {
        details.push({
          label: ch.fullTitle ?? ch.title,
          tag: 'TOPIC',
          text: ch.leaves.map((l) => (l.tag ? `[${l.tag}] ${l.text}` : l.text)).join(' · ') || ch.title,
        });
      }
    }
    onSelectCard({
      id: br.id,
      title: br.fullTitle ?? br.title,
      subtitle: br.subtitle,
      tone: br.tone,
      details,
    });
  };

  const selectLeafCard = (br: MindMapBranch, lf: MindMapLeaf, lfId: string) => {
    onSelectCard({
      id: lfId,
      title: lf.label ? `${br.fullTitle ?? br.title} · ${lf.label}` : (br.fullTitle ?? br.title),
      tone: leafToneToMindMapTone(lf, br.tone),
      details: [
        {
          label: lf.label || 'Engineering Rule',
          tag: lf.tag,
          text: lf.text,
          tone: lf.tone,
        },
      ],
    });
  };

  const renderInlineLeafRows = (leaves: MindMapLeaf[], parentTone: MindMapTone) => (
    <div className="divide-y divide-[var(--border-subtle)]/75">
      {leaves.map((lf, li) => {
        const lTone = leafToneToMindMapTone(lf, parentTone);
        const lStyle = TONE_STYLES[lTone];
        const isTrap = lf.tone === 'warn';
        return (
          <div
            key={li}
            className={`px-3.5 py-2 flex items-start gap-2.5 text-[12px] leading-snug ${
              isTrap ? 'bg-[var(--accent-rose-soft)]/50' : ''
            }`}
          >
            <span
              className={`shrink-0 mt-0.5 font-mono-code text-[9.5px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md ${lStyle.tagPill}`}
            >
              {lf.tag || 'KEY'}
            </span>
            <span className="text-[var(--ink-secondary)] break-words min-w-0">
              <AutoKeywordText text={lf.text} />
            </span>
          </div>
        );
      })}
    </div>
  );

  const renderLeafCardsColumn = (parentBr: MindMapBranch) => (
    <div className="flex flex-col gap-2.5 justify-center">
      {parentBr.leaves.map((lf, li) => {
        const lfId = `${parentBr.id}-lf-${li}`;
        const lTone = leafToneToMindMapTone(lf, parentBr.tone);
        const lStyle = TONE_STYLES[lTone];
        const isSelected = selectedCard?.id === lfId;
        const isDimmed = activeNodeSet !== null && !activeNodeSet.has(lfId);
        const isTrap = lf.tone === 'warn';

        return (
          <div
            key={lfId}
            ref={registerNode(lfId)}
            onClick={(e) => {
              e.stopPropagation();
              selectLeafCard(parentBr, lf, lfId);
            }}
            onMouseEnter={() => onHoverId(lfId)}
            onMouseLeave={() => onHoverId(null)}
            className={`card-tree-node w-[285px] sm:w-[320px] rounded-xl border bg-[var(--bg-surface)] overflow-hidden cursor-pointer ${
              isSelected
                ? `ring-2 ${lStyle.ring}`
                : isTrap
                  ? 'border-[var(--accent-rose)]/40 bg-[var(--accent-rose-soft)]/35'
                  : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
            } ${isDimmed ? 'opacity-55' : 'opacity-100'}`}
          >
            <div className="px-3 py-2 flex items-start gap-2 text-[12px] leading-snug">
              <span
                className={`shrink-0 mt-0.5 font-mono-code text-[9.5px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md ${lStyle.tagPill}`}
              >
                {lf.tag || 'KEY'}
              </span>
              <div className="min-w-0 flex-1">
                {lf.label && (
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-0.5">
                    {lf.label}
                  </div>
                )}
                <div className="text-[var(--ink-primary)] break-words">
                  <AutoKeywordText text={lf.text} />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  const scaledW = stageSize.w > 0 ? Math.ceil(stageSize.w * zoom) : undefined;
  const scaledH = stageSize.h > 0 ? Math.ceil(stageSize.h * zoom) : undefined;

  return (
    <div className={`relative ${isModal ? 'flex-1 min-h-0 flex flex-col' : ''}`}>
    <div
      ref={viewportRef}
      onScroll={isModal ? syncViewportIndicator : undefined}
      onWheel={(e) => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          const delta = e.deltaY < 0 ? 0.1 : -0.1;
          const next = Math.min(1.8, Math.max(0.5, Number((zoom + delta).toFixed(2))));
          onZoomChange(next);
        }
      }}
      onMouseDown={(e) => {
        if (!viewportRef.current) return;
        if ((e.target as HTMLElement).closest('[data-card-interactive="true"], button')) return;
        panRef.current = {
          active: true,
          x: e.clientX,
          y: e.clientY,
          sl: viewportRef.current.scrollLeft,
          st: viewportRef.current.scrollTop,
        };
      }}
      onMouseMove={(e) => {
        if (!panRef.current.active || !viewportRef.current) return;
        viewportRef.current.scrollLeft = panRef.current.sl - (e.clientX - panRef.current.x);
        viewportRef.current.scrollTop = panRef.current.st - (e.clientY - panRef.current.y);
      }}
      onMouseUp={() => {
        panRef.current.active = false;
      }}
      onMouseLeave={() => {
        panRef.current.active = false;
      }}
      className={`overflow-auto bg-dot-grid cursor-grab active:cursor-grabbing ${
        isModal
          ? 'flex-1 min-h-0 p-3 sm:p-5'
          : compact
            ? 'max-h-[580px] p-2'
            : 'max-h-[680px] p-3'
      }`}
    >
      {/* Sized outer wrapper guarantees accurate scrollbars when scaled */}
      <div
        className="relative mx-auto"
        style={{
          width: scaledW ? `${scaledW}px` : 'max-content',
          height: scaledH ? `${scaledH}px` : 'auto',
          minWidth: scaledW ? `${scaledW}px` : undefined,
        }}
      >
        <div
          ref={stageRef}
          style={{
            transform: zoom === 1 ? undefined : `scale(${zoom})`,
            transformOrigin: 'top left',
          }}
          className="relative inline-flex items-center gap-12 sm:gap-14 p-5 sm:p-7 select-none"
        >
          {/* Live Synchronized SVG Bezier Connector Layer */}
          <svg
            width={stageSize.w || 1}
            height={stageSize.h || 1}
            className="pointer-events-none absolute inset-0 overflow-visible z-0"
            aria-hidden="true"
          >
            {edges.map((edge) => {
              const pal = SVG_TONE_PALETTE[edge.tone] ?? SVG_TONE_PALETTE.terracotta;
              const isHighlighted =
                activeNodeSet !== null &&
                activeNodeSet.has(edge.fromId) &&
                activeNodeSet.has(edge.toId);
              const isDimmed = activeNodeSet !== null && !isHighlighted;
              return (
                <g key={edge.id}>
                  <path
                    d={edge.d}
                    fill="none"
                    stroke={pal.stroke}
                    strokeWidth={isHighlighted ? 2.8 : 2}
                    strokeLinecap="round"
                    opacity={isHighlighted ? 1 : isDimmed ? 0.25 : 0.72}
                    style={{ transition: 'opacity 150ms ease, stroke-width 150ms ease' }}
                  />
                  <circle
                    cx={edge.x1}
                    cy={edge.y1}
                    r={3.2}
                    fill={pal.stroke}
                    opacity={isHighlighted ? 1 : isDimmed ? 0.25 : 0.8}
                  />
                  <circle
                    cx={edge.x2}
                    cy={edge.y2}
                    r={3.2}
                    fill={pal.stroke}
                    opacity={isHighlighted ? 1 : isDimmed ? 0.25 : 0.8}
                  />
                </g>
              );
            })}
          </svg>

          {/* Column 1: Root Topic Card */}
          <div
            ref={registerNode(mindMap.id)}
            data-card-interactive="true"
            onClick={() =>
              onSelectCard({
                id: mindMap.id,
                title: mindMap.title,
                subtitle: mindMap.subtitle,
                tone: 'terracotta',
                details: mindMap.examRule
                  ? [{ label: 'Core Exam Rule', tag: 'RULE', text: mindMap.examRule, tone: 'rule' }]
                  : [{ label: 'Overview', tag: 'MAP', text: mindMap.subtitle }],
              })
            }
            onMouseEnter={() => onHoverId(mindMap.id)}
            onMouseLeave={() => onHoverId(null)}
            className={`relative z-10 card-tree-node w-[225px] sm:w-[245px] shrink-0 rounded-2xl bg-[#18181B] text-white border-2 overflow-hidden cursor-pointer ${
              selectedCard?.id === mindMap.id
                ? 'border-[#F29D80] ring-2 ring-[#D97757]/45'
                : 'border-[#D97757]/85 hover:border-[#F29D80]'
            }`}
          >
            <div className="h-1.5 w-full bg-gradient-to-r from-[#D97757] via-[#F29D80] to-[#E9A58D]" />
            <div className="p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-code text-[10px] font-bold uppercase tracking-[0.12em] text-[#F29D80]">
                  {mindMap.moduleId.toUpperCase()} · {mindMap.kind === 'section' ? 'SECTION TREE' : 'DECISION TREE'}
                </span>
                <span className="font-mono-code text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-zinc-200">
                  {mindMap.branches.length}
                </span>
              </div>
              <h4 className="text-[14.5px] font-bold leading-snug text-white">
                {mindMap.shortTitle}
              </h4>
              <p className="text-[11px] text-zinc-400 leading-snug">
                {mindMap.topicCluster}
              </p>
            </div>
          </div>

          {/* Column 2+: Branch Cards & Child Trees */}
          <div className="relative z-10 flex flex-col gap-4 justify-center">
            {mindMap.branches.map((br) => {
              const style = TONE_STYLES[br.tone] ?? TONE_STYLES.terracotta;
              const isCollapsed = Boolean(collapsed[br.id]);
              const hasSubBranches = Boolean(br.children && br.children.length > 0);
              const hasExpandableLeaves = treeStyle === 'leaves' && br.leaves.length > 0;
              const hasInlineBody = !hasSubBranches && treeStyle === 'cards' && br.leaves.length > 0;
              const isSelected = selectedCard?.id === br.id;
              const isSearchHit = Boolean(searchMatchedIds?.has(br.id));
              const isDimmed =
                (searchMatchedIds !== null && !isSearchHit) ||
                (activeNodeSet !== null && !activeNodeSet.has(br.id));

              return (
                <div key={br.id} className="flex items-center gap-10 sm:gap-12">
                  {/* Level-1 Structured Branch Card */}
                  <div
                    ref={registerNode(br.id)}
                    data-card-interactive="true"
                    onClick={() => selectBranchCard(br)}
                    onMouseEnter={() => onHoverId(br.id)}
                    onMouseLeave={() => onHoverId(null)}
                    className={`card-tree-node rounded-2xl border bg-[var(--bg-surface)] overflow-hidden cursor-pointer shrink-0 ${
                      hasInlineBody
                        ? 'w-[340px] sm:w-[390px]'
                        : hasSubBranches
                          ? 'w-[250px] sm:w-[270px]'
                          : 'w-[240px] sm:w-[265px]'
                    } ${
                      isSearchHit
                        ? 'ring-2 ring-amber-400 border-amber-500'
                        : isSelected
                          ? `ring-2 ${style.ring}`
                          : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                    } ${isDimmed ? 'opacity-40' : 'opacity-100'}`}
                  >
                    {/* Colored Top Accent Stripe */}
                    <div className={`h-1 w-full ${style.accentBar}`} />

                    {/* Card Header */}
                    <div
                      className={`px-3.5 py-2.5 flex items-start justify-between gap-2 ${
                        hasInlineBody && !isCollapsed ? `${style.softBg} border-b border-[var(--border-subtle)]/80` : ''
                      }`}
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1 ${style.dot}`} />
                        <div className="min-w-0">
                          <div className="text-[13px] font-bold text-[var(--ink-primary)] leading-snug">
                            {br.fullTitle ?? br.title}
                          </div>
                          {br.badge && (
                            <span
                              className={`inline-block mt-1 font-mono-code text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded ${style.tagPill}`}
                            >
                              {br.badge}
                            </span>
                          )}
                        </div>
                      </div>

                      {(hasSubBranches || hasExpandableLeaves || hasInlineBody) && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleCollapse(br.id);
                          }}
                          title={isCollapsed ? 'Expand branch' : 'Fold branch'}
                          className="shrink-0 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[10.5px] font-mono-code font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                        >
                          {isCollapsed ? (
                            <>
                              <ChevronRight className="w-3 h-3" />
                              <span>{hasSubBranches ? br.children!.length : br.leaves.length}</span>
                            </>
                          ) : (
                            <ChevronDown className="w-3 h-3" />
                          )}
                        </button>
                      )}
                    </div>

                    {/* Inline Tagged Rows inside Card (Default Heptabase Card-Tree mode!) */}
                    {hasInlineBody && !isCollapsed && renderInlineLeafRows(br.leaves, br.tone)}

                    {/* Section Matrix Card: show concise Rule/Lab preview inside header card */}
                    {hasSubBranches && br.leaves.length > 0 && !isCollapsed && (
                      <div className="px-3.5 py-2 border-t border-[var(--border-subtle)]/75 bg-[var(--bg-subtle)]/40 text-[11px] text-[var(--ink-secondary)] leading-snug">
                        <span className="font-mono-code text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] mr-1.5">
                          {br.leaves[0].tag || 'RULE'}
                        </span>
                        <AutoKeywordText text={br.leaves[0].keyword} />
                      </div>
                    )}
                  </div>

                  {/* Level-2 Sub-Branch Cards (for Big Section Mind Maps) */}
                  {hasSubBranches && !isCollapsed && (
                    <div className="flex flex-col gap-3 justify-center">
                      {br.children!.map((ch) => {
                        const cStyle = TONE_STYLES[ch.tone] ?? style;
                        const cCollapsed = Boolean(collapsed[ch.id]);
                        const cSelected = selectedCard?.id === ch.id;
                        const cSearchHit = Boolean(searchMatchedIds?.has(ch.id));
                        const cDimmed =
                          (searchMatchedIds !== null && !cSearchHit) ||
                          (activeNodeSet !== null && !activeNodeSet.has(ch.id));

                        return (
                          <div key={ch.id} className="flex items-center gap-9">
                            <div
                              ref={registerNode(ch.id)}
                              data-card-interactive="true"
                              onClick={() => selectBranchCard(ch)}
                              onMouseEnter={() => onHoverId(ch.id)}
                              onMouseLeave={() => onHoverId(null)}
                              className={`card-tree-node rounded-xl border bg-[var(--bg-surface)] overflow-hidden cursor-pointer shrink-0 ${
                                treeStyle === 'cards' ? 'w-[300px] sm:w-[335px]' : 'w-[220px] sm:w-[240px]'
                              } ${
                                cSearchHit
                                  ? 'ring-2 ring-amber-400 border-amber-500'
                                  : cSelected
                                    ? `ring-2 ${cStyle.ring}`
                                    : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                              } ${cDimmed ? 'opacity-40' : 'opacity-100'}`}
                            >
                              <div className={`h-0.5 w-full ${cStyle.accentBar}`} />
                              <div className="px-3 py-2 flex items-start justify-between gap-2 bg-[var(--bg-subtle)]/35">
                                <div className="flex items-start gap-2 min-w-0">
                                  <span className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${cStyle.dot}`} />
                                  <span className="text-[12.5px] font-semibold text-[var(--ink-primary)] leading-snug">
                                    {ch.fullTitle ?? ch.title}
                                  </span>
                                </div>
                                {ch.leaves.length > 0 && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onToggleCollapse(ch.id);
                                    }}
                                    className="shrink-0 p-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                                    title={cCollapsed ? 'Expand details' : 'Fold details'}
                                  >
                                    {cCollapsed ? (
                                      <ChevronRight className="w-3 h-3" />
                                    ) : (
                                      <ChevronDown className="w-3 h-3" />
                                    )}
                                  </button>
                                )}
                              </div>

                              {treeStyle === 'cards' && !cCollapsed && ch.leaves.length > 0 && (
                                <div className="border-t border-[var(--border-subtle)]/70">
                                  {renderInlineLeafRows(ch.leaves, ch.tone)}
                                </div>
                              )}
                            </div>

                            {/* Level-3 Leaf Cards when in Expanded Leaf Tree mode */}
                            {treeStyle === 'leaves' && !cCollapsed && ch.leaves.length > 0 && (
                              renderLeafCardsColumn(ch)
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Level-2 Leaf Cards for Table Mind Maps when in Expanded Leaf Tree mode */}
                  {!hasSubBranches && hasExpandableLeaves && !isCollapsed && renderLeafCardsColumn(br)}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>

    {/* Interactive Corner Minimap in Full-Screen Mode */}
    {isModal && stageSize.w > 0 && stageSize.h > 0 && miniBoxes.length > 0 && (
      <div
        title="Click anywhere on Minimap to jump across the Card-Style Tree"
        onClick={(e) => {
          const vp = viewportRef.current;
          if (!vp) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const rx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          const ry = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
          vp.scrollTo({
            left: rx * stageSize.w * zoom - vp.clientWidth / 2,
            top: ry * stageSize.h * zoom - vp.clientHeight / 2,
            behavior: 'smooth',
          });
        }}
        className="hidden sm:block absolute bottom-3 right-3 z-30 w-44 h-28 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/92 backdrop-blur-xs shadow-lg overflow-hidden cursor-crosshair p-1.5"
      >
        <svg
          viewBox={`0 0 ${stageSize.w} ${stageSize.h}`}
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-full"
        >
          {miniBoxes.map((b) => {
            const pal = SVG_TONE_PALETTE[b.tone] ?? SVG_TONE_PALETTE.terracotta;
            const isHit = Boolean(searchMatchedIds?.has(b.id));
            return (
              <rect
                key={b.id}
                x={b.x}
                y={b.y}
                width={b.w}
                height={b.h}
                rx={12}
                fill={isHit ? '#F59E0B' : pal.stroke}
                opacity={isHit ? 0.95 : 0.45}
              />
            );
          })}
          <rect
            x={vpRect.x * stageSize.w}
            y={vpRect.y * stageSize.h}
            width={Math.max(40, vpRect.w * stageSize.w)}
            height={Math.max(30, vpRect.h * stageSize.h)}
            rx={10}
            fill="rgba(217, 119, 87, 0.14)"
            stroke="#D97757"
            strokeWidth={Math.max(8, stageSize.w * 0.012)}
          />
        </svg>
      </div>
    )}
    </div>
  );
};

interface InteractiveMindMapProps {
  mindMap: StructuredMindMap;
  defaultExpandedLevel?: 'all' | 'top';
  compact?: boolean;
  onJumpToLesson?: (moduleId: string, screenId: string) => void;
}

function buildInitialCollapsed(mm: StructuredMindMap, level: 'all' | 'top'): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  if (level === 'all') return map;
  // In 'top' mode (for Big Sections with many rows), show Root -> Matrix Cards -> Row Card Titles cleanly,
  // collapsing each row card's body until clicked so the whole section fits cleanly on screen!
  for (const br of mm.branches) {
    if (br.children && br.children.length > 0) {
      for (const ch of br.children) {
        if (ch.leaves.length > 0) {
          map[ch.id] = true;
        }
      }
    }
  }
  return map;
}

export const InteractiveMindMap: React.FC<InteractiveMindMapProps> = ({
  mindMap,
  defaultExpandedLevel = 'all',
  compact = false,
  onJumpToLesson,
}) => {
  const [treeStyle, setTreeStyle] = useState<'cards' | 'leaves'>('cards');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>(() =>
    buildInitialCollapsed(mindMap, defaultExpandedLevel)
  );
  const [selectedCard, setSelectedCard] = useState<SelectedCardInfo | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [fitZoom, setFitZoom] = useState(1);
  const [copiedMd, setCopiedMd] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setCollapsed(buildInitialCollapsed(mindMap, defaultExpandedLevel));
    setSelectedCard(null);
  }, [mindMap, defaultExpandedLevel]);

  useEffect(() => {
    if (!fullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
      if (e.key === 'Escape') {
        if (searchQuery) setSearchQuery('');
        else setFullscreen(false);
      } else if (typing) {
        return;
      } else if (e.key === '+' || e.key === '=')
        setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))));
      else if (e.key === '-') setZoom((z) => Math.max(0.55, Number((z - 0.15).toFixed(2))));
      else if (e.key === '0') setZoom(fitZoom);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [fullscreen, fitZoom, searchQuery]);

  const toggleCollapse = (id: string) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = () => setCollapsed({});

  const collapseToBranches = () => {
    const next: Record<string, boolean> = {};
    for (const br of mindMap.branches) {
      next[br.id] = true;
      if (br.children) {
        for (const ch of br.children) next[ch.id] = true;
      }
    }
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

  const renderInspectorBar = (isModal = false) => (
    <div
      className={`px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] shrink-0 ${
        isModal ? 'max-h-[28vh] overflow-y-auto' : ''
      }`}
    >
      <div className="max-w-5xl mx-auto">
        {selectedCard ? (
          <div className="space-y-2 animate-[cardReveal_150ms_ease-out]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="font-mono-code text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]">
                  Focused Card
                </span>
                <strong className="text-[13.5px] text-[var(--ink-primary)]">
                  {selectedCard.title}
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
                  onClick={() => setSelectedCard(null)}
                  className="p-1 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                  title="Clear focus"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {selectedCard.details.length > 0 && (
              <div className="grid grid-cols-1 gap-1.5">
                {selectedCard.details.map((entry, idx) => (
                  <div
                    key={idx}
                    className={`rounded-lg px-3 py-1.5 text-[12.5px] leading-relaxed border ${
                      entry.tone === 'warn'
                        ? 'bg-[var(--accent-rose-soft)]/55 border-[var(--accent-rose)]/25'
                        : 'bg-[var(--bg-subtle)]/60 border-[var(--border-subtle)]'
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
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
            <div className="flex-1 min-w-0">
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
                  Hover any card to trace its branch · Click to focus details · Drag canvas to pan.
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

  const renderToolbarButtons = (isModal: boolean) => (
    <div className="flex flex-wrap items-center gap-1.5">
      {/* Structured Cards vs Expanded Leaf Tree Switcher */}
      <div className="inline-flex rounded-lg p-0.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
        <button
          type="button"
          onClick={() => setTreeStyle('cards')}
          title="Heptabase-style Structured Cards (full rows cleanly inside each branch card)"
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
            treeStyle === 'cards'
              ? 'bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]'
              : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
          }`}
        >
          <LayoutGrid className="w-3 h-3" />
          Card Tree
        </button>
        <button
          type="button"
          onClick={() => setTreeStyle('leaves')}
          title="Expanded Leaf Tree (fans each tagged row out into its own connected leaf card)"
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
            treeStyle === 'leaves'
              ? 'bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]'
              : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
          }`}
        >
          <GitBranch className="w-3 h-3" />
          Leaf Tree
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
        onClick={() => setZoom((z) => Math.max(0.55, Number((z - 0.15).toFixed(2))))}
        className="p-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
        title="Zoom out (-)"
      >
        <ZoomOut className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={() => setZoom(isModal ? fitZoom : 1)}
        title="Reset / Fit zoom (0)"
        className="font-mono-code text-[10.5px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] px-1.5 py-0.5 rounded hover:bg-[var(--bg-subtle)] cursor-pointer"
      >
        {Math.round(zoom * 100)}%
      </button>
      <button
        type="button"
        onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))))}
        className="p-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
        title="Zoom in (+)"
      >
        <ZoomIn className="w-3.5 h-3.5" />
      </button>

      {isModal && (
        <button
          type="button"
          onClick={() => setZoom(fitZoom)}
          className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--ink-primary)] cursor-pointer"
          title="Fit tree to screen (0)"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      )}

      <button
        type="button"
        onClick={handleCopyMarkdown}
        title="Copy Markdown mind map outline"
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
        title="Download offline SVG mind map"
        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--accent-terracotta)] cursor-pointer"
      >
        <Download className="w-3 h-3" />
        SVG
      </button>

      {isModal ? (
        <button
          type="button"
          onClick={() => setFullscreen(false)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] hover:bg-[var(--accent-rose-soft)] text-xs font-semibold text-[var(--ink-primary)] cursor-pointer"
          title="Close (Esc)"
        >
          <X className="w-3.5 h-3.5" />
          Close
        </button>
      ) : (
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
      )}
    </div>
  );

  return (
    <>
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden shadow-xs">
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
          {renderToolbarButtons(false)}
        </div>

        <CardTreeStage
          mindMap={mindMap}
          treeStyle={treeStyle}
          collapsed={collapsed}
          onToggleCollapse={toggleCollapse}
          selectedCard={selectedCard}
          onSelectCard={setSelectedCard}
          hoveredId={hoveredId}
          onHoverId={setHoveredId}
          zoom={zoom}
          onZoomChange={setZoom}
          isModal={false}
          compact={compact}
        />

        {renderInspectorBar(false)}
      </div>

      {/* Fullscreen Card-Tree Canvas Modal (Portaled to document.body at z-[9999]) */}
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
                    {mindMap.title} — Card-Style Tree
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {/* Search & Highlight Nodes inside Full Screen */}
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Find node…"
                      className="w-36 sm:w-44 pl-8 pr-6 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-terracotta)]"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                        aria-label="Clear node search"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  {renderToolbarButtons(true)}
                </div>
              </div>

              <CardTreeStage
                mindMap={mindMap}
                treeStyle={treeStyle}
                collapsed={collapsed}
                onToggleCollapse={toggleCollapse}
                selectedCard={selectedCard}
                onSelectCard={setSelectedCard}
                hoveredId={hoveredId}
                onHoverId={setHoveredId}
                zoom={zoom}
                onZoomChange={setZoom}
                searchQuery={searchQuery}
                isModal={true}
                compact={false}
                onAutoFitScale={setFitZoom}
              />

              {renderInspectorBar(true)}
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
