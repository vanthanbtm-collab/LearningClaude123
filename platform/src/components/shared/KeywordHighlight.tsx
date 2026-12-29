import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Lightbulb } from 'lucide-react';
import {
  getKeywordMarkClass,
  KEYWORD_ROLE_META,
  segmentTextWithKeywords,
  type KeywordDensityMode,
  type KeywordMatch,
} from '../../utils/keywords';

interface HoveredKeywordState {
  keyword: KeywordMatch;
  rect: DOMRect;
}

interface KeywordHighlightContextValue {
  enabled: boolean;
  toggle: () => void;
  depth: KeywordDensityMode;
  setDepth: (depth: KeywordDensityMode) => void;
  showTooltip: (keyword: KeywordMatch, rect: DOMRect) => void;
  hideTooltip: () => void;
}

const KeywordHighlightContext = createContext<KeywordHighlightContextValue>({
  enabled: false,
  toggle: () => {},
  depth: 'all',
  setDepth: () => {},
  showTooltip: () => {},
  hideTooltip: () => {},
});

const KeywordHoverCard: React.FC<{ hovered: HoveredKeywordState }> = ({ hovered }) => {
  const { keyword, rect } = hovered;
  const meta = KEYWORD_ROLE_META[keyword.role];

  const cardWidth = 340;
  const half = cardWidth / 2;
  const rawCenter = rect.left + rect.width / 2;
  const clampedLeft = Math.min(Math.max(rawCenter, half + 14), window.innerWidth - half - 14);
  const showBelow = rect.top < 190;
  const top = showBelow ? rect.bottom + 10 : rect.top - 10;

  return (
    <div
      role="tooltip"
      data-keyword-tooltip="true"
      style={{
        position: 'fixed',
        top,
        left: clampedLeft,
        width: `min(${cardWidth}px, calc(100vw - 28px))`,
        transform: showBelow ? 'translate(-50%, 0)' : 'translate(-50%, -100%)',
      }}
      className="z-[60] pointer-events-none rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-2xl p-3.5 animate-[fadeIn_120ms_ease-out]"
    >
      {/* Term Header */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${meta.dotClass}`} />
          <span className="font-semibold text-[13.5px] text-[var(--ink-primary)] truncate">
            {keyword.term}
          </span>
        </div>
        <span
          className={`shrink-0 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${meta.chipClass}`}
        >
          {meta.shortLabel}
        </span>
      </div>

      {/* Simple English Block */}
      <div className="rounded-xl bg-[var(--accent-amber-soft)]/55 border border-[var(--accent-amber)]/20 px-3 py-2 mb-2">
        <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--accent-terracotta)] mb-0.5">
          <Lightbulb className="w-3 h-3" />
          In Simple English
        </div>
        <p className="text-[12.5px] text-[var(--ink-primary)] leading-snug">
          {keyword.simpleEnglish}
        </p>
        {keyword.example && (
          <p className="mt-1.5 pt-1.5 border-t border-[var(--accent-amber)]/20 text-[11.5px] text-[var(--ink-secondary)] leading-snug">
            <strong className="font-semibold text-[var(--ink-primary)]">Example: </strong>
            {keyword.example}
          </p>
        )}
      </div>

      {/* Technical / Exam Context */}
      <p className="text-[11.5px] text-[var(--ink-muted)] leading-snug">
        <strong className="font-semibold text-[var(--ink-secondary)]">In this course: </strong>
        {keyword.summary}
      </p>
    </div>
  );
};

export const KeywordHighlightProvider: React.FC<{
  enabled: boolean;
  toggle: () => void;
  depth: KeywordDensityMode;
  setDepth: (depth: KeywordDensityMode) => void;
  children: React.ReactNode;
}> = ({ enabled, toggle, depth, setDepth, children }) => {
  const [hovered, setHovered] = useState<HoveredKeywordState | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  const showTooltip = useCallback((keyword: KeywordMatch, rect: DOMRect) => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    setHovered({ keyword, rect });
  }, []);

  const hideTooltip = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      setHovered(null);
      hideTimerRef.current = null;
    }, 75);
  }, []);

  // Dismiss tooltip cleanly on scroll, mouse-down drag, or Escape
  useEffect(() => {
    if (!hovered) return;
    const dismiss = () => setHovered(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss();
    };
    window.addEventListener('scroll', dismiss, true);
    window.addEventListener('mousedown', dismiss);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', dismiss, true);
      window.removeEventListener('mousedown', dismiss);
      window.removeEventListener('keydown', onKey);
    };
  }, [hovered]);

  return (
    <KeywordHighlightContext.Provider value={{ enabled, toggle, depth, setDepth, showTooltip, hideTooltip }}>
      {children}
      {hovered && <KeywordHoverCard hovered={hovered} />}
    </KeywordHighlightContext.Provider>
  );
};

export function useKeywordHighlight(): KeywordHighlightContextValue {
  return useContext(KeywordHighlightContext);
}

/**
 * Interactive highlighted technical term with instant plain-English hover card.
 */
export const KeywordMark: React.FC<{
  keyword: KeywordMatch;
  text: string;
}> = ({ keyword, text }) => {
  const { showTooltip, hideTooltip } = useKeywordHighlight();

  return (
    <mark
      data-auto-keyword={keyword.term.toLowerCase()}
      data-keyword-role={keyword.role}
      tabIndex={0}
      onMouseEnter={(e) => {
        // Don't pop tooltip while user is dragging a text selection
        if (e.buttons !== 0) return;
        showTooltip(keyword, e.currentTarget.getBoundingClientRect());
      }}
      onMouseLeave={hideTooltip}
      onFocus={(e) => showTooltip(keyword, e.currentTarget.getBoundingClientRect())}
      onBlur={hideTooltip}
      className={`hl-keyword ${getKeywordMarkClass(keyword.role)} focus:outline-none focus:ring-2 focus:ring-[var(--accent-terracotta)]/50`}
    >
      {text}
    </mark>
  );
};

/**
 * Renders text with crisp inline `code` monospace chips AND automatic role-coded
 * keyword highlighting + hover explanations whenever Auto-Highlight Keywords mode is enabled.
 */
export const AutoKeywordText: React.FC<{ text: string }> = ({ text }) => {
  const { enabled, depth } = useKeywordHighlight();
  if (!text) return null;

  const renderProseChunk = (chunk: string, keyPrefix: string) => {
    if (!enabled) return <React.Fragment key={keyPrefix}>{chunk}</React.Fragment>;
    const segments = segmentTextWithKeywords(chunk, depth);
    return (
      <React.Fragment key={keyPrefix}>
        {segments.map((seg, i) =>
          seg.keyword ? (
            <KeywordMark key={`${keyPrefix}-${i}`} keyword={seg.keyword} text={seg.text} />
          ) : (
            <React.Fragment key={`${keyPrefix}-${i}`}>{seg.text}</React.Fragment>
          )
        )}
      </React.Fragment>
    );
  };

  if (!text.includes('`')) {
    return <>{renderProseChunk(text, 'p0')}</>;
  }

  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, idx) =>
        part.startsWith('`') && part.endsWith('`') && part.length > 2 ? (
          <code
            key={`code-${idx}`}
            className="font-mono-code text-[0.86em] font-medium px-1.5 py-0.5 mx-0.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--ink-primary)] align-baseline"
          >
            {part.slice(1, -1)}
          </code>
        ) : (
          renderProseChunk(part, `p${idx}`)
        )
      )}
    </>
  );
};
