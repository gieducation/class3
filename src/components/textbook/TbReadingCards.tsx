import {ChevronDown, ChevronUp, Music, Volume2} from 'lucide-react';
import React, {useEffect, useRef, useState} from 'react';
import {useMedium} from '../../hooks/useMedium';
import {useSpeechState} from '../../hooks/useSpeechState';
import {assetUrl} from '../../lib/assetUrl';
import {isSpeechActiveFor, playChime, speakText} from '../../lib/audio';
import {bi, biPlain, biSpeak, hasBi, splitBi} from '../../lib/bilingual';
import {cleanKidTitle} from '../../lib/kidFriendlyText';
import type {AppLang} from '../../types/curriculum';
import type {TextbookCard} from '../../types/textbook';
import {BiSpeakButton, BiText} from '../BiText';
import {KidVoiceBar, useAutoRead} from '../KidVoiceBar';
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
  const [tappedLineIdx, setTappedLineIdx] = useState<number | null>(null);
  const speech = useSpeechState();
  const isEn = lang === 'en-IN';
  const cleanedLines = card.lines.map(cleanVerseForSpeech);
  const spokenEntries = cleanedLines
    .map((text, idx) => ({text, idx}))
    .filter((entry) => entry.text.length > 0);
  const fullPoemSpeech = spokenEntries.map((e) => e.text).join('\n');
  const poemSourceId = `rhyme-full-${card.title}`;
  const isPoemActive = isSpeechActiveFor(speech, poemSourceId, fullPoemSpeech, lang);
  const isPoemPlaying = isPoemActive && speech.status === 'playing';

  // Map active speech chunk back to verse line index for live karaoke glow.
  let karaokeLineIdx: number | null = tappedLineIdx;
  if (isPoemPlaying && spokenEntries.length > 0) {
    const mapped =
      speech.chunkCount === spokenEntries.length
        ? speech.chunkIndex
        : Math.min(
            spokenEntries.length - 1,
            Math.floor((speech.chunkIndex / Math.max(1, speech.chunkCount)) * spokenEntries.length),
          );
    karaokeLineIdx = spokenEntries[mapped]?.idx ?? null;
  }

  return (
    <div className="space-y-4">
      {/* Musical Storybook Title Header */}
      <div className="rounded-[24px] border-2 border-[#f0d28c] bg-gradient-to-br from-[#fff9e8] to-[#fff1c9] p-4 space-y-2.5">
        <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-[11px] font-extrabold text-[#8a5500] border border-[#f0d28c]">
          <Music className="h-3.5 w-3.5 shrink-0" />
          <span>
            {isEn ? 'Focus: ' : 'అక్షరాలు: '}
            {card.focusLetters.join(', ')}
          </span>
        </span>
        <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#17302b] leading-snug">
          {cleanKidTitle(card.title)}
        </h3>
        <p className="text-xs font-bold text-[#6e4a0c]">
          {isEn
            ? 'Tap Play below, or tap any line to hear it!'
            : 'కింద బటన్ నొక్కి గేయం వినండి, లేదా ఏ పంక్తినైనా నొక్కండి!'}
        </p>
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

      {/* Big Golden Kid-Friendly Voice Bar */}
      <KidVoiceBar
        sourceId={poemSourceId}
        text={fullPoemSpeech}
        lang={lang}
        labelTe="గేయం వినిపించు"
        labelEn="Listen to Poem"
        onToast={onToast}
      />

      {/* Tappable Musical Verse Bubbles with Karaoke Highlight */}
      <div className="grid grid-cols-1 gap-2 rounded-[24px] border-2 border-[#f0dfb4] bg-[#fffdf7] p-3.5">
        {card.lines.map((line, idx) => {
          const isActive = karaokeLineIdx === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setTappedLineIdx(idx);
                playChime('tap');
                speakText(cleanVerseForSpeech(line), lang, onToast, {
                  sourceId: `rhyme-line-${card.title}-${idx}`,
                  toggle: true,
                });
              }}
              className={`flex min-h-[48px] items-center justify-between gap-2.5 rounded-2xl border-2 px-3.5 py-2.5 text-left text-sm sm:text-base font-extrabold leading-relaxed transition active:scale-[0.99] cursor-pointer ${
                isActive
                  ? 'border-[#e6b422] bg-[#fff2a8] text-[#3d2900] shadow-[0_3px_0_#e0b53b] scale-[1.01]'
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
  const [autoRead] = useAutoRead();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [storyPage, setStoryPage] = useState(0);
  const [readAll, setReadAll] = useState(false);
  const [showPrompts, setShowPrompts] = useState(false);
  const [tappedSentenceIdx, setTappedSentenceIdx] = useState<number | null>(null);
  const didMountRef = useRef(false);

  const storyLines = card.story ?? [];
  const hasStory = storyLines.length > 0;
  const activePage = Math.min(storyPage, Math.max(0, storyLines.length - 1));
  const cleanTitle = cleanKidTitle(card.title);

  const allItems = [...card.prompts, ...storyLines];
  const anyBi = allItems.some((s) => hasBi(s));
  const combinedEn = allItems.map((s) => splitBi(s).en).filter(Boolean).join(' ');
  const combinedTe = allItems.map((s) => splitBi(s).te).filter(Boolean).join(' ');
  const combinedBi = anyBi && combinedTe ? bi(combinedEn, combinedTe) : allItems.join(' ');

  const currentLine = storyLines[activePage] ?? '';
  const storyEn = storyLines.map((s) => splitBi(s).en).filter(Boolean).join('\n');
  const storyTe = storyLines.map((s) => splitBi(s).te).filter(Boolean).join('\n');
  const storyBi =
    storyLines.some((s) => hasBi(s)) && storyTe ? bi(storyEn, storyTe) : storyLines.join('\n');

  const activeVoiceBi = hasStory ? (readAll ? storyBi : currentLine) : combinedBi;
  const voiceTarget = biSpeak(activeVoiceBi, medium, lang);
  const voiceSourceId = hasStory
    ? readAll
      ? `story-all-${card.title}`
      : `story-page-${card.title}-${activePage}`
    : `story-prompts-${card.title}`;

  // Split active scene into sentences for live karaoke read-along glow.
  const activePlain = hasStory ? biPlain(currentLine, medium) : '';
  const sceneSentences = activePlain
    .split(/(?<=[.!?।॥])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const isSceneVoiceActive = isSpeechActiveFor(
    speech,
    voiceSourceId,
    voiceTarget.text,
    voiceTarget.lang,
  );
  const isScenePlaying = isSceneVoiceActive && speech.status === 'playing';

  let activeKaraokeIdx: number | null = tappedSentenceIdx;
  if (isScenePlaying && !readAll && sceneSentences.length > 0) {
    activeKaraokeIdx =
      speech.chunkCount === sceneSentences.length
        ? speech.chunkIndex
        : Math.min(
            sceneSentences.length - 1,
            Math.floor(
              (speech.chunkIndex / Math.max(1, speech.chunkCount)) * sceneSentences.length,
            ),
          );
  }

  let activeFullIdx: number | null = null;
  if (isScenePlaying && readAll && storyLines.length > 0) {
    activeFullIdx =
      speech.chunkCount === storyLines.length
        ? speech.chunkIndex
        : Math.min(
            storyLines.length - 1,
            Math.floor((speech.chunkIndex / Math.max(1, speech.chunkCount)) * storyLines.length),
          );
  }

  // Optional Auto-Read when flipping to a new story scene.
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    setTappedSentenceIdx(null);
    if (autoRead && hasStory && !readAll && voiceTarget.text.trim()) {
      speakText(voiceTarget.text, voiceTarget.lang, onToast, {sourceId: voiceSourceId});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storyPage]);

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
      {/* Clean Storybook Heading */}
      <div className="space-y-0.5">
        <p className="text-xs font-extrabold text-[#1b7a45]">
          {medium === 'en'
            ? hasStory
              ? 'Story Reader'
              : 'Look & Talk'
            : hasStory
              ? 'చిత్రకథ చదువుదాం'
              : 'చిత్రం చూసి మాట్లాడుదాం'}
        </p>
        <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#17302b] leading-snug">
          <BiText text={cleanTitle} />
        </h3>
      </div>

      {/* Big Illustration Stage */}
      {card.image && (
        <div className="overflow-hidden rounded-[26px] border-2 border-[#d4e9dc] bg-[#f4faf6] p-2.5 shadow-xs">
          <img
            src={assetUrl(card.image)}
            alt={biPlain(card.imageAlt ?? cleanTitle, medium)}
            referrerPolicy="no-referrer"
            className="mx-auto max-h-64 sm:max-h-72 w-full rounded-2xl bg-white object-contain"
          />
        </div>
      )}

      {/* Big Golden Kid-Friendly Voice Bar (Play/Pause + Auto-Read + Slow/Normal/Fast) */}
      <KidVoiceBar
        sourceId={voiceSourceId}
        text={voiceTarget.text}
        lang={voiceTarget.lang}
        labelTe={hasStory ? 'చదివి వినిపించు' : 'ప్రశ్నలు వినిపించు'}
        labelEn={hasStory ? 'Listen to Story' : 'Listen to Prompts'}
        showAutoRead={hasStory && storyLines.length > 1}
        onToast={onToast}
      />

      {/* Interactive Story Page Flipper with Karaoke Read-Along */}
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
                const isLit = activeFullIdx === i;
                return (
                  <p
                    key={i}
                    onClick={() => {
                      const sp = biSpeak(line, medium, lang);
                      playChime('tap');
                      speakText(sp.text, sp.lang, onToast, {
                        sourceId: `story-full-line-${card.title}-${i}`,
                        toggle: true,
                      });
                    }}
                    className={`rounded-2xl px-4 py-3 text-[15px] sm:text-base font-semibold leading-[1.8] transition cursor-pointer border-2 ${
                      isLit
                        ? 'bg-[#fff2a8] border-[#e6b422] text-[#3d2900] shadow-xs'
                        : 'bg-white border-[#f2e4bd] text-[#17302b] hover:bg-[#fff9e6]'
                    }`}
                  >
                    <BiText text={line} />
                  </p>
                );
              })}
            </div>
          ) : (
            <>
              <div className="rounded-2xl bg-white px-4 py-4 border-2 border-[#f2e4bd] min-h-[120px] space-y-2">
                {sceneSentences.length > 1 ? (
                  <div className="flex flex-wrap gap-1.5 leading-[1.9]">
                    {sceneSentences.map((sent, si) => {
                      const isLit = activeKaraokeIdx === si;
                      return (
                        <button
                          key={si}
                          type="button"
                          onClick={() => {
                            setTappedSentenceIdx(si);
                            playChime('tap');
                            speakText(sent, voiceTarget.lang, onToast, {
                              sourceId: `story-sent-${card.title}-${activePage}-${si}`,
                              toggle: true,
                            });
                          }}
                          className={`inline text-left rounded-xl px-2 py-0.5 text-base sm:text-[17px] font-bold transition cursor-pointer ${
                            isLit
                              ? 'bg-[#fff2a8] text-[#3d2900] ring-2 ring-[#f0c746]'
                              : 'text-[#17302b] hover:bg-[#fff9e0]'
                          }`}
                        >
                          {sent}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div
                    className={`rounded-xl px-2 py-1 text-base sm:text-[17px] font-bold leading-[1.85] transition ${
                      isScenePlaying
                        ? 'bg-[#fff2a8] text-[#3d2900]'
                        : 'text-[#17302b]'
                    }`}
                  >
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
