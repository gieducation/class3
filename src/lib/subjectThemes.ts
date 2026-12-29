import type {SubjectId} from '../types/curriculum';

export interface SubjectTheme {
  id: SubjectId;
  pageBg: string;
  frameBorder: string;
  frameShadow: string;
  softTint: string;
  pillActive: string;
  pillActiveShadow: string;
  pillIdle: string;
  pillDone: string;
  progressFill: string;
  progressTrack: string;
  accentText: string;
  chapterBadge: string;
  cardStrip: string;
  topicBadges: string[];
}

export const SUBJECT_THEMES: Record<SubjectId, SubjectTheme> = {
  telugu: {
    id: 'telugu',
    pageBg: 'bg-[#fffaf2]',
    frameBorder: 'border-[#ecc38b]',
    frameShadow: 'shadow-[0_6px_0_rgba(217,155,70,0.22)]',
    softTint: 'bg-[#fff4e3]',
    pillActive: 'bg-[#c96f12] text-white border-[#a55809]',
    pillActiveShadow: 'shadow-[0_4px_0_#995108]',
    pillIdle: 'bg-white text-[#6a3f0f] border-[#ecd1a8] hover:bg-[#fff4e3]',
    pillDone: 'bg-[#e6f6ec] text-[#145a32] border-[#82c99b]',
    progressFill: 'bg-[#d97706]',
    progressTrack: 'bg-[#f4e2c5]',
    accentText: 'text-[#9a5009]',
    chapterBadge: 'bg-[#d97706] text-white shadow-[0_3px_0_#995108]',
    cardStrip: 'from-[#fff3de] to-[#ffe7c2]',
    topicBadges: [
      'bg-[#fff0d6] text-[#8c4807] border-[#ecc68d]',
      'bg-[#e8f6ec] text-[#145a32] border-[#a4d9b6]',
      'bg-[#ffeaf1] text-[#9b1c49] border-[#f0bdd0]',
      'bg-[#eaf3ff] text-[#1c528a] border-[#bad6f2]',
    ],
  },
  english: {
    id: 'english',
    pageBg: 'bg-[#f4f9ff]',
    frameBorder: 'border-[#b3d1ef]',
    frameShadow: 'shadow-[0_6px_0_rgba(36,102,168,0.18)]',
    softTint: 'bg-[#edf5ff]',
    pillActive: 'bg-[#2466a8] text-white border-[#1a4c80]',
    pillActiveShadow: 'shadow-[0_4px_0_#174575]',
    pillIdle: 'bg-white text-[#1e4a78] border-[#c4d9ef] hover:bg-[#edf5ff]',
    pillDone: 'bg-[#e6f6ec] text-[#145a32] border-[#82c99b]',
    progressFill: 'bg-[#2466a8]',
    progressTrack: 'bg-[#d8e8f8]',
    accentText: 'text-[#1c528a]',
    chapterBadge: 'bg-[#2466a8] text-white shadow-[0_3px_0_#174575]',
    cardStrip: 'from-[#e9f3ff] to-[#d7eaff]',
    topicBadges: [
      'bg-[#eaf3ff] text-[#1c528a] border-[#bad6f2]',
      'bg-[#e8f9f6] text-[#0c5c55] border-[#9fd6cf]',
      'bg-[#fff4dc] text-[#7a4f00] border-[#edd08a]',
      'bg-[#f3eeff] text-[#5531a8] border-[#cfc0f2]',
    ],
  },
  maths: {
    id: 'maths',
    pageBg: 'bg-[#fff6f9]',
    frameBorder: 'border-[#efb7cb]',
    frameShadow: 'shadow-[0_6px_0_rgba(201,59,110,0.18)]',
    softTint: 'bg-[#fff0f5]',
    pillActive: 'bg-[#c93b6e] text-white border-[#9e2752]',
    pillActiveShadow: 'shadow-[0_4px_0_#91224a]',
    pillIdle: 'bg-white text-[#8a2147] border-[#f0c2d2] hover:bg-[#fff0f5]',
    pillDone: 'bg-[#e6f6ec] text-[#145a32] border-[#82c99b]',
    progressFill: 'bg-[#c93b6e]',
    progressTrack: 'bg-[#f4d7e2]',
    accentText: 'text-[#9b1c49]',
    chapterBadge: 'bg-[#c93b6e] text-white shadow-[0_3px_0_#8e2149]',
    cardStrip: 'from-[#fff0f6] to-[#fce1eb]',
    topicBadges: [
      'bg-[#ffeaf1] text-[#9b1c49] border-[#f0bdd0]',
      'bg-[#f3eeff] text-[#5531a8] border-[#cfc0f2]',
      'bg-[#eaf3ff] text-[#1c528a] border-[#bad6f2]',
      'bg-[#fff4dc] text-[#7a4f00] border-[#edd08a]',
    ],
  },
  evs: {
    id: 'evs',
    pageBg: 'bg-[#f2fbf9]',
    frameBorder: 'border-[#9ad4cd]',
    frameShadow: 'shadow-[0_6px_0_rgba(15,118,110,0.18)]',
    softTint: 'bg-[#e8f8f5]',
    pillActive: 'bg-[#0f766e] text-white border-[#0a544e]',
    pillActiveShadow: 'shadow-[0_4px_0_#0a524c]',
    pillIdle: 'bg-white text-[#0e5751] border-[#b2ded8] hover:bg-[#e8f8f5]',
    pillDone: 'bg-[#e6f6ec] text-[#145a32] border-[#82c99b]',
    progressFill: 'bg-[#0f766e]',
    progressTrack: 'bg-[#c7eae5]',
    accentText: 'text-[#0c5c55]',
    chapterBadge: 'bg-[#0f766e] text-white shadow-[0_3px_0_#0a524c]',
    cardStrip: 'from-[#e6f8f5] to-[#d0f0eb]',
    topicBadges: [
      'bg-[#e8f9f6] text-[#0c5c55] border-[#9fd6cf]',
      'bg-[#e8f6ec] text-[#145a32] border-[#a4d9b6]',
      'bg-[#fff4dc] text-[#7a4f00] border-[#edd08a]',
      'bg-[#eaf3ff] text-[#1c528a] border-[#bad6f2]',
    ],
  },
};
