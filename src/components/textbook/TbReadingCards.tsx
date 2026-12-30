import {ChevronDown, ChevronUp, Music, Volume2} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {useMedium} from '../../hooks/useMedium';
import {useSpeechState} from '../../hooks/useSpeechState';
import {assetUrl} from '../../lib/assetUrl';
import {playChime, speakText} from '../../lib/audio';
import {biPlain, biSpeak} from '../../lib/bilingual';
import {cleanKidTitle} from '../../lib/kidFriendlyText';
import type {AppLang} from '../../types/curriculum';
import type {TextbookCard} from '../../types/textbook';
import {BiSpeakButton, BiText} from '../BiText';
import {KidVoiceBar} from '../KidVoiceBar';
import {SpeakButton} from '../SpeakButton';
import {SuriCheerSticker} from '../SuriCheerSticker';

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
  const speech = useSpeechState();
  const isEn = lang === 'en-IN';
  const cleanedLines = card.lines.map(cleanVerseForSpeech);
  const poemSourceId = `rhyme-full-${card.title}`;
  const isPoemPlaying = speech.sourceId === poemSourceId && speech.status === 'playing';

  return (
    <div className="space-y-4">
      {/* Musical Storybook Title Header + Compact Inline Voice Bar */}
      <div className="rounded-[22px] border-2 border-[#f0d28c] bg-gradient-to-br from-[#fff9e8] to-[#fff1c9] p-3.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-extrabold text-[#8a5500] border border-[#f0d28c]">
              <Music className="h-3 w-3 shrink-0" />
              <span>
                {isEn ? 'Focus: ' : 'అక్షరాలు: '}
                {card.focusLetters.join(', ')}
              </span>
            </span>
            <h3 className="mt-1 font-display text-lg sm:text-xl font-extrabold text-[#17302b] leading-snug">
              {cleanKidTitle(card.title)}
            </h3>
          </div>
          <KidVoiceBar
            sourceId={poemSourceId}
            items={cleanedLines}
            lang={lang}
            onToast={onToast}
          />
        </div>
        <SuriCheerSticker
          compact
          tone="hint"
          message={
            isEn
              ? 'Follow the glowing line as I sing, or tap any line!'
              : 'మెరుస్తున్న పంక్తిని చూస్తూ వినండి! ఏ పంక్తినైనా నొక్కి మళ్ళీ వినవచ్చు.'
          }
        />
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

      {/* Tappable Musical Verse Bubbles with Exact Sync Highlight */}
      <div className="grid grid-cols-1 gap-2 rounded-[24px] border-2 border-[#f0dfb4] bg-[#fffdf7] p-3.5">
        {card.lines.map((line, idx) => {
          const lineSourceId = `rhyme-line-${card.title}-${idx}`;
          const isLinePlaying = speech.sourceId === lineSourceId && speech.status === 'playing';
          const isActive = (isPoemPlaying && idx === speech.itemIndex) || isLinePlaying;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                playChime('tap');
                speakText(cleanVerseForSpeech(line), lang, onToast, {
                  sourceId: lineSourceId,
                  toggle: true,
                });
              }}
              className={`flex min-h-[48px] items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 text-left text-sm sm:text-base font-extrabold leading-relaxed transition active:scale-[0.99] cursor-pointer ${
                isActive
                  ? 'bg-[#ffefb3] text-[#4f3300] ring-2 ring-[#e6b422] shadow-xs'
                  : 'border border-[#f3e7c8] bg-white text-[#17302b] hover:bg-[#fff8e6]'
              }`}
            >
              <span className="min-w-0 flex-1">
                {isActive && <span className="mr-1.5" aria-hidden="true">🔊</span>}
                {line}
              </span>
              {!isActive && (
                <Volume2 className="h-4 w-4 shrink-0 text-[#b89f6d]" aria-hidden="true" />
              )}
            </button>
          );
        })}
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

      <SuriCheerSticker
        message={
          isDone
            ? isEn
              ? 'Awesome singing! ⭐'
              : 'శభాష్! సూపర్ పాట! ⭐'
            : isEn
              ? 'Sing along with me!'
              : 'నాతో కలిసి పాడండి!'
        }
        tone={isDone ? 'celebrate' : 'cheer'}
      />

      <button
        type="button"
        onClick={onComplete}
        className="w-full min-h-[52px] rounded-2xl bg-[#1b7a45] py-3 text-sm sm:text-base font-extrabold text-white shadow-[0_4px_0_#11522e] active:translate-y-0.5 transition cursor-pointer"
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
  const speech = useSpeechState();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [storyPage, setStoryPage] = useState(0);
  const [readAll, setReadAll] = useState(false);
  const [showPrompts, setShowPrompts] = useState(false);

  const storyLines = card.story ?? [];
  const hasStory = storyLines.length > 0;
  const activePage = Math.min(storyPage, Math.max(0, storyLines.length - 1));
  const cleanTitle = cleanKidTitle(card.title);

  const voiceItems = hasStory ? storyLines : card.prompts;
  const voiceSourceId = `story-${card.title}`;
  const voiceSecondaryId = `story-${card.title}-te`;
  const isStoryReading =
    (speech.sourceId === voiceSourceId || speech.sourceId === voiceSecondaryId) &&
    speech.status === 'playing';

  // Keep visible story page synced to the line currently being read aloud.
  useEffect(() => {
    if (isStoryReading && hasStory && !readAll && speech.itemIndex >= 0 && speech.itemIndex < storyLines.length) {
      setStoryPage(speech.itemIndex);
    }
  }, [isStoryReading, hasStory, readAll, speech.itemIndex, storyLines.length]);

  const currentLine = storyLines[activePage] ?? '';
  const activePlain = hasStory ? biPlain(currentLine, medium) : '';
  const sceneSentences = activePlain
    .split(/(?<=[.!?।॥])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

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
      {/* Clean Storybook Heading + Compact Inline Voice Bar */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold text-[#1b7a45]">
              {medium === 'en'
                ? hasStory
                  ? 'Story Reader'
                  : 'Look & Talk'
                : hasStory
                  ? 'చిత్రకథ చదువుదాం'
                  : 'చిత్రం చూసి మాట్లాడుదాం'}
            </p>
            <h3 className="mt-0.5 font-display text-lg sm:text-xl font-extrabold text-[#17302b] leading-snug">
              <BiText text={cleanTitle} />
            </h3>
          </div>
          <KidVoiceBar
            sourceId={voiceSourceId}
            secondarySourceId={voiceSecondaryId}
            items={voiceItems}
            lang={lang}
            onToast={onToast}
          />
        </div>
        <SuriCheerSticker
          compact
          tone="hint"
          message={
            medium === 'en'
              ? 'Tap the speaker and follow the glowing line as you listen!'
              : 'స్పీకర్ నొక్కి మెరుస్తున్న పంక్తిని చూస్తూ వినండి!'
          }
        />
      </div>

      {/* Big Illustration Stage */}
      {card.image && (
        <div className="overflow-hidden rounded-[24px] border-2 border-[#d4e9dc] bg-[#f4faf6] p-2 shadow-xs">
          <img
            src={assetUrl(card.image)}
            alt={biPlain(card.imageAlt ?? cleanTitle, medium)}
            referrerPolicy="no-referrer"
            className="mx-auto max-h-60 sm:max-h-68 w-full rounded-2xl bg-white object-contain"
          />
        </div>
      )}

      {/* Interactive Story Page Flipper with Exact Line Sync */}
      {hasStory && (
        <div className="space-y-3 rounded-[26px] border-2 border-[#eed79c] bg-[#fffdf4] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-[#7d5200] tabular-nums">
              {readAll
                ? medium === 'en'
                  ? `Full Story (${storyLines.length} parts)`
                  : `మొత్తం కథ (${storyLines.length} భాగాలు)`
                : medium === 'en'
                  ? `Scene ${activePage + 1} of ${storyLines.length}`
                  : `భాగం ${activePage + 1} / ${storyLines.length}`}
            </span>
            {storyLines.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setReadAll((v) => !v);
                  playChime('tap');
                }}
                className="rounded-xl border-2 border-[#e7cf8e] bg-white px-3 py-1 text-[11px] font-extrabold text-[#7d5200] hover:bg-[#fff3cc] cursor-pointer whitespace-nowrap"
              >
                {readAll
                  ? medium === 'en'
                    ? 'Page View'
                    : 'పుట వ్యూ'
                  : medium === 'en'
                    ? 'Full Story'
                    : 'మొత్తం కథ'}
              </button>
            )}
          </div>

          {readAll || storyLines.length === 1 ? (
            <div className="space-y-2.5">
              {storyLines.map((line, i) => {
                const lineSourceId = `story-full-line-${card.title}-${i}`;
                const isLineTapped = speech.sourceId === lineSourceId && speech.status === 'playing';
                const isLit = (isStoryReading && i === speech.itemIndex) || isLineTapped;
                return (
                  <p
                    key={i}
                    onClick={() => {
                      const sp = biSpeak(line, medium, lang);
                      playChime('tap');
                      speakText(sp.text, sp.lang, onToast, {
                        sourceId: lineSourceId,
                        toggle: true,
                      });
                    }}
                    className={`rounded-2xl px-4 py-3 text-[15px] sm:text-base font-semibold leading-[1.8] transition cursor-pointer ${
                      isLit
                        ? 'bg-[#ffefb3] text-[#4f3300] ring-2 ring-[#e6b422] shadow-xs'
                        : 'bg-white border border-[#f2e4bd] text-[#17302b] hover:bg-[#fff9e6]'
                    }`}
                  >
                    {isLit && <span className="mr-1.5" aria-hidden="true">🔊</span>}
                    <BiText text={line} />
                  </p>
                );
              })}
            </div>
          ) : (
            <>
              <div
                className={`rounded-2xl px-4 py-3.5 min-h-[108px] transition ${
                  isStoryReading && activePage === speech.itemIndex
                    ? 'bg-[#ffefb3] text-[#4f3300] ring-2 ring-[#e6b422] shadow-xs'
                    : 'bg-white border-2 border-[#f2e4bd]'
                }`}
              >
                {sceneSentences.length > 1 ? (
                  <p className="text-base sm:text-[17px] font-bold leading-[1.9]">
                    {isStoryReading && activePage === speech.itemIndex && (
                      <span className="mr-1.5" aria-hidden="true">🔊</span>
                    )}
                    {sceneSentences.map((sent, si) => {
                      const sentId = `story-sent-${card.title}-${activePage}-${si}`;
                      const isSentLit = speech.sourceId === sentId && speech.status === 'playing';
                      return (
                        <React.Fragment key={si}>
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={() => {
                              playChime('tap');
                              speakText(sent, biSpeak(currentLine, medium, lang).lang, onToast, {
                                sourceId: sentId,
                                toggle: true,
                              });
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                playChime('tap');
                                speakText(sent, biSpeak(currentLine, medium, lang).lang, onToast, {
                                  sourceId: sentId,
                                  toggle: true,
                                });
                              }
                            }}
                            className={`rounded-lg px-1 py-0.5 transition cursor-pointer ${
                              isSentLit
                                ? 'bg-[#ffefb3] text-[#4f3300] ring-2 ring-[#e6b422] box-decoration-clone'
                                : 'hover:bg-[#fff9e0]'
                            }`}
                          >
                            {isSentLit && <span className="mr-1" aria-hidden="true">🔊</span>}
                            {sent}
                          </span>
                          {si < sceneSentences.length - 1 ? ' ' : ''}
                        </React.Fragment>
                      );
                    })}
                  </p>
                ) : (
                  <div className="text-base sm:text-[17px] font-bold leading-[1.85]">
                    {isStoryReading && activePage === speech.itemIndex && (
                      <span className="mr-1.5" aria-hidden="true">🔊</span>
                    )}
                    <BiText text={currentLine} />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={activePage === 0}
                  onClick={() => {
                    setStoryPage((p) => Math.max(0, p - 1));
                    playChime('tap');
                  }}
                  className="inline-flex min-h-[48px] items-center rounded-2xl bg-[#2466a8] px-4 py-2 text-xs sm:text-sm font-extrabold text-white shadow-[0_3px_0_#164473] disabled:opacity-35 active:translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  ← {medium === 'en' ? 'Back' : 'ముందు'}
                </button>

                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {storyLines.map((_, i) => (
                    <span
                      key={i}
                      className={`h-2.5 rounded-full transition-all ${
                        i === activePage ? 'w-6 bg-[#d97706]' : 'w-2.5 bg-[#ead8a7]'
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  disabled={activePage >= storyLines.length - 1}
                  onClick={() => {
                    setStoryPage((p) => Math.min(storyLines.length - 1, p + 1));
                    playChime('tap');
                  }}
                  className="inline-flex min-h-[48px] items-center rounded-2xl bg-[#1b7a45] px-4 py-2 text-xs sm:text-sm font-extrabold text-white shadow-[0_3px_0_#11522e] disabled:opacity-35 active:translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  {medium === 'en' ? 'Next →' : 'తర్వాత →'}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Think & Talk Prompts (open by default if no story; collapsible if story is shown) */}
      {card.prompts.length > 0 && (
        hasStory ? (
          <div className="rounded-2xl border border-[#d6e8dc] bg-[#f6fbf7]">
            <button
              type="button"
              onClick={() => setShowPrompts((v) => !v)}
              className="flex min-h-[44px] w-full items-center justify-between gap-2 px-3.5 py-2 text-left text-xs font-extrabold text-[#2b5240] cursor-pointer"
            >
              <span>
                {medium === 'en'
                  ? `Think & Talk (${card.prompts.length})`
                  : `ఆలోచించి చెప్పు (${card.prompts.length})`}
              </span>
              {showPrompts ? (
                <ChevronUp className="h-4 w-4 shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0" />
              )}
            </button>
            {showPrompts && (
              <ul className="space-y-1.5 border-t border-[#dcece2] px-4 py-3 text-sm font-semibold leading-relaxed text-[#234135]">
                {card.prompts.map((p, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-extrabold text-[#1b7a45]">{i + 1}.</span>
                    <span className="flex-1">
                      <BiText text={p} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <ul className="space-y-2.5 rounded-2xl bg-[#f4faf6] p-4 text-[15px] font-bold text-[#234135]">
            {card.prompts.map((p, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-extrabold text-[#1b7a45] mt-0.5">
                  {i + 1}
                </span>
                <span className="flex-1 leading-relaxed">
                  <BiText text={p} />
                </span>
              </li>
            ))}
          </ul>
        )
      )}

      {/* Quick Fun Check Quiz */}
      {card.questions && card.questions.length > 0 && (
        <div className="space-y-3 pt-1">
          <p className="text-xs font-extrabold text-[#1c528a]">
            {medium === 'en' ? 'Quick Check ⭐' : 'చిన్న పరీక్ష ⭐'}
          </p>
          {card.questions.map((q, qi) => {
            const picked = answers[q.id];
            return (
              <div
                key={q.id}
                className="rounded-[22px] border-2 border-[#d4e7dc] bg-white p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0 flex-1">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2466a8] text-[11px] font-extrabold text-white mt-0.5 tabular-nums">
                      {qi + 1}
                    </span>
                    <p className="text-sm sm:text-base font-extrabold text-[#17302b] min-w-0 leading-snug">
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

      <SuriCheerSticker
        message={
          isDone
            ? medium === 'en'
              ? 'Super reader! ⭐'
              : 'శభాష్! సూపర్! ⭐'
            : medium === 'en'
              ? 'Tap any sentence to listen!'
              : 'వినండి, చదవండి!'
        }
        tone={isDone ? 'celebrate' : 'cheer'}
      />

      <button
        type="button"
        onClick={onComplete}
        className="w-full min-h-[52px] rounded-2xl bg-[#1b7a45] py-3 text-sm sm:text-base font-extrabold text-white shadow-[0_4px_0_#11522e] active:translate-y-0.5 transition cursor-pointer"
      >
        {isDone
          ? medium === 'en'
            ? '✅ Done'
            : '✅ పూర్తయింది'
          : medium === 'en'
            ? 'Finished Reading ⭐'
            : 'కథ పూర్తయింది ⭐'}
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
