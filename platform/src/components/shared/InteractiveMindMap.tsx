import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  Download,
  Lightbulb,
  Maximize2,
  Network,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  exportMindMapToMarkdown,
  exportMindMapToSvg,
  type MindMapBranch,
  type MindMapTone,
  type StructuredMindMap,
} from '../../utils/mindmap-builder';
import { AutoKeywordText } from './KeywordHighlight';

const TONE_STYLES: Record<
  MindMapTone,
  { border: string; bg: string; badge: string; dot: string; line: string }
> = {
  terracotta: {
    border: 'border-[var(--accent-terracotta)]/35',
    bg: 'bg-[var(--accent-clay-soft)]/35',
    badge: 'bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]',
    dot: 'bg-[var(--accent-terracotta)]',
    line: 'border-[var(--accent-terracotta)]/45',
  },
  sky: {
    border: 'border-sky-500/35',
    bg: 'bg-sky-500/8',
    badge: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
    dot: 'bg-sky-500',
    line: 'border-sky-500/45',
  },
  sage: {
    border: 'border-[var(--accent-sage)]/35',
    bg: 'bg-[var(--accent-sage-soft)]/40',
    badge: 'bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]',
    dot: 'bg-[var(--accent-sage)]',
    line: 'border-[var(--accent-sage)]/45',
  },
  amber: {
    border: 'border-[var(--accent-amber)]/35',
    bg: 'bg-[var(--accent-amber-soft)]/45',
    badge: 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]',
    dot: 'bg-[var(--accent-amber)]',
    line: 'border-[var(--accent-amber)]/45',
  },
  rose: {
    border: 'border-[var(--accent-rose)]/35',
    bg: 'bg-[var(--accent-rose-soft)]/40',
    badge: 'bg-[var(--accent-rose-soft)] text-[var(--accent-rose)]',
    dot: 'bg-[var(--accent-rose)]',
    line: 'border-[var(--accent-rose)]/45',
  },
  violet: {
    border: 'border-violet-500/35',
    bg: 'bg-violet-500/8',
    badge: 'bg-violet-500/15 text-violet-700 dark:text-violet-300',
    dot: 'bg-violet-500',
    line: 'border-violet-500/45',
  },
};

const BranchNode: React.FC<{
  branch: MindMapBranch;
  expandedMap: Record<string, boolean>;
  onToggle: (id: string) => void;
  depth?: number;
}> = ({ branch, expandedMap, onToggle, depth = 0 }) => {
  const style = TONE_STYLES[branch.tone] ?? TONE_STYLES.terracotta;
  const isOpen = expandedMap[branch.id] ?? true;
  const hasNested = branch.leaves.length > 0 || (branch.children?.length ?? 0) > 0;
  const itemCount = branch.leaves.length + (branch.children?.length ?? 0);

  return (
    <div className={`relative ${depth > 0 ? 'pl-4 sm:pl-5' : ''}`}>
      {depth > 0 && (
        <span
          aria-hidden
          className={`absolute left-0 top-4 w-4 sm:w-5 border-t-2 ${style.line}`}
        />
      )}

      <div className={`rounded-xl border ${style.border} bg-[var(--bg-surface)] overflow-hidden shadow-2xs`}>
        <button
          type="button"
          onClick={() => hasNested && onToggle(branch.id)}
          className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left ${style.bg} hover:opacity-95 transition-opacity ${
            hasNested ? 'cursor-pointer' : 'cursor-default'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${style.dot}`} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs sm:text-[13px] font-semibold text-[var(--ink-primary)] leading-snug">
                  <AutoKeywordText text={branch.title} />
                </span>
                {branch.badge && (
                  <span className={`px-1.5 py-0.5 rounded font-mono-code text-[9.5px] font-bold uppercase ${style.badge}`}>
                    {branch.badge}
                  </span>
                )}
              </div>
            </div>
          </div>

          {hasNested && (
            <span className="inline-flex items-center gap-1 text-[10.5px] font-mono-code text-[var(--ink-muted)] shrink-0">
              <span>{itemCount}</span>
              {isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </span>
          )}
        </button>

        {isOpen && hasNested && (
          <div className={`px-3.5 py-3 space-y-2.5 border-t ${style.border} bg-[var(--bg-surface)]`}>
            {branch.leaves.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {branch.leaves.map((leaf, idx) => (
                  <div
                    key={idx}
                    className={`rounded-lg px-2.5 py-2 text-xs leading-relaxed border ${
                      leaf.tone === 'warn'
                        ? 'border-[var(--accent-rose)]/30 bg-[var(--accent-rose-soft)]/35 text-[var(--ink-primary)]'
                        : leaf.tone === 'rule'
                          ? 'border-[var(--accent-amber)]/35 bg-[var(--accent-amber-soft)]/45 text-[var(--ink-primary)] sm:col-span-2'
                          : leaf.tone === 'code'
                            ? 'border-violet-500/30 bg-violet-500/8 text-[var(--ink-primary)] sm:col-span-2'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 text-[var(--ink-secondary)]'
                    }`}
                  >
                    <div className="flex items-start gap-1.5">
                      {leaf.tone === 'warn' && (
                        <AlertTriangle className="w-3.5 h-3.5 text-[var(--accent-rose)] shrink-0 mt-0.5" />
                      )}
                      {leaf.tone === 'rule' && (
                        <Lightbulb className="w-3.5 h-3.5 text-[var(--accent-terracotta)] shrink-0 mt-0.5" />
                      )}
                      {leaf.tone === 'code' && (
                        <Code2 className="w-3.5 h-3.5 text-violet-600 dark:text-violet-300 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0 flex-1">
                        {leaf.label && (
                          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)] mb-0.5">
                            {leaf.label}
                          </div>
                        )}
                        <AutoKeywordText text={leaf.text} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {branch.children && branch.children.length > 0 && (
              <div className={`ml-2 pl-2 border-l-2 ${style.line} space-y-2.5 pt-1`}>
                {branch.children.map((child) => (
                  <BranchNode
                    key={child.id}
                    branch={child}
                    expandedMap={expandedMap}
                    onToggle={onToggle}
                    depth={depth + 1}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

interface InteractiveMindMapProps {
  mindMap: StructuredMindMap;
  defaultExpandedLevel?: 'all' | 'top';
  compact?: boolean;
  onJumpToLesson?: (moduleId: string, screenId: string) => void;
}

function buildInitialExpanded(mm: StructuredMindMap, level: 'all' | 'top'): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  const walk = (br: MindMapBranch, depth: number) => {
    map[br.id] = level === 'all' ? true : depth === 0;
    br.children?.forEach((c) => walk(c, depth + 1));
  };
  mm.branches.forEach((b) => walk(b, 0));
  return map;
}

export const InteractiveMindMap: React.FC<InteractiveMindMapProps> = ({
  mindMap,
  defaultExpandedLevel = 'all',
  compact = false,
  onJumpToLesson,
}) => {
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>(() =>
    buildInitialExpanded(mindMap, defaultExpandedLevel)
  );
  const [copiedMd, setCopiedMd] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    setExpandedMap(buildInitialExpanded(mindMap, defaultExpandedLevel));
  }, [mindMap.id, defaultExpandedLevel]);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen]);

  const toggleBranch = (id: string) => {
    setExpandedMap((prev) => ({ ...prev, [id]: !(prev[id] ?? true) }));
  };

  const setAllExpanded = (open: boolean) => {
    const next: Record<string, boolean> = {};
    const walk = (br: MindMapBranch) => {
      next[br.id] = open;
      br.children?.forEach(walk);
    };
    mindMap.branches.forEach(walk);
    setExpandedMap(next);
  };

  const handleCopyMarkdown = () => {
    const md = exportMindMapToMarkdown(mindMap);
    navigator.clipboard?.writeText(md).catch(() => {});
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

  const renderTreeBody = (isModal = false) => (
    <div
      className={isModal ? 'p-5 sm:p-6' : compact ? 'p-3.5' : 'p-4 sm:p-5'}
      style={isModal && zoom !== 1 ? { transform: `scale(${zoom})`, transformOrigin: 'top left', width: `${100 / zoom}%` } : undefined}
    >
      <div className="flex flex-col lg:flex-row lg:items-start gap-4">
        {/* Root Hub Node */}
        <div className="lg:w-64 xl:w-72 shrink-0 rounded-2xl bg-[#18181B] text-[#FAF9F5] border-2 border-[var(--accent-terracotta)]/70 p-4 shadow-sm lg:sticky lg:top-4">
          <div className="inline-flex items-center gap-1.5 font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#F29D80] mb-1.5">
            <Network className="w-3.5 h-3.5" />
            {mindMap.moduleId.toUpperCase()} · {mindMap.kind === 'section' ? 'Section Mind Map' : 'Table Mind Map'}
          </div>
          <h4 className="font-serif-display text-lg leading-snug text-white">
            {mindMap.title}
          </h4>
          <p className="text-[11.5px] text-zinc-400 mt-1.5 leading-relaxed">
            {mindMap.subtitle}
          </p>
          <div className="mt-3 pt-2.5 border-t border-zinc-800 flex items-center justify-between text-[11px] text-zinc-400">
            <span>{mindMap.branches.length} branches</span>
            {onJumpToLesson && (
              <button
                type="button"
                onClick={() => {
                  setFullscreen(false);
                  onJumpToLesson(mindMap.moduleId, mindMap.screenId);
                }}
                className="inline-flex items-center gap-1 text-[#F29D80] hover:underline font-semibold cursor-pointer"
              >
                View Decision Table
                <ArrowUpRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Connected Branch Spine */}
        <div className="flex-1 min-w-0 lg:border-l-2 lg:border-[var(--accent-terracotta)]/35 lg:pl-5 space-y-3">
          {mindMap.branches.map((br) => (
            <div key={br.id} className="relative">
              <span
                aria-hidden
                className="hidden lg:block absolute -left-5 top-5 w-5 border-t-2 border-[var(--accent-terracotta)]/35"
              />
              <BranchNode
                branch={br}
                expandedMap={expandedMap}
                onToggle={toggleBranch}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 overflow-hidden">
        {/* Toolbar */}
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
            <button
              type="button"
              onClick={() => setAllExpanded(true)}
              className="px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              Expand All
            </button>
            <button
              type="button"
              onClick={() => setAllExpanded(false)}
              className="px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              Collapse
            </button>
            <button
              type="button"
              onClick={handleCopyMarkdown}
              title="Copy indented Markdown mind map for XMind / Obsidian / Markmap"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              {copiedMd ? (
                <>
                  <Check className="w-3 h-3 text-[var(--accent-sage)]" />
                  <span className="text-[var(--accent-sage)]">Copied MD</span>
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

        {renderTreeBody(false)}
      </div>

      {/* Fullscreen Lightbox */}
      {fullscreen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex flex-col p-3 sm:p-5"
          onClick={() => setFullscreen(false)}
        >
          <div
            className="w-full max-w-[1440px] mx-auto flex-1 flex flex-col rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono-code text-xs font-bold px-2 py-0.5 rounded bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]">
                  {mindMap.moduleId.toUpperCase()}
                </span>
                <h3 className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                  {mindMap.title} — Detailed Mind Map
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAllExpanded(true)}
                  className="px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
                >
                  Expand All
                </button>
                <button
                  type="button"
                  onClick={() => setAllExpanded(false)}
                  className="px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
                >
                  Collapse
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
                  className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--ink-primary)] cursor-pointer"
                  title="Zoom out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono-code text-xs text-[var(--ink-muted)] w-11 text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))}
                  className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--ink-primary)] cursor-pointer"
                  title="Zoom in"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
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
                  className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--ink-primary)] cursor-pointer"
                  title="Close (Esc)"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-[var(--bg-canvas)]">
              {renderTreeBody(true)}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
