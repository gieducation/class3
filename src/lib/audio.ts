let audioCtx: AudioContext | null = null;
let voiceWarned = false;
const MUTE_KEY = 'dmb_global_muted_v1';
let muted = false;
try { muted = typeof window !== 'undefined' && window.localStorage.getItem(MUTE_KEY) === 'true'; } catch {}
export function isAppMuted(): boolean { return muted; }
export function setAppMuted(value: boolean): void {
  muted = value;
  try { window.localStorage.setItem(MUTE_KEY, String(value)); } catch {}
  if (value) {
    stopSpeech();
    if (audioCtx && audioCtx.state === 'running') void audioCtx.suspend().catch(() => {});
  }
}


export type SpeechStatus = 'idle' | 'playing' | 'paused';

export const SPEECH_RATES = [0.5, 1, 1.5] as const;
export type SpeechRate = (typeof SPEECH_RATES)[number];

export interface SpeechSnapshot {
  status: SpeechStatus;
  sourceId: string | null;
  text: string;
  lang: 'te-IN' | 'en-IN';
  chunkIndex: number;
  chunkCount: number;
  itemIndex: number;
  rate: SpeechRate;
}

export interface SpeakOptions {
  /** Stable identifier so a specific button/card can toggle Play → Stop cleanly. */
  sourceId?: string;
  /** If true (default false), tapping the same active source stops playback instead of restarting. */
  toggle?: boolean;
  /** If false, skip speaking when another voice clip is already playing or paused. */
  interrupt?: boolean;
  /** Optional local MP3 URL; falls back cleanly to speech synthesis if missing or unplayable. */
  audioSrc?: string;
  /** Optional array of logical items (lines, words, rows) so speech.itemIndex maps 1:1 during playback. */
  items?: string[];
}

const RATE_STORAGE_KEY = 'dmb_speech_rate_v1';
const VOICE_PREFS_STORAGE_KEY = 'dmb_voice_prefs_v1';

export type VoicePrefLang = 'te' | 'en';
interface VoicePrefs {
  te?: string;
  en?: string;
}

const TTS_RATE_MAP: Record<SpeechRate, number> = {
  0.5: 0.55,
  1: 0.8,
  1.5: 1.1,
};

export function getTtsRateFor(rate: SpeechRate): number {
  return TTS_RATE_MAP[rate] ?? TTS_RATE_MAP[1];
}

function loadVoicePrefs(): VoicePrefs {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(VOICE_PREFS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object') {
      const obj = parsed as Record<string, unknown>;
      return {
        te: typeof obj.te === 'string' && obj.te ? obj.te : undefined,
        en: typeof obj.en === 'string' && obj.en ? obj.en : undefined,
      };
    }
  } catch {
    // Ignore storage errors
  }
  return {};
}

function saveVoicePrefs(prefs: VoicePrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(VOICE_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

function langKey(lang: 'te-IN' | 'en-IN'): VoicePrefLang {
  return lang.startsWith('te') ? 'te' : 'en';
}

export function getPreferredVoiceURI(lang: 'te-IN' | 'en-IN'): string {
  const prefs = loadVoicePrefs();
  return prefs[langKey(lang)] ?? '';
}

export function setPreferredVoiceURI(lang: 'te-IN' | 'en-IN', uri: string): void {
  const prefs = loadVoicePrefs();
  const key = langKey(lang);
  if (uri.trim()) {
    prefs[key] = uri.trim();
  } else {
    delete prefs[key];
  }
  saveVoicePrefs(prefs);
}

function applyAudioPlaybackRate(el: HTMLAudioElement, rate: SpeechRate): void {
  const media = el as HTMLAudioElement & {
    preservesPitch?: boolean;
    mozPreservesPitch?: boolean;
    webkitPreservesPitch?: boolean;
  };
  try {
    media.preservesPitch = true;
    media.mozPreservesPitch = true;
    media.webkitPreservesPitch = true;
    media.playbackRate = rate;
  } catch {
    // Ignore browser quirks
  }
}

function loadSavedRate(): SpeechRate {
  if (typeof window === 'undefined') return 1;
  try {
    const raw = window.localStorage.getItem(RATE_STORAGE_KEY);
    const num = Number(raw);
    if (SPEECH_RATES.includes(num as SpeechRate)) {
      return num as SpeechRate;
    }
  } catch {
    // Ignore storage errors
  }
  return 1;
}

let currentRate: SpeechRate = loadSavedRate();

const IDLE_SNAPSHOT: SpeechSnapshot = {
  status: 'idle',
  sourceId: null,
  text: '',
  lang: 'te-IN',
  chunkIndex: 0,
  chunkCount: 0,
  itemIndex: -1,
  rate: currentRate,
};

let snapshot: SpeechSnapshot = IDLE_SNAPSHOT;
const listeners = new Set<() => void>();
const voiceListeners = new Set<() => void>();

function notifyVoicesChanged(): void {
  voiceListeners.forEach((cb) => cb());
}

export function subscribeVoices(listener: () => void): () => void {
  voiceListeners.add(listener);
  return () => {
    voiceListeners.delete(listener);
  };
}

export interface VoiceCheckSummary {
  supported: boolean;
  total: number;
  teCount: number;
  enCount: number;
  bestTeLabel: string;
  bestEnLabel: string;
}

export function refreshVoicesAndCheck(): VoiceCheckSummary {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return {
      supported: false,
      total: 0,
      teCount: 0,
      enCount: 0,
      bestTeLabel: '',
      bestEnLabel: '',
    };
  }
  const all = window.speechSynthesis.getVoices();
  const te = getAvailableVoices('te-IN');
  const en = getAvailableVoices('en-IN');
  if (te.length > 0) {
    voiceWarned = false;
  }
  notifyVoicesChanged();
  return {
    supported: true,
    total: all.length,
    teCount: te.length,
    enCount: en.length,
    bestTeLabel: te[0] ? `${te[0].name} (${te[0].lang})` : '',
    bestEnLabel: en[0] ? `${en[0].name} (${en[0].lang})` : '',
  };
}

// Internal playback queue & generation guard so cancel() callbacks never leak into the next session.
let sessionId = 0;
let chunks: string[] = [];
let chunkToItem: number[] = [];
let currentChunk = 0;
let currentLang: 'te-IN' | 'en-IN' = 'te-IN';
let currentText = '';
let currentSourceId: string | null = null;
let activeFallback: ((message: string) => void) | undefined;
let activeAudio: HTMLAudioElement | null = null;
let activeAudioSrc: string | null = null;
let activeAudioObjectUrl: string | null = null;
let pauseKeepAliveTimer: number | null = null;
let listenersAttached = false;

function disposeActiveAudio(): void {
  const el = activeAudio;
  activeAudio = null;
  activeAudioSrc = null;
  const objectUrl = activeAudioObjectUrl;
  activeAudioObjectUrl = null;
  try {
    if (el) {
      el.onended = null;
      el.onerror = null;
      el.pause();
      el.currentTime = 0;
      el.removeAttribute('src');
      el.load();
    }
  } catch {
    // Ignore media teardown quirks
  } finally {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  }
}

function emit(): void {
  listeners.forEach((cb) => cb());
}

function setSnapshot(next: SpeechSnapshot): void {
  snapshot = next;
  emit();
}

export function getSpeechSnapshot(): SpeechSnapshot {
  return snapshot;
}

export function getSpeechRate(): SpeechRate {
  return currentRate;
}

export function setSpeechRate(rate: SpeechRate): void {
  if (!SPEECH_RATES.includes(rate)) return;
  currentRate = rate;
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(RATE_STORAGE_KEY, String(rate));
    }
  } catch {
    // Ignore storage errors
  }

  if (activeAudio) {
    applyAudioPlaybackRate(activeAudio, currentRate);
    setSnapshot({
      ...snapshot,
      rate: currentRate,
    });
    return;
  }

  if (snapshot.status === 'playing' && chunks.length > 0) {
    // Smoothly restart the current sentence chunk at the new speed without losing place.
    sessionId += 1;
    const activeSession = sessionId;
    clearPauseTimer();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    speakChunkAt(currentChunk, activeSession);
    return;
  }

  setSnapshot({
    ...snapshot,
    rate: currentRate,
  });
}

export function cycleSpeechRate(): SpeechRate {
  const idx = SPEECH_RATES.indexOf(currentRate);
  const next = SPEECH_RATES[(idx + 1) % SPEECH_RATES.length];
  setSpeechRate(next);
  return next;
}

export function subscribeSpeech(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function isSpeechActiveFor(
  state: SpeechSnapshot,
  sourceId: string,
  text: string,
  lang: 'te-IN' | 'en-IN'
): boolean {
  if (state.status === 'idle') return false;
  if (state.sourceId && sourceId) {
    return state.sourceId === sourceId;
  }
  return state.text === text && state.lang === lang;
}

function clearPauseTimer(): void {
  if (pauseKeepAliveTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(pauseKeepAliveTimer);
    pauseKeepAliveTimer = null;
  }
}

const CHUNK_GAP_MS = 240;

function scoreVoice(voice: SpeechSynthesisVoice, lang: 'te-IN' | 'en-IN'): number {
  const vLang = (voice.lang || '').toLowerCase().replace(/_/g, '-');
  const vName = (voice.name || '').toLowerCase();
  const isTe = lang.startsWith('te');
  let score = 0;

  if (isTe) {
    if (vLang === 'te-in') {
      score += 100;
    } else if (vLang.startsWith('te')) {
      score += 40;
    } else {
      return -1;
    }
  } else {
    if (vLang === 'en-in') {
      score += 100;
    } else if (vLang === 'en-gb' || vLang === 'en-us') {
      score += 45;
    } else if (vLang.startsWith('en')) {
      score += 40;
    } else {
      return -1;
    }
  }

  if (vName.includes('google')) score += 30;
  if (/(natural|neural|enhanced)/i.test(vName)) score += 20;

  return score;
}

export function getAvailableVoices(lang: 'te-IN' | 'en-IN'): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  return voices
    .map((voice) => ({voice, score: scoreVoice(voice, lang)}))
    .filter((entry) => entry.score >= 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      // When quality & locale match identically, prefer local offline voices for reliability.
      return Number(b.voice.localService) - Number(a.voice.localService);
    })
    .map((entry) => entry.voice);
}

function getBestVoice(lang: 'te-IN' | 'en-IN'): SpeechSynthesisVoice | undefined {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
  const preferredUri = getPreferredVoiceURI(lang);
  if (preferredUri) {
    const manual = window.speechSynthesis.getVoices().find((v) => v.voiceURI === preferredUri);
    if (manual) return manual;
  }
  return getAvailableVoices(lang)[0];
}

export function getBestVoiceLabel(lang: 'te-IN' | 'en-IN'): string {
  const best = getBestVoice(lang);
  if (!best) return '';
  return `${best.name} (${best.lang})`;
}

export function normalizeSpeechText(rawText: string, lang: 'te-IN' | 'en-IN'): string {
  const isTe = lang.startsWith('te');

  // 1. Strip decorative emojis, pictographs, variation selectors, and ZWJ.
  let out = rawText.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, ' ');

  // 2. Clean poetic section markers & dandas used in rhymes, songs & padyalu.
  out = out.replace(/॥[^॥]*॥/g, '. ').replace(/[।॥]/g, '. ');

  // 3. Strip parenthesized lifespan dates except in Maths date/leap-year/birthday word problems.
  const isDateProblem =
    /\b(?:leap|birthday|born|passed\s+away|lived|years?)\b|లీపు|పుట్టినరోజు|జీవితకాలం/i.test(out);
  if (!isDateProblem) {
    out = out
      .replace(
        /\(\s*\d{1,2}[-/.]\d{1,2}[-/.]\d{4}\s*[-–—]\s*\d{1,2}[-/.]\d{1,2}[-/.]\d{4}\s*\)/g,
        ' ',
      )
      .replace(
        /\(\s*\d{1,2}\s+[A-Za-z]{3,12}\s+\d{4}\s*[-–—]\s*\d{1,2}\s+[A-Za-z]{3,12}\s+\d{4}\s*\)/gi,
        ' ',
      )
      .replace(/\(\s*\d{4}\s*[-–—]\s*\d{4}\s*\)/g, ' ');
  }

  // 4. Strip parenthesized textbook/workbook page references.
  out = out.replace(
    /\(\s*(?:(?:TB|WB)\s*(?:pp?\.?|pages?|పేజీలు|పేజీ|పే\.?)?\s*\d+(?:\s*[-–—]\s*\d+)?(?:\s*[·•,;&/]\s*)?|(?:pp?\.?|pages?|పేజీలు|పేజీ|పే\.?)\s*\d+(?:\s*[-–—]\s*\d+)?(?:\s*[·•,;&/]\s*)?)+\)/gi,
    ' ',
  );

  // 5. Strip bare page references (TB/WB + number/range, and standalone page(s)/pp./p./పేజీ(లు)/పే.).
  out = out
    .replace(/\b(?:TB|WB)\s*(?:(?:pp?\.?|pages?|పేజీలు|పేజీ|పే\.?)\s*)?\d+(?:\s*[-–—]\s*\d+)?\b/gi, ' ')
    .replace(
      /(?<![A-Za-z0-9\u0C00-\u0C7F])(?:pages?|pp\.?|పేజీలు|పేజీ|పే\.?)\s*\d+(?:\s*[-–—]\s*\d+)?(?![A-Za-z0-9\u0C00-\u0C7F])/gi,
      ' ',
    )
    .replace(
      /(?<![A-Za-z0-9\u0C00-\u0C7F])p\.\s*\d+(?:\s*[-–—]\s*\d+)?(?![A-Za-z0-9\u0C00-\u0C7F])/gi,
      ' ',
    );

  // 6. Strip AP SCERT outcome codes & Roman sub-part tags.
  out = out
    .replace(/\(\s*(?:CG|LO)\s*-?\s*\d+(?:\.\d+)*\s*\)/gi, ' ')
    .replace(
      /\(\s*(?:X|IX|VIII|VII|VI|V|IV|III|II|I)(?:\s*(?:&|,|and|–|-)\s*(?:X|IX|VIII|VII|VI|V|IV|III|II|I))*\s*\)/g,
      ' ',
    );

  // 7. Strip worksheet / check point / exercise / activity code prefixes while keeping topic text.
  out = out
    .replace(/^\s*Worksheet\s+\d+(?:\.\d+)*\s*(?:[:.\-–—·•|]\s*)?/i, '')
    .replace(/^\s*సాధనపత్రం\s*[-–—]?\s*\d+(?:\.\d+)*\s*(?:[:.\-–—·•|]\s*)?/, '')
    .replace(/^\s*Check\s*Point\s*(?:[-–—]\s*)?\d+(?:\.\d+)*\s*(?:[:.\-–—·•|]\s*)?/i, '')
    .replace(/^\s*Ex\s*[-–—]?\s*\d+\s*(?:Q\s*\.?\s*\d+)?\s*(?:[:.\-–—·•|]\s*)?/i, '')
    .replace(/^\s*Q\s*\d+\s*[:.)\-–—]\s*/i, '')
    .replace(/\s*&\s*Activity\s+\d+\b/gi, ' ')
    .replace(/^\s*Activity\s+\d+\s*[:.\-–—]\s*/i, '')
    .replace(/\bActivity\s+\d+\s*:\s*/gi, ' ');

  // 8. Fill-in-the-blank underscores & ellipses.
  out = out
    .replace(/_{2,}/g, isTe ? ' ఖాళీ ' : ' blank ')
    .replace(/…|\.{3,}/g, ', ');

  // 9. Turn visual separators & spaced title dashes into natural pauses.
  out = out
    .replace(/\s*[/|·•→←↔⇒]\s*/g, ', ')
    .replace(/\s+[–—]\s+/g, ', ');

  // 10. Turn " & " into natural conjunction.
  out = out.replace(/\s+&\s+/g, isTe ? ' మరియు ' : ' and ');

  // 11. Verbalize math symbols in BOTH languages (U+2212 minus ONLY — never en-dash '–').
  out = out
    .replace(/\+/g, isTe ? ' ప్లస్ ' : ' plus ')
    .replace(/\u2212/g, isTe ? ' మైనస్ ' : ' minus ')
    .replace(/×/g, isTe ? ' ఇంటూ ' : ' times ')
    .replace(/÷/g, isTe ? ' భాగించు ' : ' divided by ')
    .replace(/=/g, isTe ? ' సమానం ' : ' equals ');

  // 12. Clean empty brackets, duplicate punctuation, spacing, and stray leading/trailing separators.
  out = out
    .replace(/\(\s*\)|\[\s*\]/g, ' ')
    .replace(/[^\S\r\n]+([,.!?;:])/g, '$1')
    .replace(/,\s*([.!?])/g, '$1')
    .replace(/([.!?])\s*,/g, '$1 ')
    .replace(/([,;:])(?:\s*[,;:])+/g, '$1')
    .replace(/\.{2,}/g, '.')
    .replace(/[^\S\r\n]+/g, ' ')
    .replace(/^[\s,;:–—\-·•|/]+|[\s,;–—\-·•|/]+$/g, '')
    .trim();

  return out;
}

function attachGlobalLifecycleListeners(): void {
  if (listenersAttached || typeof window === 'undefined') return;
  listenersAttached = true;

  if ('speechSynthesis' in window) {
    // Pre-warm voices on Android Chrome so the first tap finds Telugu voices reliably.
    window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0 && getAvailableVoices('te-IN').length > 0) {
        voiceWarned = false;
      }
      notifyVoicesChanged();
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (snapshot.status !== 'idle') stopSpeech();
    } else if ('speechSynthesis' in window) {
      // Re-check installed voices when returning from device Settings.
      refreshVoicesAndCheck();
    }
  });
  window.addEventListener('focus', () => {
    if ('speechSynthesis' in window) {
      refreshVoicesAndCheck();
    }
  });
  window.addEventListener('pagehide', () => stopSpeech());
  window.addEventListener('beforeunload', () => stopSpeech());
}

/**
 * Splits longer passages into short sentence chunks so Android Chrome never drops
 * long utterances after ~15s and Pause / Resume / Replay respond cleanly.
 */
function splitIntoChunks(rawText: string, lang: 'te-IN' | 'en-IN' = currentLang): string[] {
  const speechReady = normalizeSpeechText(rawText, lang);
  const normalized = speechReady.replace(/[^\S\r\n]+/g, ' ').trim();
  if (!normalized) return [];

  const parts = normalized
    .split(/(?<=[.!?।])\s+|\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const result: string[] = [];
  for (const part of parts) {
    if (part.length <= 150) {
      result.push(part);
      continue;
    }
    // Further split very long sentences on commas/semicolons so each utterance stays responsive.
    const subParts = part.split(/(?<=[,;:])\s+/);
    let buffer = '';
    for (const sub of subParts) {
      if (buffer && buffer.length + sub.length + 1 > 150) {
        result.push(buffer.trim());
        buffer = sub;
      } else {
        buffer = buffer ? `${buffer} ${sub}` : sub;
      }
    }
    if (buffer.trim()) result.push(buffer.trim());
  }

  return result.length > 0 ? result : [normalized];
}

function speakChunkAt(index: number, activeSession: number): void {
  if (activeSession !== sessionId) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    stopSpeech();
    return;
  }

  if (index >= chunks.length) {
    // Finished reading cleanly.
    clearPauseTimer();
    chunks = [];
    chunkToItem = [];
    currentChunk = 0;
    setSnapshot({...IDLE_SNAPSHOT, rate: currentRate});
    return;
  }

  const cleanedChunk = normalizeSpeechText(chunks[index], currentLang);
  if (!cleanedChunk) {
    speakChunkAt(index + 1, activeSession);
    return;
  }

  const synth = window.speechSynthesis;
  const match = getBestVoice(currentLang);
  currentChunk = index;

  setSnapshot({
    status: 'playing',
    sourceId: currentSourceId,
    text: currentText,
    lang: currentLang,
    chunkIndex: index,
    chunkCount: chunks.length,
    itemIndex: index < chunkToItem.length ? chunkToItem[index] : index,
    rate: currentRate,
  });

  try {
    const utter = new SpeechSynthesisUtterance(cleanedChunk);
    utter.lang = match ? match.lang : currentLang;
    if (match) utter.voice = match;
    utter.rate = getTtsRateFor(currentRate);
    utter.pitch = 1;

    utter.onend = () => {
      if (activeSession !== sessionId) return;
      if (snapshot.status === 'paused') return;
      if (index + 1 >= chunks.length) {
        speakChunkAt(index + 1, activeSession);
        return;
      }
      // Leave a calm breath pause between lines/sentences for rhymes, padyalu, and young readers.
      clearPauseTimer();
      pauseKeepAliveTimer = window.setTimeout(() => {
        pauseKeepAliveTimer = null;
        if (activeSession !== sessionId || snapshot.status === 'paused') return;
        speakChunkAt(index + 1, activeSession);
      }, CHUNK_GAP_MS);
    };

    utter.onerror = (event) => {
      if (activeSession !== sessionId) return;
      if (event.error === 'canceled' || event.error === 'interrupted') return;
      // Skip a problematic chunk gracefully or end if last.
      if (index + 1 < chunks.length) {
        speakChunkAt(index + 1, activeSession);
      } else {
        stopSpeech();
      }
    };

    synth.speak(utter);
  } catch {
    playChime('tap');
    stopSpeech();
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playChime(type: 'tap' | 'success' | 'retry' | 'star' = 'tap'): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const playNote = (
    freq: number,
    start: number,
    duration: number,
    gainVal: number,
    wave: OscillatorType
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainVal, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  };

  if (type === 'tap') {
    playNote(520, now, 0.08, 0.05, 'sine');
  } else if (type === 'success') {
    playNote(523.25, now, 0.14, 0.08, 'triangle');
    playNote(659.25, now + 0.08, 0.16, 0.08, 'triangle');
    playNote(783.99, now + 0.16, 0.24, 0.09, 'triangle');
  } else if (type === 'star') {
    playNote(587.33, now, 0.12, 0.08, 'triangle');
    playNote(739.99, now + 0.07, 0.14, 0.08, 'triangle');
    playNote(880, now + 0.14, 0.16, 0.08, 'triangle');
    playNote(1174.66, now + 0.22, 0.3, 0.09, 'sine');
  } else if (type === 'retry') {
    playNote(280, now, 0.14, 0.06, 'sine');
    playNote(230, now + 0.1, 0.18, 0.06, 'sine');
  }
}

export function stopSpeech(): void {
  sessionId += 1;
  clearPauseTimer();
  chunks = [];
  chunkToItem = [];
  currentChunk = 0;
  disposeActiveAudio();

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore browser quirks
    }
  }

  if (snapshot.status !== 'idle') {
    setSnapshot({...IDLE_SNAPSHOT, rate: currentRate});
  }
}

export function pauseSpeech(): void {
  if (snapshot.status !== 'playing') return;

  if (activeAudio) {
    try {
      activeAudio.pause();
    } catch {
      // Ignore
    }
    setSnapshot({
      ...snapshot,
      status: 'paused',
      rate: currentRate,
    });
    return;
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  // Bump session and cancel active utterance so Pause works identically on Android Chrome & desktop.
  // Resume will cleanly restart from currentChunk.
  sessionId += 1;
  clearPauseTimer();
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
  setSnapshot({
    ...snapshot,
    status: 'paused',
    chunkIndex: currentChunk,
    itemIndex: currentChunk < chunkToItem.length ? chunkToItem[currentChunk] : currentChunk,
    rate: currentRate,
  });
}

export function resumeSpeech(): void {
  if (snapshot.status !== 'paused') return;

  if (activeAudio) {
    const el = activeAudio;
    const activeSession = sessionId;
    applyAudioPlaybackRate(el, currentRate);
    setSnapshot({
      ...snapshot,
      status: 'playing',
      rate: currentRate,
    });
    el.play().catch(() => {
      if (activeSession !== sessionId) return;
      disposeActiveAudio();
      startSpeechSynthesis(currentText, currentLang, currentSourceId, activeFallback);
    });
    return;
  }

  if (chunks.length === 0) return;
  sessionId += 1;
  const activeSession = sessionId;
  speakChunkAt(currentChunk, activeSession);
}

export function replaySpeech(): void {
  if (!currentText || snapshot.status === 'idle') return;

  if (activeAudio && activeAudioSrc) {
    try {
      activeAudio.currentTime = 0;
      applyAudioPlaybackRate(activeAudio, currentRate);
      activeAudio.play().catch(() => {
        disposeActiveAudio();
        startSpeechSynthesis(currentText, currentLang, currentSourceId, activeFallback);
      });
      setSnapshot({
        ...snapshot,
        status: 'playing',
        rate: currentRate,
      });
      return;
    } catch {
      disposeActiveAudio();
    }
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  sessionId += 1;
  clearPauseTimer();
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
  if (chunks.length === 0) {
    chunks = splitIntoChunks(currentText, currentLang);
  }
  currentChunk = 0;
  speakChunkAt(0, sessionId);
}

function startSpeechSynthesis(
  clean: string,
  lang: 'te-IN' | 'en-IN',
  sourceId: string | null,
  onFallback?: (message: string) => void,
  items?: string[]
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    playChime('tap');
    if (onFallback) {
      onFallback('ఈ పరికరంలో వాయిస్ సదుపాయం అందుబాటులో లేదు.');
    }
    if (snapshot.status !== 'idle') {
      setSnapshot({...IDLE_SNAPSHOT, rate: currentRate});
    }
    return;
  }

  const synth = window.speechSynthesis;
  const match = getBestVoice(lang);
  if (!match && lang.startsWith('te')) {
    playChime('tap');
    if (!voiceWarned && onFallback) {
      voiceWarned = true;
      onFallback(
        'తెలుగు వాయిస్ కోసం: ఫోన్ సెట్టింగ్స్ → Text-to-speech లో Telugu ప్యాక్ డౌన్‌లోడ్ చేయండి.'
      );
    }
    if (snapshot.status !== 'idle') {
      setSnapshot({...IDLE_SNAPSHOT, rate: currentRate});
    }
    return;
  }

  sessionId += 1;
  const activeSession = sessionId;
  clearPauseTimer();
  try {
    synth.cancel();
  } catch {
    // Ignore
  }

  currentText = clean;
  currentLang = lang;
  currentSourceId = sourceId;
  activeFallback = onFallback;

  if (items && items.length > 0) {
    const nextChunks: string[] = [];
    const nextMap: number[] = [];
    for (let i = 0; i < items.length; i += 1) {
      const subChunks = splitIntoChunks(items[i], lang);
      for (const sc of subChunks) {
        if (normalizeSpeechText(sc, lang)) {
          nextChunks.push(sc);
          nextMap.push(i);
        }
      }
    }
    chunks = nextChunks;
    chunkToItem = nextMap;
  } else {
    chunks = splitIntoChunks(clean, lang);
    chunkToItem = chunks.map((_, idx) => idx);
  }

  currentChunk = 0;
  if (chunks.length === 0) {
    setSnapshot({...IDLE_SNAPSHOT, rate: currentRate});
    return;
  }

  speakChunkAt(0, activeSession);
}

function startAudioFile(
  audioSrc: string,
  clean: string,
  lang: 'te-IN' | 'en-IN',
  sourceId: string | null,
  onFallback?: (message: string) => void,
  objectUrl?: string
): void {
  sessionId += 1;
  const activeSession = sessionId;
  clearPauseTimer();
  disposeActiveAudio();
  activeAudioObjectUrl = objectUrl ?? null;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }

  currentText = clean;
  currentLang = lang;
  currentSourceId = sourceId;
  activeFallback = onFallback;
  chunks = [];
  currentChunk = 0;

  try {
    const audio = new Audio(audioSrc);
    audio.preload = 'auto';
    applyAudioPlaybackRate(audio, currentRate);
    activeAudio = audio;
    activeAudioSrc = audioSrc;

    let fellBack = false;
    const fallbackToTts = () => {
      if (fellBack || activeSession !== sessionId) return;
      fellBack = true;
      disposeActiveAudio();
      startSpeechSynthesis(clean, lang, sourceId, onFallback);
    };

    audio.onended = () => {
      if (activeSession !== sessionId) return;
      disposeActiveAudio();
      setSnapshot({...IDLE_SNAPSHOT, rate: currentRate});
    };

    audio.onerror = () => {
      fallbackToTts();
    };

    setSnapshot({
      status: 'playing',
      sourceId,
      text: clean,
      lang,
      chunkIndex: 0,
      chunkCount: 1,
      itemIndex: 0,
      rate: currentRate,
    });

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err) => {
        if (activeSession !== sessionId) return;
        // AbortError happens if user quickly paused/navigated away — ignore it.
        if ((err as DOMException)?.name === 'AbortError') return;
        fallbackToTts();
      });
    }
  } catch {
    disposeActiveAudio();
    startSpeechSynthesis(clean, lang, sourceId, onFallback);
  }
}

export function speakText(
  text: string,
  lang: 'te-IN' | 'en-IN' = 'te-IN',
  onFallback?: (message: string) => void,
  options?: SpeakOptions
): void {
  attachGlobalLifecycleListeners();
  if (muted) {
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('dmb-sound-muted'));
    return;
  }
  const clean = text.trim();
  if (!clean) return;

  const sourceId = options?.sourceId ?? null;

  // Universal audio control across every page:
  // 1st tap -> Play, 2nd tap -> Pause, 3rd tap -> Resume/Repeat (and Stop happens on page exit).
  const isSameActive =
    snapshot.status !== 'idle' && isSpeechActiveFor(snapshot, sourceId ?? '', clean, lang);

  if (options?.toggle !== false && isSameActive) {
    if (snapshot.status === 'playing') {
      pauseSpeech();
      return;
    }
    if (snapshot.status === 'paused') {
      resumeSpeech();
      return;
    }
  }

  // Allow short praise cues to skip interrupting an active reading session.
  if (options?.interrupt === false && snapshot.status !== 'idle') {
    return;
  }

  if (options?.audioSrc) {
    startAudioFile(options.audioSrc, clean, lang, sourceId, onFallback);
    return;
  }

  disposeActiveAudio();
  startSpeechSynthesis(clean, lang, sourceId, onFallback, options?.items);
}

export function splitTeluguGraphemes(word: string): string[] {
  if (!word) return [];
  const clean = word.trim();
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const seg = new Intl.Segmenter('te', {granularity: 'grapheme'});
    return [...seg.segment(clean)].map((part) => part.segment);
  }
  return Array.from(clean);
}

attachGlobalLifecycleListeners();
