import React from 'react';
import {BRAND} from '../lib/brand';

interface SuriCheerStickerProps {
  message: string;
  tone?: 'cheer' | 'hint' | 'celebrate';
  className?: string;
}

const TONE_CLASS = {
  cheer: 'bg-[#eef8f1] border-[#9fd3b1] text-[#145a32]',
  hint: 'bg-[#fff8e1] border-[#f0c766] text-[#6e4900]',
  celebrate: 'bg-[#fff3cc] border-[#e6b422] text-[#523400]',
} as const;

export const SuriCheerSticker: React.FC<SuriCheerStickerProps> = ({
  message,
  tone = 'cheer',
  className = '',
}) => (
  <div className={`flex items-center justify-end gap-2 ${className}`}>
    <p
      className={`rounded-2xl border-2 px-3 py-1.5 text-xs font-extrabold leading-snug shadow-xs ${TONE_CLASS[tone]}`}
    >
      {message}
    </p>
    <img
      src={BRAND.suriSubbuImg}
      alt="సూరి & సుబ్బు"
      className="h-11 w-11 shrink-0 rounded-full border-2 border-[#e0b243] bg-[#fff5d6] object-cover shadow-sm"
    />
  </div>
);
