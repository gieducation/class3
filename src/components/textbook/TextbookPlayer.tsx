import {ChevronLeft, ChevronRight, PencilLine} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {playChime, stopSpeech} from '../../lib/audio';
import {cleanKidTitle} from '../../lib/kidFriendlyText';
import {SUBJECT_THEMES} from '../../lib/subjectThemes';
import type {TextbookLesson} from '../../types/textbook';
import {BiText} from '../BiText';
import {SuriCheerSticker} from '../SuriCheerSticker';
import {LetterGridCard, PictureWordsCard, WordBankCard, WriteCreateCard} from './TbPracticeCards';
import {ListenStoryCard, ReadCircleCard, RhymeCard} from './TbReadingCards';
import {ContinuedCard, DomainMapCard, TbCheckCard} from './TbReviewCards';

interface TextbookPlayerProps {
  lesson: TextbookLesson;
  completedMap: Record<string, boolean>;
  onMarkStepDone: (stepKey: string) => void;
  onSwitchToWorkbook: () => void;
  onToast: (msg: string) => void;
}

export const TextbookPlayer: React.FC<TextbookPlayerProps> = ({
  lesson,
  completedMap,
  onMarkStepDone,
  onSwitchToWorkbook,
  onToast,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const theme = SUBJECT_THEMES[lesson.subject];

  useEffect(() => {
    stopSpeech();
  }, [stepIdx, lesson.id]);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const step = lesson.steps[stepIdx] ?? lesson.steps[0];
  const stepKey = `tb:${lesson.id}:${step.id}`;
  const isDone = !!completedMap[stepKey];

  const countableSteps = lesson.steps.filter((s) => s.card.type !== 'continued');
  const doneCount = countableSteps.filter(
    (s) => completedMap[`tb:${lesson.id}:${s.id}`],
  ).length;
  const pct =
    countableSteps.length > 0 ? Math.round((doneCount / countableSteps.length) * 100) : 0;

  const allTbDone = countableSteps.length > 0 && doneCount >= countableSteps.length;

  const completeCurrent = () => {
    const firstTime = !isDone;
    onMarkStepDone(stepKey);
    if (firstTime) {
      playChime('star');
      const willFinishLesson = doneCount + 1 >= countableSteps.length;
      onToast(
        willFinishLesson
          ? lesson.lang === 'en-IN'
            ? 'Hurray! Text Book finished! 🎉⭐'
            : 'అభినందనలు! Text Book పూర్తి చేసావు! 🎉⭐'
          : lesson.lang === 'te-IN'
            ? 'శభాష్! ⭐ నక్షత్రం గెలిచావు!'
            : 'Great job! ⭐ Star earned!',
      );
    } else {
      playChime('tap');
      onToast(lesson.lang === 'te-IN' ? '✅ ఇది ఇప్పటికే పూర్తయింది!' : '✅ Already completed!');
    }
  };

  const goPrev = () => {
    if (stepIdx > 0) {
      setStepIdx((i) => i - 1);
      window.scrollTo({top: 0, behavior: 'smooth'});
      playChime('tap');
    }
  };

  const goNext = () => {
    if (stepIdx < lesson.steps.length - 1) {
      setStepIdx((i) => i + 1);
      window.scrollTo({top: 0, behavior: 'smooth'});
      playChime('tap');
    } else {
      onSwitchToWorkbook();
    }
  };

  const renderCard = () => {
    const c = step.card;
    switch (c.type) {
      case 'rhyme':
        return (
          <RhymeCard
            card={c}
            lang={lesson.lang}
            isDone={isDone}
            onComplete={completeCurrent}
            onToast={onToast}
          />
        );
      case 'listen-story':
        return (
          <ListenStoryCard
            card={c}
            lang={lesson.lang}
            isDone={isDone}
            onComplete={completeCurrent}
            onToast={onToast}
          />
        );
      case 'read-circle':
        return (
          <ReadCircleCard
            card={c}
            lang={lesson.lang}
            isDone={isDone}
            onComplete={completeCurrent}
            onToast={onToast}
          />
        );
      case 'letter-grid':
        return (
          <LetterGridCard
            card={c}
            lang={lesson.lang}
            isDone={isDone}
            onComplete={completeCurrent}
            onToast={onToast}
          />
        );
      case 'picture-words':
        return (
          <PictureWordsCard
            card={c}
            lang={lesson.lang}
            isDone={isDone}
            onComplete={completeCurrent}
            onToast={onToast}
          />
        );
      case 'word-bank':
        return (
          <WordBankCard
            card={c}
            lang={lesson.lang}
            isDone={isDone}
            onComplete={completeCurrent}
            onToast={onToast}
          />
        );
      case 'write-create':
        return (
          <WriteCreateCard
            card={c}
            lang={lesson.lang}
            isDone={isDone}
            onComplete={completeCurrent}
            onToast={onToast}
          />
        );
      case 'tb-check':
        return (
          <TbCheckCard
            card={c}
            lang={lesson.lang}
            isDone={isDone}
            onComplete={completeCurrent}
            onToast={onToast}
          />
        );
      case 'domain-map':
        return (
          <DomainMapCard
            card={c}
            subject={lesson.subject}
            isDone={isDone}
            onComplete={completeCurrent}
            onToast={onToast}
          />
        );
      case 'continued':
        return <ContinuedCard card={c} onGoWorkbook={onSwitchToWorkbook} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-3">
      {/* Compact Storybook Progress & Chapter Strip */}
      <div className="space-y-2 px-0.5">
        <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
          <span className={theme.accentText}>
            {lesson.lang === 'en-IN'
              ? `Step ${stepIdx + 1} of ${lesson.steps.length}`
              : `పుట ${stepIdx + 1} / ${lesson.steps.length}`}
          </span>
          <span className="text-[11px] font-extrabold text-[#5c3e00] tabular-nums whitespace-nowrap">
            ⭐ {doneCount}/{countableSteps.length}
          </span>
        </div>

        <div className={`h-2 w-full overflow-hidden rounded-full ${theme.progressTrack}`}>
          <div
            className={`h-full rounded-full transition-all duration-300 ${theme.progressFill}`}
            style={{width: `${pct}%`}}
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {lesson.steps.map((s, i) => {
            const active = i === stepIdx;
            const done = !!completedMap[`tb:${lesson.id}:${s.id}`];
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setStepIdx(i);
                  playChime('tap');
                }}
                className={`shrink-0 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition whitespace-nowrap cursor-pointer ${
                  active
                    ? `${theme.pillActive} shadow-sm`
                    : done
                      ? theme.pillDone
                      : theme.pillIdle
                }`}
              >
                <span className="text-sm leading-none">{done ? '⭐' : s.emoji}</span>
                <span>
                  <BiText text={cleanKidTitle(s.label)} inline />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Joyful Celebration Banner when every Text Book step is finished */}
      {allTbDone && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border-2 border-[#f0c746] bg-gradient-to-r from-[#fff6cf] via-[#fffdf4] to-[#e9f8ee] p-3.5 shadow-sm animate-pop-in">
          <SuriCheerSticker
            message={
              lesson.lang === 'en-IN'
                ? 'Hurray! All Text Book pages done! 🎉'
                : 'అభినందనలు! Text Book పూర్తయింది! 🎉'
            }
            tone="celebrate"
            className="justify-start flex-1 min-w-0"
          />
          <button
            type="button"
            onClick={onSwitchToWorkbook}
            className="shrink-0 inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl bg-[#1b7a45] px-4 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#11522e] active:translate-y-0.5 cursor-pointer whitespace-nowrap"
          >
            <PencilLine className="h-3.5 w-3.5 shrink-0" />
            <span>{lesson.lang === 'en-IN' ? 'Play Work Book →' : 'ఆడండి ⭐ →'}</span>
          </button>
        </div>
      )}

      {/* Open, Airy Subject-Themed Storybook Canvas */}
      <section
        className={`rounded-[26px] border-2 bg-white p-4 sm:p-5 ${theme.frameBorder} ${theme.frameShadow}`}
      >
        <div key={step.id}>{renderCard()}</div>

        {/* Chunky Kid-Friendly Blue/Green 3D Page Navigation */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t-2 border-[#edf3ef] pt-4">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={goPrev}
            className="inline-flex min-h-[48px] items-center gap-1 rounded-2xl bg-[#2466a8] px-4 py-2 text-xs sm:text-sm font-extrabold text-white shadow-[0_3px_0_#164473] disabled:opacity-35 disabled:cursor-not-allowed active:translate-y-0.5 cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="h-4 w-4 shrink-0" />
            <span>{lesson.lang === 'en-IN' ? 'Back' : 'వెనక్కి'}</span>
          </button>

          <button
            type="button"
            onClick={onSwitchToWorkbook}
            className="inline-flex min-h-[48px] items-center gap-1.5 rounded-2xl border-2 border-[#b9dfc6] bg-[#e6f4ea] px-3.5 py-2 text-xs font-extrabold text-[#145a32] hover:bg-[#d5efe0] cursor-pointer whitespace-nowrap"
          >
            <PencilLine className="h-3.5 w-3.5 shrink-0" />
            <span>Work Book</span>
          </button>

          <button
            type="button"
            onClick={goNext}
            className="inline-flex min-h-[48px] items-center gap-1 rounded-2xl bg-[#1b7a45] px-4 py-2 text-xs sm:text-sm font-extrabold text-white shadow-[0_3px_0_#11522e] active:translate-y-0.5 cursor-pointer whitespace-nowrap"
          >
            <span>
              {stepIdx < lesson.steps.length - 1
                ? lesson.lang === 'en-IN'
                  ? 'Next Page'
                  : 'తర్వాతి పుట'
                : 'Work Book →'}
            </span>
            {stepIdx < lesson.steps.length - 1 && <ChevronRight className="h-4 w-4 shrink-0" />}
          </button>
        </div>
      </section>
    </div>
  );
};
