import {getTextbookLesson} from '../data/textbookIndex';
import {assetUrl} from './assetUrl';
import {SUBJECT_COVERS} from './subjectCovers';
import type {SubjectId} from '../types/curriculum';

const LESSON_COVER_PATHS: Record<string, string> = {
  // Telugu (4)
  'te-c3-l06': '/images/class3/telugu/te-l06-cover.webp',
  'te-c3-l07': '/images/class3/telugu/te-l07-cover.webp',
  'te-c3-l08': '/images/class3/telugu/te-l08-cover.webp',
  'te-c3-l09': '/images/class3/telugu/te-l09-cover.webp',
  // English (4)
  'en-c3-u05': '/images/class3/english/en-u05-cover.webp',
  'en-c3-u06': '/images/class3/english/en-u06-cover.webp',
  'en-c3-u07': '/images/class3/english/en-u07-cover.webp',
  'en-c3-u08': '/images/class3/english/en-u08-cover.webp',
  // Maths (5)
  'ma-c3-u05': '/images/class3/maths/ma-u05-bouquets.webp',
  'ma-c3-u06': '/images/class3/maths/ma-u06-fractions.webp',
  'ma-c3-u07': '/images/class3/maths/ma-u07-toys.webp',
  'ma-c3-u08': '/images/class3/maths/ma-u08-views.webp',
  'ma-c3-u09': '/images/class3/maths/ma-u09-clocks.webp',
  // EVS (5)
  'evs-c3-l07': '/images/class3/evs/evs-l07-cover.webp',
  'evs-c3-l08': '/images/class3/evs/evs-l08-cover.webp',
  'evs-c3-l09': '/images/class3/evs/evs-l09-cover.webp',
  'evs-c3-l10': '/images/class3/evs/evs-l10-cover.webp',
  'evs-c3-l11': '/images/class3/evs/evs-l11-cover.webp',
};

export function getLessonCoverUrl(lessonId: string, subject: SubjectId): string {
  const mapped = LESSON_COVER_PATHS[lessonId];
  if (mapped) return assetUrl(mapped);

  const tb = getTextbookLesson(lessonId);
  if (tb) {
    for (const step of tb.steps) {
      const c = step.card;
      if ('image' in c && typeof c.image === 'string' && c.image) {
        return assetUrl(c.image);
      }
    }
  }

  return SUBJECT_COVERS[subject];
}
