import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Download,
  Keyboard,
  LayoutGrid,
  Maximize2,
  Moon,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import type { CertificationTrack } from '../../data/tracks';

export type NavTab =
  | 'hub'
  | 'dashboard'
  | 'module'
  | 'tables'
  | 'mindmaps'
  | 'quiz'
  | 'studio'
  | 'glossary';

export interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
}

interface TopNavProps {
  activeTab: NavTab;
  activeTrack: CertificationTrack;
  tracks: CertificationTrack[];
  breadcrumbs?: BreadcrumbItem[];
  onOpenHub: () => void;
  onOpenExamDashboard: () => void;
  onOpenSearch: () => void;
  onOpenShortcuts: () => void;
  onToggleZenMode: () => void;
  theme: 'editorial-light' | 'dark';
  onToggleTheme: () => void;
  autoHighlightKeywords: boolean;
  onToggleAutoHighlightKeywords: () => void;
  overallCompletionPct: number;
  onExportJson: () => string;
  onImportJson: (raw: string) => boolean;
  onResetProgress: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  activeTrack,
  tracks,
  breadcrumbs = [],
  onOpenHub,
  onOpenExamDashboard,
  onOpenSearch,
  onOpenShortcuts,
  onToggleZenMode,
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
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isHubHome = activeTab === 'hub';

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
      <header className="sticky top-0 z-30 h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur supports-[backdrop-filter]:bg-[var(--bg-surface)]/88 shrink-0">
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          {/* Left: Brand + Clean 3-Level Breadcrumb Trail */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onOpenHub}
              title="All Certifications Hub"
              className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
            >
              <div className="w-8 h-8 rounded-lg bg-[#D97757] text-white flex items-center justify-center font-mono-code font-bold text-sm shadow-xs">
                ✻
              </div>
              {isHubHome && (
                <div className="leading-tight">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-terracotta)]">
                    Multi-Exam Suite
                  </div>
                  <div className="text-[13px] font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-terracotta)] transition-colors">
                    Claude Cert Mastery
                  </div>
                </div>
              )}
            </button>

            {isHubHome ? (
              <div className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[var(--bg-subtle)]/70 border border-[var(--border-subtle)] text-xs font-medium text-[var(--ink-secondary)]">
                <LayoutGrid className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
                <span>Certification Hub</span>
                <span className="text-[var(--ink-muted)]">·</span>
                <span className="font-mono-code text-[11px] text-[var(--ink-primary)] font-semibold">
                  {tracks.filter((t) => t.status === 'active').length} Active / {tracks.length} Tracks
                </span>
              </div>
            ) : (
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs min-w-0">
                <button
                  type="button"
                  onClick={onOpenHub}
                  className="hidden sm:inline text-[var(--ink-muted)] hover:text-[var(--ink-primary)] font-medium transition-colors cursor-pointer shrink-0"
                >
                  All Exams
                </button>
                <ChevronRight className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0 hidden sm:block" />
                <button
                  type="button"
                  onClick={onOpenExamDashboard}
                  className={`font-mono-code font-bold transition-colors cursor-pointer shrink-0 ${
                    activeTab === 'dashboard'
                      ? 'text-[var(--ink-primary)]'
                      : 'text-[var(--accent-terracotta)] hover:underline'
                  }`}
                >
                  {activeTrack.code}
                </button>
                {breadcrumbs.map((crumb, idx) => {
                  const isLast = idx === breadcrumbs.length - 1;
                  return (
                    <React.Fragment key={`${crumb.label}-${idx}`}>
                      <ChevronRight className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
                      {crumb.onClick && !isLast ? (
                        <button
                          type="button"
                          onClick={crumb.onClick}
                          className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] font-medium truncate max-w-[180px] cursor-pointer"
                        >
                          {crumb.label}
                        </button>
                      ) : (
                        <span
                          className={`truncate ${
                            isLast
                              ? 'font-semibold text-[var(--ink-primary)] max-w-[260px] sm:max-w-[420px]'
                              : 'text-[var(--ink-secondary)] max-w-[180px]'
                          }`}
                        >
                          {crumb.label}
                        </span>
                      )}
                    </React.Fragment>
                  );
                })}
              </nav>
            )}
          </div>

          {/* Right Utilities — Always Clean, Never Clipped */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleAutoHighlightKeywords}
              aria-pressed={autoHighlightKeywords}
              title="Auto-highlight technical exam keywords across tables, card trees, quizzes, and glossary"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                autoHighlightKeywords
                  ? 'border-[var(--accent-terracotta)]/50 bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] shadow-xs font-semibold'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              <Sparkles className={`w-3.5 h-3.5 shrink-0 ${autoHighlightKeywords ? 'text-[var(--accent-terracotta)]' : ''}`} />
              <span className="hidden md:inline">
                {autoHighlightKeywords ? 'Keywords ON' : 'Keywords'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenSearch}
              title="Search everything (Ctrl+K)"
              className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Search tables, trees, quizzes…</span>
              <span className="lg:hidden">Search</span>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono-code rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={onOpenSearch}
              className="sm:hidden p-2 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>

            <div
              className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[11px] font-medium text-[var(--ink-secondary)]"
              title="Overall active track readiness"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-sage)]" />
              <span>{overallCompletionPct}% Ready</span>
            </div>

            <button
              type="button"
              onClick={onOpenShortcuts}
              title="Keyboard Shortcuts (?)"
              aria-label="Keyboard Shortcuts"
              className="hidden sm:inline-flex p-2 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
            >
              <Keyboard className="w-4 h-4" />
            </button>

            {!isHubHome && (
              <button
                type="button"
                onClick={onToggleZenMode}
                title="Zen Focus Mode — hide top bar (Z)"
                aria-label="Toggle Zen Mode"
                className="hidden sm:inline-flex p-2 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent-terracotta)] transition-colors cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            )}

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
              Your Decision Table mastery, quiz &amp; mock exam scores, and Code Studio lab progress are saved locally in your browser. Export a JSON snapshot anytime to back up or transfer devices.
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
                    if (window.confirm('Reset all mastery, quiz scores, and studio lab progress?')) {
                      onResetProgress();
                      setShowDataModal(false);
                    }
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-[var(--accent-rose)]/30 bg-[var(--accent-rose-soft)]/50 hover:bg-[var(--accent-rose-soft)] text-[var(--accent-rose)] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset All Saved Progress
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
