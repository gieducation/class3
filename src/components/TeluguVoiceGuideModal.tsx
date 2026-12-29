import {CheckCircle2, RefreshCw, Settings, Volume2, X} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {playChime, refreshVoicesAndCheck, speakText} from '../lib/audio';

interface TeluguVoiceGuideModalProps {
  open: boolean;
  onClose: () => void;
  onResolved?: (bestTeLabel: string) => void;
  onToast?: (msg: string) => void;
}

const TEST_PHRASE = 'నమస్తే పిల్లలు! తెలుగు వాయిస్ ఇప్పుడు చక్కగా పనిచేస్తోంది.';

export const TeluguVoiceGuideModal: React.FC<TeluguVoiceGuideModalProps> = ({
  open,
  onClose,
  onResolved,
  onToast,
}) => {
  const [status, setStatus] = useState<'idle' | 'missing' | 'ready' | 'unsupported'>('idle');
  const [foundLabel, setFoundLabel] = useState('');

  useEffect(() => {
    if (!open) {
      setStatus('idle');
      setFoundLabel('');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleRecheck = () => {
    playChime('tap');
    const summary = refreshVoicesAndCheck();
    if (!summary.supported) {
      setStatus('unsupported');
      return;
    }
    if (summary.teCount > 0) {
      setStatus('ready');
      setFoundLabel(summary.bestTeLabel);
      speakText(TEST_PHRASE, 'te-IN', onToast, {
        sourceId: 'telugu-voice-guide-test',
        toggle: false,
      });
      onResolved?.(summary.bestTeLabel);
      return;
    }
    setStatus('missing');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dmb-voice-guide-title"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[420px] rounded-[28px] border-2 border-[#f0c766] bg-[#fffdf5] p-5 shadow-2xl space-y-4 animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#fff3cc] text-[#8a5c00] border border-[#f0c766]">
              <Volume2 className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="dmb-voice-guide-title"
                className="text-base font-extrabold text-[#17302b] leading-tight"
              >
                తెలుగు వాయిస్ సెటప్
              </h2>
              <p className="text-[11px] font-bold text-[#6e4900]">
                ఒక్కసారి ఇన్‌స్టాల్ చేస్తే ఆఫ్‌లైన్‌లో కూడా పనిచేస్తుంది
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="మూసివేయి"
            className="rounded-full p-1.5 text-[#6e4900] hover:bg-[#fff0c2] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <p className="text-xs font-semibold text-[#355447] leading-relaxed">
          బ్రౌజర్‌లు ఫోన్ వాయిస్ ప్యాక్‌ను ఆటోమేటిక్‌గా డౌన్‌లోడ్ చేయలేవు. ఈ 3 చిన్న స్టెప్స్ చేస్తే
          యాప్ వెంటనే ఉత్తమ తెలుగు వాయిస్‌ను గుర్తిస్తుంది:
        </p>

        <ol className="space-y-2.5">
          {[
            {
              step: '1',
              title: 'ఫోన్ సెట్టింగ్స్ తెరవండి',
              detail: 'Settings → Accessibility / System → Text-to-speech output',
            },
            {
              step: '2',
              title: 'Google వాయిస్ ఎంచుకోండి',
              detail: 'Preferred engine → Speech Services by Google',
            },
            {
              step: '3',
              title: 'తెలుగు డౌన్‌లోడ్ చేయండి',
              detail: '⚙️ Settings → Install voice data → తెలుగు (India)',
            },
          ].map((item) => (
            <li
              key={item.step}
              className="flex items-start gap-2.5 rounded-2xl border border-[#f2dca0] bg-white px-3 py-2.5"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1b7a45] text-xs font-extrabold text-white mt-0.5">
                {item.step}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#17302b]">{item.title}</p>
                <p className="text-[11px] font-semibold text-[#4a6658] leading-snug">
                  {item.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>

        {status === 'ready' && (
          <div className="flex items-start gap-2 rounded-2xl border border-[#a9dbb9] bg-[#eef8f1] px-3 py-2.5 text-xs font-bold text-[#145a32]">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#1b7a45]" />
            <span>
              తెలుగు వాయిస్ గుర్తించబడింది!{foundLabel ? ` (${foundLabel})` : ''}
            </span>
          </div>
        )}

        {status === 'missing' && (
          <div className="flex items-start gap-2 rounded-2xl border border-[#f0c766] bg-[#fff3cc] px-3 py-2.5 text-xs font-bold text-[#6e4900]">
            <Settings className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              ఇంకా తెలుగు వాయిస్ కనిపించలేదు. డౌన్‌లోడ్ పూర్తయిన తర్వాత Chrome ను ఒకసారి మళ్ళీ తెరిచి
              చెక్ చేయండి.
            </span>
          </div>
        )}

        {status === 'unsupported' && (
          <div className="rounded-2xl border border-[#f0c766] bg-[#fff3cc] px-3 py-2.5 text-xs font-bold text-[#6e4900]">
            ఈ బ్రౌజర్‌లో వాయిస్ సదుపాయం లేదు. దయచేసి Google Chrome లో తెరవండి.
          </div>
        )}

        <div className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            onClick={handleRecheck}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#145a32] bg-[#1b7a45] px-4 py-2.5 text-sm font-extrabold text-white shadow-[0_3px_0_#145a32] active:translate-y-[2px] active:shadow-none transition cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            <span>మళ్ళీ చెక్ చేసి టెస్ట్ చెయ్యి</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] w-full items-center justify-center rounded-2xl border border-[#d6e4dc] bg-white px-4 py-2 text-xs font-extrabold text-[#4a6658] hover:bg-[#f4faf5] cursor-pointer"
          >
            {status === 'ready' ? 'పూర్తయింది' : 'సరే, తర్వాత చేస్తాను'}
          </button>
        </div>
      </div>
    </div>
  );
};
