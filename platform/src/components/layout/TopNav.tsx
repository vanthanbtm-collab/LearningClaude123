import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  CheckCircle2,
  ChevronDown,
  Download,
  GraduationCap,
  LayoutDashboard,
  LayoutGrid,
  Lock,
  Moon,
  Network,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Sun,
  Table2,
  Terminal,
  Upload,
  X,
} from 'lucide-react';
import type { CertificationTrack } from '../../data/tracks';

export type NavTab = 'hub' | 'dashboard' | 'tables' | 'mindmaps' | 'quiz' | 'studio' | 'glossary';

interface TopNavProps {
  activeTab: NavTab;
  activeTrack: CertificationTrack;
  tracks: CertificationTrack[];
  onChangeTab: (tab: NavTab) => void;
  onOpenHub: () => void;
  onSelectTrack: (trackId: string) => void;
  onOpenSearch: () => void;
  theme: 'editorial-light' | 'dark';
  onToggleTheme: () => void;
  autoHighlightKeywords: boolean;
  onToggleAutoHighlightKeywords: () => void;
  overallCompletionPct: number;
  onExportJson: () => string;
  onImportJson: (raw: string) => boolean;
  onResetProgress: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'tables', label: 'Decision Tables', icon: Table2 },
  { id: 'mindmaps', label: 'Mind Maps', icon: Network },
  { id: 'quiz', label: 'Quizzes & Mock', icon: GraduationCap },
  { id: 'studio', label: 'Code Studio', icon: Terminal },
  { id: 'glossary', label: 'Glossary', icon: BookMarked },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  activeTrack,
  tracks,
  onChangeTab,
  onOpenHub,
  onSelectTrack,
  onOpenSearch,
  theme,
  onToggleTheme,
  autoHighlightKeywords,
  onToggleAutoHighlightKeywords,
  overallCompletionPct,
  onExportJson,
  onImportJson,
  onResetProgress,
}) => {
  const [showDataModal, setShowDataModal] = useState(false);
  const [showTrackMenu, setShowTrackMenu] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const trackMenuRef = useRef<HTMLDivElement>(null);
  const isHubHome = activeTab === 'hub';

  useEffect(() => {
    if (!showTrackMenu) return;
    const onDocClick = (e: MouseEvent) => {
      if (trackMenuRef.current && !trackMenuRef.current.contains(e.target as Node)) {
        setShowTrackMenu(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowTrackMenu(false);
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [showTrackMenu]);

  const handleDownloadBackup = () => {
    const data = onExportJson();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `claude-cert-mastery-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportJson(String(reader.result ?? ''));
      setImportStatus(ok ? 'Progress restored successfully!' : 'Invalid progress backup file.');
      setTimeout(() => setImportStatus(null), 3500);
    };
    reader.readAsText(file);
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur supports-[backdrop-filter]:bg-[var(--bg-surface)]/85">
        <div className="max-w-[1600px] mx-auto h-full px-4 flex items-center justify-between gap-4">
          {/* Brand + Track Switcher */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenHub}
              title="Back to All Certifications Hub"
              className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
            >
              <div className="w-8 h-8 rounded-lg bg-[#D97757] text-white flex items-center justify-center font-mono-code font-bold text-sm shadow-xs">
                ✻
              </div>
              <div className={isHubHome ? 'leading-tight' : 'hidden xl:block leading-tight'}>
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-terracotta)]">
                  {isHubHome ? 'Multi-Exam Suite' : `${activeTrack.code} · Exam Prep`}
                </div>
                <div className="text-[13px] font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-terracotta)] transition-colors">
                  Claude Cert Mastery
                </div>
              </div>
            </button>

            {!isHubHome && (
              <div ref={trackMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setShowTrackMenu((v) => !v)}
                  title="Switch certification track or return to Hub"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/80 hover:border-[var(--border-strong)] text-xs font-semibold text-[var(--ink-primary)] transition-colors cursor-pointer"
                >
                  <span className="font-mono-code text-[11px] font-bold text-[var(--accent-terracotta)]">
                    {activeTrack.code}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                </button>

                {showTrackMenu && (
                  <div className="absolute left-0 top-full mt-2 w-72 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-xl p-1.5 z-50 animate-[cardReveal_120ms_ease-out]">
                    <button
                      type="button"
                      onClick={() => {
                        setShowTrackMenu(false);
                        onOpenHub();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left text-xs font-semibold text-[var(--accent-terracotta)] hover:bg-[var(--accent-clay-soft)]/70 transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      All Certifications (Hub Home)
                    </button>

                    <div className="my-1.5 border-t border-[var(--border-subtle)]" />
                    <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                      Certification Tracks
                    </div>

                    {tracks.map((tr) => {
                      const isCurrent = tr.id === activeTrack.id;
                      const isActive = tr.status === 'active';
                      return (
                        <button
                          key={tr.id}
                          type="button"
                          onClick={() => {
                            setShowTrackMenu(false);
                            if (isActive) onSelectTrack(tr.id);
                            else onOpenHub();
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                            isCurrent
                              ? 'bg-[var(--accent-clay-soft)]/55 text-[var(--ink-primary)]'
                              : 'hover:bg-[var(--bg-subtle)] text-[var(--ink-secondary)]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono-code text-[10.5px] font-bold text-[var(--accent-terracotta)]">
                                {tr.code}
                              </span>
                              <span className="text-xs font-semibold text-[var(--ink-primary)] truncate">
                                {tr.shortName}
                              </span>
                            </div>
                          </div>
                          {isActive ? (
                            <span className="px-1.5 py-0.5 rounded-full bg-[var(--accent-sage-soft)] text-[var(--accent-sage)] text-[9.5px] font-bold uppercase shrink-0">
                              {isCurrent ? 'Open' : 'Active'}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[var(--bg-subtle)] text-[var(--ink-muted)] text-[9.5px] font-semibold shrink-0">
                              <Lock className="w-2.5 h-2.5" />
                              Soon
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Primary Navigation (Exam Workspace Tabs OR Hub Indicator) */}
          {isHubHome ? (
            <div className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-subtle)]/70 border border-[var(--border-subtle)] text-xs font-medium text-[var(--ink-secondary)]">
              <LayoutGrid className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
              <span>Certification Hub</span>
              <span className="text-[var(--ink-muted)]">·</span>
              <span className="font-mono-code text-[11px] text-[var(--ink-primary)] font-semibold">
                {tracks.filter((t) => t.status === 'active').length} Active / {tracks.length} Tracks
              </span>
            </div>
          ) : (
            <nav className="flex items-center gap-0.5 p-1 rounded-xl bg-[var(--bg-subtle)]/65 border border-[var(--border-subtle)]/80 min-w-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeTab(item.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                      isActive
                        ? item.id === 'studio'
                          ? 'bg-[#18181B] text-[#F29D80] shadow-xs font-semibold'
                          : 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] font-semibold shadow-xs ring-1 ring-[var(--border-subtle)]'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)]/70 hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          )}

          {/* Right Utilities */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleAutoHighlightKeywords}
              aria-pressed={autoHighlightKeywords}
              title="Auto-highlight technical exam keywords across decision tables, mind maps, quizzes, and glossary"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                autoHighlightKeywords
                  ? 'border-[var(--accent-terracotta)]/50 bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] shadow-xs font-semibold'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              <Sparkles className={`w-3.5 h-3.5 shrink-0 ${autoHighlightKeywords ? 'text-[var(--accent-terracotta)]' : ''}`} />
              <span className="hidden sm:inline">
                {autoHighlightKeywords ? 'Keywords ON' : 'Highlight Keywords'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenSearch}
              title="Search everything (Ctrl+K)"
              className="hidden lg:inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden 2xl:inline">Search tables, maps, quizzes, labs…</span>
              <span className="2xl:hidden">Search</span>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono-code rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={onOpenSearch}
              className="lg:hidden p-2 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>

            <div
              className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[11px] font-medium text-[var(--ink-secondary)]"
              title="Overall decision table, quiz, and hands-on lab readiness"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-sage)]" />
              <span>{overallCompletionPct}% Ready</span>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              title="Toggle light/dark mode"
              className="p-2 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setShowDataModal(true)}
              title="Backup & Progress Settings"
              className="p-2 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Progress Export/Import Modal */}
      {showDataModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[var(--ink-primary)]">Progress &amp; Data Backup</h2>
              <button
                type="button"
                onClick={() => setShowDataModal(false)}
                className="p-1 rounded-lg text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[var(--ink-secondary)] mb-5 leading-relaxed">
              Your Decision Table flashcard mastery, quiz &amp; mock exam scores, and Code Studio lab progress are saved locally in your browser. Export a JSON snapshot anytime to back up or transfer devices.
            </p>
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Export Progress JSON
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-canvas)] text-[var(--ink-primary)] text-sm font-medium transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                Import Progress Backup
              </button>

              {importStatus && (
                <div className="text-xs text-center font-medium text-[var(--accent-sage)] py-1">
                  {importStatus}
                </div>
              )}

              <div className="pt-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Reset all Decision Table mastery, quiz history, and lab overrides?')) {
                      onResetProgress();
                      setShowDataModal(false);
                    }
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-medium text-[var(--accent-rose)] hover:bg-[var(--accent-rose-soft)] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset All Local Progress
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
