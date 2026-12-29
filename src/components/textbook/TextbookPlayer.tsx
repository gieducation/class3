import {ChevronLeft, ChevronRight, PencilLine} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {playChime, stopSpeech} from '../../lib/audio';
import {SUBJECT_THEMES} from '../../lib/subjectThemes';
import type {TextbookLesson} from '../../types/textbook';
import {BiText} from '../BiText';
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

  const completeCurrent = () => {
    onMarkStepDone(stepKey);
    playChime('star');
    onToast(lesson.lang === 'te-IN' ? 'శభాష్! ⭐ నక్షత్రం గెలిచావు!' : 'Great job! ⭐ Star earned!');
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
    <div className="space-y-3.5">
      {/* Playful Storybook Step Journey Bar */}
      <div className={`rounded-[22px] border-2 bg-white p-3 space-y-2.5 ${theme.frameBorder}`}>
        <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
          <span className={theme.accentText}>
            {lesson.lang === 'en-IN'
              ? `Text Book Journey · Page ${stepIdx + 1} of ${lesson.steps.length}`
              : `Text Book ప్రయాణం · పుట ${stepIdx + 1} / ${lesson.steps.length}`}
          </span>
          <span className="rounded-full bg-[#fff5d6] px-2.5 py-0.5 text-[11px] font-extrabold text-[#5c3e00] tabular-nums whitespace-nowrap">
            ⭐ {doneCount}/{countableSteps.length}
          </span>
        </div>

        <div className={`h-2.5 w-full overflow-hidden rounded-full ${theme.progressTrack}`}>
          <div
            className={`h-full rounded-full transition-all duration-300 ${theme.progressFill}`}
            style={{width: `${pct}%`}}
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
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
                className={`shrink-0 inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2 text-xs font-extrabold transition whitespace-nowrap cursor-pointer ${
                  active
                    ? `${theme.pillActive} ${theme.pillActiveShadow} -translate-y-0.5`
                    : done
                      ? theme.pillDone
                      : theme.pillIdle
                }`}
              >
                <span className="text-base leading-none">{done ? '⭐' : s.emoji}</span>
                <span>
                  <BiText text={s.label} inline />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Subject-Themed Storybook Page Frame */}
      <section
        className={`rounded-[28px] border-2 bg-white p-4 sm:p-5 ${theme.frameBorder} ${theme.frameShadow}`}
      >
        {renderCard()}

        {/* Big Kid-Friendly Page Navigation */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t-2 border-[#edf3ef] pt-4">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={goPrev}
            className="inline-flex min-h-[46px] items-center gap-1 rounded-2xl border-2 border-[#d4e5db] bg-[#f6fbf7] px-3.5 py-2 text-xs font-extrabold text-[#2b5240] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#e6f4ea] cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="h-4 w-4 shrink-0" />
            <span>{lesson.lang === 'en-IN' ? 'Back' : 'వెనక్కి'}</span>
          </button>

          <button
            type="button"
            onClick={onSwitchToWorkbook}
            className="inline-flex min-h-[46px] items-center gap-1.5 rounded-2xl border-2 border-[#b9dfc6] bg-[#e6f4ea] px-3.5 py-2 text-xs font-extrabold text-[#145a32] hover:bg-[#d5efe0] cursor-pointer whitespace-nowrap"
          >
            <PencilLine className="h-3.5 w-3.5 shrink-0" />
            <span>Work Book</span>
          </button>

          <button
            type="button"
            onClick={goNext}
            className="inline-flex min-h-[46px] items-center gap-1 rounded-2xl bg-[#ffc83d] px-4 py-2 text-xs sm:text-sm font-extrabold text-[#3c2a00] shadow-[0_3px_0_#d19a11] active:translate-y-0.5 cursor-pointer whitespace-nowrap"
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
