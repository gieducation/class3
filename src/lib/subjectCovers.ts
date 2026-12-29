import teluguCover from '../assets/images/subject_telugu_story_1798548230963.jpg';
import englishCover from '../assets/images/subject_english_story_1798548233207.jpg';
import mathsCover from '../assets/images/subject_maths_story_1798548232449.jpg';
import evsCover from '../assets/images/subject_evs_story_1798548231967.jpg';
import type {SubjectId} from '../types/curriculum';

export const SUBJECT_COVERS: Record<SubjectId, string> = {
  telugu: teluguCover,
  english: englishCover,
  maths: mathsCover,
  evs: evsCover,
};
