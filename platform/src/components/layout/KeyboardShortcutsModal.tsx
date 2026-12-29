import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Keyboard, X } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUT_GROUPS = [
  {
    title: 'Global Navigation',
    items: [
      { keys: ['Ctrl', 'K'], desc: 'Open Global Command Palette Search' },
      { keys: ['?'], desc: 'Open / Close Keyboard Shortcuts Cheat Sheet' },
      { keys: ['Z'], desc: 'Toggle Zen / Distraction-Free Study Mode' },
      { keys: ['Esc'], desc: 'Close active modal, Full Screen tree, or dropdown' },
    ],
  },
  {
    title: 'Card-Style Mind Maps (Full Screen)',
    items: [
      { keys: ['Ctrl', 'Scroll'], desc: 'Smooth zoom in / out on Card-Style Tree canvas' },
      { keys: ['+'], desc: 'Zoom in' },
      { keys: ['-'], desc: 'Zoom out' },
      { keys: ['0'], desc: 'Fit entire Card-Style Tree to viewport' },
    ],
  },
  {
    title: 'Flashcards & Multiple-Choice Drills',
    items: [
      { keys: ['Space'], desc: 'Flip Flashcard / Reveal full Decision Table' },
      { keys: ['H'], desc: 'Toggle Row Hints on Whole-Table Flashcards' },
      { keys: ['1', '/', '2'], desc: 'Grade Flashcard: Review Again (1) / Got It (2)' },
      { keys: ['A', '–', 'D'], desc: 'Select quiz answer choice' },
      { keys: ['←', '→'], desc: 'Previous / Next Flashcard or Question' },
    ],
  },
];

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden animate-[cardReveal_150ms_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]">
              <Keyboard className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                Keyboard Shortcuts
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Navigate &amp; drill at full speed without touching the mouse
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            aria-label="Close shortcuts"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
          {SHORTCUT_GROUPS.map((group) => (
            <div key={group.title} className="space-y-2">
              <div className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[var(--accent-terracotta)]">
                {group.title}
              </div>
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 divide-y divide-[var(--border-subtle)]/75">
                {group.items.map((item) => (
                  <div
                    key={item.desc}
                    className="px-4 py-2.5 flex items-center justify-between gap-4 text-xs"
                  >
                    <span className="text-[var(--ink-secondary)]">{item.desc}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      {item.keys.map((k, idx) =>
                        k === '/' || k === '–' ? (
                          <span key={idx} className="text-[var(--ink-muted)] text-[10px]">
                            {k}
                          </span>
                        ) : (
                          <kbd
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-[var(--bg-surface)] border border-[var(--border-strong)] font-mono-code text-[11px] font-semibold text-[var(--ink-primary)] shadow-[0_1px_0_rgba(0,0,0,0.08)]"
                          >
                            {k}
                          </kbd>
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
};
