import React, { useEffect, useMemo, useRef, useState } from 'react';
import Fuse from 'fuse.js';
import { BookMarked, GraduationCap, Network, Search, Table2, Terminal, X } from 'lucide-react';
import type { CourseModule, GlossaryEntry, ReferenceTableEntry } from '../../types/curriculum';
import type { QuizQuestion } from '../../types/quiz';
import type { PracticeLab } from '../../types/studio';
import { buildSectionMindMaps } from '../../utils/mindmap-builder';

interface SearchEntry {
  id: string;
  kind: 'table' | 'mindmap' | 'glossary' | 'lab' | 'quiz';
  title: string;
  subtitle: string;
  body: string;
  moduleId: string;
  targetId: string;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  modules: CourseModule[];
  tables: ReferenceTableEntry[];
  glossary: GlossaryEntry[];
  labs: PracticeLab[];
  questions: QuizQuestion[];
  onSelectTable: (moduleId: string, tableId: string) => void;
  onSelectMindMap: (moduleId: string) => void;
  onSelectLab: (labId: string) => void;
  onSelectQuiz: (moduleId: string) => void;
  onSelectGlossary: (term: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  modules,
  tables,
  glossary,
  labs,
  questions,
  onSelectTable,
  onSelectMindMap,
  onSelectLab,
  onSelectQuiz,
  onSelectGlossary,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const indexEntries = useMemo<SearchEntry[]>(() => {
    const list: SearchEntry[] = [];

    for (const tbl of tables) {
      list.push({
        id: `tbl-${tbl.id}`,
        kind: 'table',
        title: tbl.title,
        subtitle: `Decision Table · ${tbl.moduleId.toUpperCase()} · ${tbl.topicCluster}`,
        body: `${tbl.examTip ?? ''} ${tbl.headers.join(' ')} ${tbl.rows.flat().join(' ')} ${tbl.codeExample?.title ?? ''}`,
        moduleId: tbl.moduleId,
        targetId: tbl.id,
      });
    }

    const sectionMaps = buildSectionMindMaps(modules, tables);
    for (const sm of sectionMaps) {
      list.push({
        id: `mm-${sm.id}`,
        kind: 'mindmap',
        title: sm.title,
        subtitle: `Section Mind Map · ${sm.subtitle}`,
        body: sm.branches.map((b) => b.title).join(' '),
        moduleId: sm.moduleId,
        targetId: sm.id,
      });
    }

    for (const lab of labs) {
      list.push({
        id: `lab-${lab.id}`,
        kind: 'lab',
        title: `${lab.code}: ${lab.title}`,
        subtitle: `Code Studio · ${lab.moduleId.toUpperCase()} · ${lab.difficulty}`,
        body: `${lab.subtitle} ${lab.brief}`,
        moduleId: lab.moduleId,
        targetId: lab.id,
      });
    }

    for (const term of glossary) {
      list.push({
        id: `gloss-${term.id}`,
        kind: 'glossary',
        title: term.term,
        subtitle: `Glossary · ${term.moduleTitle}`,
        body: term.definition,
        moduleId: term.moduleId,
        targetId: term.term,
      });
    }

    for (const q of questions) {
      list.push({
        id: `quiz-${q.id}`,
        kind: 'quiz',
        title: q.prompt.slice(0, 110) + (q.prompt.length > 110 ? '…' : ''),
        subtitle: `Quiz · ${q.moduleId.toUpperCase()} · ${q.topicCluster}`,
        body: q.explanation,
        moduleId: q.moduleId,
        targetId: q.moduleId,
      });
    }

    return list;
  }, [modules, tables, glossary, labs, questions]);

  const fuse = useMemo(
    () =>
      new Fuse(indexEntries, {
        keys: [
          { name: 'title', weight: 0.5 },
          { name: 'subtitle', weight: 0.25 },
          { name: 'body', weight: 0.25 },
        ],
        threshold: 0.35,
        ignoreLocation: true,
      }),
    [indexEntries]
  );

  const results = useMemo(() => {
    if (!query.trim()) {
      return indexEntries.filter((e) => e.kind === 'table' || e.kind === 'lab').slice(0, 12);
    }
    return fuse.search(query.trim()).slice(0, 16).map((r) => r.item);
  }, [query, fuse, indexEntries]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  if (!open) return null;

  const triggerEntry = (entry: SearchEntry) => {
    onClose();
    if (entry.kind === 'table') onSelectTable(entry.moduleId, entry.targetId);
    else if (entry.kind === 'mindmap') onSelectMindMap(entry.moduleId);
    else if (entry.kind === 'lab') onSelectLab(entry.targetId);
    else if (entry.kind === 'glossary') onSelectGlossary(entry.targetId);
    else onSelectQuiz(entry.moduleId);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && results[selectedIdx]) {
      e.preventDefault();
      triggerEntry(results[selectedIdx]);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[9998] flex items-start justify-center bg-black/60 backdrop-blur-sm pt-[10vh] px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden animate-[cardReveal_140ms_ease-out]"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-subtle)]">
          <Search className="w-4 h-4 text-[var(--accent-terracotta)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search decision tables, mind maps, quizzes, Code Studio labs, glossary…"
            className="flex-1 bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[58vh] overflow-y-auto divide-y divide-[var(--border-subtle)]/60">
          {results.length === 0 ? (
            <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
              No matches for “{query}”. Try searching <code className="font-mono-code">PreToolUse</code>,{' '}
              <code className="font-mono-code">stop_reason</code>, <code className="font-mono-code">Bedrock</code>, or{' '}
              <code className="font-mono-code">Batches</code>.
            </div>
          ) : (
            results.map((entry, idx) => {
              const active = idx === selectedIdx;
              const Icon =
                entry.kind === 'table'
                  ? Table2
                  : entry.kind === 'mindmap'
                    ? Network
                    : entry.kind === 'lab'
                      ? Terminal
                      : entry.kind === 'glossary'
                        ? BookMarked
                        : GraduationCap;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={() => triggerEntry(entry)}
                  className={`w-full px-4 py-3 flex items-start gap-3 text-left transition-colors cursor-pointer ${
                    active ? 'bg-[var(--accent-clay-soft)]/70' : 'hover:bg-[var(--bg-subtle)]/60'
                  }`}
                >
                  <div
                    className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
                      entry.kind === 'lab'
                        ? 'bg-[#18181B] text-[#F29D80]'
                        : entry.kind === 'table'
                          ? 'bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]'
                          : entry.kind === 'mindmap'
                            ? 'bg-sky-500/15 text-sky-600 dark:text-sky-300'
                            : entry.kind === 'glossary'
                              ? 'bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]'
                              : 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-[var(--ink-primary)] truncate">
                      {entry.title}
                    </div>
                    <div className="text-xs text-[var(--ink-muted)] truncate mt-0.5">
                      {entry.subtitle}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono-code uppercase px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--ink-muted)] shrink-0 mt-0.5">
                    {entry.kind}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 bg-[var(--bg-subtle)]/60 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
          <span>↑↓ Navigate · ↵ Open · Esc Close</span>
          <span>{indexEntries.length} indexed study items</span>
        </div>
      </div>
    </div>
  );
};
