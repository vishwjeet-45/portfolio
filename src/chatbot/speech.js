// Browser voice for the chatbot, free and on-device:
//  - speak(): reads a reply aloud (speechSynthesis).
//  - listen(): mic → text (SpeechRecognition). Chrome, Edge, Safari and
//    Android Chrome have it; Firefox doesn't, so the mic button is hidden there.

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
const Recognition = () => (typeof window === 'undefined' ? null : window.SpeechRecognition || window.webkitSpeechRecognition || null);
export const canListen = () => Boolean(Recognition());

// Markdown-lite reply → plain sentences worth hearing.
function toSpeech(text) {
  return String(text || '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\*\*/g, '')
    .replace(/^\s*-\s+/gm, '')
    .replace(/[·|]/g, ', ')
    .replace(/\s+\n/g, '\n')
    .trim();
}

function pickVoice(lang) {
  const voices = window.speechSynthesis.getVoices();
  const base = lang.split('-')[0];
  return (
    voices.find((v) => v.lang === lang && /google|natural|neural/i.test(v.name)) ||
    voices.find((v) => v.lang === lang) ||
    voices.find((v) => v.lang?.startsWith(base) && /google|natural|neural/i.test(v.name)) ||
    voices.find((v) => v.lang?.startsWith(base)) ||
    null
  );
}

// Long text is cut into sentences: Chrome stops a single utterance after ~15s.
export function speak(text, { onEnd } = {}) {
  if (!canSpeak()) return onEnd?.();
  const synth = window.speechSynthesis;
  synth.cancel();
  const clean = toSpeech(text);
  if (!clean) return onEnd?.();
  const lang = /[\u0900-\u097f]/.test(clean) ? 'hi-IN' : 'en-IN';
  const voice = pickVoice(lang);
  const parts = clean.match(/[^.!?\n।]+[.!?।]?/g)?.map((s) => s.trim()).filter(Boolean) || [clean];
  parts.forEach((part, i) => {
    const u = new SpeechSynthesisUtterance(part);
    u.lang = voice?.lang || lang;
    if (voice) u.voice = voice;
    u.rate = 1;
    if (i === parts.length - 1) {
      u.onend = () => onEnd?.();
      u.onerror = () => onEnd?.();
    }
    synth.speak(u);
  });
}

export function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel();
}

// Starts the mic. onText(text, final) gets live results. Returns stop().
export function listen({ onText, onEnd, onError, lang = 'en-IN' }) {
  const R = Recognition();
  if (!R) {
    onError?.('unsupported');
    return () => {};
  }
  const rec = new R();
  rec.lang = lang;
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 1;
  rec.onresult = (e) => {
    let text = '';
    let final = false;
    for (let i = 0; i < e.results.length; i++) {
      text += e.results[i][0].transcript;
      if (e.results[i].isFinal) final = true;
    }
    onText?.(text.trim(), final);
  };
  rec.onerror = (e) => onError?.(e.error || 'error');
  rec.onend = () => onEnd?.();
  try {
    rec.start();
  } catch {
    onError?.('busy');
  }
  return () => {
    try {
      rec.stop();
    } catch {
      // already stopped
    }
  };
}
