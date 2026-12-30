import {Pause, Play, Volume2} from 'lucide-react';
import React from 'react';
import {useMedium} from '../hooks/useMedium';
import {useSpeechState} from '../hooks/useSpeechState';
import {
  cycleSpeechRate,
  isAppMuted,
  isSpeechActiveFor,
  playChime,
  speakText,
  type SpeechRate,
} from '../lib/audio';
import {hasBi, splitBi} from '../lib/bilingual';
import type {AppLang} from '../types/curriculum';

interface KidVoiceBarProps {
  text?: string;
  items?: string[];
  lang?: AppLang;
  sourceId?: string;
  secondarySourceId?: string;
  labelTe?: string;
  labelEn?: string;
  onToast?: (msg: string) => void;
}

const SPEED_STYLE: Record<
  SpeechRate,
  {emoji: string; te: string; en: string; className: string}
> = {
  0.5: {
    emoji: '🐢',
    te: 'నెమ్మది',
    en: 'Slow',
    className: 'border-[#9ec8eb] bg-[#edf6ff] text-[#184f80]',
  },
  1: {
    emoji: '▶',
    te: 'సాధారణం',
    en: 'Normal',
    className: 'border-[#f0c64d] bg-[#fff9e6] text-[#5c3e00]',
  },
  1.5: {
    emoji: '🐇',
    te: 'వేగం',
    en: 'Fast',
    className: 'border-[#b9dfc6] bg-[#eefaf2] text-[#145a32]',
  },
};

function notifyToast(msg: string, onToast?: (msg: string) => void): void {
  if (onToast) {
    onToast(msg);
  } else if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('dmb-toast', {detail: msg}));
  }
}

export const KidVoiceBar: React.FC<KidVoiceBarProps> = ({
  text,
  items,
  lang = 'te-IN',
  sourceId,
  secondarySourceId,
  labelTe = 'వినండి',
  labelEn = 'Listen',
  onToast,
}) => {
  const {medium} = useMedium();
  const speech = useSpeechState();

  const rawItems = items && items.length > 0 ? items : text ? [text] : [];
  const isBi = rawItems.some((it) => hasBi(it));

  const enItems = isBi ? rawItems.map((it) => splitBi(it).en.trim()) : [];
  const teItems = isBi ? rawItems.map((it) => splitBi(it).te.trim()) : [];
  const hasEn = isBi && enItems.some(Boolean);
  const hasTe = isBi && teItems.some(Boolean);

  const showDual = isBi && medium === 'both' && hasEn && hasTe;

  const isEnMode =
    isBi && (medium === 'en' || (!hasTe && hasEn))
      ? true
      : !isBi && lang.startsWith('en');

  const resolvedSingleLang: AppLang = isBi
    ? isEnMode
      ? 'en-IN'
      : 'te-IN'
    : lang;

  const resolvedSingleItems = isBi
    ? isEnMode
      ? enItems
      : teItems
    : rawItems;

  const resolvedSingleText = resolvedSingleItems.filter(Boolean).join('\n');

  const enText = enItems.filter(Boolean).join('\n');
  const teText = teItems.filter(Boolean).join('\n');

  const baseId = sourceId ?? 'kid-voice-bar';
  const enId = sourceId ?? 'kid-voice-en';
  const teId = secondarySourceId ?? `${baseId}-te`;

  const triggerSpeak = (
    speakItems: string[],
    fullText: string,
    targetLang: AppLang,
    targetId: string,
  ) => {
    const isTe = targetLang.startsWith('te');
    if (isAppMuted()) {
      if (typeof window !== 'undefined') window.dispatchEvent(new Event('dmb-sound-muted'));
      notifyToast(
        isTe
          ? '🔇 పైనున్న స్పీకర్ బటన్ ఆన్ చేయండి!'
          : '🔇 Turn on the speaker button at the top!',
        onToast,
      );
      return;
    }
    if (!fullText.trim()) return;
    speakText(
      fullText,
      targetLang,
      (msg) => notifyToast(msg, onToast),
      {
        sourceId: targetId,
        toggle: true,
        items: items && items.length > 0 ? speakItems : undefined,
      },
    );
  };

  const handleCycleRate = () => {
    const next = cycleSpeechRate();
    playChime('tap');
    const style = SPEED_STYLE[next];
    const isTe = resolvedSingleLang.startsWith('te') && !isEnMode;
    notifyToast(
      `${style.emoji} ${isTe ? `వేగం: ${style.te}` : `Speed: ${style.en}`}`,
      onToast,
    );
  };

  const speed = SPEED_STYLE[speech.rate] ?? SPEED_STYLE[1];
  const speedIsTe = resolvedSingleLang.startsWith('te') && !isEnMode;

  const singleActive = isSpeechActiveFor(speech, baseId, resolvedSingleText, resolvedSingleLang);
  const singlePlaying = singleActive && speech.status === 'playing';
  const singlePaused = singleActive && speech.status === 'paused';

  const enActive = isSpeechActiveFor(speech, enId, enText, 'en-IN');
  const enPlaying = enActive && speech.status === 'playing';
  const enPaused = enActive && speech.status === 'paused';

  const teActive = isSpeechActiveFor(speech, teId, teText, 'te-IN');
  const tePlaying = teActive && speech.status === 'playing';
  const tePaused = teActive && speech.status === 'paused';

  return (
    <div className="inline-flex shrink-0 flex-wrap items-center gap-1.5">
      {showDual ? (
        <>
          <button
            type="button"
            onClick={() => triggerSpeak(enItems, enText, 'en-IN', enId)}
            aria-pressed={enActive}
            aria-label={enPlaying ? 'Pause English' : enPaused ? 'Resume English' : 'Listen English'}
            className={`inline-flex h-10 items-center gap-1 rounded-full px-3 text-xs font-extrabold text-white shadow-[0_2px_0_rgba(0,0,0,0.18)] active:translate-y-[1px] transition cursor-pointer whitespace-nowrap ${
              enPlaying
                ? 'bg-[#c97a16] ring-2 ring-[#f0c64d]'
                : enPaused
                  ? 'bg-[#2466a8] ring-2 ring-[#9ec8eb]'
                  : 'bg-[#2466a8] hover:brightness-105'
            }`}
          >
            {enPlaying ? (
              <Pause className="h-3.5 w-3.5 shrink-0 fill-current" />
            ) : enPaused ? (
              <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>EN</span>
          </button>

          <button
            type="button"
            onClick={() => triggerSpeak(teItems, teText, 'te-IN', teId)}
            aria-pressed={teActive}
            aria-label={tePlaying ? 'తెలుగు ఆపు' : tePaused ? 'తెలుగు కొనసాగు' : 'తెలుగు వినండి'}
            className={`inline-flex h-10 items-center gap-1 rounded-full px-3 text-xs font-extrabold text-white shadow-[0_2px_0_rgba(0,0,0,0.18)] active:translate-y-[1px] transition cursor-pointer whitespace-nowrap ${
              tePlaying
                ? 'bg-[#c97a16] ring-2 ring-[#f0c64d]'
                : tePaused
                  ? 'bg-[#2466a8] ring-2 ring-[#9ec8eb]'
                  : 'bg-[#1b7a45] hover:brightness-105'
            }`}
          >
            {tePlaying ? (
              <Pause className="h-3.5 w-3.5 shrink-0 fill-current" />
            ) : tePaused ? (
              <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>TE</span>
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() =>
            triggerSpeak(resolvedSingleItems, resolvedSingleText, resolvedSingleLang, baseId)
          }
          aria-pressed={singleActive}
          aria-label={
            singlePlaying
              ? resolvedSingleLang.startsWith('te')
                ? 'ఆపండి'
                : 'Pause'
              : singlePaused
                ? resolvedSingleLang.startsWith('te')
                  ? 'కొనసాగించు'
                  : 'Resume'
                : resolvedSingleLang.startsWith('te')
                  ? labelTe
                  : labelEn
          }
          title={
            singlePlaying
              ? resolvedSingleLang.startsWith('te')
                ? 'ఆపండి'
                : 'Pause'
              : singlePaused
                ? resolvedSingleLang.startsWith('te')
                  ? 'కొనసాగించు'
                  : 'Resume'
                : resolvedSingleLang.startsWith('te')
                  ? labelTe
                  : labelEn
          }
          className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-white shadow-[0_2px_0_rgba(0,0,0,0.18)] active:translate-y-[1px] transition cursor-pointer ${
            singlePlaying
              ? 'bg-[#c97a16] ring-2 ring-[#f0c64d]'
              : singlePaused
                ? 'bg-[#2466a8] ring-2 ring-[#9ec8eb]'
                : 'bg-[#1b7a45] hover:brightness-105'
          }`}
        >
          {singlePlaying ? (
            <Pause className="h-4 w-4 shrink-0 fill-current" />
          ) : singlePaused ? (
            <Play className="h-4 w-4 shrink-0 fill-current" />
          ) : (
            <Volume2 className="h-4 w-4 shrink-0" />
          )}
        </button>
      )}

      {/* Compact 1-tap cycling speed chip (emoji + word only, no decimals) */}
      <button
        type="button"
        onClick={handleCycleRate}
        aria-label={speedIsTe ? `వేగం మార్చండి: ${speed.te}` : `Change speed: ${speed.en}`}
        title={speedIsTe ? `వేగం మార్చండి` : `Change speed`}
        className={`inline-flex h-10 items-center gap-1 rounded-full border-2 px-2.5 text-[11px] font-extrabold active:scale-95 transition whitespace-nowrap shadow-[0_2px_0_rgba(0,0,0,0.06)] cursor-pointer ${speed.className}`}
      >
        <span aria-hidden="true" className="text-xs leading-none">
          {speed.emoji}
        </span>
        <span>{speedIsTe ? speed.te : speed.en}</span>
      </button>
    </div>
  );
};
