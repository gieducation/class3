import {Square, Volume2, X} from 'lucide-react';
import React, {useEffect, useRef, useState} from 'react';
import {useSpeechState} from '../hooks/useSpeechState';
import {getSpeechSnapshot, isAppMuted, playChime, speakText, stopSpeech} from '../lib/audio';
import {BRAND} from '../lib/brand';

export type BooksGuidePage = 'shelf' | 'telugu' | 'english' | 'maths' | 'evs' | 'lesson';

const GUIDE_LINES: Record<BooksGuidePage, [string, string]> = {
  shelf: [
    'హలో పిల్లలూ! ఇవి మన 3వ తరగతి పాఠ్య పుస్తకాలు. తెలుగు, ఇంగ్లీష్, గణితం, EVS లో ఏదైనా నొక్కి మొదలుపెట్టండి!',
    'పైన ఉన్న సెర్చ్ బటన్‌తో ఏ పాఠాన్నైనా త్వరగా వెతకవచ్చు. కింద ఉన్న మళ్ళీ చదువుదాం కార్డుతో ఆపిన చోట నుండే కొనసాగించవచ్చు!',
  ],
  telugu: [
    'ఇది మన తెలుగు లోగిలి! ప్రతి పాఠంపై నీలం చదవండి (Text Book), ఆకుపచ్చ ఆడండి (Work Book) బటన్లు ఉన్నాయి.',
    'సెమిస్టర్ మరియు ముందు పేజీల కోసం పైన ఉన్న Sem బటన్ నొక్కండి!',
  ],
  english: [
    'Welcome kids! Tap the blue Read button for the Text Book story, or the green Play button for Work Book games.',
    'Use the Sem button at the top for Contents, Mind Map, and Anthem!',
  ],
  maths: [
    'ఇది మన గణిత ప్రపంచం! నీలం చదవండి బటన్‌తో సులభంగా నేర్చుకుని, ఆకుపచ్చ ఆడండి బటన్‌తో లెక్కల ఆటలు ఆడండి.',
    'తెలుగు, English లేదా రెండూ ఎంచుకుని చదువుకోవచ్చు!',
  ],
  evs: [
    'ఇది మన పరిసరాల విజ్ఞానం ప్రపంచం! ప్రకృతి, కుటుంబం, ఆరోగ్యం గురించి చిత్రాలతో నేర్చుకుందాం.',
    'చదవండి మరియు ఆడండి బటన్లతో నేరుగా పాఠాన్ని తెరవండి!',
  ],
  lesson: [
    'చిన్న స్పీకర్ బటన్ నొక్కి మెరుస్తున్న పంక్తి లేదా వరుసను చూస్తూ వినండి! వేగం మార్చడానికి పక్కనే ఉన్న 🐢 నెమ్మది / ▶ సాధారణం / 🐇 వేగం బటన్ నొక్కండి.',
    'ఏ పంక్తి లేదా వరుసపైనైనా నొక్కితే అదే వినిపిస్తుంది. ప్రతి పుట పూర్తి చేసి నక్షత్రాలు గెలుచుకోండి!',
  ],
};

interface BooksSuriGuideProps {
  page: BooksGuidePage;
  onToast?: (msg: string) => void;
}

const SIZE = 52;
type Point = {x: number; y: number};

function clampPos(p: Point): Point {
  if (typeof window === 'undefined') return p;
  return {
    x: Math.max(8, Math.min(window.innerWidth - SIZE - 8, p.x)),
    y: Math.max(60, Math.min(window.innerHeight - SIZE - 52, p.y)),
  };
}

function getInitialPos(): Point {
  if (typeof window === 'undefined') return {x: 300, y: 500};
  return clampPos({
    x: window.innerWidth - SIZE - 12,
    y: window.innerHeight - SIZE - 56,
  });
}

export const BooksSuriGuide: React.FC<BooksSuriGuideProps> = ({page, onToast}) => {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<Point>(getInitialPos);
  const movedRef = useRef(false);
  const dragRef = useRef<{start: Point; origin: Point; didMove: boolean} | null>(null);
  const suppressClickRef = useRef(false);

  const speech = useSpeechState();
  const sourceId = 'books-suri-subbu-guide';
  const isSpeaking = speech.sourceId === sourceId && speech.status !== 'idle';
  const lines = GUIDE_LINES[page];

  useEffect(() => {
    setOpen(false);
    if (!movedRef.current) setPos(getInitialPos());
    return () => {
      if (getSpeechSnapshot().sourceId === sourceId) stopSpeech();
    };
  }, [page]);

  useEffect(() => {
    const onResize = () => setPos((p) => (movedRef.current ? clampPos(p) : getInitialPos()));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (getSpeechSnapshot().sourceId === sourceId) stopSpeech();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => {
    if (getSpeechSnapshot().sourceId === sourceId) stopSpeech();
    setOpen(false);
  };

  const handleSpeak = () => {
    if (isSpeaking) {
      stopSpeech();
      return;
    }
    if (isAppMuted()) {
      onToast?.(page === 'english' ? 'Please turn on sound first.' : 'ముందుగా పైన స్పీకర్ ఆన్ చేయండి.');
      return;
    }
    speakText(
      lines.join('\n\n'),
      page === 'english' ? 'en-IN' : 'te-IN',
      onToast,
      {sourceId},
    );
  };

  return (
    <>
      <button
        type="button"
        aria-label="సూరి సుబ్బు సహాయం — నొక్కండి లేదా జరపండి"
        title="సూరి సుబ్బు సహాయం"
        style={{left: pos.x, top: pos.y, width: SIZE, height: SIZE, touchAction: 'none'}}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          suppressClickRef.current = false;
          dragRef.current = {start: {x: e.clientX, y: e.clientY}, origin: pos, didMove: false};
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = dragRef.current;
          if (!d || !e.isPrimary) return;
          const dx = e.clientX - d.start.x;
          const dy = e.clientY - d.start.y;
          if (!d.didMove && Math.hypot(dx, dy) < 6) return;
          d.didMove = true;
          movedRef.current = true;
          setPos(clampPos({x: d.origin.x + dx, y: d.origin.y + dy}));
        }}
        onPointerUp={(e) => {
          const d = dragRef.current;
          if (!d || !e.isPrimary) return;
          if (d.didMove) {
            suppressClickRef.current = true;
            setPos((p) =>
              clampPos({
                ...p,
                x: p.x + SIZE / 2 < window.innerWidth / 2 ? 8 : window.innerWidth - SIZE - 8,
              }),
            );
          }
          dragRef.current = null;
        }}
        onPointerCancel={() => {
          dragRef.current = null;
          suppressClickRef.current = true;
        }}
        onClick={() => {
          if (suppressClickRef.current) {
            suppressClickRef.current = false;
            return;
          }
          playChime('tap');
          setOpen(true);
        }}
        className="fixed z-40 cursor-grab active:cursor-grabbing overflow-hidden rounded-full border-[3px] border-[#e0b243] bg-[#fff5d6] shadow-[0_6px_16px_rgba(23,48,43,0.28)] hover:scale-105 active:scale-95 transition-transform"
      >
        <img
          src={BRAND.suriSubbuImg}
          alt="సూరి మరియు సుబ్బు"
          draggable={false}
          referrerPolicy="no-referrer"
          className="pointer-events-none h-full w-full object-cover"
        />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17302b]/35 backdrop-blur-[2px] p-4"
          onClick={close}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="సూరి సుబ్బు సహాయం"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[350px] rounded-[28px] border-2 border-[#e0b64f] bg-gradient-to-b from-[#fff8e0] to-white p-4 text-[#17302b] shadow-2xl animate-pop-in space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src={BRAND.suriSubbuImg}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-10 w-10 rounded-full border-2 border-[#e0b243] bg-[#fff5d9] object-cover shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-[#145a32] truncate">
                    సూరి · సుబ్బు సహాయం
                  </h3>
                  <p className="text-[10px] font-bold text-[#6e5620]">
                    {page === 'english' ? 'Tap or drag icon anytime' : 'ఐకాన్‌ను జరుపుకుని పెట్టుకోవచ్చు'}
                  </p>
                </div>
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

            <div className="space-y-2.5">
              <div className="flex items-start gap-2.5 rounded-2xl border-2 border-[#cbe6d2] bg-[#f0faf2] p-3">
                <img
                  src={BRAND.suriImg}
                  alt="సూరి"
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 shrink-0 rounded-full border border-[#8cc9a0] bg-white object-cover"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold text-[#145a32]">సూరి</p>
                  <p className="mt-0.5 text-xs font-bold leading-relaxed text-[#17302b]">
                    {lines[0]}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-2xl border-2 border-[#f0d897] bg-[#fff9e8] p-3">
                <img
                  src={BRAND.subbuImg}
                  alt="సుబ్బు"
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 shrink-0 rounded-full border border-[#e6be58] bg-white object-cover"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold text-[#8a5800]">సుబ్బు</p>
                  <p className="mt-0.5 text-xs font-bold leading-relaxed text-[#17302b]">
                    {lines[1]}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSpeak}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-[#1b7a45] px-4 py-2.5 text-sm font-extrabold text-white shadow-[0_4px_0_#11522e] active:translate-y-0.5 cursor-pointer"
            >
              {isSpeaking ? (
                <Square className="h-4 w-4 fill-current" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
              <span>{isSpeaking ? 'ఆపండి' : page === 'english' ? 'Listen to Tips' : 'వినండి'}</span>
            </button>
          </section>
        </div>
      )}
    </>
  );
};
