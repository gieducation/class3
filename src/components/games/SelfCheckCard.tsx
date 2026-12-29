import React from 'react';
import {playChime} from '../../lib/audio';
import type {SelfCheckLevel} from '../../types/curriculum';

interface SelfCheckCardProps {
  lessonId: string;
  value?: SelfCheckLevel;
  onChange: (lessonId: string, level: SelfCheckLevel) => void;
  lang?: 'te' | 'en';
}

const LEVELS: {
  id: SelfCheckLevel;
  emoji: string;
  labelTe: string;
  labelEn: string;
  hintTe: string;
  activeClass: string;
  shadowClass: string;
}[] = [
  {
    id: 'stream',
    emoji: '🌊',
    labelTe: 'సెలయేరు',
    labelEn: 'Stream',
    hintTe: 'మొదలుపెట్టాను',
    activeClass: 'border-[#3b82f6] bg-[#ebf4ff] text-[#184c96]',
    shadowClass: 'shadow-[0_4px_0_#9ec3f5]',
  },
  {
    id: 'mountain',
    emoji: '⛰️',
    labelTe: 'కొండ',
    labelEn: 'Mountain',
    hintTe: 'బాగా అర్థమైంది',
    activeClass: 'border-[#1b7a45] bg-[#e6f6ec] text-[#145a32]',
    shadowClass: 'shadow-[0_4px_0_#88cda2]',
  },
  {
    id: 'sky',
    emoji: '☁️',
    labelTe: 'ఆకాశం',
    labelEn: 'Sky',
    hintTe: 'అద్భుతంగా వచ్చు!',
    activeClass: 'border-[#d99a0e] bg-[#fff6d6] text-[#664400]',
    shadowClass: 'shadow-[0_4px_0_#ecc567]',
  },
];

export const SelfCheckCard: React.FC<SelfCheckCardProps> = ({lessonId, value, onChange}) => {
  return (
    <section className="rounded-[26px] border-2 border-[#cbe4d4] bg-gradient-to-b from-white to-[#f6fbf7] p-4 shadow-[0_5px_0_rgba(27,122,69,0.12)]">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-sm font-extrabold text-[#17302b]">
          🌟 నాకు ఎంత వరకు వచ్చింది? (Self Check)
        </p>
        {value && (
          <span className="rounded-full bg-[#fff3cc] px-2.5 py-0.5 text-[11px] font-extrabold text-[#6b4700] whitespace-nowrap">
            సేవ్ అయింది ✓
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {LEVELS.map((lv) => {
          const active = value === lv.id;
          return (
            <button
              key={lv.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                playChime('star');
                onChange(lessonId, lv.id);
              }}
              className={`flex min-h-[96px] flex-col items-center justify-center rounded-2xl border-2 px-2 py-2.5 text-center transition active:translate-y-0.5 cursor-pointer ${
                active
                  ? `${lv.activeClass} ${lv.shadowClass} -translate-y-0.5`
                  : 'border-[#d8e7de] bg-white text-[#486355] shadow-[0_3px_0_#dceae1] hover:bg-[#f4fbf6]'
              }`}
            >
              <span className="text-3xl leading-none">{lv.emoji}</span>
              <span className="mt-1.5 text-xs font-extrabold leading-tight">{lv.labelTe}</span>
              <span className="text-[10px] font-bold opacity-80 leading-tight">{lv.labelEn}</span>
              <span className="mt-1 text-[9px] font-semibold opacity-80 leading-tight">
                {lv.hintTe}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
