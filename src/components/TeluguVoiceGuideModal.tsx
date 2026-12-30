import {CheckCircle2, RefreshCw, Settings, Volume2, X} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {playChime, refreshVoicesAndCheck, speakText} from '../lib/audio';

export type VoiceGuidePlatform = 'android' | 'ios' | 'desktop';

export function getVoiceGuidePlatform(): VoiceGuidePlatform {
  if (typeof navigator === 'undefined') return 'android';
  const ua = navigator.userAgent || '';
  if (/android/i.test(ua)) return 'android';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
  return 'desktop';
}

export function getVoiceBrowserLabel(): string {
  if (typeof navigator === 'undefined') return 'బ్రౌజర్';
  const ua = navigator.userAgent || '';
  if (/Edg\//i.test(ua) || /OPR\//i.test(ua) || /Firefox\//i.test(ua)) return 'బ్రౌజర్';
  if (/Chrome\//i.test(ua) || /CriOS\//i.test(ua)) return 'Chrome';
  return 'బ్రౌజర్';
}

export function getVoiceBannerText(platform: VoiceGuidePlatform = getVoiceGuidePlatform()): string {
  if (platform === 'desktop') {
    const browser = getVoiceBrowserLabel();
    return `PC ${browser} లో తెలుగు వాయిస్ కోసం: Windows Settings → Time & language → Language & region → Telugu (Speech) ఇన్‌స్టాల్ చేయండి.`;
  }
  if (platform === 'ios') {
    return 'iPhone/iPad లో తెలుగు వాయిస్ కోసం: Settings → Accessibility → Spoken Content → Voices → Telugu డౌన్‌లోడ్ చేయండి.';
  }
  return 'తెలుగు వాయిస్ కోసం: Settings → Text-to-speech → Google → Install voice data → తెలుగు ఇన్‌స్టాల్ చేయండి.';
}

const PLATFORM_STEPS: Record<
  VoiceGuidePlatform,
  {subtitle: string; intro: string; steps: Array<{step: string; title: string; detail: string}>; recheckHint: string}
> = {
  android: {
    subtitle: 'ఒక్కసారి ఇన్‌స్టాల్ చేస్తే ఆఫ్‌లైన్‌లో కూడా పనిచేస్తుంది',
    intro:
      'బ్రౌజర్‌లు ఫోన్ వాయిస్ ప్యాక్‌ను ఆటోమేటిక్‌గా డౌన్‌లోడ్ చేయలేవు. ఈ 3 చిన్న స్టెప్స్ చేస్తే యాప్ వెంటనే ఉత్తమ తెలుగు వాయిస్‌ను గుర్తిస్తుంది:',
    steps: [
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
    ],
    recheckHint:
      'ఇంకా తెలుగు వాయిస్ కనిపించలేదు. డౌన్‌లోడ్ పూర్తయిన తర్వాత Chrome ను ఒకసారి మళ్ళీ తెరిచి చెక్ చేయండి.',
  },
  ios: {
    subtitle: 'iPhone / iPad కోసం సులభమైన సెటప్',
    intro:
      'Safari/Chrome లో తెలుగు చదవాలంటే iPhone లేదా iPad లో తెలుగు వాయిస్ డౌన్‌లోడ్ చేసుకోవాలి:',
    steps: [
      {
        step: '1',
        title: 'Settings తెరవండి',
        detail: 'Settings → Accessibility → Spoken Content',
      },
      {
        step: '2',
        title: 'Voices ఎంపిక చేయండి',
        detail: 'Voices → Telugu',
      },
      {
        step: '3',
        title: 'వాయిస్ డౌన్‌లోడ్ చేయండి',
        detail: 'తెలుగు వాయిస్ పక్కన ఉన్న డౌన్‌లోడ్ ఐకాన్ నొక్కండి',
      },
    ],
    recheckHint:
      'ఇంకా తెలుగు వాయిస్ కనిపించలేదు. డౌన్‌లోడ్ పూర్తయిన తర్వాత యాప్ పేజీని ఒకసారి Refresh చేయండి.',
  },
  desktop: {
    subtitle: 'Windows / Mac PC కోసం సులభమైన సెటప్',
    intro:
      'ఈ కంప్యూటర్‌లో తెలుగు వాయిస్ ఇంకా ఇన్‌స్టాల్ కాలేదు. ఈ 3 చిన్న స్టెప్స్ చేస్తే యాప్ తెలుగు చదువుతుంది:',
    steps: [
      {
        step: '1',
        title: 'PC సెట్టింగ్స్ తెరవండి',
        detail: 'Windows Settings → Time & language → Language & region',
      },
      {
        step: '2',
        title: 'తెలుగు భాషను జోడించండి',
        detail: 'Add a language → Telugu ఎంచుకుని Text-to-speech ఆప్షన్ టిక్ చేయండి',
      },
      {
        step: '3',
        title: 'బ్రౌజర్‌ను మళ్ళీ తెరవండి',
        detail: 'ఇన్‌స్టాల్ పూర్తయ్యాక మీ బ్రౌజర్‌ను ఒకసారి మూసి మళ్ళీ తెరవండి',
      },
    ],
    recheckHint:
      'ఇంకా తెలుగు వాయిస్ కనిపించలేదు. Telugu Speech ప్యాక్ ఇన్‌స్టాల్ చేసి బ్రౌజర్‌ను మళ్ళీ తెరిచి చెక్ చేయండి.',
  },
};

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
  const platform = getVoiceGuidePlatform();
  const content = PLATFORM_STEPS[platform];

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
              <p className="text-[11px] font-bold text-[#6e4900]">{content.subtitle}</p>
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

        <p className="text-xs font-semibold text-[#355447] leading-relaxed">{content.intro}</p>

        <ol className="space-y-2.5">
          {content.steps.map((item) => (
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
            <span>{content.recheckHint}</span>
          </div>
        )}

        {status === 'unsupported' && (
          <div className="rounded-2xl border border-[#f0c766] bg-[#fff3cc] px-3 py-2.5 text-xs font-bold text-[#6e4900]">
            ఈ బ్రౌజర్‌లో వాయిస్ సదుపాయం లేదు. దయచేసి వేరే బ్రౌజర్‌లో తెరవండి.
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
