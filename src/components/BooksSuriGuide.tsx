import {Square, Volume2, X} from 'lucide-react';
import React, {useEffect, useRef, useState} from 'react';
import {useSpeechState} from '../hooks/useSpeechState';
import {
  cycleSpeechRate,
  getSpeechSnapshot,
  isAppMuted,
  playChime,
  speakText,
  stopSpeech,
  type SpeechRate,
} from '../lib/audio';
import {BRAND} from '../lib/brand';

export type BooksGuidePage = 'shelf' | 'telugu' | 'english' | 'maths' | 'evs' | 'lesson';

const GUIDE_SOURCE_ID = 'books-suri-subbu-guide';
const MUTED_TOAST = '🔇 శబ్దం ఆఫ్‌లో ఉంది. పైన ఉన్న స్పీకర్ ఆన్ చేయండి.';

const SPEED_META: Record<SpeechRate, {emoji: string; label: string; className: string}> = {
  0.5: {
    emoji: '🐢',
    label: 'నెమ్మది',
    className: 'border-[#9ec8eb] bg-[#edf6ff] text-[#184f80]',
  },
  1: {
    emoji: '▶',
    label: 'సాధారణం',
    className: 'border-[#f0c64d] bg-[#fff9e6] text-[#5c3e00]',
  },
  1.5: {
    emoji: '🐇',
    label: 'వేగం',
    className: 'border-[#b9dfc6] bg-[#eefaf2] text-[#145a32]',
  },
};

const GUIDE_LINES: Record<BooksGuidePage, [string, string]> = {
  shelf: [
    'హలో పిల్లలూ! ఇవి మన 3వ తరగతి పాఠ్య పుస్తకాలు. తెలుగు, ఇంగ్లీష్, గణితం, EVS లో ఏదైనా నొక్కి మొదలుపెట్టండి!',
    'పైన ఉన్న సెర్చ్ బటన్‌తో ఏ పాఠాన్నైనా త్వరగా వెతకవచ్చు. కింద ఉన్న మళ్ళీ చదువుదాం కార్డుతో ఆపిన చోట నుండే కొనసాగవచ్చు!',
  ],
  telugu: [
    'ఇది మన తెలుగు లోగిలి! ప్రతి పాఠంపై నీలం చదవండి (Text Book), ఆకుపచ్చ ఆడండి (Work Book) బటన్లు ఉన్నాయి.',
    'పైన ఉన్న Sem 1 / Sem 2 రిబ్బన్‌తో సెమిస్టర్ సులభంగా మార్చుకుని, వింటూ చదువుతూ నేర్చుకోండి!',
  ],
  english: [
    'Welcome kids! Tap the blue Read button for the Text Book story, or the green Play button for Work Book games.',
    'Use the Sem 1 / Sem 2 ribbon at the top to switch semesters anytime, and follow the glowing lines as you listen!',
  ],
  maths: [
    'ఇది మన గణిత ప్రపంచం! నీలం చదవండి బటన్‌తో సులభంగా నేర్చుకుని, ఆకుపచ్చ ఆడండి బటన్‌తో లెక్కల ఆటలు ఆడండి.',
    'పైనున్న Sem 1 / Sem 2 రిబ్బన్‌తో సెమిస్టర్ ఎంచుకుని, తెలుగు, English లేదా రెండూ ఎంచుకుని చదువుకోవచ్చు!',
  ],
  evs: [
    'ఇది మన పరిసరాల విజ్ఞానం ప్రపంచం! ప్రకృతి, కుటుంబం, ఆరోగ్యం గురించి చిత్రాలతో నేర్చుకుందాం.',
    'పైనున్న Sem 1 / Sem 2 రిబ్బన్‌తో సెమిస్టర్ మార్చుకుని, చదవండి మరియు ఆడండి బటన్లతో నేరుగా పాఠాన్ని తెరవండి!',
  ],
  lesson: [
    'చిన్న స్పీకర్ బటన్ నొక్కి మెరుస్తున్న పంక్తి లేదా వరుసను చూస్తూ వినండి! పక్కనే ఉన్న 🐢 నెమ్మది / ▶ సాధారణం / 🐇 వేగం బటన్‌తో వేగం మార్చుకోవచ్చు.',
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

const dispatchToast = (msg: string, onToast?: (m: string) => void) => {
  if (onToast) onToast(msg);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('dmb-toast', {detail: msg}));
  }
};

export const BooksSuriGuide: React.FC<BooksSuriGuideProps> = ({page, onToast}) => {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<Point>(getInitialPos);
  const movedRef = useRef(false);
  const dragRef = useRef<{start: Point; origin: Point; didMove: boolean} | null>(null);
  const suppressClickRef = useRef(false);

  const speech = useSpeechState();
  const isSpeaking = speech.sourceId === GUIDE_SOURCE_ID && speech.status !== 'idle';
  const lines = GUIDE_LINES[page];
  const speed = SPEED_META[speech.rate] ?? SPEED_META[1];

  useEffect(() => {
    setOpen(false);
    if (!movedRef.current) setPos(getInitialPos());
    return () => {
      if (getSpeechSnapshot()?.sourceId === GUIDE_SOURCE_ID) stopSpeech();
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
        if (getSpeechSnapshot()?.sourceId === GUIDE_SOURCE_ID) stopSpeech();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => {
    if (getSpeechSnapshot()?.sourceId === GUIDE_SOURCE_ID) stopSpeech();
    setOpen(false);
  };

  const handleCycleSpeed = () => {
    const next = cycleSpeechRate();
    playChime('tap');
    const meta = SPEED_META[next];
    dispatchToast(`${meta.emoji} వేగం: ${meta.label}`, onToast);
  };

  const handleSpeak = () => {
    if (isSpeaking) {
      if (getSpeechSnapshot()?.sourceId === GUIDE_SOURCE_ID) stopSpeech();
      return;
    }
    if (isAppMuted()) {
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('dmb-sound-muted'));
      dispatchToast(MUTED_TOAST, onToast);
      return;
    }
    speakText(
      lines.join('\n\n'),
      page === 'english' ? 'en-IN' : 'te-IN',
      (msg) => dispatchToast(msg),
      {sourceId: GUIDE_SOURCE_ID},
    );
  };

  return (
    <>
      <button
        type="button"
        aria-label="సూరి సుబ్బు సహాయం — నొక్కండి లేదా జరపండి"
        title="సూరి సుబ్బు సహాయం — నొక్కండి లేదా జరపండి"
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
        className="fixed z-40 cursor-grab active:cursor-grabbing overflow-hidden rounded-full border-[3px] border-[#d9aa45] bg-[#fff5d9] shadow-[0_4px_14px_rgba(25,76,48,0.3)] hover:scale-105 active:scale-95 transition-transform"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3"
          onClick={close}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="సూరి సుబ్బు సహాయం"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85dvh] w-full max-w-[360px] overflow-y-auto rounded-[28px] border-2 border-[#d9b363] bg-gradient-to-b from-[#fff7df] to-white p-4 text-[#17302b] shadow-xl"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-extrabold text-[#1b7a45]">సూరి · సుబ్బు సహాయం</h2>
              <button
                type="button"
                autoFocus
                aria-label="Close guide"
                onClick={close}
                className="rounded-full bg-white p-2 text-[#17302b] shadow-xs hover:bg-[#f0f9f2] cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <img
              src={BRAND.suriSubbuImg}
              alt="సూరి మరియు సుబ్బు"
              referrerPolicy="no-referrer"
              className="mx-auto my-2 h-24 w-32 object-contain"
            />

            <div className="space-y-2">
              {lines.map((line, i) => (
                <div key={i} className="rounded-2xl border border-[#d5e8d8] bg-[#f0f9f2] p-3">
                  <p className="text-xs font-extrabold text-[#1b7a45]">
                    {i === 0 ? 'సూరి' : 'సుబ్బు'}
                  </p>
                  <p className="mt-1 text-sm font-semibold leading-relaxed">{line}</p>
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={handleCycleSpeed}
                aria-label={`వేగం మార్చండి: ${speed.label}`}
                title="వేగం మార్చండి"
                className={`inline-flex shrink-0 min-h-[48px] items-center gap-1 rounded-2xl border-2 px-3 py-2 text-xs font-extrabold active:scale-95 transition whitespace-nowrap shadow-[0_2px_0_rgba(0,0,0,0.06)] cursor-pointer ${speed.className}`}
              >
                <span aria-hidden="true" className="text-sm leading-none">
                  {speed.emoji}
                </span>
                <span>{speed.label}</span>
              </button>

              <button
                type="button"
                onClick={handleSpeak}
                className="flex flex-1 min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#1b7a45] px-4 py-3 font-bold text-white shadow-[0_3px_0_#11522e] active:translate-y-0.5 cursor-pointer"
              >
                {isSpeaking ? (
                  <Square size={18} className="fill-current" />
                ) : (
                  <Volume2 size={20} />
                )}
                <span>{isSpeaking ? 'ఆపండి' : 'విని తెలుసుకోండి'}</span>
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
};
