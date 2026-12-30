import {Pause, Play, Volume2} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {useSpeechState} from '../hooks/useSpeechState';
import {
  isSpeechActiveFor,
  playChime,
  setSpeechRate,
  speakText,
  type SpeechRate,
} from '../lib/audio';

const AUTO_READ_KEY = 'dmb_auto_read_v1';

export function getAutoReadEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(AUTO_READ_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setAutoReadEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AUTO_READ_KEY, String(enabled));
    window.dispatchEvent(new Event('dmb-auto-read-change'));
  } catch {
    // Ignore storage errors
  }
}

export function useAutoRead(): [boolean, (next: boolean) => void] {
  const [autoRead, setAutoRead] = useState<boolean>(getAutoReadEnabled);

  useEffect(() => {
    const sync = () => setAutoRead(getAutoReadEnabled());
    window.addEventListener('dmb-auto-read-change', sync);
    return () => window.removeEventListener('dmb-auto-read-change', sync);
  }, []);

  const update = (next: boolean) => {
    setAutoReadEnabled(next);
    setAutoRead(next);
  };

  return [autoRead, update];
}

interface KidVoiceBarProps {
  sourceId: string;
  text: string;
  lang: 'te-IN' | 'en-IN';
  labelTe?: string;
  labelEn?: string;
  showAutoRead?: boolean;
  onToast?: (msg: string) => void;
}

const SPEED_CHOICES: {
  rate: SpeechRate;
  emoji: string;
  te: string;
  en: string;
  toast: string;
}[] = [
  {
    rate: 0.5,
    emoji: '🐢',
    te: 'నెమ్మది',
    en: 'Slow',
    toast: '🐢 వేగం: నెమ్మది (Slow)',
  },
  {
    rate: 1,
    emoji: '▶️',
    te: 'సాధారణం',
    en: 'Normal',
    toast: '▶️ వేగం: సాధారణం (Normal)',
  },
  {
    rate: 1.5,
    emoji: '🐇',
    te: 'వేగం',
    en: 'Fast',
    toast: '🐇 వేగం: వేగం (Fast)',
  },
];

export const KidVoiceBar: React.FC<KidVoiceBarProps> = ({
  sourceId,
  text,
  lang,
  labelTe = 'చదివి వినిపించు',
  labelEn = 'Listen to Story',
  showAutoRead = false,
  onToast,
}) => {
  const speech = useSpeechState();
  const [autoRead, setAutoRead] = useAutoRead();
  const isTe = lang.startsWith('te');
  const cleanText = text.trim();
  const isActive = isSpeechActiveFor(speech, sourceId, cleanText, lang);
  const isPlaying = isActive && speech.status === 'playing';
  const isPaused = isActive && speech.status === 'paused';

  const handlePlayToggle = () => {
    speakText(text, lang, onToast, {sourceId, toggle: true});
  };

  const handleRate = (rate: SpeechRate, toast: string) => {
    setSpeechRate(rate);
    playChime('tap');
    onToast?.(toast);
  };

  return (
    <div className="rounded-[24px] bg-gradient-to-b from-[#ffd95a] to-[#f4b619] p-3 shadow-[0_5px_0_#c98c08] space-y-2.5">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handlePlayToggle}
          aria-pressed={isActive}
          className={`flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-base font-extrabold transition active:translate-y-0.5 cursor-pointer ${
            isPlaying
              ? 'bg-[#1b7a45] text-white shadow-[0_3px_0_#11522e]'
              : isPaused
                ? 'bg-[#2466a8] text-white shadow-[0_3px_0_#174575]'
                : 'bg-white text-[#523400] shadow-[0_3px_0_rgba(168,113,0,0.28)] hover:bg-[#fffdf4]'
          }`}
        >
          {isPlaying ? (
            <Pause className="h-5 w-5 shrink-0 fill-current" />
          ) : isPaused ? (
            <Play className="h-5 w-5 shrink-0 fill-current" />
          ) : (
            <Volume2 className="h-5 w-5 shrink-0" />
          )}
          <span className="truncate">
            {isPlaying
              ? isTe
                ? 'ఆపండి'
                : 'Pause'
              : isPaused
                ? isTe
                  ? 'కొనసాగించు'
                  : 'Resume'
                : isTe
                  ? labelTe
                  : labelEn}
          </span>
        </button>

        {showAutoRead && (
          <button
            type="button"
            onClick={() => {
              const next = !autoRead;
              setAutoRead(next);
              playChime('tap');
              onToast?.(
                next
                  ? isTe
                    ? '🔊 ఆటో రీడ్ ఆన్ — కొత్త పుట వెంటనే చదువుతుంది!'
                    : '🔊 Auto-Read ON'
                  : isTe
                    ? 'ఆటో రీడ్ ఆఫ్'
                    : 'Auto-Read OFF',
              );
            }}
            aria-pressed={autoRead}
            title={isTe ? 'కొత్త పుట తెరవగానే చదువుతుంది' : 'Read automatically on next page'}
            className={`flex min-h-[50px] shrink-0 flex-col items-center justify-center rounded-2xl px-3 py-1.5 text-[11px] font-extrabold transition active:translate-y-0.5 cursor-pointer whitespace-nowrap ${
              autoRead
                ? 'bg-[#145a32] text-white shadow-[0_3px_0_#0d3d22]'
                : 'bg-[#fff3c4] text-[#5c3e00] border border-[#e0ab2d]'
            }`}
          >
            <span>{autoRead ? '🔁 ON' : '🔁 OFF'}</span>
            <span className="text-[10px] leading-tight">{isTe ? 'ఆటో రీడ్' : 'Auto'}</span>
          </button>
        )}
      </div>

      {/* Kid-friendly animal speed selector (no confusing 0.5x decimals) */}
      <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={isTe ? 'వాయిస్ వేగం' : 'Reading speed'}>
        {SPEED_CHOICES.map((opt) => {
          const active = speech.rate === opt.rate;
          return (
            <button
              key={opt.rate}
              type="button"
              aria-pressed={active}
              onClick={() => handleRate(opt.rate, opt.toast)}
              className={`flex min-h-[42px] items-center justify-center gap-1 rounded-full px-2 py-1.5 text-xs font-extrabold transition active:scale-95 cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-white text-[#4f3200] shadow-[0_2px_0_rgba(168,113,0,0.3)] ring-2 ring-[#fff7d1]'
                  : 'bg-[#fff1b8]/75 text-[#664100] hover:bg-[#fff6d6]'
              }`}
            >
              <span aria-hidden="true" className="text-sm leading-none">
                {opt.emoji}
              </span>
              <span>{isTe ? opt.te : opt.en}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
