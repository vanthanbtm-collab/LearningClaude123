import type { CourseModule, GlossaryEntry, ReferenceTableEntry } from '../types/curriculum';
import type { QuizQuestion } from '../types/quiz';
import type { PracticeLab } from '../types/studio';
import { CHAPTER_MINDMAPS, type ChapterMindMap } from './mindmaps';
import { COURSE_MODULES } from './modules';
import { ORIGINAL_GLOSSARY } from './glossary-original';
import { ALL_QUIZZES } from './quizzes';
import { ALL_LABS } from './labs';
import { ALL_DECISION_TABLES } from './decision-tables';
import { CERTIFICATION_TRACKS, type CertificationTrack } from './tracks';

export interface CertificationTrackBundle {
  track: CertificationTrack;
  modules: CourseModule[];
  tables: ReferenceTableEntry[];
  quizzes: QuizQuestion[];
  labs: PracticeLab[];
  glossary: GlossaryEntry[];
  mindMaps: ChapterMindMap[];
}

const MODULE_ORDER: Record<string, number> = { m1: 1, m2: 2, m3: 3, m4: 4, m5: 5 };
const SORTED_CCDVF_TABLES: ReferenceTableEntry[] = [...ALL_DECISION_TABLES].sort(
  (a, b) => (MODULE_ORDER[a.moduleId] ?? 99) - (MODULE_ORDER[b.moduleId] ?? 99)
);

/**
 * Plug-in content registry keyed by CertificationTrack.id.
 * To activate a new certification track (e.g. `cca`, `ccf`, `ccp`):
 * 1. Create its modules/tables/quizzes/labs/glossary data module.
 * 2. Register its CertificationTrackBundle below.
 * 3. Flip its `status` to `'active'` in `tracks.ts`.
 * Every view (Hub, Skill Tree, Decision Tables, Card Trees, Flashcards, Match Game, Quizzes, Studio, Glossary, Ctrl+K) scales automatically.
 */
export const TRACK_BUNDLES: Record<string, CertificationTrackBundle> = {
  'ccdv-f': {
    track: CERTIFICATION_TRACKS[0],
    modules: COURSE_MODULES,
    tables: SORTED_CCDVF_TABLES,
    quizzes: ALL_QUIZZES,
    labs: ALL_LABS,
    glossary: ORIGINAL_GLOSSARY,
    mindMaps: CHAPTER_MINDMAPS,
  },
};

export function getTrackBundle(trackId: string): CertificationTrackBundle {
  return TRACK_BUNDLES[trackId] ?? TRACK_BUNDLES['ccdv-f'];
}

export function hasTrackBundle(trackId: string): boolean {
  return Boolean(TRACK_BUNDLES[trackId]);
}
