import {ArrowRight, Lightbulb, PencilLine, Sparkles} from 'lucide-react';
import React, {useEffect, useRef, useState} from 'react';
import {useMedium} from '../../hooks/useMedium';
import {useSpeechState} from '../../hooks/useSpeechState';
import {assetUrl} from '../../lib/assetUrl';
import {playChime, speakText} from '../../lib/audio';
import {bi, biPlain, biSpeak, hasBi, splitBi} from '../../lib/bilingual';
import {cleanKidTitle, extractMathFacts} from '../../lib/kidFriendlyText';
import {SUBJECT_THEMES} from '../../lib/subjectThemes';
import type {AppLang, SubjectId} from '../../types/curriculum';
import type {TextbookCard} from '../../types/textbook';
import {BiSpeakButton, BiText} from '../BiText';
import {KidVoiceBar} from '../KidVoiceBar';
import {SuriCheerSticker} from '../SuriCheerSticker';

type CheckProps = {
  card: Extract<TextbookCard, {type: 'tb-check'}>;
  lang: AppLang;
  onComplete: () => void;
  isDone: boolean;
  onToast: (msg: string) => void;
};

export const TbCheckCard: React.FC<CheckProps> = ({card, lang, onComplete, isDone, onToast}) => {
  const {medium} = useMedium();
  const [mcqState, setMcqState] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2 rounded-2xl bg-[#fff8e6] border border-[#f0d38c] p-3.5">
        <div className="min-w-0">
          <h3 className="text-lg font-extrabold text-[#17302b] leading-snug">
            <BiText text={cleanKidTitle(card.title)} />
          </h3>
          <p className="text-xs font-semibold text-[#5c481c] mt-0.5">
            <BiText text={cleanKidTitle(card.subtitle)} />
          </p>
        </div>
        <BiSpeakButton text={card.title} fallbackLang={lang} onToast={onToast} size="sm" />
      </div>

      <div className="space-y-3.5">
        {card.items.map((item) => {
          if (item.kind === 'mcq') {
            const picked = mcqState[item.id];
            return (
              <div
                key={item.id}
                className="rounded-[24px] border-2 border-[#d4e7dc] bg-white p-4 shadow-[0_4px_0_#e1efe7] space-y-3"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1b7a45] text-xs font-extrabold text-white tabular-nums mt-0.5">
                      {item.number}
                    </span>
                    <p className="text-sm sm:text-base font-extrabold text-[#17302b] leading-snug min-w-0">
                      <BiText text={item.prompt} inline={false} />
                    </p>
                  </div>
                  <BiSpeakButton text={item.prompt} fallbackLang={lang} onToast={onToast} size="sm" />
                </div>

                {item.image && (
                  <img
                    src={assetUrl(item.image)}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-28 w-28 mx-auto rounded-2xl bg-[#f8fcfa] object-contain border-2 border-[#e3efe7] p-1"
                  />
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {item.options.map((opt, oi) => {
                    const isPicked = picked === oi;
                    const isCorrect = oi === item.correctIndex;
                    return (
                      <button
                        key={oi}
                        type="button"
                        onClick={() => {
                          setMcqState((prev) => ({...prev, [item.id]: oi}));
                          if (isCorrect) {
                            playChime('success');
                            onToast('శభాష్! సరైన సమాధానం 🌟');
                          } else {
                            playChime('retry');
                            onToast('మళ్ళీ ఆలోచించి ప్రయత్నించండి!');
                          }
                        }}
                        className={`flex min-h-[50px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 px-3 py-2.5 text-sm font-extrabold transition active:translate-y-0.5 cursor-pointer ${
                          isPicked && isCorrect
                            ? 'bg-[#e6f6ec] border-[#1b7a45] text-[#11522e] shadow-[0_3px_0_#1b7a45]'
                            : isPicked && !isCorrect
                              ? 'bg-[#fdecef] border-[#c93b63] text-[#8d1e3e] shadow-[0_3px_0_#c93b63]'
                              : 'bg-[#f8fcf9] border-[#cfe4d6] text-[#17302b] shadow-[0_3px_0_#d7e7dd] hover:bg-[#eef8f1]'
                        }`}
                      >
                        {opt.image && (
                          <img
                            src={assetUrl(opt.image)}
                            alt={opt.label}
                            referrerPolicy="no-referrer"
                            className="h-20 w-20 rounded-xl object-contain"
                          />
                        )}
                        <span>
                          {isPicked ? (isCorrect ? '✓ ' : '✗ ') : ''}
                          <BiText text={opt.label} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          }

          if (item.kind === 'grid-build') {
            const isOpen = !!revealed[item.id];
            return (
              <div
                key={item.id}
                className="rounded-[24px] border-2 border-[#ebd1a1] bg-[#fffcf4] p-4 shadow-[0_4px_0_#f0dcba] space-y-3"
              >
                <div className="flex items-start gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#d97706] text-xs font-extrabold text-white tabular-nums mt-0.5">
                    {item.number}
                  </span>
                  <p className="text-sm sm:text-base font-extrabold text-[#17302b] leading-snug">
                    {item.prompt}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {item.letters.map((ch, li) => (
                    <button
                      key={li}
                      type="button"
                      onClick={() => {
                        playChime('tap');
                        speakText(ch, lang, onToast);
                      }}
                      className="min-h-[44px] min-w-[44px] rounded-xl border-2 border-[#deb887] bg-white px-3 py-1.5 text-lg font-extrabold text-[#7d3e08] shadow-[0_3px_0_#e5c8a2] active:translate-y-0.5 cursor-pointer"
                    >
                      {ch}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setRevealed((prev) => ({...prev, [item.id]: true}));
                    playChime('tap');
                    speakText(item.hintAnswers.join(', '), lang, onToast);
                  }}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border-2 px-4 py-2 text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                    isOpen
                      ? 'bg-[#e6f6ec] border-[#1b7a45] text-[#145a32]'
                      : 'bg-[#fff3cc] border-[#e6b422] text-[#5a3b00] shadow-[0_3px_0_#e3be55]'
                  }`}
                >
                  <Lightbulb className="h-4 w-4 shrink-0" />
                  <span>
                    {isOpen ? `ఉదాహరణలు: ${item.hintAnswers.join(', ')}` : 'ఉదాహరణ పదాలు చూడండి'}
                  </span>
                </button>
              </div>
            );
          }

          if (item.kind === 'picture-pair') {
            const isOpen = !!revealed[item.id];
            return (
              <div
                key={item.id}
                className="rounded-[24px] border-2 border-[#d4e7dc] bg-white p-4 shadow-[0_4px_0_#e1efe7] space-y-3"
              >
                <div className="flex items-start gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2466a8] text-xs font-extrabold text-white tabular-nums mt-0.5">
                    {item.number}
                  </span>
                  <p className="text-sm sm:text-base font-extrabold text-[#17302b] leading-snug">
                    {item.prompt}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {item.pairs.map((p, pi) => (
                    <button
                      key={pi}
                      type="button"
                      onClick={() => {
                        setRevealed((prev) => ({...prev, [item.id]: true}));
                        playChime('tap');
                        speakText(p.answer, lang, onToast);
                      }}
                      className="rounded-2xl border-2 border-[#dcece2] bg-[#f9fcfa] p-2.5 text-center space-y-1.5 shadow-[0_3px_0_#e2efe7] active:translate-y-0.5 cursor-pointer hover:border-[#1b7a45]"
                    >
                      <img
                        src={assetUrl(p.image)}
                        alt={p.answer}
                        referrerPolicy="no-referrer"
                        className="mx-auto h-24 w-full object-contain rounded-xl bg-white"
                      />
                      <span className="block text-xs sm:text-sm font-extrabold text-[#1b7a45]">
                        {isOpen ? p.answer : 'నొక్కి పేరు చూడండి'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            );
          }

          const isOpen = !!revealed[item.id];
          const spoken = biSpeak(item.answer, medium, lang);
          return (
            <div
              key={item.id}
              className="rounded-[24px] border-2 border-[#d4e7dc] bg-white p-4 shadow-[0_4px_0_#e1efe7] space-y-3"
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1b7a45] text-xs font-extrabold text-white tabular-nums mt-0.5">
                    {item.number}
                  </span>
                  <p className="text-sm sm:text-base font-extrabold text-[#17302b] leading-snug min-w-0">
                    <BiText text={item.prompt} />
                  </p>
                </div>
                <BiSpeakButton text={item.prompt} fallbackLang={lang} onToast={onToast} size="sm" />
              </div>

              <button
                type="button"
                onClick={() => {
                  setRevealed((prev) => ({...prev, [item.id]: true}));
                  playChime('success');
                  speakText(spoken.text, spoken.lang, onToast);
                }}
                className={`w-full flex min-h-[48px] items-center justify-between gap-2 rounded-2xl border-2 px-4 py-2.5 text-left text-xs sm:text-sm font-extrabold transition active:translate-y-0.5 cursor-pointer ${
                  isOpen
                    ? 'bg-[#e6f6ec] border-[#1b7a45] text-[#11522e]'
                    : 'bg-[#fff6d6] border-[#ebc24d] text-[#614100] shadow-[0_3px_0_#e6be52] hover:bg-[#ffefb8]'
                }`}
              >
                <span className="min-w-0 flex-1 leading-relaxed">
                  {isOpen ? (
                    <BiText text={item.answer} />
                  ) : medium === 'en' ? (
                    'Tap to reveal Answer'
                  ) : medium === 'te' ? (
                    'సమాధానం చూడటానికి నొక్కండి'
                  ) : (
                    'Show Answer · సమాధానం చూడండి'
                  )}
                </span>
                <Sparkles className="h-4 w-4 shrink-0" />
              </button>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onComplete}
        className="w-full min-h-[50px] rounded-2xl bg-[#1b7a45] py-3 text-sm sm:text-base font-extrabold text-white shadow-[0_4px_0_#11522e] active:translate-y-0.5 transition cursor-pointer"
      >
        {isDone ? '✅ పూర్తయింది' : 'నేను నేర్చుకున్నాను ⭐'}
      </button>
    </div>
  );
};

type DomainProps = {
  card: Extract<TextbookCard, {type: 'domain-map'}>;
  subject?: SubjectId;
  onComplete: () => void;
  isDone: boolean;
  onToast?: (msg: string) => void;
};

export const DomainMapCard: React.FC<DomainProps> = ({
  card,
  subject = 'telugu',
  onComplete,
  isDone,
  onToast,
}) => {
  const {medium} = useMedium();
  const speech = useSpeechState();
  const theme = SUBJECT_THEMES[subject];
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);

  const isBiCard = card.rows.some((r) => hasBi(r.domain) || hasBi(r.activity));
  const hasTeluguScript = card.rows.some(
    (r) => /[\u0C00-\u0C7F]/.test(r.domain) || /[\u0C00-\u0C7F]/.test(r.activity),
  );
  const isTeluguOnly = !isBiCard && hasTeluguScript;
  const resolvedLang: AppLang = isBiCard
    ? medium === 'en'
      ? 'en-IN'
      : 'te-IN'
    : isTeluguOnly
      ? 'te-IN'
      : 'en-IN';
  const showEnTip = !isTeluguOnly && (!isBiCard || medium === 'en');

  const rowBiItems = card.rows.map((r) => {
    const cleanDomain = cleanKidTitle(r.domain);
    const cleanActivity = cleanKidTitle(r.activity);
    if (!isBiCard) {
      return `${cleanDomain}. ${cleanActivity}`;
    }
    const dSplit = splitBi(cleanDomain);
    const aSplit = splitBi(cleanActivity);
    const enPart = [dSplit.en, aSplit.en].filter(Boolean).join('. ');
    const tePart = [dSplit.te, aSplit.te].filter(Boolean).join('. ');
    return enPart && tePart ? bi(enPart, tePart) : enPart || tePart;
  });

  const primaryId = `domain-table-${card.title}`;
  const secondaryId = `domain-table-${card.title}-te`;
  const isGroupPlaying =
    (speech.sourceId === primaryId || speech.sourceId === secondaryId) &&
    speech.status === 'playing';

  const activeRowIdx = isGroupPlaying
    ? speech.itemIndex
    : speech.status === 'playing' && speech.sourceId?.startsWith(`domain-row-${card.title}-`)
      ? Number(speech.sourceId.slice(`domain-row-${card.title}-`.length))
      : -1;

  useEffect(() => {
    if (activeRowIdx >= 0 && rowRefs.current[activeRowIdx]) {
      rowRefs.current[activeRowIdx]?.scrollIntoView({block: 'nearest', behavior: 'smooth'});
    }
  }, [activeRowIdx]);

  const cleanTitle = cleanKidTitle(card.title);
  const cleanCaption = card.imageCaption ? cleanKidTitle(card.imageCaption) : undefined;

  return (
    <div className="space-y-4">
      {/* Clean Heading + Compact Inline Voice Bar */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className={`text-xs font-extrabold ${theme.accentText}`}>
              {showEnTip ? 'Concept Table' : 'ముఖ్య అంశాల పట్టిక'}
            </p>
            <h3 className="mt-0.5 font-display text-lg sm:text-xl font-extrabold text-[#17302b] leading-snug">
              <BiText text={cleanTitle} />
            </h3>
          </div>
          <KidVoiceBar
            sourceId={primaryId}
            secondarySourceId={secondaryId}
            items={rowBiItems}
            lang={resolvedLang}
            onToast={onToast}
          />
        </div>
        <SuriCheerSticker
          compact
          tone={isDone ? 'celebrate' : 'hint'}
          message={
            isDone
              ? showEnTip
                ? 'Great learning! ⭐'
                : 'శభాష్! బాగా నేర్చుకున్నావ్! ⭐'
              : showEnTip
                ? 'Tap the speaker to hear all rows, or tap any row!'
                : 'స్పీకర్ నొక్కి అన్నీ వినండి, లేదా ఏ వరుసనైనా నొక్కండి!'
          }
        />
      </div>

      {/* Big Visual Illustration Stage */}
      {card.image && (
        <figure className={`overflow-hidden rounded-[24px] border-2 border-[#d9ece0] p-2 ${theme.softTint}`}>
          <img
            src={assetUrl(card.image)}
            alt={biPlain(cleanCaption ?? cleanTitle, medium)}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="mx-auto max-h-56 sm:max-h-64 w-full rounded-2xl bg-white object-contain p-1"
          />
          {cleanCaption && (
            <figcaption className="mt-1.5 text-center text-xs font-bold text-[#355447]">
              <BiText text={cleanCaption} />
            </figcaption>
          )}
        </figure>
      )}

      {/* Interactive Clickable Table with Exact Row Sync */}
      <div className={`overflow-hidden rounded-[24px] border-2 bg-white shadow-xs ${theme.frameBorder}`}>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <tbody>
              {card.rows.map((r, i) => {
                const rowSourceId = `domain-row-${card.title}-${i}`;
                const isRowActive =
                  (isGroupPlaying && i === speech.itemIndex) ||
                  (speech.sourceId === rowSourceId && speech.status === 'playing');
                const rowPlain = biPlain(r.activity, medium);
                const mathFacts = subject === 'maths' ? extractMathFacts(rowPlain) : [];
                const badgeTone = theme.topicBadges[i % theme.topicBadges.length];
                const rowSpeechTarget = biSpeak(rowBiItems[i], medium, resolvedLang);

                return (
                  <tr
                    key={i}
                    ref={(el) => {
                      rowRefs.current[i] = el;
                    }}
                    onClick={() => {
                      playChime('tap');
                      speakText(rowSpeechTarget.text, rowSpeechTarget.lang, onToast, {
                        sourceId: rowSourceId,
                        toggle: true,
                      });
                    }}
                    className={`border-b last:border-b-0 border-[#e5efe8] transition cursor-pointer ${
                      isRowActive
                        ? 'bg-[#ffefb3] text-[#4f3300] ring-1 ring-inset ring-[#e6b422]'
                        : 'hover:bg-[#f6fbf7]'
                    }`}
                  >
                    <td className="w-12 align-top py-3 pl-3 pr-1">
                      <span
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-full border text-xs font-extrabold tabular-nums ${badgeTone}`}
                      >
                        {i + 1}
                      </span>
                    </td>
                    <td className="align-top py-3 px-2.5 sm:w-[34%]">
                      <div
                        className={`text-sm sm:text-[15px] font-extrabold leading-snug ${
                          isRowActive ? 'text-[#4f3300]' : theme.accentText
                        }`}
                      >
                        {isRowActive && <span className="mr-1.5" aria-hidden="true">🔊</span>}
                        <BiText text={cleanKidTitle(r.domain)} />
                      </div>
                    </td>
                    <td className="align-top py-3 pl-2 pr-3.5 space-y-2">
                      {mathFacts.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {mathFacts.map((eq, ei) => (
                            <span
                              key={ei}
                              className="inline-flex items-center rounded-xl bg-[#fff4d4] px-2.5 py-1 text-sm font-extrabold text-[#6b3e00] tabular-nums border border-[#f0cf7b]"
                            >
                              {eq}
                            </span>
                          ))}
                        </div>
                      )}
                      <p
                        className={`text-sm sm:text-[15px] font-semibold leading-relaxed whitespace-pre-line ${
                          isRowActive ? 'text-[#4f3300]' : 'text-[#1d392c]'
                        }`}
                      >
                        <BiText text={cleanKidTitle(r.activity)} />
                      </p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <button
        type="button"
        onClick={onComplete}
        className="w-full min-h-[52px] rounded-2xl bg-[#1b7a45] py-3 text-sm sm:text-base font-extrabold text-white shadow-[0_4px_0_#11522e] active:translate-y-0.5 transition cursor-pointer"
      >
        {isDone
          ? showEnTip
            ? '✅ Completed'
            : '✅ పూర్తయింది'
          : showEnTip
            ? 'I Learned This ⭐'
            : 'నేను నేర్చుకున్నాను ⭐'}
      </button>
    </div>
  );
};

type ContinuedProps = {
  card: Extract<TextbookCard, {type: 'continued'}>;
  onGoWorkbook: () => void;
};

export const ContinuedCard: React.FC<ContinuedProps> = ({card, onGoWorkbook}) => (
  <div className="rounded-[26px] border-2 border-dashed border-[#e0b84c] bg-gradient-to-b from-[#fffaf0] to-[#fff2cc] p-6 text-center space-y-3">
    <p className="text-base font-extrabold text-[#7a4e00]">
      కొనసాగింపు → {card.nextPartLabel}
    </p>
    <p className="text-xs font-bold text-[#5a4212]">రాబోయే అంశాలు: {card.pendingPages}</p>
    <p className="text-sm font-semibold leading-relaxed text-[#4f3a12]">{card.note}</p>
    <button
      type="button"
      onClick={onGoWorkbook}
      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#1b7a45] px-6 py-3 text-sm font-extrabold text-white shadow-[0_4px_0_#11522e] active:translate-y-0.5 cursor-pointer"
    >
      <PencilLine className="h-4 w-4" />
      <span>Work Book ఆడుదాం</span>
      <ArrowRight className="h-4 w-4" />
    </button>
  </div>
);
