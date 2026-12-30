import {ArrowLeft, BookOpen, CalendarDays, FileUp, PencilLine, X} from 'lucide-react';
import React, {useState} from 'react';
import {BiText} from '../components/BiText';
import {BooksSuriGuide} from '../components/BooksSuriGuide';
import {MediumSwitch} from '../components/MediumSwitch';
import {SpeakButton} from '../components/SpeakButton';
import {SuriCheerSticker} from '../components/SuriCheerSticker';
import {BrandCompactFooter} from '../components/brand/SignatureFooter';
import {getTextbookLesson, getTextbookStepCount} from '../data/textbookIndex';
import {bi} from '../lib/bilingual';
import {cleanKidTitle} from '../lib/kidFriendlyText';
import {getLessonCoverUrl} from '../lib/lessonCovers';
import {SUBJECT_COVERS} from '../lib/subjectCovers';
import {SUBJECT_THEMES} from '../lib/subjectThemes';
import type {SelfCheckLevel, SemesterId, SubjectId, UnitLesson} from '../types/curriculum';

interface SubjectHubViewProps {
  subject: SubjectId;
  lessons: UnitLesson[];
  misconceptionCount?: number;
  completedMap: Record<string, boolean>;
  levels: Record<string, SelfCheckLevel>;
  onSelectLesson: (lesson: UnitLesson, mode: 'tb' | 'wb') => void;
  onOpenFrontMatter?: (sectionId: string) => void;
  onOpenMisconceptions: (subject: SubjectId) => void;
  onBackToBooks: () => void;
  totalStars: number;
  onToast?: (msg: string) => void;
}

const META: Record<
  SubjectId,
  {
    headerTitle: string;
    heroTitle: string;
    subtitle: string;
    welcomeSpeech: string;
    welcomeLang: 'te-IN' | 'en-IN';
    borderClass: string;
    tbBtnClass: string;
    wbBtnClass: string;
    pillClass: string;
  }
> = {
  telugu: {
    headerTitle: 'తెలుగు',
    heroTitle: 'తెలుగు — 3వ తరగతి',
    subtitle: 'తెలుగు వికాసం – 3 · పాఠాలు 6–9',
    welcomeSpeech: 'తెలుగు విభాగానికి స్వాగతం! Text Book లేదా Work Book ఎంచుకుని మొదలుపెట్టు.',
    welcomeLang: 'te-IN',
    borderClass: 'border-[#e7c18a]',
    tbBtnClass: 'bg-[#2466a8] shadow-[0_3px_0_#174575] text-white',
    wbBtnClass: 'bg-[#1b7a45] shadow-[0_3px_0_#11522e] text-white',
    pillClass: 'bg-[#fff3e0] text-[#87490c]',
  },
  english: {
    headerTitle: 'English',
    heroTitle: 'English — Class 3',
    subtitle: 'Blossoms – 3 · Units 5–8',
    welcomeSpeech: 'Welcome to Class 3 English! Choose Text Book to read or Work Book to practice.',
    welcomeLang: 'en-IN',
    borderClass: 'border-[#b8d3ee]',
    tbBtnClass: 'bg-[#2466a8] shadow-[0_3px_0_#174575] text-white',
    wbBtnClass: 'bg-[#0f766e] shadow-[0_3px_0_#0a524c] text-white',
    pillClass: 'bg-[#ebf4ff] text-[#1c528a]',
  },
  maths: {
    headerTitle: 'గణితం · Maths',
    heroTitle: 'Maths — గణితం',
    subtitle: 'Maths Magic – 3 · Units 5–9',
    welcomeSpeech: 'గణిత ప్రపంచానికి స్వాగతం! Text Book మరియు Work Book బటన్లతో ఆడుతూ నేర్చుకో.',
    welcomeLang: 'te-IN',
    borderClass: 'border-[#efb8cc]',
    tbBtnClass: 'bg-[#2466a8] shadow-[0_3px_0_#174575] text-white',
    wbBtnClass: 'bg-[#c93b6e] shadow-[0_3px_0_#8e2149] text-white',
    pillClass: 'bg-[#fff0f5] text-[#9b1c49]',
  },
  evs: {
    headerTitle: 'EVS',
    heroTitle: 'EVS — పరిసరాల విజ్ఞానం',
    subtitle: 'Our Wonderful World · Lessons 7–11',
    welcomeSpeech: 'పరిసరాల విజ్ఞానం విభాగానికి స్వాగతం! ప్రతి పాఠాన్ని చదివి, ఆటలతో నేర్చుకో.',
    welcomeLang: 'te-IN',
    borderClass: 'border-[#9ed6cf]',
    tbBtnClass: 'bg-[#2466a8] shadow-[0_3px_0_#174575] text-white',
    wbBtnClass: 'bg-[#0f766e] shadow-[0_3px_0_#0a524c] text-white',
    pillClass: 'bg-[#e8f9f6] text-[#0c5c55]',
  },
};

const LEVEL_EMOJI: Record<SelfCheckLevel, string> = {
  stream: '🌊',
  mountain: '⛰️',
  sky: '☁️',
};

const MiniFlag: React.FC = () => (
  <svg viewBox="0 0 30 20" className="h-3 w-[18px] rounded-[2px] shrink-0" aria-hidden="true">
    <rect width="30" height="6.6667" fill="#FF9933" />
    <rect y="6.6667" width="30" height="6.6666" fill="#FFFFFF" />
    <rect y="13.3333" width="30" height="6.6667" fill="#138808" />
    <circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" strokeWidth="0.6" />
  </svg>
);

export const SubjectHubView: React.FC<SubjectHubViewProps> = ({
  subject,
  lessons,
  misconceptionCount = 0,
  completedMap,
  levels,
  onSelectLesson,
  onOpenFrontMatter,
  onOpenMisconceptions,
  onBackToBooks,
  totalStars,
  onToast,
}) => {
  const [semester, setSemester] = useState<SemesterId>('sem2');
  const [semSheetOpen, setSemSheetOpen] = useState(false);
  const m = META[subject];
  const theme = SUBJECT_THEMES[subject];

  const sem1Lessons = lessons.filter((l) => (l.semester ?? 'sem2') === 'sem1');
  const sem2Lessons = lessons.filter((l) => (l.semester ?? 'sem2') === 'sem2');
  const visibleLessons = semester === 'sem1' ? sem1Lessons : sem2Lessons;

  const totalTbSteps = visibleLessons.reduce((acc, l) => {
    const tb = getTextbookLesson(l.id);
    return acc + (tb ? getTextbookStepCount(l.id) : 0);
  }, 0);
  const doneTbSteps = visibleLessons.reduce((acc, l) => {
    const tb = getTextbookLesson(l.id);
    if (!tb) return acc;
    return (
      acc +
      tb.steps.filter((s) => s.card.type !== 'continued' && completedMap[`tb:${l.id}:${s.id}`]).length
    );
  }, 0);
  const tbPct = totalTbSteps > 0 ? Math.round((doneTbSteps / totalTbSteps) * 100) : 0;

  const totalSteps = visibleLessons.reduce((acc, l) => acc + l.steps.length, 0);
  const doneSteps = visibleLessons.reduce(
    (acc, l) => acc + l.steps.filter((s) => completedMap[`${l.id}:${s.id}`]).length,
    0,
  );
  const pct = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;

  const semShortLabel = semester === 'sem1' ? 'Sem 1 / సెం 1' : 'Sem 2 / సెం 2';

  const openFrontMatterFromSheet = (sectionId: string) => {
    setSemSheetOpen(false);
    onOpenFrontMatter?.(sectionId);
  };

  return (
    <div className={`min-h-screen ${theme.pageBg} text-[#17302b] flex flex-col`}>
      {/* Locked 52px Top Button Ribbon */}
      <header className="fixed top-0 inset-x-0 z-30 h-[52px] border-b border-[#cde3d5] bg-white/95 backdrop-blur-sm shadow-[0_2px_10px_rgba(23,48,43,0.06)]">
        <div className="mx-auto flex h-full max-w-[720px] items-center justify-between gap-2 px-3">
          <button
            type="button"
            onClick={onBackToBooks}
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border border-[#cde3d5] bg-[#eef8f1] px-2.5 text-xs font-extrabold text-[#145a32] hover:bg-[#dcefe2] transition whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
            <span>పుస్తకాలు</span>
          </button>

          <h1 className="min-w-0 flex-1 truncate text-center text-sm sm:text-base font-extrabold text-[#17302b]">
            {m.headerTitle}
          </h1>

          <div className="flex shrink-0 items-center gap-1.5">
            <span
              className="hidden min-[380px]:inline-flex h-9 items-center gap-1 rounded-full border border-[#f0c64d] bg-[#fff5d6] px-2 text-xs font-extrabold text-[#5c3e00] tabular-nums whitespace-nowrap"
              aria-label={`మొత్తం నక్షత్రాలు ${totalStars}`}
            >
              <span aria-hidden="true">⭐</span>
              <span>{totalStars}</span>
            </span>
            <button
              type="button"
              onClick={() => setSemSheetOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={semSheetOpen}
              className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border border-[#1b7a45]/30 bg-[#1b7a45] px-2.5 text-[11px] font-extrabold text-white shadow-[0_2px_0_#11522e] active:translate-y-0.5 transition whitespace-nowrap cursor-pointer"
            >
              <CalendarDays className="h-3.5 w-3.5 shrink-0" />
              <span>{semShortLabel}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[720px] flex-1 px-3 pt-[64px] pb-[108px] space-y-4">
        {/* Illustrated Storybook Hero Banner */}
        <section className={`overflow-hidden rounded-[26px] border-2 bg-white shadow-[0_5px_18px_rgba(23,48,43,0.08)] ${m.borderClass}`}>
          <div className="relative h-36 sm:h-40 w-full overflow-hidden">
            <img
              src={SUBJECT_COVERS[subject]}
              alt={m.heroTitle}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#10241c]/80 via-[#10241c]/25 to-transparent" />
            <div className="absolute bottom-3 left-4 right-3 flex items-end justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white leading-tight drop-shadow-sm truncate">
                  {m.heroTitle}
                </h2>
                <p className="text-xs font-semibold text-white/95 truncate">
                  {visibleLessons.length > 0
                    ? `${visibleLessons.length} పాఠాలు · Text Book & Work Book`
                    : semester === 'sem1'
                      ? 'సెమిస్టర్ – 1 పాఠాలు త్వరలో అందుబాటులోకి వస్తాయి'
                      : m.subtitle}
                </p>
              </div>
              <SpeakButton
                text={m.welcomeSpeech}
                lang={m.welcomeLang}
                size="sm"
                onToast={onToast}
              />
            </div>
          </div>

          <div className="space-y-2.5 bg-white px-4 py-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="flex items-center gap-2 text-[11px] font-extrabold text-[#1f5c99] tabular-nums">
                <span className="w-[66px] shrink-0 whitespace-nowrap">Text Book</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#e3effa]">
                  <div
                    className="h-full rounded-full bg-[#2466a8] transition-all"
                    style={{width: `${tbPct}%`}}
                  />
                </div>
                <span className="shrink-0 whitespace-nowrap">
                  {doneTbSteps}/{totalTbSteps}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-extrabold text-[#145a32] tabular-nums">
                <span className="w-[66px] shrink-0 whitespace-nowrap">Work Book</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#e2f2e8]">
                  <div
                    className="h-full rounded-full bg-[#1b7a45] transition-all"
                    style={{width: `${pct}%`}}
                  />
                </div>
                <span className="shrink-0 whitespace-nowrap">
                  {doneSteps}/{totalSteps}
                </span>
              </div>
            </div>
            <SuriCheerSticker
              message={
                subject === 'english'
                  ? 'Pick a lesson to read & play!'
                  : 'పాఠం ఎంచుకో — చదువు & ఆడుకో!'
              }
              tone="cheer"
            />
          </div>
        </section>

        {/* Always-Visible Clear Semester 1 / Semester 2 Ribbon */}
        <div
          role="tablist"
          aria-label="సెమిస్టర్ ఎంపిక"
          className="grid grid-cols-2 gap-2 rounded-[22px] border-2 border-[#cde3d5] bg-[#eef8f1] p-1.5 shadow-[0_3px_0_#d4e6da]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={semester === 'sem1'}
            onClick={() => setSemester('sem1')}
            className={`flex min-h-[48px] min-w-0 items-center justify-center gap-1.5 rounded-2xl px-2.5 py-2 text-center transition cursor-pointer ${
              semester === 'sem1'
                ? 'bg-[#2466a8] text-white shadow-[0_3px_0_#164473]'
                : 'bg-white text-[#2c4f6e] border border-[#cfe0f0] hover:bg-[#edf5ff]'
            }`}
          >
            <span className="truncate text-xs sm:text-sm font-extrabold">
              {semester === 'sem1' ? '✅ ' : ''}సెమిస్టర్ – 1
            </span>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold tabular-nums whitespace-nowrap ${
                semester === 'sem1'
                  ? 'bg-white/25 text-white'
                  : 'bg-[#eaf2fb] text-[#2466a8]'
              }`}
            >
              {sem1Lessons.length > 0 ? `${sem1Lessons.length} పాఠాలు` : 'త్వరలో'}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={semester === 'sem2'}
            onClick={() => setSemester('sem2')}
            className={`flex min-h-[48px] min-w-0 items-center justify-center gap-1.5 rounded-2xl px-2.5 py-2 text-center transition cursor-pointer ${
              semester === 'sem2'
                ? 'bg-[#1b7a45] text-white shadow-[0_3px_0_#11522e]'
                : 'bg-white text-[#145a32] border border-[#c5e2d0] hover:bg-[#eef8f1]'
            }`}
          >
            <span className="truncate text-xs sm:text-sm font-extrabold">
              {semester === 'sem2' ? '✅ ' : ''}సెమిస్టర్ – 2
            </span>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold tabular-nums whitespace-nowrap ${
                semester === 'sem2'
                  ? 'bg-white/25 text-white'
                  : 'bg-[#e6f6ec] text-[#145a32]'
              }`}
            >
              {sem2Lessons.length > 0 ? `${sem2Lessons.length} పాఠాలు` : 'త్వరలో'}
            </span>
          </button>
        </div>

        {/* 3-way Medium Switch for bilingual subjects (Maths & EVS) */}
        {(subject === 'maths' || subject === 'evs') && (
          <div>
            <MediumSwitch />
          </div>
        )}

        {/* Lesson Cards with direct big Text Book & Work Book buttons */}
        {visibleLessons.length === 0 ? (
          <section className="rounded-[24px] border-2 border-dashed border-[#b9d9c6] bg-white p-6 text-center space-y-3 shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eef8f1] text-[#1b7a45]">
              <FileUp className="h-7 w-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-[#17302b]">
                {semester === 'sem1'
                  ? 'సెమిస్టర్ – 1 పాఠాలు త్వరలో వస్తాయి'
                  : 'పాఠాల స్లాట్ సిద్ధంగా ఉంది'}
              </h3>
              <p className="text-xs font-semibold text-[#4a6658] leading-relaxed max-w-md mx-auto">
                {semester === 'sem1'
                  ? 'ప్రస్తుతం సెమిస్టర్ – 2 Text Book మరియు Work Book పూర్తిగా అందుబాటులో ఉన్నాయి. పైన ఉన్న “Sem 1 / సెం 1” బటన్ ద్వారా సెమిస్టర్ – 2 కు మారండి.'
                  : 'ఈ విభాగం కోసం పాఠాలు త్వరలో జోడించబడతాయి.'}
              </p>
            </div>
            {semester === 'sem1' && (
              <button
                type="button"
                onClick={() => setSemester('sem2')}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#1b7a45] px-5 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#11522e] active:translate-y-0.5 transition cursor-pointer"
              >
                సెమిస్టర్ – 2 పాఠాలు తెరవండి →
              </button>
            )}
          </section>
        ) : (
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {visibleLessons.map((lesson, idx) => {
              const tbLesson = getTextbookLesson(lesson.id);
              const tbTotal = tbLesson ? getTextbookStepCount(lesson.id) : 0;
              const tbDone = tbLesson
                ? tbLesson.steps.filter(
                    (s) => s.card.type !== 'continued' && completedMap[`tb:${lesson.id}:${s.id}`],
                  ).length
                : 0;
              const lDone = lesson.steps.filter((s) => completedMap[`${lesson.id}:${s.id}`]).length;
              const lTotal = lesson.steps.length;
              const level = levels[lesson.id];

              const coverUrl = getLessonCoverUrl(lesson.id, subject);

              return (
                <article
                  key={lesson.id}
                  className={`overflow-hidden flex flex-col justify-between rounded-[28px] border-2 bg-white shadow-[0_7px_0_rgba(23,48,43,0.09)] ${m.borderClass}`}
                >
                  {/* Big Crisp Lesson Illustration Stage */}
                  <div className={`relative h-48 w-full bg-gradient-to-b ${theme.cardStrip} p-3 flex items-center justify-center`}>
                    <img
                      src={coverUrl}
                      alt={`${lesson.number}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full rounded-2xl bg-white object-contain p-2 shadow-xs"
                    />
                    <span
                      className={`absolute top-4 left-4 flex h-9 w-9 items-center justify-center rounded-full text-sm font-extrabold tabular-nums shadow-md ring-2 ring-white ${theme.chapterBadge}`}
                    >
                      {idx + 1}
                    </span>
                    {level && (
                      <span
                        title={level}
                        className="absolute bottom-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg shadow-md"
                      >
                        {LEVEL_EMOJI[level]}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-3.5 px-4 py-4">
                    <div className="space-y-1">
                      <p className={`text-xs font-extrabold ${theme.accentText}`}>
                        {lesson.number} · {lesson.month}
                      </p>
                      <h3 className="font-display text-xl font-extrabold text-[#17302b] leading-snug">
                        <BiText text={lesson.title} inline />
                      </h3>
                      <p className="text-xs font-semibold text-[#4a6658] line-clamp-2 leading-relaxed">
                        <BiText
                          text={cleanKidTitle(tbLesson ? tbLesson.subtitle : lesson.subtitle)}
                          inline
                        />
                      </p>
                    </div>

                    {/* Approved Chunky 3D Toy Buttons: Read (Blue) & Play (Green) */}
                    <div className="grid grid-cols-2 gap-2.5 pt-2.5 border-t border-[#eef4f0]">
                      <button
                        type="button"
                        onClick={() => onSelectLesson(lesson, tbLesson ? 'tb' : 'wb')}
                        className="flex min-h-[58px] flex-col items-center justify-center rounded-2xl bg-[#2466a8] px-2.5 py-2 text-center text-white shadow-[0_4px_0_#164473] active:translate-y-0.5 hover:brightness-[1.04] transition cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-1.5 text-sm font-extrabold whitespace-nowrap">
                          <BookOpen className="h-4 w-4 shrink-0" />
                          <span>{subject === 'english' ? 'Read' : 'చదవండి'}</span>
                        </span>
                        <span className="text-[11px] font-bold text-white/90 tabular-nums whitespace-nowrap">
                          {tbLesson
                            ? tbDone >= tbTotal && tbTotal > 0
                              ? 'Text Book · ✅ పూర్తి'
                              : `Text Book · ${tbDone}/${tbTotal}`
                            : 'Text Book'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectLesson(lesson, 'wb')}
                        className="flex min-h-[58px] flex-col items-center justify-center rounded-2xl bg-[#1b7a45] px-2.5 py-2 text-center text-white shadow-[0_4px_0_#11522e] active:translate-y-0.5 hover:brightness-[1.04] transition cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-1.5 text-sm font-extrabold whitespace-nowrap">
                          <PencilLine className="h-4 w-4 shrink-0" />
                          <span>{subject === 'english' ? 'Play ⭐' : 'ఆడండి ⭐'}</span>
                        </span>
                        <span className="text-[11px] font-bold text-white/90 tabular-nums whitespace-nowrap">
                          {lTotal > 0 && lDone >= lTotal
                            ? 'Work Book · ✅ పూర్తి'
                            : `Work Book · ${lDone}/${lTotal}`}
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>

      {/* Slide-up Semester & Book Materials Sheet (renamed from Extras) */}
      {semSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#17302b]/40 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setSemSheetOpen(false)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setSemSheetOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={`${m.headerTitle} ${semShortLabel}`}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] max-h-[82dvh] overflow-y-auto rounded-t-[28px] bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-[28px] animate-pop-in space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-[#17302b]">
                  {m.headerTitle} · {semShortLabel}
                </h2>
                <p className="text-xs font-semibold text-[#526c5f]">
                  సెమిస్టర్ మార్చుకోండి & పుస్తక విభాగాలు
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSemSheetOpen(false)}
                aria-label="మూసివేయి"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eef5f0] text-[#355543] hover:bg-[#dcebe1] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Semester 1 / Semester 2 Switcher */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-extrabold text-[#4a6658]">సెమిస్టర్ ఎంపిక</p>
              <div
                role="tablist"
                aria-label="సెమిస్టర్ ఎంపిక"
                className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[#d6e4dc] bg-[#f4faf5] p-1.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={semester === 'sem1'}
                  onClick={() => {
                    setSemester('sem1');
                    setSemSheetOpen(false);
                  }}
                  className={`flex min-h-[44px] items-center justify-center rounded-xl px-2.5 py-2 text-xs font-extrabold transition cursor-pointer ${
                    semester === 'sem1'
                      ? 'bg-[#1b7a45] text-white shadow-sm'
                      : 'text-[#355447] hover:bg-white'
                  }`}
                >
                  Sem 1 / సెం 1 ({sem1Lessons.length > 0 ? sem1Lessons.length : 'త్వరలో'})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={semester === 'sem2'}
                  onClick={() => {
                    setSemester('sem2');
                    setSemSheetOpen(false);
                  }}
                  className={`flex min-h-[44px] items-center justify-center rounded-xl px-2.5 py-2 text-xs font-extrabold transition cursor-pointer ${
                    semester === 'sem2'
                      ? 'bg-[#1b7a45] text-white shadow-sm'
                      : 'text-[#355447] hover:bg-white'
                  }`}
                >
                  Sem 2 / సెం 2 ({sem2Lessons.length > 0 ? sem2Lessons.length : 'ప్రస్తుతం'})
                </button>
              </div>
            </div>

            {/* ALL Original Front Matter Sections */}
            {onOpenFrontMatter && (
              <div className="space-y-2">
                <p className="text-[11px] font-extrabold text-[#4a6658]">పుస్తక ముందు పేజీలు & గీతాలు</p>

                {subject === 'telugu' && (
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      {id: 'cover', emoji: '📘', label: 'ముఖచిత్రం'},
                      {id: 'index', emoji: '🗂️', label: 'విషయసూచిక'},
                      {id: 'telugu-talli', emoji: '🪔', label: 'మా తెలుగు తల్లి'},
                      {id: 'mindmap-te', emoji: '🧠', label: 'భావనాపటం'},
                      {id: 'preface', emoji: '⚖️', label: 'రాజ్యాంగం & RTE'},
                      {id: 'songs', emoji: 'flag', label: 'గీతాలు, ప్రతిజ్ఞ'},
                      {id: 'gandhi', emoji: '🕊️', label: 'NEP & గాంధీజీ'},
                      {id: 'goals', emoji: '🎯', label: 'పాఠ్య లక్ష్యాలు'},
                      {id: 'outcomes', emoji: '🌟', label: 'అభ్యసన ఫలితాలు'},
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => openFrontMatterFromSheet(item.id)}
                        className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#cde3d5] bg-[#f8fcf9] px-3 py-2 text-left text-xs font-extrabold text-[#17302b] hover:bg-[#e6f4ea] transition cursor-pointer"
                      >
                        {item.emoji === 'flag' ? <MiniFlag /> : <span className="shrink-0">{item.emoji}</span>}
                        <span className="min-w-0 leading-tight">{item.label}</span>
                      </button>
                    ))}
                  </div>
                )}

                {subject === 'english' && (
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      {id: 'en-index', emoji: '📑', label: 'Contents'},
                      {id: 'en-goals', emoji: '🎯', label: 'NEP & Goals'},
                      {id: 'en-mindmap', emoji: '🧠', label: 'Mind Map'},
                      {id: 'en-duties', emoji: '⚖️', label: 'Duties & RTE'},
                      {id: 'songs', emoji: 'flag', label: 'Anthem'},
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => openFrontMatterFromSheet(item.id)}
                        className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#cde3d5] bg-[#f8fcf9] px-3 py-2 text-left text-xs font-extrabold text-[#17302b] hover:bg-[#e6f4ea] transition cursor-pointer"
                      >
                        {item.emoji === 'flag' ? <MiniFlag /> : <span className="shrink-0">{item.emoji}</span>}
                        <span className="min-w-0 leading-tight">{item.label}</span>
                      </button>
                    ))}
                  </div>
                )}

                {subject === 'maths' && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => openFrontMatterFromSheet('ma-index')}
                      className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#cde3d5] bg-[#f8fcf9] px-3 py-2 text-left text-xs font-extrabold text-[#17302b] hover:bg-[#e6f4ea] transition cursor-pointer"
                    >
                      <span className="shrink-0">📑</span>
                      <BiText text={bi('Contents', 'విషయసూచిక')} />
                    </button>
                    <button
                      type="button"
                      onClick={() => openFrontMatterFromSheet('ma-goals')}
                      className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#cde3d5] bg-[#f8fcf9] px-3 py-2 text-left text-xs font-extrabold text-[#17302b] hover:bg-[#e6f4ea] transition cursor-pointer"
                    >
                      <span className="shrink-0">🎯</span>
                      <BiText text={bi('NEP & Goals', 'NEP లక్ష్యాలు')} />
                    </button>
                    <button
                      type="button"
                      onClick={() => openFrontMatterFromSheet('ma-mindmap')}
                      className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#cde3d5] bg-[#f8fcf9] px-3 py-2 text-left text-xs font-extrabold text-[#17302b] hover:bg-[#e6f4ea] transition cursor-pointer"
                    >
                      <span className="shrink-0">🧠</span>
                      <BiText text={bi('Mind Map', 'భావనాపటం')} />
                    </button>
                    <button
                      type="button"
                      onClick={() => openFrontMatterFromSheet('songs')}
                      className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#cde3d5] bg-[#f8fcf9] px-3 py-2 text-left text-xs font-extrabold text-[#17302b] hover:bg-[#e6f4ea] transition cursor-pointer"
                    >
                      <MiniFlag />
                      <BiText text={bi('Songs & Pledge', 'గీతాలు & ప్రతిజ్ఞ')} />
                    </button>
                  </div>
                )}

                {subject === 'evs' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => openFrontMatterFromSheet('evs-index')}
                      className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#cde3d5] bg-[#f8fcf9] px-3 py-2 text-left text-xs font-extrabold text-[#17302b] hover:bg-[#e6f4ea] transition cursor-pointer"
                    >
                      <span className="shrink-0">📑</span>
                      <BiText text={bi('Contents', 'విషయసూచిక')} />
                    </button>
                    <button
                      type="button"
                      onClick={() => openFrontMatterFromSheet('evs-mindmap')}
                      className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#cde3d5] bg-[#f8fcf9] px-3 py-2 text-left text-xs font-extrabold text-[#17302b] hover:bg-[#e6f4ea] transition cursor-pointer"
                    >
                      <span className="shrink-0">🧠</span>
                      <BiText text={bi('Mind Map & Posters', 'భావనాపటం & పోస్టర్లు')} />
                    </button>
                    <button
                      type="button"
                      onClick={() => openFrontMatterFromSheet('songs')}
                      className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#cde3d5] bg-[#f8fcf9] px-3 py-2 text-left text-xs font-extrabold text-[#17302b] hover:bg-[#e6f4ea] transition cursor-pointer sm:col-span-2"
                    >
                      <MiniFlag />
                      <BiText text={bi('Songs & Pledge', 'గీతాలు & ప్రతిజ్ఞ')} />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Misconceptions Button */}
            <button
              type="button"
              onClick={() => {
                setSemSheetOpen(false);
                onOpenMisconceptions(subject);
              }}
              className="w-full flex min-h-[48px] items-center justify-between gap-3 rounded-2xl border-2 border-[#f2c6d5] bg-[#fff5f8] px-4 py-3 text-left text-xs sm:text-sm font-extrabold text-[#c42a60] hover:bg-[#ffe8f0] transition cursor-pointer"
            >
              <span>
                💡 అపోహల పోస్టర్లు{misconceptionCount > 0 ? ` (${misconceptionCount})` : ''}
              </span>
              <span className="rounded-lg bg-white px-2.5 py-0.5 text-[11px] border border-[#f2c6d5] whitespace-nowrap shrink-0">
                తెరవండి →
              </span>
            </button>
          </section>
        </div>
      )}

      <BooksSuriGuide page={subject} onToast={onToast} />
      <BrandCompactFooter />
    </div>
  );
};
