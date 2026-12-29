import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  FileCheck2,
  GraduationCap,
  Highlighter,
  Layers,
  Lightbulb,
  Menu,
  MessageSquarePlus,
  Network,
  NotebookPen,
  Search,
  Sparkles,
  Table2,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import type { CourseModule, CourseScreen, ReferenceTableEntry, ScreenKind } from '../../types/curriculum';
import type { QuizQuestion } from '../../types/quiz';
import type { PracticeLab } from '../../types/studio';
import type { HighlightColor, TextHighlight, UserProgressState } from '../../types/progress';
import { getHighlightDotClass, HIGHLIGHT_SWATCHES } from '../../utils/highlights';
import {
  extractKeywordsFromBlocks,
  extractKeywordsFromModule,
  findBestKeywordInText,
  KEYWORD_ROLE_META,
  type KeywordRole,
} from '../../utils/keywords';
import { useKeywordHighlight } from '../shared/KeywordHighlight';
import { getMindMapByModule } from '../../data/mindmaps';
import { ContentBlockRenderer } from './ContentBlockRenderer';
import { MindMapCard } from '../shared/MindMapViewer';
import { DecisionTableCard } from '../shared/DecisionTableCard';
import { DecisionTableTrainer } from '../shared/DecisionTableTrainer';
import { QuestionCard } from '../quiz/QuestionCard';
import {
  buildDecisionFlashcards,
  buildMatrixDrillQuestions,
  buildScenarioDrillQuestions,
} from '../../utils/decision-study';

interface StudyHubViewProps {
  modules: CourseModule[];
  activeModuleId: string;
  activeScreenId: string;
  initialContentMode?: 'read' | 'terms' | 'tables';
  questions: QuizQuestion[];
  labs: PracticeLab[];
  tables: ReferenceTableEntry[];
  progress: UserProgressState;
  onSelectScreen: (moduleId: string, screenId: string) => void;
  onToggleComplete: (screenId: string, force?: boolean) => void;
  onToggleBookmark: (screenId: string) => void;
  onSaveNote: (screenId: string, note: string) => void;
  onAddHighlight: (screenId: string, text: string, color?: HighlightColor, note?: string) => void;
  onRemoveHighlight: (screenId: string, highlightId: string) => void;
  onUpdateHighlight: (screenId: string, highlightId: string, patch: { color?: HighlightColor; note?: string }) => void;
  onRecordAnswer: (questionId: string, isCorrect: boolean) => void;
  onToggleFlag: (questionId: string) => void;
  onMarkDecisionCard: (cardId: string, status: 'mastered' | 'review') => void;
  onRecordDecisionDrill: (drillId: string, isCorrect: boolean, currentStreak: number) => void;
  onOpenLab: (labId: string) => void;
}

const KIND_BADGE: Record<ScreenKind, { label: string; color: string }> = {
  orientation: { label: 'Orientation', color: 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)]' },
  teaching: { label: 'Teaching', color: 'bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]' },
  'watch-out': { label: 'Watch Out', color: 'bg-[var(--accent-rose-soft)] text-[var(--accent-rose)]' },
  checkpoint: { label: 'Checkpoint', color: 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]' },
  quiz: { label: 'Module Quiz', color: 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]' },
  exercise: { label: 'Exercise', color: 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]' },
  cumulative: { label: 'Cumulative Task', color: 'bg-zinc-900 text-[#F29D80]' },
  recap: { label: 'Recap', color: 'bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]' },
  glossary: { label: 'Glossary', color: 'bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]' },
  complete: { label: 'Complete', color: 'bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]' },
};

interface SelectionToolbarState {
  text: string;
  top: number;
  left: number;
  showNoteInput: boolean;
  noteDraft: string;
  selectedColor: HighlightColor;
}

interface ActiveMarkPopover {
  highlight: TextHighlight;
  top: number;
  left: number;
  noteDraft: string;
}

export const StudyHubView: React.FC<StudyHubViewProps> = ({
  modules,
  activeModuleId,
  activeScreenId,
  initialContentMode = 'read',
  questions,
  labs,
  tables,
  progress,
  onSelectScreen,
  onToggleComplete,
  onToggleBookmark,
  onSaveNote,
  onAddHighlight,
  onRemoveHighlight,
  onUpdateHighlight,
  onRecordAnswer,
  onToggleFlag,
  onMarkDecisionCard,
  onRecordDecisionDrill,
  onOpenLab,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({
    [activeModuleId]: true,
  });
  const [filterMode, setFilterMode] = useState<'all' | 'unread' | 'bookmarked' | 'highlighted'>('all');
  const [contentMode, setContentMode] = useState<'read' | 'tables' | 'quiz' | 'mindmap' | 'terms'>(initialContentMode);
  const [termScope, setTermScope] = useState<'module' | 'screen'>('module');
  const [termRoleFilter, setTermRoleFilter] = useState<'all' | KeywordRole>('all');
  const [termSearch, setTermSearch] = useState('');
  const [tableScope, setTableScope] = useState<'lesson' | 'module'>(initialContentMode === 'tables' ? 'module' : 'lesson');
  const [tableStudyMode, setTableStudyMode] = useState<'browse' | 'flashcards' | 'quiz'>('browse');
  const [focusedStudyTable, setFocusedStudyTable] = useState<ReferenceTableEntry | null>(null);
  const [tableSourceFilter, setTableSourceFilter] = useState<'all' | 'cheatsheet' | 'course'>('all');
  const [tableSearch, setTableSearch] = useState('');

  // Highlighting UX state
  const [quickHighlightMode, setQuickHighlightMode] = useState(false);
  const [penColor, setPenColor] = useState<HighlightColor>('yellow');
  const [selectionToolbar, setSelectionToolbar] = useState<SelectionToolbarState | null>(null);
  const [activeMarkPopover, setActiveMarkPopover] = useState<ActiveMarkPopover | null>(null);
  const [showHighlightsTray, setShowHighlightsTray] = useState(false);
  const [copiedSelection, setCopiedSelection] = useState(false);
  const [copiedOutline, setCopiedOutline] = useState(false);
  const [mindMapOutlineExpanded, setMindMapOutlineExpanded] = useState(true);
  const {
    enabled: autoHighlightKeywords,
    toggle: toggleAutoHighlightKeywords,
    depth: keywordDepth,
    setDepth: setKeywordDepth,
    showTooltip,
    hideTooltip,
  } = useKeywordHighlight();

  const articleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setExpandedModules((prev) => ({ ...prev, [activeModuleId]: true }));
    setContentMode(initialContentMode);
    setTableScope(initialContentMode === 'tables' ? 'module' : 'lesson');
    setTableStudyMode('browse');
    setFocusedStudyTable(null);
    setSelectionToolbar(null);
    setActiveMarkPopover(null);
  }, [activeModuleId, activeScreenId, initialContentMode]);

  const activeModule = useMemo(
    () => modules.find((m) => m.id === activeModuleId) ?? modules[0],
    [modules, activeModuleId]
  );

  const activeScreen = useMemo(
    () => activeModule.screens.find((s) => s.id === activeScreenId) ?? activeModule.screens[0],
    [activeModule, activeScreenId]
  );

  const screenHighlights = useMemo(
    () => progress.reading.highlightsByScreenId?.[activeScreen.id] ?? [],
    [progress.reading.highlightsByScreenId, activeScreen.id]
  );

  const screenKeywords = useMemo(
    () => extractKeywordsFromBlocks(activeScreen.blocks, keywordDepth),
    [activeScreen.blocks, keywordDepth]
  );
  const screenKeywordCount = screenKeywords.length;

  const moduleKeywords = useMemo(
    () => extractKeywordsFromModule(activeModule, keywordDepth),
    [activeModule, keywordDepth]
  );

  const filteredExplainerTerms = useMemo(() => {
    const q = termSearch.trim().toLowerCase();
    const base =
      termScope === 'screen'
        ? screenKeywords.map((k) => ({
            ...k,
            screens: [{ screenId: activeScreen.id, code: activeScreen.code, title: activeScreen.title }],
          }))
        : moduleKeywords;

    return base.filter((item) => {
      if (termRoleFilter !== 'all' && item.role !== termRoleFilter) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.simpleEnglish.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [termScope, termRoleFilter, termSearch, screenKeywords, moduleKeywords, activeScreen]);

  const groupedScreenKeywords = useMemo(() => {
    const order: KeywordRole[] = ['concept', 'mechanism', 'rule', 'risk'];
    return order
      .map((role) => ({
        role,
        meta: KEYWORD_ROLE_META[role],
        items: screenKeywords.filter((k) => k.role === role),
      }))
      .filter((g) => g.items.length > 0);
  }, [screenKeywords]);

  const jumpToKeyword = (term: string) => {
    const container = articleRef.current;
    if (!container) return;
    const target = term.toLowerCase();
    const marks = Array.from(container.querySelectorAll<HTMLElement>('mark[data-auto-keyword]'));
    const match = marks.find((el) => el.dataset.autoKeyword === target);
    if (!match) return;
    match.scrollIntoView({ behavior: 'smooth', block: 'center' });
    match.classList.remove('hl-kw-pulse');
    void match.offsetWidth;
    match.classList.add('hl-kw-pulse');
    setTimeout(() => match.classList.remove('hl-kw-pulse'), 2400);
  };

  const copyMindMapOutline = () => {
    if (groupedScreenKeywords.length === 0) return;
    const lines = [`# ${activeModule.shortLabel} ${activeScreen.code} — ${activeScreen.title}`];
    for (const group of groupedScreenKeywords) {
      lines.push(`\n## ${group.meta.label}`);
      for (const kw of group.items) {
        lines.push(`- **${kw.term}**: ${kw.summary}`);
      }
    }
    navigator.clipboard?.writeText(lines.join('\n')).catch(() => {});
    setCopiedOutline(true);
    setTimeout(() => setCopiedOutline(false), 1600);
  };

  // Close popovers on scroll / Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectionToolbar(null);
        setActiveMarkPopover(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Handle text selection inside the reading article
  const handleArticleMouseUp = () => {
    if (contentMode !== 'read') return;
    setTimeout(() => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        setSelectionToolbar(null);
        return;
      }

      const rawText = sel.toString().trim();
      if (rawText.length < 2) {
        setSelectionToolbar(null);
        return;
      }

      const range = sel.getRangeAt(0);
      const container = articleRef.current;
      if (!container || !container.contains(range.commonAncestorContainer)) {
        setSelectionToolbar(null);
        return;
      }

      // Skip selections inside <pre> code blocks so code copy behaves naturally
      let node: Node | null = range.commonAncestorContainer;
      while (node && node !== container) {
        if (node instanceof HTMLElement && node.tagName === 'PRE') {
          setSelectionToolbar(null);
          return;
        }
        node = node.parentNode;
      }

      // If Quick-Highlight Pen Mode is ON, immediately apply highlight in one drag!
      if (quickHighlightMode) {
        onAddHighlight(activeScreen.id, rawText, penColor);
        sel.removeAllRanges();
        setSelectionToolbar(null);
        setActiveMarkPopover(null);
        return;
      }

      const rect = range.getBoundingClientRect();
      const clampedLeft = Math.min(Math.max(rect.left + rect.width / 2, 160), window.innerWidth - 160);
      const top = rect.top > 90 ? rect.top - 12 : rect.bottom + 48;

      setActiveMarkPopover(null);
      setSelectionToolbar({
        text: rawText,
        top,
        left: clampedLeft,
        showNoteInput: false,
        noteDraft: '',
        selectedColor: penColor,
      });
    }, 10);
  };

  const applySelectionHighlight = (color: HighlightColor, note?: string) => {
    if (!selectionToolbar) return;
    onAddHighlight(activeScreen.id, selectionToolbar.text, color, note?.trim() || undefined);
    setPenColor(color);
    window.getSelection()?.removeAllRanges();
    setSelectionToolbar(null);
  };

  const handleClickExistingHighlight = (highlight: TextHighlight, rect: DOMRect) => {
    setSelectionToolbar(null);
    const clampedLeft = Math.min(Math.max(rect.left + rect.width / 2, 165), window.innerWidth - 165);
    const top = rect.bottom + 8;
    setActiveMarkPopover({
      highlight,
      top: Math.min(top, window.innerHeight - 190),
      left: clampedLeft,
      noteDraft: highlight.note ?? '',
    });
  };

  const copyHighlightsToNotes = () => {
    if (screenHighlights.length === 0) return;
    const formatted = screenHighlights
      .map((h) => `> "${h.text}"${h.note ? `\n  — ${h.note}` : ''}`)
      .join('\n\n');
    const existing = progress.reading.notesByScreenId[activeScreen.id] ?? '';
    const merged = existing.trim() ? `${existing.trim()}\n\n${formatted}` : formatted;
    onSaveNote(activeScreen.id, merged);
  };

  // Flat ordered screen list for Previous / Next navigation
  const flatScreens = useMemo(
    () => modules.flatMap((m) => m.screens.map((s) => ({ moduleId: m.id, screen: s }))),
    [modules]
  );
  const flatIdx = flatScreens.findIndex((item) => item.screen.id === activeScreen.id);
  const prevItem = flatIdx > 0 ? flatScreens[flatIdx - 1] : null;
  const nextItem = flatIdx >= 0 && flatIdx < flatScreens.length - 1 ? flatScreens[flatIdx + 1] : null;

  const sectionQuestions = useMemo(() => {
    const exact = questions.filter((q) => q.screenId === activeScreen.id);
    if (exact.length > 0) return exact;
    return questions.filter(
      (q) =>
        q.moduleId === activeModule.id &&
        q.topicCluster.toLowerCase() === activeScreen.topicCluster.toLowerCase()
    );
  }, [questions, activeScreen, activeModule]);

  const moduleTables = useMemo(
    () => tables.filter((t) => t.moduleId === activeModule.id),
    [tables, activeModule.id]
  );

  const lessonTables = useMemo(() => {
    const clusterLower = activeScreen.topicCluster.toLowerCase();
    const direct = moduleTables.filter((t) => t.screenId === activeScreen.id);
    const sameCluster = moduleTables.filter(
      (t) =>
        t.screenId !== activeScreen.id &&
        t.topicCluster.toLowerCase() === clusterLower
    );
    return [...direct, ...sameCluster];
  }, [moduleTables, activeScreen]);

  const effectiveTableScope =
    tableScope === 'lesson' && lessonTables.length > 0 ? 'lesson' : 'module';

  const filteredStudyTables = useMemo(() => {
    const base = effectiveTableScope === 'lesson' ? lessonTables : moduleTables;
    const q = tableSearch.trim().toLowerCase();
    return base.filter((tbl) => {
      if (tableSourceFilter === 'cheatsheet' && !tbl.isSupplemental) return false;
      if (tableSourceFilter === 'course' && tbl.isSupplemental) return false;
      if (!q) return true;
      const scenarioText = (tbl.scenarios ?? [])
        .map((sc) => `${sc.title} ${sc.situation} ${sc.decision}`)
        .join(' ');
      const hay = `${tbl.title} ${tbl.screenTitle} ${tbl.topicCluster} ${tbl.examTip ?? ''} ${scenarioText} ${tbl.headers.join(' ')} ${tbl.rows.flat().join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [effectiveTableScope, lessonTables, moduleTables, tableSourceFilter, tableSearch]);

  const studyFlashcardCount = useMemo(
    () => buildDecisionFlashcards(filteredStudyTables).length,
    [filteredStudyTables]
  );
  const studyQuizCount = useMemo(
    () =>
      buildScenarioDrillQuestions(filteredStudyTables).length +
      buildMatrixDrillQuestions(filteredStudyTables, 'reverse').length,
    [filteredStudyTables]
  );

  const linkedLabs = useMemo(
    () =>
      activeScreen.relatedLabIds
        .map((id) => labs.find((l) => l.id === id))
        .filter((l): l is PracticeLab => Boolean(l)),
    [activeScreen, labs]
  );

  const headings = useMemo(
    () =>
      activeScreen.blocks.filter(
        (b): b is { type: 'heading'; level: 3 | 4 | 5 | 6; text: string; id: string } =>
          b.type === 'heading' && (b.level === 3 || b.level === 4)
      ),
    [activeScreen]
  );

  const isCompleted = progress.reading.completedScreenIds.includes(activeScreen.id);
  const isBookmarked = progress.reading.bookmarkedScreenIds.includes(activeScreen.id);
  const noteText = progress.reading.notesByScreenId[activeScreen.id] ?? '';
  const activeMindMap = getMindMapByModule(activeModule.id);
  const badge = KIND_BADGE[activeScreen.kind] ?? KIND_BADGE.teaching;

  const renderHighlightsList = () => (
    <div className="space-y-2">
      {screenHighlights.length === 0 ? (
        <p className="text-[11.5px] text-[var(--ink-muted)] leading-relaxed">
          Select any text in the lesson to highlight it in 4 colors, or toggle <strong>Highlighter Pen</strong> mode to highlight in a single drag.
        </p>
      ) : (
        screenHighlights.map((hl) => (
          <div
            key={hl.id}
            className="p-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-2"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2 min-w-0">
                <span
                  className={`mt-1 w-2.5 h-2.5 rounded-full border shrink-0 ${getHighlightDotClass(hl.color)}`}
                />
                <p className="text-[11.5px] text-[var(--ink-primary)] leading-snug line-clamp-3">
                  “{hl.text}”
                </p>
              </div>
              <button
                type="button"
                onClick={() => onRemoveHighlight(activeScreen.id, hl.id)}
                title="Remove highlight"
                className="p-1 rounded text-[var(--ink-muted)] hover:text-[var(--accent-rose)] hover:bg-[var(--accent-rose-soft)] cursor-pointer shrink-0"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1">
                {HIGHLIGHT_SWATCHES.map((sw) => (
                  <button
                    key={sw.color}
                    type="button"
                    title={`Change to ${sw.label}`}
                    onClick={() => onUpdateHighlight(activeScreen.id, hl.id, { color: sw.color })}
                    className={`w-3.5 h-3.5 rounded-full border cursor-pointer transition-transform ${sw.dotClass} ${
                      hl.color === sw.color ? 'scale-125 ring-1 ring-[var(--ink-primary)]' : 'opacity-65 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>
              <input
                type="text"
                value={hl.note ?? ''}
                onChange={(e) => onUpdateHighlight(activeScreen.id, hl.id, { note: e.target.value })}
                placeholder="Add note…"
                className="flex-1 min-w-0 ml-2 px-2 py-0.5 rounded-md border border-transparent hover:border-[var(--border-subtle)] focus:border-[var(--accent-terracotta)] bg-[var(--bg-subtle)]/50 text-[11px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
            </div>
          </div>
        ))
      )}
    </div>
  );

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-2.5 border-b border-[var(--border-subtle)] grid grid-cols-4 gap-1">
        {(
          [
            ['all', 'All'],
            ['unread', 'Unread'],
            ['bookmarked', 'Saved'],
            ['highlighted', 'Marks'],
          ] as const
        ).map(([mode, label]) => (
          <button
            key={mode}
            type="button"
            onClick={() => setFilterMode(mode)}
            className={`py-1 rounded-lg text-[10.5px] font-medium transition-colors cursor-pointer ${
              filterMode === mode
                ? 'bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]'
                : 'text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
        {modules.map((mod) => {
          const isExp = !!expandedModules[mod.id];
          const doneCount = mod.screens.filter((s) =>
            progress.reading.completedScreenIds.includes(s.id)
          ).length;

          const filteredScreens = mod.screens.filter((s) => {
            if (filterMode === 'bookmarked') return progress.reading.bookmarkedScreenIds.includes(s.id);
            if (filterMode === 'unread') return !progress.reading.completedScreenIds.includes(s.id);
            if (filterMode === 'highlighted') return (progress.reading.highlightsByScreenId?.[s.id]?.length ?? 0) > 0;
            return true;
          });

          if (filterMode !== 'all' && filteredScreens.length === 0) return null;

          return (
            <div key={mod.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandedModules((p) => ({ ...p, [mod.id]: !p[mod.id] }))}
                className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[var(--bg-subtle)]/60 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono-code text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--ink-secondary)]">
                      {mod.shortLabel}
                    </span>
                    <span className="text-xs font-semibold text-[var(--ink-primary)] truncate">
                      {mod.title}
                    </span>
                  </div>
                  <div className="text-[10px] text-[var(--ink-muted)] mt-0.5">
                    {doneCount}/{mod.screens.length} read
                  </div>
                </div>
                {isExp ? (
                  <ChevronDown className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
                )}
              </button>

              {isExp && (
                <div className="border-t border-[var(--border-subtle)] py-1 px-1.5 space-y-0.5">
                  {filteredScreens.map((scr: CourseScreen) => {
                    const active = scr.id === activeScreen.id;
                    const done = progress.reading.completedScreenIds.includes(scr.id);
                    const bm = progress.reading.bookmarkedScreenIds.includes(scr.id);
                    const hlCount = progress.reading.highlightsByScreenId?.[scr.id]?.length ?? 0;
                    return (
                      <button
                        key={scr.id}
                        type="button"
                        onClick={() => {
                          onSelectScreen(mod.id, scr.id);
                          setSidebarOpen(false);
                        }}
                        className={`w-full text-left px-2.5 py-2 rounded-lg flex items-start gap-2 text-xs transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] font-medium'
                            : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                        }`}
                      >
                        <span className="mt-0.5 shrink-0">
                          {done ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-sage)]" />
                          ) : scr.kind === 'watch-out' ? (
                            <AlertTriangle className="w-3.5 h-3.5 text-[var(--accent-rose)]/80" />
                          ) : scr.kind === 'checkpoint' || scr.kind === 'quiz' ? (
                            <FileCheck2 className="w-3.5 h-3.5 text-[var(--accent-amber)]" />
                          ) : (
                            <BookOpen className="w-3.5 h-3.5 opacity-55" />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="line-clamp-2 leading-snug">
                            <span className="font-mono-code text-[10px] opacity-70 mr-1">{scr.code}</span>
                            {scr.title}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0 mt-0.5">
                          {hlCount > 0 && (
                            <span
                              title={`${hlCount} highlight(s)`}
                              className="inline-flex items-center gap-0.5 text-[9.5px] font-mono-code px-1 rounded bg-amber-200/80 text-amber-900"
                            >
                              <Highlighter className="w-2.5 h-2.5" />
                              {hlCount}
                            </span>
                          )}
                          {bm && <Bookmark className="w-3 h-3 text-[var(--accent-amber)] fill-current" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div
      className="max-w-[1600px] mx-auto flex min-h-[calc(100vh-3.5rem)] relative"
      onClick={() => {
        if (activeMarkPopover) setActiveMarkPopover(null);
      }}
    >
      {/* Desktop Left Syllabus Rail */}
      <aside className="hidden lg:block w-72 xl:w-80 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-canvas)] sticky top-14 h-[calc(100vh-3.5rem)]">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-80 max-w-[85vw] bg-[var(--bg-canvas)] border-r border-[var(--border-subtle)] h-full flex flex-col shadow-2xl">
            <div className="p-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Course Syllabus (108 Screens)
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1 rounded-md hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">{renderSidebarContent()}</div>
          </div>
          <div className="flex-1 bg-black/45" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Reading / Inline Quiz Column */}
      <main className="flex-1 min-w-0 px-4 sm:px-8 lg:px-10 py-6 sm:py-8">
        <div className="max-w-3xl mx-auto">
          {/* Breadcrumb + Top Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)] font-medium cursor-pointer"
              >
                <Menu className="w-3.5 h-3.5" />
                Syllabus
              </button>
              <span className="font-mono-code font-semibold text-[var(--accent-terracotta)]">
                {activeModule.shortLabel}
              </span>
              <span>/</span>
              <span>{activeScreen.topicCluster}</span>
              <span>/</span>
              <span className="font-mono-code">{activeScreen.code}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Auto-Highlight Important Keywords Toggle */}
              <button
                type="button"
                onClick={toggleAutoHighlightKeywords}
                aria-pressed={autoHighlightKeywords}
                title="Automatically highlight important exam & glossary keywords on this screen (hover any highlighted keyword for its definition)"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                  autoHighlightKeywords
                    ? 'border-[var(--accent-terracotta)]/50 bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] font-semibold shadow-xs'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <Sparkles className={`w-3.5 h-3.5 ${autoHighlightKeywords ? 'text-[var(--accent-terracotta)]' : ''}`} />
                <span>{autoHighlightKeywords ? `Keywords ON (${screenKeywordCount})` : 'Highlight Keywords'}</span>
              </button>

              {/* Quick-Highlight Pen Mode Toggle + Active Pen Color */}
              <div className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
                <button
                  type="button"
                  onClick={() => setQuickHighlightMode((v) => !v)}
                  title="When ON, simply dragging across text immediately highlights it in the selected pen color. When OFF, selecting text opens a color toolbar."
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    quickHighlightMode
                      ? 'bg-amber-200/90 text-amber-950 font-semibold'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Highlighter className="w-3.5 h-3.5" />
                  <span>{quickHighlightMode ? 'Pen ON' : 'Highlight'}</span>
                </button>
                <div className="flex items-center gap-1 px-1.5 border-l border-[var(--border-subtle)] ml-0.5">
                  {HIGHLIGHT_SWATCHES.map((sw) => (
                    <button
                      key={sw.color}
                      type="button"
                      title={`Pen color: ${sw.label}`}
                      onClick={() => {
                        setPenColor(sw.color);
                        setQuickHighlightMode(true);
                      }}
                      className={`w-3.5 h-3.5 rounded-full border cursor-pointer transition-transform ${sw.dotClass} ${
                        penColor === sw.color ? 'scale-115 ring-1 ring-[var(--ink-primary)]' : 'opacity-65 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Compact Highlights count toggle for smaller screens */}
              <button
                type="button"
                onClick={() => setShowHighlightsTray((v) => !v)}
                className="xl:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <Highlighter className="w-3.5 h-3.5 text-[var(--accent-amber)]" />
                {screenHighlights.length}
              </button>

              <button
                type="button"
                onClick={() => onToggleBookmark(activeScreen.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                  isBookmarked
                    ? 'border-[var(--accent-amber)]/40 bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                <span className="hidden sm:inline">{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleComplete(activeScreen.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  isCompleted
                    ? 'bg-[var(--accent-sage-soft)] text-[var(--accent-sage)] border border-[var(--accent-sage)]/30'
                    : 'bg-[var(--bg-subtle)] text-[var(--ink-primary)] border border-[var(--border-strong)] hover:border-[var(--accent-sage)]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isCompleted ? 'Completed' : 'Mark Read'}
              </button>
            </div>
          </div>

          {/* Inline Highlights Tray on narrower screens */}
          {showHighlightsTray && (
            <div className="xl:hidden mb-5 p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  Screen Highlights ({screenHighlights.length})
                </span>
                <button
                  type="button"
                  onClick={() => setShowHighlightsTray(false)}
                  className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              {renderHighlightsList()}
            </div>
          )}

          {/* Screen Title Header */}
          <header className="mb-6 pb-5 border-b border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${badge.color}`}>
                {badge.label}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)]">
                <Clock className="w-3.5 h-3.5" />
                {activeScreen.durationMin} min read
              </span>
              <span className="text-xs text-[var(--ink-muted)]">· {activeScreen.wordCount.toLocaleString()} words</span>
              {quickHighlightMode && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-950 text-[11px] font-medium">
                  <Highlighter className="w-3 h-3" />
                  Drag across any text to highlight instantly
                </span>
              )}
              {autoHighlightKeywords && screenKeywordCount > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] text-[11px] font-medium">
                  <Sparkles className="w-3 h-3 text-[var(--accent-terracotta)]" />
                  {screenKeywordCount} key terms auto-highlighted · hover for definitions
                </span>
              )}
            </div>

            <h1 className="font-serif-display text-3xl sm:text-4xl text-[var(--ink-primary)] leading-[1.15]">
              {activeScreen.title}
            </h1>

            {/* Read vs Section Quiz Mode Switcher */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-xl p-1 bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setContentMode('read')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    contentMode === 'read'
                      ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Lesson Notes
                </button>
                <button
                  type="button"
                  onClick={() => setContentMode('tables')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    contentMode === 'tables'
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Table2 className="w-3.5 h-3.5" />
                  Decision Tables ({lessonTables.length > 0 ? `${lessonTables.length}/${moduleTables.length}` : moduleTables.length})
                </button>
                <button
                  type="button"
                  onClick={() => setContentMode('quiz')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    contentMode === 'quiz'
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  Section Quiz ({sectionQuestions.length})
                </button>
                {activeMindMap && (
                  <button
                    type="button"
                    onClick={() => setContentMode('mindmap')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      contentMode === 'mindmap'
                        ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <Network className="w-3.5 h-3.5" />
                    {activeModule.shortLabel} Mind Map
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setContentMode('terms')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    contentMode === 'terms'
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-amber)] shadow-xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  Explain Terms ({moduleKeywords.length})
                </button>
              </div>

              {linkedLabs.length > 0 && (
                <button
                  type="button"
                  onClick={() => onOpenLab(linkedLabs[0].id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#18181B] hover:bg-[#27272A] text-[#F29D80] text-xs font-semibold border border-zinc-700 transition-colors cursor-pointer"
                >
                  <Terminal className="w-3.5 h-3.5" />
                  Practice in Studio: {linkedLabs[0].code}
                </button>
              )}
            </div>
          </header>

          {/* Content Body OR Decision Tables OR Inline Section Quiz OR Chapter Mind Map OR Module Term Explainer */}
          {contentMode === 'tables' ? (
            <div className="space-y-5">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-terracotta)] mb-1">
                      <Table2 className="w-3.5 h-3.5" />
                      Engineering Decision Tables · {activeModule.shortLabel}
                    </div>
                    <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
                      {effectiveTableScope === 'lesson'
                        ? `${activeScreen.topicCluster} — Lesson Cheat-Sheets`
                        : `${activeModule.title} — All Decision Tables`}
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-1 leading-relaxed">
                      Every engineering choice, Watch-Out failure mode, and exam rule for this module distilled into scannable decision matrices with interactive practice scenarios.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
                  <div className="inline-flex rounded-xl p-1 bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                    <button
                      type="button"
                      onClick={() => {
                        setTableStudyMode('browse');
                        setFocusedStudyTable(null);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        tableStudyMode === 'browse'
                          ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      <Table2 className="w-3.5 h-3.5" />
                      Tables ({filteredStudyTables.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setTableStudyMode('flashcards')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        tableStudyMode === 'flashcards'
                          ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      Flashcards ({studyFlashcardCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setTableStudyMode('quiz')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        tableStudyMode === 'quiz'
                          ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      <GraduationCap className="w-3.5 h-3.5" />
                      Quiz ({studyQuizCount})
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-2 border-t border-[var(--border-subtle)]">
                  <div className="inline-flex rounded-xl p-0.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] self-start">
                    {lessonTables.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setTableScope('lesson');
                          setFocusedStudyTable(null);
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                          effectiveTableScope === 'lesson'
                            ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs font-semibold'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        This Lesson ({lessonTables.length})
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setTableScope('module');
                        setFocusedStudyTable(null);
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                        effectiveTableScope === 'module'
                          ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs font-semibold'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      All {activeModule.shortLabel} ({moduleTables.length})
                    </button>
                  </div>

                  <div className="inline-flex rounded-xl p-0.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] self-start">
                    {(
                      [
                        ['all', 'All'],
                        ['cheatsheet', 'Cheat-Sheets'],
                        ['course', 'Course'],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setTableSourceFilter(key);
                          setFocusedStudyTable(null);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                          tableSourceFilter === key
                            ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs font-semibold'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="relative flex-1 min-w-[180px]">
                    <Search className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={tableSearch}
                      onChange={(e) => setTableSearch(e.target.value)}
                      placeholder="Filter decision tables, rules, or scenarios…"
                      className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent-terracotta)]"
                    />
                  </div>
                </div>
              </div>

              {tableStudyMode !== 'browse' ? (
                <DecisionTableTrainer
                  mode={tableStudyMode}
                  tables={filteredStudyTables}
                  focusedTable={focusedStudyTable}
                  onClearFocusTable={() => setFocusedStudyTable(null)}
                  decisionStudy={progress.decisionStudy}
                  onMarkCard={onMarkDecisionCard}
                  onRecordDrill={onRecordDecisionDrill}
                  onJumpToLesson={(modId, scrId) => {
                    onSelectScreen(modId, scrId);
                    setContentMode('read');
                  }}
                />
              ) : filteredStudyTables.length === 0 ? (
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--ink-muted)]">
                  No decision tables match your filter. Try switching to All {activeModule.shortLabel} or clearing the search.
                </div>
              ) : (
                <div className="space-y-5">
                  {filteredStudyTables.map((tbl) => (
                    <DecisionTableCard
                      key={tbl.id}
                      table={tbl}
                      anchorPrefix="study-tbl-"
                      highlightBadge={tbl.screenId === activeScreen.id ? 'Exact Screen Match' : undefined}
                      actionLabel={tbl.screenId === activeScreen.id ? 'Back to Lesson' : 'Open Lesson'}
                      onPracticeFlashcards={(t) => {
                        setFocusedStudyTable(t);
                        setTableStudyMode('flashcards');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      onPracticeQuiz={(t) => {
                        setFocusedStudyTable(t);
                        setTableStudyMode('quiz');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      onJumpToLesson={(modId, scrId) => {
                        if (scrId === activeScreen.id) {
                          setContentMode('read');
                        } else {
                          onSelectScreen(modId, scrId);
                          setContentMode('read');
                        }
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : contentMode === 'terms' ? (
            <div className="space-y-5">
              {/* Explainer Intro + Hover Toggle */}
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-terracotta)] mb-1">
                      <Lightbulb className="w-3.5 h-3.5" />
                      Plain-English Technical Term Guide · {activeModule.shortLabel}
                    </div>
                    <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
                      {activeModule.title} — Technical Terms Made Simple
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-1 leading-relaxed">
                      Every technical term in this module explained in simple, everyday English. Turn on{' '}
                      <strong className="text-[var(--ink-primary)]">Highlight Keywords</strong> to also hover any term directly inside lessons for instant pop-up explanations.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {/* Density Switch: All Terms vs Exam Core */}
                    <div
                      className="inline-flex rounded-xl p-0.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
                      title="All Terms highlights foundational web/API/cloud vocabulary plus exam concepts; Exam Core highlights only deep exam concepts"
                    >
                      <button
                        type="button"
                        onClick={() => setKeywordDepth('all')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer transition-colors ${
                          keywordDepth === 'all'
                            ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs font-semibold'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        All Terms
                      </button>
                      <button
                        type="button"
                        onClick={() => setKeywordDepth('core')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer transition-colors ${
                          keywordDepth === 'core'
                            ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs font-semibold'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        Exam Core
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={toggleAutoHighlightKeywords}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        autoHighlightKeywords
                          ? 'border-[var(--accent-terracotta)]/50 bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                          : 'border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--ink-primary)] hover:border-[var(--accent-terracotta)]'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
                      {autoHighlightKeywords ? 'Hover Explain: ON' : 'Turn On Hover Explain'}
                    </button>
                  </div>
                </div>

                {/* Scope + Search + Role Filters */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-2 border-t border-[var(--border-subtle)]">
                  <div className="inline-flex rounded-xl p-0.5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] self-start">
                    <button
                      type="button"
                      onClick={() => setTermScope('module')}
                      className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                        termScope === 'module'
                          ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs font-semibold'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      All {activeModule.shortLabel} ({moduleKeywords.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setTermScope('screen')}
                      className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                        termScope === 'screen'
                          ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs font-semibold'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      This Screen ({screenKeywordCount})
                    </button>
                  </div>

                  <div className="relative flex-1 min-w-[180px]">
                    <Search className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={termSearch}
                      onChange={(e) => setTermSearch(e.target.value)}
                      placeholder="Search any technical term or simple explanation…"
                      className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent-terracotta)]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTermRoleFilter('all')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border cursor-pointer transition-colors ${
                      termRoleFilter === 'all'
                        ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)] border-transparent'
                        : 'bg-[var(--bg-canvas)] text-[var(--ink-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    All Types
                  </button>
                  {(['concept', 'mechanism', 'rule', 'risk'] as KeywordRole[]).map((role) => {
                    const meta = KEYWORD_ROLE_META[role];
                    const active = termRoleFilter === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setTermRoleFilter(role)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium border cursor-pointer transition-colors ${
                          active
                            ? meta.chipClass + ' font-semibold'
                            : 'bg-[var(--bg-canvas)] text-[var(--ink-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <span className={`w-2 h-2 rounded-full ${meta.dotClass}`} />
                        {meta.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Plain-English Term Cards */}
              {filteredExplainerTerms.length === 0 ? (
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--ink-muted)]">
                  No technical terms match that filter. Try clearing the search or switching to All {activeModule.shortLabel}.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {filteredExplainerTerms.map((item) => {
                    const meta = KEYWORD_ROLE_META[item.role];
                    return (
                      <div
                        key={item.term}
                        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col justify-between gap-3 shadow-xs"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${meta.dotClass}`} />
                              <h3 className="text-[15px] font-semibold text-[var(--ink-primary)] leading-snug">
                                {item.term}
                              </h3>
                            </div>
                            <span
                              className={`shrink-0 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${meta.chipClass}`}
                            >
                              {meta.shortLabel}
                            </span>
                          </div>

                          <div className="rounded-xl bg-[var(--accent-amber-soft)]/55 border border-[var(--accent-amber)]/20 px-3 py-2.5">
                            <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--accent-terracotta)] mb-1">
                              <Lightbulb className="w-3 h-3" />
                              In Simple English
                            </div>
                            <p className="text-[13px] text-[var(--ink-primary)] leading-relaxed">
                              {item.simpleEnglish}
                            </p>
                            {item.example && (
                              <p className="mt-2 pt-2 border-t border-[var(--accent-amber)]/20 text-xs text-[var(--ink-secondary)] leading-relaxed">
                                <strong className="font-semibold text-[var(--ink-primary)]">Example: </strong>
                                {item.example}
                              </p>
                            )}
                          </div>

                          <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                            <strong className="font-semibold text-[var(--ink-secondary)]">In this course: </strong>
                            {item.summary}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-1.5">
                          <span className="text-[10.5px] text-[var(--ink-muted)]">
                            Mentioned {item.count}× in:
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {item.screens.slice(0, 4).map((sc) => (
                              <button
                                key={sc.screenId}
                                type="button"
                                onClick={() => {
                                  onSelectScreen(activeModule.id, sc.screenId);
                                  setContentMode('read');
                                }}
                                title={`Read ${sc.code}: ${sc.title}`}
                                className="px-2 py-0.5 rounded-md bg-[var(--bg-subtle)] hover:bg-[var(--accent-clay-soft)] text-[10.5px] font-mono-code font-semibold text-[var(--ink-secondary)] hover:text-[var(--accent-terracotta)] transition-colors cursor-pointer"
                              >
                                {sc.code}
                              </button>
                            ))}
                            {item.screens.length > 4 && (
                              <span className="text-[10px] text-[var(--ink-muted)] px-1">
                                +{item.screens.length - 4} more
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : contentMode === 'mindmap' && activeMindMap ? (
            <div className="space-y-4">
              <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                Visual overview of all key concepts, architecture rules, and exam takeaways for{' '}
                <strong className="text-[var(--ink-primary)]">{activeModule.title}</strong>. Click the image for full-screen zoom or download for offline review.
              </p>
              <MindMapCard mindMap={activeMindMap} />
            </div>
          ) : contentMode === 'read' ? (
            <>
              {/* Mind-Map Keyword Outline Panel (visible when Keywords ON) */}
              {autoHighlightKeywords && groupedScreenKeywords.length > 0 && (
                <section className="mb-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden shadow-xs">
                  <div className="px-4 py-2.5 bg-[var(--bg-subtle)]/65 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setMindMapOutlineExpanded((v) => !v)}
                      className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--ink-primary)] cursor-pointer"
                    >
                      <Network className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
                      <span>Mind-Map Keywords on This Screen ({screenKeywordCount})</span>
                      {mindMapOutlineExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                      )}
                    </button>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* All Terms vs Exam Core toggle */}
                      <div
                        className="inline-flex rounded-lg p-0.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                        title="Switch between All Technical Terms and Exam Core Only"
                      >
                        <button
                          type="button"
                          onClick={() => setKeywordDepth('all')}
                          className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium cursor-pointer transition-colors ${
                            keywordDepth === 'all'
                              ? 'bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] font-semibold'
                              : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          All Terms
                        </button>
                        <button
                          type="button"
                          onClick={() => setKeywordDepth('core')}
                          className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium cursor-pointer transition-colors ${
                            keywordDepth === 'core'
                              ? 'bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] font-semibold'
                              : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          Exam Core
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={copyMindMapOutline}
                        title="Copy grouped Markdown keyword outline to paste into XMind, Obsidian, or Excalidraw"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-terracotta)]/50 text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
                      >
                        {copiedOutline ? (
                          <>
                            <Check className="w-3 h-3 text-[var(--accent-sage)]" />
                            <span className="text-[var(--accent-sage)]">Copied Outline</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy Mind-Map Outline</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {mindMapOutlineExpanded && (
                    <div className="p-4 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {groupedScreenKeywords.map((group) => (
                          <div
                            key={group.role}
                            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/55 p-3"
                          >
                            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-2">
                              <span className={`w-2 h-2 rounded-full ${group.meta.dotClass}`} />
                              <span>{group.meta.label}</span>
                              <span className="font-mono-code opacity-75">({group.items.length})</span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {group.items.map((kw) => (
                                <button
                                  key={kw.term}
                                  type="button"
                                  onClick={() => jumpToKeyword(kw.term)}
                                  onMouseEnter={(e) =>
                                    showTooltip(
                                      {
                                        term: kw.term,
                                        role: kw.role,
                                        tier: kw.tier,
                                        category: kw.category,
                                        simpleEnglish: kw.simpleEnglish,
                                        example: kw.example,
                                        summary: kw.summary,
                                      },
                                      e.currentTarget.getBoundingClientRect()
                                    )
                                  }
                                  onMouseLeave={hideTooltip}
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11.5px] font-medium transition-transform hover:scale-[1.03] cursor-pointer ${group.meta.chipClass}`}
                                >
                                  <span>{kw.term}</span>
                                  {kw.count > 1 && (
                                    <span className="text-[10px] font-mono-code opacity-65">×{kw.count}</span>
                                  )}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                      <p className="text-[11px] text-[var(--ink-muted)]">
                        Click any keyword chip to jump to it in the lesson, or hover any highlighted term for its definition.
                      </p>
                    </div>
                  )}
                </section>
              )}

              <div
                ref={articleRef}
                onMouseUp={handleArticleMouseUp}
                className={quickHighlightMode ? 'cursor-text' : ''}
              >
                <ContentBlockRenderer
                  blocks={activeScreen.blocks}
                  highlights={screenHighlights}
                  onClickHighlight={handleClickExistingHighlight}
                  relatedLabId={linkedLabs[0]?.id}
                  onLaunchLab={onOpenLab}
                />
              </div>

              {/* End-of-lesson Practice & Quiz Call-to-Action Strip */}
              {(sectionQuestions.length > 0 || linkedLabs.length > 0) && (
                <div className="mt-10 p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-terracotta)] mb-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      Reinforce This Section
                    </div>
                    <div className="text-sm font-medium text-[var(--ink-primary)]">
                      Test your understanding with {sectionQuestions.length} targeted MCQs
                      {linkedLabs.length > 0 ? ` or apply it live in ${linkedLabs[0].title}.` : '.'}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    {sectionQuestions.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setContentMode('quiz')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <GraduationCap className="w-3.5 h-3.5" />
                        Take Section Quiz
                      </button>
                    )}
                    {linkedLabs.map((lab) => (
                      <button
                        key={lab.id}
                        type="button"
                        onClick={() => onOpenLab(lab.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#18181B] hover:bg-[#27272A] text-[#F29D80] text-xs font-semibold cursor-pointer"
                      >
                        <Terminal className="w-3.5 h-3.5" />
                        {lab.code}: Launch Lab
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-5">
              {sectionQuestions.length === 0 ? (
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
                  <p className="text-sm text-[var(--ink-secondary)]">
                    No standalone questions attached to this orientation/wrap-up screen. Try the Module Quiz from the Quizzes tab!
                  </p>
                </div>
              ) : (
                sectionQuestions.map((q, idx) => (
                  <QuestionCard
                    key={q.id}
                    question={q}
                    index={idx + 1}
                    total={sectionQuestions.length}
                    progress={progress.quizzes.byQuestionId[q.id]}
                    onAnswer={(ok) => onRecordAnswer(q.id, ok)}
                    onToggleFlag={() => onToggleFlag(q.id)}
                    onLaunchLab={onOpenLab}
                  />
                ))
              )}
            </div>
          )}

          {/* Footer Previous / Complete & Next Bar */}
          <footer className="mt-10 pt-6 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            {prevItem ? (
              <button
                type="button"
                onClick={() => onSelectScreen(prevItem.moduleId, prevItem.screen.id)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-xs font-medium text-[var(--ink-primary)] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="truncate max-w-[180px] sm:max-w-[240px]">
                  {prevItem.screen.code}: {prevItem.screen.title}
                </span>
              </button>
            ) : (
              <div />
            )}

            {nextItem && (
              <button
                type="button"
                onClick={() => {
                  onToggleComplete(activeScreen.id, true);
                  onSelectScreen(nextItem.moduleId, nextItem.screen.id);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:opacity-90 text-xs font-semibold transition-opacity cursor-pointer"
              >
                <span className="truncate max-w-[180px] sm:max-w-[260px]">
                  Mark Read &amp; Next: {nextItem.screen.code}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </footer>
        </div>
      </main>

      {/* Right Rail: Highlights + TOC + Linked Labs + Study Notes */}
      <aside className="hidden xl:flex flex-col w-80 shrink-0 border-l border-[var(--border-subtle)] bg-[var(--bg-canvas)] sticky top-14 h-[calc(100vh-3.5rem)] p-4 overflow-y-auto space-y-5">
        {/* Highlights Section */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              <Highlighter className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
              Highlights ({screenHighlights.length})
            </div>
            {screenHighlights.length > 0 && (
              <button
                type="button"
                onClick={copyHighlightsToNotes}
                title="Append all highlights from this screen into your Personal Study Notes"
                className="text-[10.5px] font-medium text-[var(--accent-terracotta)] hover:underline cursor-pointer"
              >
                → Send to Notes
              </button>
            )}
          </div>
          {renderHighlightsList()}
        </div>

        {headings.length > 0 && (
          <div className="pt-3 border-t border-[var(--border-subtle)]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-2">
              On This Screen
            </div>
            <ul className="space-y-1.5">
              {headings.map((h) => (
                <li key={h.id}>
                  <a
                    href={`#${h.id}`}
                    className="block text-xs text-[var(--ink-secondary)] hover:text-[var(--accent-terracotta)] leading-snug transition-colors"
                  >
                    {h.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {linkedLabs.length > 0 && (
          <div className="pt-3 border-t border-[var(--border-subtle)]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-2">
              Hands-On Labs
            </div>
            <div className="space-y-2">
              {linkedLabs.map((lab) => {
                const labDone = progress.labs.completedLabIds.includes(lab.id);
                return (
                  <button
                    key={lab.id}
                    type="button"
                    onClick={() => onOpenLab(lab.id)}
                    className="w-full text-left p-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-terracotta)]/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono-code mb-0.5">
                      <span className="text-[var(--accent-terracotta)] font-semibold">{lab.code}</span>
                      {labDone ? (
                        <span className="text-[var(--accent-sage)]">Passed ✓</span>
                      ) : (
                        <span className="text-[var(--ink-muted)]">{lab.estimatedMin}m</span>
                      )}
                    </div>
                    <div className="text-xs font-semibold text-[var(--ink-primary)] leading-snug">
                      {lab.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-[var(--border-subtle)] flex-1 flex flex-col">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-2">
            <NotebookPen className="w-3.5 h-3.5" />
            Personal Study Notes
          </div>
          <textarea
            value={noteText}
            onChange={(e) => onSaveNote(activeScreen.id, e.target.value)}
            placeholder="Jot down key exam traps, mental models, or questions for this screen… (auto-saved)"
            className="w-full flex-1 min-h-[140px] p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent-terracotta)] resize-none"
          />
        </div>
      </aside>

      {/* FLOATING SELECTION HIGHLIGHT TOOLBAR */}
      {selectionToolbar && (
        <div
          style={{
            position: 'fixed',
            top: selectionToolbar.top,
            left: selectionToolbar.left,
            transform: 'translate(-50%, -100%)',
          }}
          onMouseDown={(e) => e.preventDefault()}
          className="z-50 rounded-2xl bg-[#18181B] text-zinc-100 border border-zinc-700 shadow-2xl p-2 min-w-[240px]"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 pl-1">
              <Highlighter className="w-3.5 h-3.5 text-[#F29D80]" />
              {HIGHLIGHT_SWATCHES.map((sw) => (
                <button
                  key={sw.color}
                  type="button"
                  title={`Highlight in ${sw.label}`}
                  onClick={() => applySelectionHighlight(sw.color)}
                  className={`w-5 h-5 rounded-full border-2 cursor-pointer transition-transform hover:scale-115 ${sw.dotClass}`}
                />
              ))}
            </div>

            <div className="h-4 w-px bg-zinc-700" />

            <button
              type="button"
              title="Highlight with an annotation note"
              onClick={() =>
                setSelectionToolbar((prev) =>
                  prev ? { ...prev, showNoteInput: !prev.showNoteInput } : null
                )
              }
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium cursor-pointer transition-colors ${
                selectionToolbar.showNoteInput
                  ? 'bg-[#D97757] text-white'
                  : 'text-zinc-200 hover:bg-zinc-800'
              }`}
            >
              <MessageSquarePlus className="w-3.5 h-3.5" />
              Note
            </button>

            <button
              type="button"
              title="Look up a simple-English explanation for the selected term"
              onClick={() => {
                const matched = findBestKeywordInText(selectionToolbar.text);
                if (matched) {
                  setTermSearch(matched.term);
                } else {
                  setTermSearch(selectionToolbar.text.slice(0, 40));
                }
                setTermScope('module');
                setTermRoleFilter('all');
                setContentMode('terms');
                window.getSelection()?.removeAllRanges();
                setSelectionToolbar(null);
              }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-amber-300 hover:bg-zinc-800 cursor-pointer transition-colors"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              Explain
            </button>

            <button
              type="button"
              title="Copy selected text"
              onClick={() => {
                navigator.clipboard?.writeText(selectionToolbar.text).catch(() => {});
                setCopiedSelection(true);
                setTimeout(() => {
                  setCopiedSelection(false);
                  setSelectionToolbar(null);
                }, 700);
              }}
              className="p-1.5 rounded-lg text-zinc-300 hover:bg-zinc-800 hover:text-white cursor-pointer"
            >
              {copiedSelection ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          {selectionToolbar.showNoteInput && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                applySelectionHighlight(selectionToolbar.selectedColor, selectionToolbar.noteDraft);
              }}
              onMouseDown={(e) => e.stopPropagation()}
              className="mt-2 pt-2 border-t border-zinc-700 flex items-center gap-1.5"
            >
              <input
                type="text"
                autoFocus
                value={selectionToolbar.noteDraft}
                onChange={(e) =>
                  setSelectionToolbar((prev) => (prev ? { ...prev, noteDraft: e.target.value } : null))
                }
                placeholder="Add short note for this highlight…"
                className="flex-1 px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-[#D97757]"
              />
              <button
                type="submit"
                className="px-2.5 py-1 rounded-lg bg-[#D97757] hover:bg-[#C46343] text-white text-xs font-semibold cursor-pointer"
              >
                Save
              </button>
            </form>
          )}
        </div>
      )}

      {/* CLICK-ON-EXISTING-HIGHLIGHT POPOVER */}
      {activeMarkPopover && (
        <div
          style={{
            position: 'fixed',
            top: activeMarkPopover.top,
            left: activeMarkPopover.left,
            transform: 'translateX(-50%)',
          }}
          onClick={(e) => e.stopPropagation()}
          className="z-50 w-72 rounded-2xl bg-[#18181B] text-zinc-100 border border-zinc-700 shadow-2xl p-3 space-y-2.5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {HIGHLIGHT_SWATCHES.map((sw) => (
                <button
                  key={sw.color}
                  type="button"
                  title={`Switch to ${sw.label}`}
                  onClick={() => {
                    onUpdateHighlight(activeScreen.id, activeMarkPopover.highlight.id, { color: sw.color });
                    setActiveMarkPopover((p) =>
                      p ? { ...p, highlight: { ...p.highlight, color: sw.color } } : null
                    );
                  }}
                  className={`w-4 h-4 rounded-full border-2 cursor-pointer ${sw.dotClass} ${
                    activeMarkPopover.highlight.color === sw.color ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  onRemoveHighlight(activeScreen.id, activeMarkPopover.highlight.id);
                  setActiveMarkPopover(null);
                }}
                title="Remove highlight"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] text-rose-300 hover:bg-rose-950/60 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                Remove
              </button>
              <button
                type="button"
                onClick={() => setActiveMarkPopover(null)}
                className="p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <input
            type="text"
            value={activeMarkPopover.noteDraft}
            onChange={(e) => {
              const nextNote = e.target.value;
              setActiveMarkPopover((p) => (p ? { ...p, noteDraft: nextNote } : null));
              onUpdateHighlight(activeScreen.id, activeMarkPopover.highlight.id, { note: nextNote });
            }}
            placeholder="Add an annotation note to this highlight…"
            className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-[#D97757]"
          />
        </div>
      )}
    </div>
  );
};
