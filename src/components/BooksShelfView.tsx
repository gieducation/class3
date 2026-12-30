import {ArrowLeft, ArrowRight, BookOpen, PencilLine, Search, X} from 'lucide-react';
import React, {useMemo, useRef, useState} from 'react';
import {BiText} from './BiText';
import {BooksSuriGuide} from './BooksSuriGuide';
import {BrandCompactFooter} from './brand/SignatureFooter';
import {getTextbookLesson} from '../data/textbookIndex';
import {biPlain} from '../lib/bilingual';
import {BRAND} from '../lib/brand';
import {getLessonCoverUrl} from '../lib/lessonCovers';
import {SUBJECT_COVERS} from '../lib/subjectCovers';
import type {SubjectId, UnitLesson} from '../types/curriculum';

export interface SubjectStatSummary {
  done: number;
  total: number;
  tbDone: number;
  tbTotal: number;
  lessons: number;
}

interface BooksShelfViewProps {
  allLessons: UnitLesson[];
  subjectStats: Record<SubjectId, SubjectStatSummary>;
  totalStars: number;
  streakDays: number;
  lastLesson?: {lesson: UnitLesson; mode: 'tb' | 'wb'} | null;
  onBackHome: () => void;
  onOpenSubject: (subject: SubjectId) => void;
  onOpenLessonById: (lessonId: string, mode: 'tb' | 'wb') => void;
  onToast?: (msg: string) => void;
}

const SUBJECT_CARDS: Array<{
  id: SubjectId;
  titleTe: string;
  subtitle: string;
  tag: string;
  borderClass: string;
  accentText: string;
  chipBg: string;
  tbBar: string;
  wbBar: string;
  track: string;
  shadowClass: string;
  ctaClass: string;
}> = [
  {
    id: 'telugu',
    titleTe: 'తెలుగు',
    subtitle: 'తెలుగు వికాసం – 3',
    tag: 'కథలు · గేయాలు',
    borderClass: 'border-[#ecc383]',
    accentText: 'text-[#8a4708]',
    chipBg: 'bg-[#fff2d9] text-[#8a4708]',
    tbBar: 'bg-[#2466a8]',
    wbBar: 'bg-[#1b7a45]',
    track: 'bg-[#f1e1c4]',
    shadowClass: 'shadow-[0_7px_0_#e4b56c]',
    ctaClass: 'bg-[#d97706] shadow-[0_4px_0_#9f5204] text-white',
  },
  {
    id: 'english',
    titleTe: 'English',
    subtitle: 'Blossoms – 3',
    tag: 'Stories · Fun Play',
    borderClass: 'border-[#a6ccf0]',
    accentText: 'text-[#184f87]',
    chipBg: 'bg-[#e8f3ff] text-[#184f87]',
    tbBar: 'bg-[#2466a8]',
    wbBar: 'bg-[#1b7a45]',
    track: 'bg-[#d6e7f7]',
    shadowClass: 'shadow-[0_7px_0_#92bee8]',
    ctaClass: 'bg-[#2466a8] shadow-[0_4px_0_#164473] text-white',
  },
  {
    id: 'maths',
    titleTe: 'గణితం · Maths',
    subtitle: 'Maths Magic – 3',
    tag: 'లెక్కలు · పజిల్స్',
    borderClass: 'border-[#f0adc5]',
    accentText: 'text-[#9b1b48]',
    chipBg: 'bg-[#ffebf2] text-[#9b1b48]',
    tbBar: 'bg-[#2466a8]',
    wbBar: 'bg-[#1b7a45]',
    track: 'bg-[#f5d5e1]',
    shadowClass: 'shadow-[0_7px_0_#e59ab6]',
    ctaClass: 'bg-[#c93b6e] shadow-[0_4px_0_#8e1f48] text-white',
  },
  {
    id: 'evs',
    titleTe: 'EVS · పరిసరాలు',
    subtitle: 'Our Wonderful World',
    tag: 'ప్రకృతి · సైన్స్',
    borderClass: 'border-[#8fd1c7]',
    accentText: 'text-[#0a5a52]',
    chipBg: 'bg-[#e4f8f5] text-[#0a5a52]',
    tbBar: 'bg-[#2466a8]',
    wbBar: 'bg-[#1b7a45]',
    track: 'bg-[#c4eae4]',
    shadowClass: 'shadow-[0_7px_0_#76bfb5]',
    ctaClass: 'bg-[#0f766e] shadow-[0_4px_0_#09514b] text-white',
  },
];

const SUBJECT_EMOJI: Record<SubjectId, string> = {
  telugu: '📖',
  english: '🔤',
  maths: '🔢',
  evs: '🌿',
};

const SUBJECT_LABEL: Record<SubjectId, string> = {
  telugu: 'తెలుగు',
  english: 'English',
  maths: 'Maths',
  evs: 'EVS',
};

export const BooksShelfView: React.FC<BooksShelfViewProps> = ({
  allLessons,
  subjectStats,
  totalStars,
  streakDays,
  lastLesson = null,
  onBackHome,
  onOpenSubject,
  onOpenLessonById,
  onToast,
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const filteredLessons = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return allLessons.filter((l) => {
      const titleBoth = `${biPlain(l.title, 'te')} ${biPlain(l.title, 'en')}`.toLowerCase();
      const subBoth = `${biPlain(l.subtitle, 'te')} ${biPlain(l.subtitle, 'en')}`.toLowerCase();
      return (
        titleBoth.includes(q) ||
        subBoth.includes(q) ||
        l.number.toLowerCase().includes(q) ||
        l.subject.toLowerCase().includes(q) ||
        l.month.toLowerCase().includes(q)
      );
    });
  }, [allLessons, query]);

  const openSearch = () => {
    setSearchOpen(true);
    window.setTimeout(() => inputRef.current?.focus(), 40);
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setQuery('');
  };

  return (
    <div className="min-h-screen bg-[#f4faf5] text-[#17302b] flex flex-col">
      {/* Locked 52px Top Button Ribbon */}
      <header className="fixed top-0 inset-x-0 z-30 h-[52px] border-b border-[#cde3d5] bg-white/95 backdrop-blur-sm shadow-[0_2px_10px_rgba(23,48,43,0.06)]">
        <div className="mx-auto flex h-full max-w-[720px] items-center gap-2 px-3">
          {searchOpen ? (
            <>
              <div className="relative flex-1 min-w-0">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4a6658]"
                  aria-hidden="true"
                />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="పాఠం వెతకండి (Clock, పోతన, EVS...)"
                  aria-label="పాఠం వెతకండి"
                  className="h-9 w-full rounded-xl border border-[#b9dfc6] bg-[#f4faf5] pl-8 pr-3 text-sm font-semibold text-[#17302b] placeholder:text-[#6f897c] focus:border-[#1b7a45] focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={closeSearch}
                aria-label="సెర్చ్ మూసివేయి"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#cde3d5] bg-[#eef8f1] text-[#1b7a45] hover:bg-[#dcefe2] transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onBackHome}
                className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border border-[#cde3d5] bg-[#eef8f1] px-2.5 text-xs font-extrabold text-[#145a32] hover:bg-[#dcefe2] transition whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                <span>హోమ్</span>
              </button>

              <h1 className="min-w-0 flex-1 truncate text-center text-sm sm:text-base font-extrabold text-[#17302b]">
                📚 పాఠ్య పుస్తకాలు
              </h1>

              <div className="flex shrink-0 items-center gap-1.5">
                <span
                  className="inline-flex h-9 items-center gap-1 rounded-full border border-[#f0c64d] bg-[#fff5d6] px-2.5 text-xs font-extrabold text-[#5c3e00] tabular-nums whitespace-nowrap"
                  aria-label={`మొత్తం నక్షత్రాలు ${totalStars}`}
                >
                  <span aria-hidden="true">⭐</span>
                  <span>{totalStars}</span>
                </span>
                <button
                  type="button"
                  onClick={openSearch}
                  aria-label="పాఠాలు వెతకండి"
                  title="పాఠాలు వెతకండి"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#cde3d5] bg-white text-[#1b7a45] hover:bg-[#eef8f1] transition cursor-pointer"
                >
                  <Search className="h-4 w-4" />
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Main Scrollable Shelf Content */}
      <main className="mx-auto w-full max-w-[720px] flex-1 px-3 pt-[66px] pb-[106px]">
        {query.trim() ? (
          <section className="space-y-2.5 animate-pop-in">
            <div className="flex items-center justify-between px-1">
              <p className="text-xs font-extrabold text-[#3b594b]">
                ఫలితాలు: {filteredLessons.length} పాఠాలు
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-xs font-extrabold text-[#1b7a45] hover:underline cursor-pointer"
              >
                క్లియర్
              </button>
            </div>

            {filteredLessons.length === 0 ? (
              <div className="rounded-3xl border-2 border-dashed border-[#c3dfd0] bg-white p-8 text-center">
                <p className="text-base font-extrabold text-[#17302b]">
                  “{query}” కోసం పాఠాలు కనిపించలేదు
                </p>
                <p className="mt-1 text-xs font-semibold text-[#526c5f]">
                  వేరే పేరు (ఉదా: పోతన, Clock, Unit 5, EVS) ప్రయత్నించండి.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredLessons.map((lesson) => {
                  const hasTb = Boolean(getTextbookLesson(lesson.id));
                  return (
                    <div
                      key={lesson.id}
                      className="rounded-2xl border-2 border-[#d1e5d8] bg-white p-3.5 shadow-[0_3px_10px_rgba(23,48,43,0.06)] space-y-2.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={getLessonCoverUrl(lesson.id, lesson.subject)}
                          alt={lesson.number}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-14 w-16 shrink-0 rounded-xl border border-[#d6e8dc] bg-white object-contain p-0.5"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-extrabold text-[#4a6658] truncate">
                            {SUBJECT_EMOJI[lesson.subject]} {SUBJECT_LABEL[lesson.subject]} · {lesson.number} · {lesson.month}
                          </p>
                          <p className="text-sm font-extrabold text-[#17302b] truncate">
                            <BiText text={lesson.title} inline />
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenLessonById(lesson.id, hasTb ? 'tb' : 'wb')}
                          className="flex min-h-[50px] flex-col items-center justify-center rounded-2xl bg-[#2466a8] px-3 py-1.5 text-white shadow-[0_3px_0_#164473] active:translate-y-0.5 transition whitespace-nowrap cursor-pointer"
                        >
                          <span className="inline-flex items-center gap-1 text-xs font-extrabold">
                            <BookOpen className="h-3.5 w-3.5 shrink-0" />
                            <span>{lesson.subject === 'english' ? 'Read' : 'చదవండి'}</span>
                          </span>
                          <span className="text-[10px] font-bold text-white/90">Text Book</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenLessonById(lesson.id, 'wb')}
                          className="flex min-h-[50px] flex-col items-center justify-center rounded-2xl bg-[#1b7a45] px-3 py-1.5 text-white shadow-[0_3px_0_#11522e] active:translate-y-0.5 transition whitespace-nowrap cursor-pointer"
                        >
                          <span className="inline-flex items-center gap-1 text-xs font-extrabold">
                            <PencilLine className="h-3.5 w-3.5 shrink-0" />
                            <span>{lesson.subject === 'english' ? 'Play ⭐' : 'ఆడండి ⭐'}</span>
                          </span>
                          <span className="text-[10px] font-bold text-white/90">Work Book</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        ) : (
          <div className="space-y-4">
            {/* Joyful Storybook Greeting Hero with Real Suri & Subbu */}
            <section className="relative overflow-hidden rounded-[28px] border-2 border-[#f0cf7b] bg-gradient-to-br from-[#fff6d6] via-[#fffdf4] to-[#e7f7ec] p-4 shadow-[0_6px_0_#ebd28e]">
              <div className="flex items-center gap-3.5">
                <img
                  src={BRAND.suriSubbuImg}
                  alt="సూరి & సుబ్బు"
                  className="h-16 w-16 sm:h-[72px] sm:w-[72px] shrink-0 rounded-full border-3 border-[#e6b422] bg-[#fff4cf] object-cover shadow-md"
                />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="font-display text-lg sm:text-xl font-extrabold text-[#145a32] leading-tight">
                    హలో పిల్లలూ!
                  </p>
                  <p className="text-sm sm:text-base font-extrabold text-[#4d3400] leading-snug">
                    ఏ పుస్తకం చదువుదాం?
                  </p>
                  <p className="text-xs font-bold text-[#4a6658]">
                    3వ తరగతి · సెమిస్టర్ – 2 · {allLessons.length} పాఠాలు
                  </p>
                </div>
                {streakDays > 0 && (
                  <div className="shrink-0 flex flex-col items-center justify-center rounded-2xl border-2 border-[#f2c44c] bg-white px-2.5 py-1.5 shadow-sm tabular-nums">
                    <span className="text-base leading-none" aria-hidden="true">
                      🔥
                    </span>
                    <span className="mt-0.5 text-[11px] font-extrabold text-[#8a5200] whitespace-nowrap">
                      {streakDays} రోజులు
                    </span>
                  </div>
                )}
              </div>
            </section>

            {/* 1-Tap Continue Learning Shortcut */}
            {lastLesson && (
              <button
                type="button"
                onClick={() => onOpenLessonById(lastLesson.lesson.id, lastLesson.mode)}
                className="flex w-full items-center gap-3 rounded-[24px] border-2 border-[#9cd6b2] bg-gradient-to-r from-[#eaf8ef] to-white p-3 text-left shadow-[0_4px_0_#b5dec5] hover:-translate-y-0.5 active:translate-y-0.5 transition cursor-pointer"
              >
                <img
                  src={getLessonCoverUrl(lastLesson.lesson.id, lastLesson.lesson.subject)}
                  alt={lastLesson.lesson.number}
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 shrink-0 rounded-2xl border border-[#cde3d5] bg-white object-contain p-1"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-extrabold text-[#1b7a45]">
                    మళ్ళీ చదువుదాం · {SUBJECT_LABEL[lastLesson.lesson.subject]}
                  </p>
                  <p className="truncate text-sm sm:text-base font-extrabold text-[#17302b]">
                    <BiText text={lastLesson.lesson.title} inline />
                  </p>
                </div>
                <span
                  className={`shrink-0 inline-flex min-h-[40px] items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold text-white whitespace-nowrap ${
                    lastLesson.mode === 'tb'
                      ? 'bg-[#2466a8] shadow-[0_3px_0_#164473]'
                      : 'bg-[#1b7a45] shadow-[0_3px_0_#11522e]'
                  }`}
                >
                  <span>{lastLesson.mode === 'tb' ? 'చదవండి' : 'ఆడండి ⭐'}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </span>
              </button>
            )}

            {/* 4 Vibrant 3D Storybook Subject World Cards */}
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {SUBJECT_CARDS.map((card) => {
                const st = subjectStats[card.id];
                const tbPct = st.tbTotal > 0 ? Math.round((st.tbDone / st.tbTotal) * 100) : 0;
                const wbPct = st.total > 0 ? Math.round((st.done / st.total) * 100) : 0;

                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => onOpenSubject(card.id)}
                    className={`group flex flex-col overflow-hidden rounded-[28px] border-2 bg-white text-left transition hover:-translate-y-1 active:translate-y-0.5 cursor-pointer ${card.borderClass} ${card.shadowClass}`}
                  >
                    <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-[#eef5f0]">
                      <img
                        src={SUBJECT_COVERS[card.id]}
                        alt={card.titleTe}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.04]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#10241c]/75 via-[#10241c]/10 to-transparent" />
                      <span
                        className={`absolute top-3 left-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold shadow-sm ${card.chipBg}`}
                      >
                        <span aria-hidden="true">{SUBJECT_EMOJI[card.id]}</span>
                        <span>{st.lessons} పాఠాలు</span>
                      </span>
                      <div className="absolute bottom-3 left-3.5 right-3.5 min-w-0">
                        <h2 className="font-display text-[22px] font-extrabold text-white drop-shadow-sm leading-tight truncate">
                          {card.titleTe}
                        </h2>
                        <p className="text-xs font-bold text-white/95 truncate">
                          {card.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                      <div className="space-y-2">
                        <p className={`text-xs font-extrabold ${card.accentText}`}>
                          {card.tag}
                        </p>

                        <div className="space-y-2 text-[11px] font-extrabold text-[#355447] tabular-nums">
                          <div className="flex items-center gap-2">
                            <span className="w-[66px] shrink-0 whitespace-nowrap text-[#1f5c99]">
                              Text Book
                            </span>
                            <div className={`h-2.5 flex-1 overflow-hidden rounded-full ${card.track}`}>
                              <div
                                className={`h-full rounded-full transition-all ${card.tbBar}`}
                                style={{width: `${tbPct}%`}}
                              />
                            </div>
                            <span className="w-8 shrink-0 text-right">{tbPct}%</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="w-[66px] shrink-0 whitespace-nowrap text-[#145a32]">
                              Work Book
                            </span>
                            <div className={`h-2.5 flex-1 overflow-hidden rounded-full ${card.track}`}>
                              <div
                                className={`h-full rounded-full transition-all ${card.wbBar}`}
                                style={{width: `${wbPct}%`}}
                              />
                            </div>
                            <span className="w-8 shrink-0 text-right">{wbPct}%</span>
                          </div>
                        </div>
                      </div>

                      <span
                        className={`inline-flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-2xl px-4 py-2 text-sm font-extrabold transition group-hover:brightness-[1.04] ${card.ctaClass}`}
                      >
                        <span>తెరవండి</span>
                        <ArrowRight className="h-4 w-4 shrink-0 transition group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </section>
          </div>
        )}
      </main>

      <BooksSuriGuide page="shelf" onToast={onToast} />
      <BrandCompactFooter />
    </div>
  );
};
