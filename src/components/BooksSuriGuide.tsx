import {Square, Volume2, X} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {useSpeechState} from '../hooks/useSpeechState';
import {speakText, stopSpeech} from '../lib/audio';
import {BRAND} from '../lib/brand';

export type BooksGuidePage = 'shelf' | 'telugu' | 'english' | 'maths' | 'evs' | 'lesson';

const GUIDE_LINES: Record<BooksGuidePage, [string, string]> = {
  shelf: [
    'ఇవి మన 3వ తరగతి పాఠ్య పుస్తకాలు! తెలుగు, ఇంగ్లీష్, గణితం, EVS లో ఏదైనా ఎంచుకో.',
    'పైన ఉన్న సెర్చ్ బటన్‌తో నీకు కావాల్సిన పాఠాన్ని త్వరగా వెతకవచ్చు!',
  ],
  telugu: [
    'ఇది మన తెలుగు లోగిలి! ప్రతి పాఠంలో Text Book, Work Book రెండూ ఉన్నాయి.',
    'సెమిస్టర్ మరియు ముఖచిత్రం కోసం పైన ఉన్న Sem బటన్ నొక్కు!',
  ],
  english: [
    'Welcome to Class 3 English! Tap Text Book to read or Work Book to practice and play.',
    'Tap the Sem button at the top for Contents, Mind Map, and Anthem.',
  ],
  maths: [
    'ఇది మన గణిత ప్రపంచం! Text Book చూసి, Work Book‌లో ఆటలు ఆడు.',
    'తెలుగు, English లేదా రెండూ ఎంచుకుని సులభంగా నేర్చుకో!',
  ],
  evs: [
    'ఇది మన పరిసరాల విజ్ఞానం ప్రపంచం! ప్రకృతి, కుటుంబం, ఆరోగ్యం గురించి తెలుసుకుందాం.',
    'Text Book మరియు Work Book బటన్లతో నేరుగా పాఠాన్ని తెరువు!',
  ],
  lesson: [
    'పైన ఉన్న Text Book / Work Book బటన్లతో చదువు, అభ్యాసం మధ్య సులభంగా మారవచ్చు.',
    'ప్రతి అడుగు పూర్తి చేసి నక్షత్రాలు గెలుచుకో!',
  ],
};

interface BooksSuriGuideProps {
  page: BooksGuidePage;
  onToast?: (msg: string) => void;
}

export const BooksSuriGuide: React.FC<BooksSuriGuideProps> = ({page, onToast}) => {
  const [open, setOpen] = useState(false);
  const speech = useSpeechState();
  const sourceId = 'books-suri-subbu-guide';
  const isSpeaking = speech.sourceId === sourceId && speech.status !== 'idle';
  const lines = GUIDE_LINES[page];

  useEffect(() => {
    setOpen(false);
    return () => {
      if (speech.sourceId === sourceId) stopSpeech();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isSpeaking) stopSpeech();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, isSpeaking]);

  const close = () => {
    if (isSpeaking) stopSpeech();
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="సూరి సుబ్బు సహాయం"
        title="సూరి సుబ్బు సహాయం"
        className="fixed bottom-[calc(env(safe-area-inset-bottom)+50px)] right-3 z-40 h-13 w-13 overflow-hidden rounded-full border-[3px] border-[#d9aa45] bg-[#fff5d9] shadow-[0_6px_16px_rgba(23,48,43,0.28)] hover:scale-105 active:scale-95 transition cursor-pointer"
      >
        <img
          src={BRAND.suriSubbuImg}
          alt="సూరి మరియు సుబ్బు"
          draggable={false}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-end bg-[#17302b]/25 p-3 pb-[calc(env(safe-area-inset-bottom)+112px)] sm:items-center sm:justify-center sm:p-4"
          onClick={close}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="సూరి సుబ్బు సహాయం"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[330px] rounded-[26px] border-2 border-[#d9b363] bg-gradient-to-b from-[#fff9e8] to-white p-4 text-[#17302b] shadow-2xl animate-pop-in"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src={BRAND.suriSubbuImg}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-10 w-10 rounded-full border-2 border-[#d9aa45] bg-[#fff5d9] object-cover shrink-0"
                />
                <h3 className="text-sm font-extrabold text-[#1b7a45] truncate">
                  సూరి · సుబ్బు సహాయం
                </h3>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="మూసివేయి"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#eff5f1] text-[#355543] hover:bg-[#dcebe1] cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 space-y-2">
              <div className="rounded-2xl border border-[#d5e8d8] bg-[#f0f9f2] px-3 py-2">
                <p className="text-[11px] font-extrabold text-[#1b7a45]">సూరి</p>
                <p className="mt-0.5 text-xs font-semibold leading-relaxed text-[#17302b]">
                  {lines[0]}
                </p>
              </div>
              <div className="rounded-2xl border border-[#ecd9a8] bg-[#fff9e8] px-3 py-2">
                <p className="text-[11px] font-extrabold text-[#8a5d00]">సుబ్బు</p>
                <p className="mt-0.5 text-xs font-semibold leading-relaxed text-[#17302b]">
                  {lines[1]}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                isSpeaking
                  ? stopSpeech()
                  : speakText(
                      lines.join(' '),
                      page === 'english' ? 'en-IN' : 'te-IN',
                      onToast,
                      {sourceId},
                    )
              }
              className="mt-3 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#1b7a45] px-4 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#11522e] active:translate-y-0.5 cursor-pointer"
            >
              {isSpeaking ? <Square className="h-3.5 w-3.5 fill-current" /> : <Volume2 className="h-4 w-4" />}
              <span>{isSpeaking ? 'ఆపండి' : 'వినండి'}</span>
            </button>
          </section>
        </div>
      )}
    </>
  );
};
