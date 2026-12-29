import {ArrowLeft, BookOpen, PencilLine, Search, X} from 'lucide-react';
import React, {useMemo, useRef, useState} from 'react';
import {BiText} from './BiText';
import {BooksSuriGuide} from './BooksSuriGuide';
import {BrandCompactFooter} from './brand/SignatureFooter';
import {getTextbookLesson} from '../data/textbookIndex';
import {biPlain} from '../lib/bilingual';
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
  onBackHome: () => void;
  onOpenSubject: (subject: SubjectId) => void;
  onOpenLessonById: (lessonId: string, mode: 'tb' | 'wb') => void;
  onToast?: (msg: string) => void;
}

const SUBJECT_CARDS: Array<{
  id: SubjectId;
  titleTe: string;
  subtitle: string;
  badge: string;
  borderClass: string;
  accentBg: string;
  accentText: string;
  tbBar: string;
  wbBar: string;
  track: string;
  shadowClass: string;
}> = [
  {
    id: 'telugu',
    titleTe: 'తెలుగు',
    subtitle: 'తెలుగు వికాసం · 3వ తరగతి',
    badge: 'TB & WB',
    borderClass: 'border-[#e7c18a]',
    accentBg: 'bg-[#fff3e0]',
    accentText: 'text-[#87490c]',
    tbBar: 'bg-[#1b7a45]',
    wbBar: 'bg-[#d97706]',
    track: 'bg-[#efe1c8]',
    shadowClass: 'shadow-[0_6px_0_#e4bc82]',
  },
  {
    id: 'english',
    titleTe: 'English',
    subtitle: 'Blossoms – 3 · Units 5–8',
    badge: 'TB & WB',
    borderClass: 'border-[#b8d3ee]',
    accentBg: 'bg-[#ebf4ff]',
    accentText: 'text-[#1c528a]',
    tbBar: 'bg-[#2466a8]',
    wbBar: 'bg-[#0d9488]',
    track: 'bg-[#d7e6f5]',
    shadowClass: 'shadow-[0_6px_0_#b2cde8]',
  },
  {
    id: 'maths',
    titleTe: 'గణితం · Maths',
    subtitle: 'Maths Magic – 3',
    badge: 'Bilingual',
    borderClass: 'border-[#efb8cc]',
    accentBg: 'bg-[#fff0f5]',
    accentText: 'text-[#9b1c49]',
    tbBar: 'bg-[#c93b6e]',
    wbBar: 'bg-[#7c3aed]',
    track: 'bg-[#f4d7e1]',
    shadowClass: 'shadow-[0_6px_0_#e8aec3]',
  },
  {
    id: 'evs',
    titleTe: 'EVS · పరిసరాల విజ్ఞానం',
    subtitle: 'Our Wonderful World – 3',
    badge: 'Bilingual',
    borderClass: 'border-[#9ed6cf]',
    accentBg: 'bg-[#e8f9f6]',
    accentText: 'text-[#0c5c55]',
    tbBar: 'bg-[#0f766e]',
    wbBar: 'bg-[#2563eb]',
    track: 'bg-[#c7eae5]',
    shadowClass: 'shadow-[0_6px_0_#94cec7]',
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
                          className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#2466a8] px-3 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#174575] active:translate-y-0.5 transition whitespace-nowrap cursor-pointer"
                        >
                          <BookOpen className="h-3.5 w-3.5 shrink-0" />
                          <span>Text Book</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenLessonById(lesson.id, 'wb')}
                          className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#1b7a45] px-3 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#11522e] active:translate-y-0.5 transition whitespace-nowrap cursor-pointer"
                        >
                          <PencilLine className="h-3.5 w-3.5 shrink-0" />
                          <span>Work Book</span>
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
            {/* Playful compact welcome banner */}
            <section className="flex items-center justify-between gap-3 rounded-2xl border border-[#cde3d5] bg-gradient-to-r from-[#e8f6ec] via-white to-[#fff7df] px-4 py-3">
              <div className="min-w-0">
                <p className="text-base font-extrabold text-[#145a32] leading-snug">
                  ఏ పుస్తకం తెరుద్దాం?
                </p>
                <p className="text-xs font-semibold text-[#476657]">
                  3వ తరగతి · సెమిస్టర్ – 2 · {allLessons.length} పాఠాలు (Text Book & Work Book)
                </p>
              </div>
              {streakDays > 0 && (
                <span className="shrink-0 rounded-xl border border-[#f2cb6f] bg-[#fff4d4] px-2.5 py-1.5 text-xs font-extrabold text-[#7d4e00] whitespace-nowrap tabular-nums">
                  🔥 {streakDays} రోజులు
                </span>
              )}
            </section>

            {/* 4 Illustrated Storybook Subject Worlds */}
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
                    className={`group overflow-hidden rounded-[26px] border-2 bg-white text-left transition hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer ${card.borderClass} ${card.shadowClass}`}
                  >
                    <div className="relative h-40 w-full overflow-hidden bg-[#eef5f0]">
                      <img
                        src={SUBJECT_COVERS[card.id]}
                        alt={card.titleTe}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#10241c]/70 via-transparent to-transparent" />
                      <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
                        <div className="min-w-0">
                          <h2 className="font-display text-xl font-extrabold text-white drop-shadow-sm leading-tight truncate">
                            {card.titleTe}
                          </h2>
                          <p className="text-[11px] font-semibold text-white/95 truncate">
                            {card.subtitle}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-lg bg-white/92 px-2 py-1 text-[10px] font-extrabold text-[#17302b] whitespace-nowrap">
                          {st.lessons} పాఠాలు
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-lg px-2 py-0.5 text-[11px] font-extrabold ${card.accentBg} ${card.accentText}`}
                        >
                          {card.badge}
                        </span>
                        <span className="text-xs font-extrabold text-[#1b7a45] whitespace-nowrap">
                          తెరవండి →
                        </span>
                      </div>

                      <div className="space-y-1.5 text-[11px] font-bold text-[#355447] tabular-nums">
                        <div className="flex items-center gap-2">
                          <span className="w-[66px] shrink-0 whitespace-nowrap">Text Book</span>
                          <div className={`h-2 flex-1 overflow-hidden rounded-full ${card.track}`}>
                            <div
                              className={`h-full rounded-full transition-all ${card.tbBar}`}
                              style={{width: `${tbPct}%`}}
                            />
                          </div>
                          <span className="w-8 shrink-0 text-right">{tbPct}%</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-[66px] shrink-0 whitespace-nowrap">Work Book</span>
                          <div className={`h-2 flex-1 overflow-hidden rounded-full ${card.track}`}>
                            <div
                              className={`h-full rounded-full transition-all ${card.wbBar}`}
                              style={{width: `${wbPct}%`}}
                            />
                          </div>
                          <span className="w-8 shrink-0 text-right">{wbPct}%</span>
                        </div>
                      </div>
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
