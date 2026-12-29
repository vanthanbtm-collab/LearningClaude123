import type { NavTab } from '../components/layout/TopNav';

export interface ParsedHashRoute {
  tab: NavTab;
  trackId: string;
  targetId?: string;
}

const VALID_TABS = new Set<NavTab>([
  'hub',
  'dashboard',
  'module',
  'tables',
  'mindmaps',
  'quiz',
  'studio',
  'glossary',
]);

/**
 * Encodes app route into a clean bookmarkable hash URL:
 *   #/hub
 *   #/ccdv-f/dashboard
 *   #/ccdv-f/tables/sup-m3-enterprise-auth
 *   #/ccdv-f/studio/lab-01
 */
export function buildHashUrl(tab: NavTab, trackId: string, targetId?: string | null): string {
  if (tab === 'hub') return '#/hub';
  const safeTrack = encodeURIComponent(trackId || 'ccdv-f');
  const base = `#/${safeTrack}/${tab}`;
  return targetId ? `${base}/${encodeURIComponent(targetId)}` : base;
}

/** Parses window.location.hash safely; returns null if hash is empty or unrecognized. */
export function parseHashUrl(rawHash: string): ParsedHashRoute | null {
  const cleaned = (rawHash || '').replace(/^#\/?/, '').trim();
  if (!cleaned) return null;

  const segments = cleaned.split('/').filter(Boolean).map((s) => decodeURIComponent(s));
  if (segments.length === 0) return null;

  if (segments[0] === 'hub') {
    return { tab: 'hub', trackId: 'ccdv-f' };
  }

  // Handle #/<trackId>/<tab>/<optionalTargetId>
  if (segments.length >= 2 && VALID_TABS.has(segments[1] as NavTab)) {
    return {
      trackId: segments[0],
      tab: segments[1] as NavTab,
      targetId: segments[2],
    };
  }

  // Handle shorthand #/<tab>
  if (VALID_TABS.has(segments[0] as NavTab)) {
    return {
      trackId: 'ccdv-f',
      tab: segments[0] as NavTab,
      targetId: segments[1],
    };
  }

  return null;
}
