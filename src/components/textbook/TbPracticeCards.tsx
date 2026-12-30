import {Volume2} from 'lucide-react';
import React, {useState} from 'react';
import {useSpeechState} from '../../hooks/useSpeechState';
import {assetUrl} from '../../lib/assetUrl';
import {playChime, speakText} from '../../lib/audio';
import {cleanKidTitle} from '../../lib/kidFriendlyText';
import type {AppLang} from '../../types/curriculum';
import type {TextbookCard} from '../../types/textbook';
import {KidVoiceBar} from '../KidVoiceBar';
import {SuriCheerSticker} from '../SuriCheerSticker';
import {TracingCanvas} from '../TracingCanvas';

type LetterGridProps = {
  card: Extract<TextbookCard, {type: 'letter-grid'}>;
  lang: AppLang;
  onComplete: () => void;
  isDone: boolean;
  onToast: (msg: string) => void;
};

export const LetterGridCard: React.FC<LetterGridProps> = ({
  card,
  lang,
  onComplete,
  isDone,
  onToast,
}) => {
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [activeIndices, setActiveIndices] = useState<number[]>([]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#ebd1a1] bg-[#fff8ea] p-3.5">
        <h3 className="text-lg font-extrabold text-[#17302b]">{card.title}</h3>
        <p className="text-xs font-semibold text-[#6b4d1d] mt-0.5">{card.breakdownTitle}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {card.breakdowns.map((b, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              playChime('tap');
              speakText(b.word, lang, onToast);
            }}
            className="flex flex-col items-center gap-2.5 rounded-[24px] border-2 border-[#e7d0a6] bg-white p-3.5 shadow-[0_4px_0_#f0dfc1] hover:border-[#d97706] active:translate-y-0.5 transition cursor-pointer"
          >
            <img
              src={assetUrl(b.image)}
              alt={b.word}
              referrerPolicy="no-referrer"
              className="h-28 w-full rounded-2xl object-contain bg-[#fffdf8]"
            />
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {b.syllables.map((sy, si) => (
                <React.Fragment key={si}>
                  {si > 0 && (
                    <span className="text-sm font-extrabold text-[#b97729]" aria-hidden="true">
                      +
                    </span>
                  )}
                  <span className="flex h-11 min-w-[44px] items-center justify-center rounded-2xl border-2 border-[#e3a776] bg-[#fff1e6] px-2.5 text-lg font-extrabold text-[#8f3808] shadow-[0_2px_0_#e6b690]">
                    {sy}
                  </span>
                </React.Fragment>
              ))}
            </div>
            <span className="inline-flex items-center gap-1.5 text-base font-extrabold text-[#17302b]">
              <span>{b.word}</span>
              <Volume2 className="h-4 w-4 text-[#b97729]" aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>

      {/* Numbered Letter Grid */}
      <div className="space-y-3 rounded-[24px] border-2 border-[#cce4d6] bg-[#f4fbf6] p-4">
        <p className="text-sm font-extrabold text-[#17302b]">{card.gridTitle}</p>
        <div className="flex flex-wrap justify-center gap-2">
          {card.gridLetters.map((ch, idx) => {
            const num = idx + 1;
            const highlighted = activeIndices.includes(num);
            return (
              <button
                key={num}
                type="button"
                onClick={() => {
                  playChime('tap');
                  speakText(ch, lang, onToast);
                }}
                className={`flex min-w-[56px] flex-col items-center rounded-2xl border-2 px-3 py-2 transition active:translate-y-0.5 cursor-pointer ${
                  highlighted
                    ? 'border-[#1b7a45] bg-[#d5f2df] shadow-[0_3px_0_#1b7a45] -translate-y-0.5'
                    : 'border-[#d6c0a4] bg-white shadow-[0_3px_0_#e5d5bf] hover:bg-[#fff6e8]'
                }`}
              >
                <span className="text-xl font-extrabold text-[#17302b]">{ch}</span>
                <span className="text-[11px] font-extrabold text-[#557063] tabular-nums">{num}</span>
              </button>
            );
          })}
        </div>

        <div className="space-y-2 pt-1">
          {card.tasks.map((t, ti) => {
            const isOpen = !!revealed[ti];
            return (
              <button
                key={ti}
                type="button"
                onClick={() => {
                  setRevealed((prev) => ({...prev, [ti]: true}));
                  setActiveIndices(t.indices ?? []);
                  playChime('success');
                  speakText(t.answer, lang, onToast);
                }}
                className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border-2 border-[#cfe5d7] bg-white px-3.5 py-2.5 text-left shadow-[0_2px_0_#dcece2] hover:bg-[#eef8f1] transition cursor-pointer"
              >
                <span className="text-xs sm:text-sm font-extrabold text-[#17302b]">{t.question}</span>
                <span
                  className={`shrink-0 rounded-xl px-3 py-1 text-xs font-extrabold whitespace-nowrap ${
                    isOpen ? 'bg-[#e6f6ec] text-[#145a32]' : 'bg-[#fff3cc] text-[#6d4900]'
                  }`}
                >
                  {isOpen ? t.answer : 'చూపించు'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={onComplete}
        className="w-full min-h-[50px] rounded-2xl bg-[#1b7a45] py-3 text-sm sm:text-base font-extrabold text-white shadow-[0_4px_0_#11522e] active:translate-y-0.5 transition cursor-pointer"
      >
        {isDone ? '✅ పూర్తయింది' : 'అక్షర గళ్లు నేర్చుకున్నాను ⭐'}
      </button>
    </div>
  );
};

type PictureWordsProps = {
  card: Extract<TextbookCard, {type: 'picture-words'}>;
  lang: AppLang;
  onComplete: () => void;
  isDone: boolean;
  onToast: (msg: string) => void;
};

export const PictureWordsCard: React.FC<PictureWordsProps> = ({
  card,
  lang,
  onComplete,
  isDone,
  onToast,
}) => {
  const speech = useSpeechState();
  const isEn = lang === 'en-IN';
  const wordItems = card.items.map((x) => x.word);
  const sourceId = `picture-words-${card.title}`;
  const isPicPlaying = speech.sourceId === sourceId && speech.status === 'playing';
  const titleClean = cleanKidTitle(card.title);
  return (
    <div className="space-y-4">
      <div className="space-y-2 rounded-2xl border border-[#cce4d6] bg-[#f2faf5] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-lg font-extrabold text-[#17302b]">{titleClean}</h3>
            <p className="text-xs font-semibold text-[#476657] mt-0.5">{card.instruction}</p>
          </div>
          <KidVoiceBar
            sourceId={sourceId}
            items={wordItems}
            lang={lang}
            onToast={onToast}
          />
        </div>
        <SuriCheerSticker
          compact
          tone={isDone ? 'celebrate' : 'cheer'}
          message={
            isDone
              ? isEn
                ? 'Awesome job! ⭐'
                : 'శభాష్! సూపర్! ⭐'
              : isEn
                ? 'Follow the glowing picture or tap any word!'
                : 'మెరుస్తున్న బొమ్మను చూడండి, లేదా ఏ పదాన్నైనా నొక్కండి!'
          }
        />
      </div>

      <div className="grid grid-cols-2 gap-3.5">
        {card.items.map((item, i) => {
          const itemSourceId = `picture-word-${card.title}-${i}`;
          const isLit =
            (isPicPlaying && i === speech.itemIndex) ||
            (speech.sourceId === itemSourceId && speech.status === 'playing');
          return (
            <button
              key={i}
              type="button"
              onClick={() => {
                playChime('tap');
                speakText(item.word, lang, onToast, {sourceId: itemSourceId, toggle: true});
              }}
              className={`flex flex-col items-center gap-2.5 rounded-[24px] p-3.5 active:translate-y-0.5 transition cursor-pointer ${
                isLit
                  ? 'bg-[#ffefb3] text-[#4f3300] ring-2 ring-[#e6b422] shadow-xs'
                  : 'border-2 border-[#d4e7dc] bg-white shadow-[0_4px_0_#e2efe7] hover:border-[#1b7a45] hover:bg-[#f4fbf6]'
              }`}
            >
              <img
                src={assetUrl(item.image)}
                alt={item.word}
                referrerPolicy="no-referrer"
                className="h-32 w-full rounded-2xl bg-[#fbfefc] object-contain border border-[#e6efe9]"
              />
              <span
                className={`inline-flex items-center gap-1.5 text-base sm:text-lg font-extrabold ${
                  isLit ? 'text-[#4f3300]' : 'text-[#17302b]'
                }`}
              >
                {isLit && <span aria-hidden="true">🔊</span>}
                <span>{item.word}</span>
                {!isLit && <Volume2 className="h-4 w-4 text-[#1b7a45] shrink-0" aria-hidden="true" />}
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onComplete}
        className="w-full min-h-[52px] rounded-2xl bg-[#1b7a45] py-3 text-sm sm:text-base font-extrabold text-white shadow-[0_4px_0_#11522e] active:translate-y-0.5 transition cursor-pointer"
      >
        {isDone ? '✅ పూర్తయింది' : 'పదాలు చదివాను ⭐'}
      </button>
    </div>
  );
};

type WordBankProps = {
  card: Extract<TextbookCard, {type: 'word-bank'}>;
  lang: AppLang;
  onComplete: () => void;
  isDone: boolean;
  onToast: (msg: string) => void;
};

const COL_STYLES = [
  'bg-[#eef8e3] border-[#bddba0]',
  'bg-[#ffeff4] border-[#edb8ca]',
  'bg-[#fff6dc] border-[#ecd18d]',
  'bg-[#e9f7f6] border-[#aad4cf]',
  'bg-[#f8ede7] border-[#dfc0b0]',
];

export const WordBankCard: React.FC<WordBankProps> = ({
  card,
  lang,
  onComplete,
  isDone,
  onToast,
}) => {
  const speech = useSpeechState();
  const [readSet, setReadSet] = useState<Record<string, boolean>>({});
  const isEn = lang === 'en-IN';
  const flatWords = card.columns.flat();
  const sourceId = `word-bank-${card.title}`;
  const isWbPlaying = speech.sourceId === sourceId && speech.status === 'playing';
  let runningFlatIdx = 0;

  const renderWord = (word: string) => {
    const chars = Array.from(word);
    return chars.map((ch, idx) =>
      card.targetLetters.includes(ch) ? (
        <span key={idx} className="text-[#b82552] underline decoration-2 underline-offset-2">
          {ch}
        </span>
      ) : (
        <span key={idx}>{ch}</span>
      ),
    );
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2 rounded-2xl border border-[#cce4d6] bg-[#f2faf5] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-lg font-extrabold text-[#17302b]">
              {cleanKidTitle(card.title)}
            </h3>
            <p className="text-xs font-semibold text-[#476657] mt-0.5">{card.instruction}</p>
          </div>
          <KidVoiceBar
            sourceId={sourceId}
            items={flatWords}
            lang={lang}
            onToast={onToast}
          />
        </div>
        <SuriCheerSticker
          compact
          tone={isDone ? 'celebrate' : 'cheer'}
          message={
            isDone
              ? isEn
                ? 'Super! You read all words! ⭐'
                : 'శభాష్! అన్ని పదాలు చదివావ్! ⭐'
              : isEn
                ? 'Follow the glowing word or tap any word!'
                : 'మెరుస్తున్న పదాన్ని చూడండి, లేదా ఏ పదాన్నైనా నొక్కండి!'
          }
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
        {card.columns.map((col, ci) => (
          <div
            key={ci}
            className={`rounded-[22px] border-2 p-2.5 space-y-2 ${COL_STYLES[ci % COL_STYLES.length]}`}
          >
            {col.map((word, wi) => {
              const myFlatIdx = runningFlatIdx++;
              const key = `${ci}-${wi}`;
              const wordSourceId = `word-bank-item-${card.title}-${myFlatIdx}`;
              const isLit =
                (isWbPlaying && myFlatIdx === speech.itemIndex) ||
                (speech.sourceId === wordSourceId && speech.status === 'playing');
              const read = !!readSet[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setReadSet((prev) => ({...prev, [key]: true}));
                    playChime('tap');
                    speakText(word, lang, onToast, {sourceId: wordSourceId, toggle: true});
                  }}
                  className={`min-h-[42px] w-full rounded-xl px-2 py-2 text-center text-sm font-extrabold transition active:scale-95 cursor-pointer ${
                    isLit
                      ? 'bg-[#ffefb3] text-[#4f3300] ring-2 ring-[#e6b422] shadow-xs'
                      : read
                        ? 'bg-white shadow-sm ring-2 ring-[#1b7a45] text-[#145a32]'
                        : 'bg-white/65 hover:bg-white text-[#17302b]'
                  }`}
                >
                  {isLit && <span className="mr-1" aria-hidden="true">🔊</span>}
                  {renderWord(word)}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {card.bottomSentences && card.bottomSentences.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {card.bottomSentences.map((line, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                playChime('tap');
                speakText(line, lang, onToast);
              }}
              className="flex min-h-[46px] items-center justify-between gap-2 rounded-2xl border-2 border-[#e6d6ae] bg-[#fffdf5] px-3.5 py-2.5 text-left text-sm font-extrabold text-[#17302b] hover:bg-[#fff3cc] cursor-pointer"
            >
              <span>{line}</span>
              <Volume2 className="h-4 w-4 shrink-0 text-[#9a6700]" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={onComplete}
        className="w-full min-h-[52px] rounded-2xl bg-[#1b7a45] py-3 text-sm sm:text-base font-extrabold text-white shadow-[0_4px_0_#11522e] active:translate-y-0.5 transition cursor-pointer"
      >
        {isDone ? '✅ పూర్తయింది' : 'అన్ని పదాలు చదివాను ⭐'}
      </button>
    </div>
  );
};

type WriteCreateProps = {
  card: Extract<TextbookCard, {type: 'write-create'}>;
  lang: AppLang;
  onComplete: () => void;
  isDone: boolean;
  onToast: (msg: string) => void;
};

export const WriteCreateCard: React.FC<WriteCreateProps> = ({
  card,
  lang,
  onComplete,
  isDone,
  onToast,
}) => {
  const [letterIdx, setLetterIdx] = useState(0);
  const activeLetter = card.letters[letterIdx] ?? card.letters[0];

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#cce4d6] bg-[#f2faf5] p-3.5">
        <h3 className="text-lg font-extrabold text-[#17302b]">{card.title}</h3>
        <p className="text-xs font-semibold text-[#476657] mt-0.5">{card.writeInstruction}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {card.letters.map((ch, idx) => (
          <button
            key={ch}
            type="button"
            onClick={() => {
              setLetterIdx(idx);
              speakText(ch, lang, onToast);
            }}
            className={`min-h-[48px] min-w-[54px] rounded-2xl px-4 py-2 text-xl font-extrabold transition active:translate-y-0.5 cursor-pointer ${
              idx === letterIdx
                ? 'bg-[#1b7a45] text-white shadow-[0_3px_0_#11522e]'
                : 'border-2 border-[#cbe4d4] bg-white text-[#17302b] shadow-[0_3px_0_#dcece2] hover:bg-[#e6f4ea]'
            }`}
          >
            {ch}
          </button>
        ))}
      </div>

      <TracingCanvas
        key={`tb-trace-${activeLetter}`}
        guideText={activeLetter}
        label={`వేలితో దిద్దండి: ${activeLetter}`}
        height={210}
        requireCoverage={0.18}
        onComplete={() => {
          if (letterIdx < card.letters.length - 1) {
            setLetterIdx((i) => i + 1);
            onToast('చక్కగా రాశావు! తర్వాతి అక్షరం దిద్దండి.');
          } else {
            onComplete();
          }
        }}
      />

      {/* Creativity coloring reference */}
      <div className="rounded-[24px] border-2 border-[#d4e7dc] bg-[#fffdf7] p-4 space-y-3">
        <h4 className="text-sm font-extrabold text-[#1b7a45]">{card.creativityTitle}</h4>
        <p className="text-xs font-semibold text-[#3b5749]">{card.creativityInstruction}</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border-2 border-[#e3efe7] bg-white p-2 text-center">
            <img
              src={assetUrl(card.colorRefImage)}
              alt="రంగు నమూనా"
              referrerPolicy="no-referrer"
              className="mx-auto h-40 w-full object-contain rounded-xl"
            />
            <span className="mt-1 block text-[11px] font-extrabold text-[#4f6a5c]">నమూనా</span>
          </div>
          <div className="rounded-2xl border-2 border-[#e3efe7] bg-white p-2 text-center">
            <img
              src={assetUrl(card.outlineImage)}
              alt="రంగు వేయడానికి చిత్రం"
              referrerPolicy="no-referrer"
              className="mx-auto h-40 w-full object-contain rounded-xl"
            />
            <span className="mt-1 block text-[11px] font-extrabold text-[#4f6a5c]">
              పుస్తకంలో రంగు వేయండి
            </span>
          </div>
        </div>
      </div>

      {/* Tongue Twister & Know This Too */}
      {(card.tongueTwister || card.knowText) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {card.tongueTwister && (
            <button
              type="button"
              onClick={() => {
                playChime('tap');
                speakText(card.tongueTwister!.join(' '), lang, onToast);
              }}
              className="rounded-[22px] border-2 border-[#ebd08a] bg-[#fff8e4] p-4 text-left space-y-1 cursor-pointer hover:bg-[#fff0c2]"
            >
              <p className="text-xs font-extrabold text-[#7d5200]">{card.tongueTwisterTitle}</p>
              {card.tongueTwister.map((line, i) => (
                <p key={i} className="text-sm font-extrabold text-[#17302b]">
                  {line}
                </p>
              ))}
            </button>
          )}
          {card.knowText && (
            <div className="rounded-[22px] border-2 border-[#cde3d5] bg-[#f4fbf6] p-4 space-y-1">
              <p className="text-xs font-extrabold text-[#1b7a45]">{card.knowTitle}</p>
              <p className="text-sm font-bold text-[#17302b]">{card.knowText}</p>
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={onComplete}
        className="w-full min-h-[50px] rounded-2xl bg-[#1b7a45] py-3 text-sm sm:text-base font-extrabold text-white shadow-[0_4px_0_#11522e] active:translate-y-0.5 transition cursor-pointer"
      >
        {isDone ? '✅ పూర్తయింది' : 'రాశాను & చదివాను ⭐'}
      </button>
    </div>
  );
};
