import {ChevronDown, ChevronUp, Music, Volume2} from 'lucide-react';
import React, {useState} from 'react';
import {useMedium} from '../../hooks/useMedium';
import {assetUrl} from '../../lib/assetUrl';
import {playChime, speakText} from '../../lib/audio';
import {bi, biPlain, hasBi, splitBi} from '../../lib/bilingual';
import type {AppLang} from '../../types/curriculum';
import type {TextbookCard} from '../../types/textbook';
import {BiSpeakButton, BiText} from '../BiText';
import {SpeakButton} from '../SpeakButton';

type RhymeProps = {
  card: Extract<TextbookCard, {type: 'rhyme'}>;
  lang: AppLang;
  onComplete: () => void;
  isDone: boolean;
  onToast: (msg: string) => void;
};

function cleanVerseForSpeech(line: string): string {
  return line
    .replace(/^\s*\d+\.\s*/, '')
    .replace(/॥[^॥]*॥/g, '')
    .replace(/[।॥]/g, '')
    .replace(/\s*\([^)]*\)\s*$/, '')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/\s*·\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const RhymeCard: React.FC<RhymeProps> = ({card, lang, onComplete, isDone, onToast}) => {
  const [showOutcomes, setShowOutcomes] = useState(false);
  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);
  const fullPoemSpeech = card.lines.map(cleanVerseForSpeech).filter(Boolean).join('\n');
  const listenLabel = lang === 'en-IN' ? 'Listen Poem' : 'గేయం వినండి';

  return (
    <div className="space-y-4">
      {/* Musical Storybook Title Header */}
      <div className="rounded-[24px] border-2 border-[#f0d28c] bg-gradient-to-br from-[#fff9e8] to-[#fff1c9] p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1 rounded-lg bg-white/85 px-2.5 py-1 text-[11px] font-extrabold text-[#8a5500] border border-[#f0d28c]">
              <Music className="h-3.5 w-3.5 shrink-0" />
              <span>
                {lang === 'en-IN' ? 'Focus: ' : 'అక్షరాలు: '}
                {card.focusLetters.join(', ')}
              </span>
            </span>
            <h3 className="mt-1.5 text-lg sm:text-xl font-extrabold text-[#17302b] leading-snug">
              {card.title}
            </h3>
          </div>
          <SpeakButton
            text={fullPoemSpeech}
            lang={lang}
            onToast={onToast}
            label={listenLabel}
            showSpeed
          />
        </div>

        <p className="text-[11px] font-bold text-[#6e4a0c]">
          {lang === 'en-IN'
            ? 'Tap any line below to listen line by line.'
            : 'ఏదైనా పంక్తిపై నొక్కి విడిగా వినండి.'}
        </p>
      </div>

      {/* Collapsible Learning Outcomes */}
      <div className="rounded-2xl border border-[#d6e8dc] bg-[#f6fbf7]">
        <button
          type="button"
          onClick={() => setShowOutcomes((v) => !v)}
          className="flex min-h-[42px] w-full items-center justify-between gap-2 px-3.5 py-2 text-left text-xs font-extrabold text-[#2b5240] cursor-pointer"
        >
          <span>అభ్యసన ఫలితాలు (Learning Outcomes · {card.outcomes.length})</span>
          {showOutcomes ? (
            <ChevronUp className="h-4 w-4 shrink-0" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0" />
          )}
        </button>
        {showOutcomes && (
          <ul className="space-y-1 border-t border-[#dcece2] px-4 py-3 text-xs leading-relaxed text-[#2f4d3f]">
            {card.outcomes.map((o, i) => (
              <li key={i}>• {o}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Tappable Musical Verse Bubbles */}
      <div className="grid grid-cols-1 gap-2 rounded-[24px] border-2 border-[#f0dfb4] bg-[#fffdf7] p-3.5">
        {card.lines.map((line, idx) => {
          const isActive = activeLineIdx === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setActiveLineIdx(idx);
                playChime('tap');
                speakText(cleanVerseForSpeech(line), lang, onToast, {
                  sourceId: `rhyme-line-${card.title}-${idx}`,
                  toggle: true,
                });
              }}
              className={`flex min-h-[46px] items-center justify-between gap-2.5 rounded-2xl border-2 px-3.5 py-2.5 text-left text-sm sm:text-base font-extrabold leading-relaxed transition active:scale-[0.99] cursor-pointer ${
                isActive
                  ? 'border-[#e6b422] bg-[#fff2c2] text-[#3d2900] shadow-[0_3px_0_#e6c35c]'
                  : 'border-[#f3e7c8] bg-white text-[#17302b] hover:bg-[#fff8e6]'
              }`}
            >
              <span className="min-w-0 flex-1">{line}</span>
              <Volume2
                className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#9a6700]' : 'text-[#b89f6d]'}`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>

      {card.image && (
        <div className="overflow-hidden rounded-[24px] border-2 border-[#d6e8dc] bg-white p-2 shadow-sm">
          <img
            src={assetUrl(card.image)}
            alt={card.imageCaption ?? card.title}
            referrerPolicy="no-referrer"
            className="mx-auto max-h-72 w-full rounded-2xl object-contain"
          />
          {card.imageCaption && (
            <p className="mt-2 text-center text-xs font-extrabold text-[#1b7a45]">
              {card.imageCaption}
            </p>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={onComplete}
        className="w-full min-h-[50px] rounded-2xl bg-[#1b7a45] py-3 text-sm sm:text-base font-extrabold text-white shadow-[0_4px_0_#11522e] active:translate-y-0.5 transition cursor-pointer"
      >
        {isDone ? '✅ గేయం పూర్తయింది' : 'గేయం పాడాను · చదివాను ⭐'}
      </button>
    </div>
  );
};

type ListenStoryProps = {
  card: Extract<TextbookCard, {type: 'listen-story'}>;
  lang: AppLang;
  onComplete: () => void;
  isDone: boolean;
  onToast: (msg: string) => void;
};

export const ListenStoryCard: React.FC<ListenStoryProps> = ({
  card,
  lang,
  onComplete,
  isDone,
  onToast,
}) => {
  const {medium} = useMedium();
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const allItems = [...card.prompts, ...(card.story ?? [])];
  const anyBi = allItems.some((s) => hasBi(s));
  const combinedEn = allItems.map((s) => splitBi(s).en).filter(Boolean).join(' ');
  const combinedTe = allItems.map((s) => splitBi(s).te).filter(Boolean).join(' ');
  const combinedBi = anyBi && combinedTe ? bi(combinedEn, combinedTe) : allItems.join(' ');

  const storyEn = (card.story ?? []).map((s) => splitBi(s).en).filter(Boolean).join(' ');
  const storyTe = (card.story ?? []).map((s) => splitBi(s).te).filter(Boolean).join(' ');
  const storyBi =
    (card.story ?? []).some((s) => hasBi(s)) && storyTe
      ? bi(storyEn, storyTe)
      : (card.story ?? []).join(' ');

  const handleSelect = (qId: string, idx: number, correctIdx: number) => {
    setAnswers((prev) => ({...prev, [qId]: idx}));
    if (idx === correctIdx) {
      playChime('success');
      onToast(medium === 'en' ? 'Great job! Correct answer 🌟' : 'శభాష్! సరైన సమాధానం 🌟');
    } else {
      playChime('retry');
      onToast(medium === 'en' ? 'Read again and try!' : 'మళ్ళీ కథ చదివి ప్రయత్నించండి!');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2.5 rounded-2xl border border-[#cce4d6] bg-[#f2faf5] p-3.5">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-extrabold text-[#1b7a45]">
            {medium === 'en' ? 'Listen & Read Together' : 'కథ వినండి · చదవండి'}
          </p>
          <h3 className="mt-0.5 text-lg font-extrabold text-[#17302b] leading-snug">
            <BiText text={card.title} />
          </h3>
        </div>
        <BiSpeakButton
          text={combinedBi}
          fallbackLang={lang}
          onToast={onToast}
          size="sm"
          showSpeed
        />
      </div>

      <ul className="space-y-2 rounded-2xl border-2 border-[#dcece2] bg-white p-3.5 text-sm font-bold text-[#234135]">
        {card.prompts.map((p, i) => (
          <li key={i} className="flex items-start gap-2">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e6f6ec] text-[10px] font-extrabold text-[#1b7a45] mt-0.5">
              {i + 1}
            </span>
            <span className="flex-1 leading-relaxed">
              <BiText text={p} />
            </span>
          </li>
        ))}
      </ul>

      {card.image && (
        <div className="overflow-hidden rounded-[24px] border-2 border-[#d6e8dc] bg-white p-2 shadow-sm">
          <img
            src={assetUrl(card.image)}
            alt={biPlain(card.imageAlt ?? card.title, medium)}
            referrerPolicy="no-referrer"
            className="mx-auto max-h-68 w-full rounded-2xl object-contain"
          />
        </div>
      )}

      {card.story && card.story.length > 0 && (
        <div className="space-y-3 rounded-[24px] border-2 border-[#eed79c] bg-gradient-to-b from-[#fffdf4] to-[#fff8e6] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm sm:text-base font-extrabold text-[#7d5200]">
              {medium === 'en' ? 'Story Time' : medium === 'te' ? '📖 చిత్రకథ / పాఠం' : '📖 Story / చిత్రకథ'}
            </h4>
            <BiSpeakButton
              text={storyBi}
              fallbackLang={lang}
              onToast={onToast}
              labelEn="Listen"
              labelTe="కథ వినండి"
              showSpeed
            />
          </div>
          <div className="space-y-2.5">
            {card.story.map((line, i) => (
              <p
                key={i}
                className="rounded-2xl bg-white/85 px-3.5 py-2.5 text-sm sm:text-base font-semibold leading-relaxed text-[#17302b] border border-[#f2e4bd]"
              >
                <BiText text={line} />
              </p>
            ))}
          </div>
        </div>
      )}

      {card.questions && card.questions.length > 0 && (
        <div className="space-y-3">
          {card.questions.map((q, qi) => {
            const picked = answers[q.id];
            return (
              <div
                key={q.id}
                className="rounded-[24px] border-2 border-[#d4e7dc] bg-white p-4 shadow-[0_4px_0_#e1efe7] space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0 flex-1">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2466a8] text-[11px] font-extrabold text-white mt-0.5 tabular-nums">
                      {qi + 1}
                    </span>
                    <p className="text-sm sm:text-base font-extrabold text-[#17302b] min-w-0">
                      <BiText text={q.prompt} />
                    </p>
                  </div>
                  <BiSpeakButton text={q.prompt} fallbackLang={lang} onToast={onToast} size="sm" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, idx) => {
                    const isPicked = picked === idx;
                    const isCorrect = idx === q.correctIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelect(q.id, idx, q.correctIndex)}
                        className={`min-h-[48px] rounded-2xl border-2 px-3.5 py-2 text-xs sm:text-sm font-extrabold transition active:translate-y-0.5 cursor-pointer ${
                          isPicked && isCorrect
                            ? 'bg-[#e6f6ec] border-[#1b7a45] text-[#11522e] shadow-[0_3px_0_#1b7a45]'
                            : isPicked && !isCorrect
                              ? 'bg-[#fdecef] border-[#c93b63] text-[#8d1e3e] shadow-[0_3px_0_#c93b63]'
                              : 'bg-[#f6fbf7] border-[#cfe4d6] text-[#17302b] shadow-[0_3px_0_#d7e7dd] hover:bg-[#e6f4ea]'
                        }`}
                      >
                        {isPicked ? (isCorrect ? '✓ ' : '✗ ') : ''}
                        <BiText text={opt.label} />
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={onComplete}
        className="w-full min-h-[50px] rounded-2xl bg-[#1b7a45] py-3 text-sm sm:text-base font-extrabold text-white shadow-[0_4px_0_#11522e] active:translate-y-0.5 transition cursor-pointer"
      >
        {isDone ? '✅ పూర్తయింది' : 'మాట్లాడాను · పూర్తి ⭐'}
      </button>
    </div>
  );
};

type ReadCircleProps = {
  card: Extract<TextbookCard, {type: 'read-circle'}>;
  lang: AppLang;
  onComplete: () => void;
  isDone: boolean;
  onToast: (msg: string) => void;
};

export const ReadCircleCard: React.FC<ReadCircleProps> = ({
  card,
  lang,
  onComplete,
  isDone,
  onToast,
}) => {
  const [found, setFound] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2 rounded-2xl border border-[#f0c6d5] bg-[#fff4f8] p-3.5">
        <div>
          <h3 className="text-lg font-extrabold text-[#17302b]">{card.title}</h3>
          <p className="text-xs font-semibold text-[#6b3448] mt-0.5">{card.instruction}</p>
        </div>
        <SpeakButton text={card.instruction} lang={lang} onToast={onToast} size="sm" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {card.sentences.map((s, si) => {
          const words = s.text.split(' ');
          return (
            <div
              key={si}
              className="rounded-[24px] border-2 border-[#d6e8dc] bg-white p-3.5 shadow-[0_4px_0_#e2efe7] space-y-3"
            >
              <img
                src={assetUrl(s.image)}
                alt={s.alt}
                referrerPolicy="no-referrer"
                className="mx-auto h-40 w-full rounded-2xl object-contain bg-[#f8fcfa] border border-[#e6efe9]"
              />
              <div className="flex flex-wrap items-center justify-center gap-2">
                {words.map((w, wi) => {
                  const clean = w.replace(/[.,!?]/g, '');
                  const isTarget = card.targetWords.includes(clean);
                  const key = `${si}-${wi}`;
                  const circled = !!found[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        speakText(clean, lang, onToast);
                        if (isTarget) {
                          setFound((prev) => ({...prev, [key]: true}));
                          playChime('success');
                          onToast(`చక్కగా గుర్తించావు: ${clean} ⭕`);
                        } else {
                          playChime('tap');
                        }
                      }}
                      className={`min-h-[40px] px-2.5 py-1 text-base font-extrabold transition cursor-pointer ${
                        circled
                          ? 'rounded-full border-2 border-[#c93b63] bg-[#ffe6ee] text-[#a32248] shadow-sm'
                          : 'rounded-xl border border-[#e3efe7] bg-[#f8fcfa] text-[#17302b] hover:bg-[#eef7f1]'
                      }`}
                    >
                      {w}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onComplete}
        className="w-full min-h-[50px] rounded-2xl bg-[#1b7a45] py-3 text-sm sm:text-base font-extrabold text-white shadow-[0_4px_0_#11522e] active:translate-y-0.5 transition cursor-pointer"
      >
        {isDone ? '✅ పూర్తయింది' : 'అన్నీ గుర్తించాను ⭐'}
      </button>
    </div>
  );
};
