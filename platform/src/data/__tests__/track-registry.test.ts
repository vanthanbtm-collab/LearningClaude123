import { describe, expect, it } from 'vitest';
import { CERTIFICATION_TRACKS } from '../tracks';
import { getTrackBundle, hasTrackBundle } from '../track-registry';

describe('Multi-Exam Track Registry', () => {
  it('defines the 4 core certification tracks with unique IDs, codes, and planned domains', () => {
    expect(CERTIFICATION_TRACKS.length).toBe(4);
    const ids = new Set(CERTIFICATION_TRACKS.map((t) => t.id));
    const codes = new Set(CERTIFICATION_TRACKS.map((t) => t.code));
    expect(ids.size).toBe(4);
    expect(codes.size).toBe(4);
    expect(CERTIFICATION_TRACKS.map((t) => t.id)).toEqual(['ccdv-f', 'cca', 'ccf', 'ccp']);

    for (const track of CERTIFICATION_TRACKS) {
      expect(track.plannedDomains.length).toBeGreaterThanOrEqual(4);
      expect(track.examSpec.length).toBeGreaterThan(5);
    }
  });

  it('resolves the active CCDV-F bundle cleanly and safely falls back for unknown IDs', () => {
    expect(hasTrackBundle('ccdv-f')).toBe(true);
    const ccdvf = getTrackBundle('ccdv-f');
    expect(ccdvf.track.id).toBe('ccdv-f');
    expect(ccdvf.modules.length).toBe(5);
    expect(ccdvf.tables.length).toBe(53);
    expect(ccdvf.quizzes.length).toBeGreaterThanOrEqual(200);
    expect(ccdvf.labs.length).toBe(29);
    expect(ccdvf.glossary.length).toBe(42);

    const fallback = getTrackBundle('non-existent-track');
    expect(fallback.track.id).toBe('ccdv-f');
  });
});
