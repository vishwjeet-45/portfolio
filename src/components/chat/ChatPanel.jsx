import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, Mail, Mic, Phone, Maximize2, Minimize2, RotateCcw, Square, Volume2, VolumeX, X } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa6';
import { useContent } from '../../context/ContentContext';
import { buildFacts, DEFAULT_SUGGESTIONS, localAnswer } from '../../chatbot/knowledge';
import { canListen, canSpeak, listen, speak, stopSpeaking } from '../../chatbot/speech';
import RichText from '../../chatbot/RichText';
import { whatsappLink } from '../ui';
import { track } from '../../track';

// The chat window. Asks /api/chat (AI model, streamed). When no AI is
// available it answers from the site data itself (localAnswer) and offers
// WhatsApp / call / email. Conversation is kept for the browser session.
const STORE_KEY = 'chat:messages:v1';
const VOICE_KEY = 'chat:read-aloud';
let nextId = Date.now();
const uid = () => ++nextId;

const store = {
  load() {
    try {
      return JSON.parse(sessionStorage.getItem(STORE_KEY)) || [];
    } catch {
      return [];
    }
  },
  save(msgs) {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify(msgs.filter((m) => !m.streaming).slice(-40)));
    } catch {
      // private mode / full
    }
  },
};

function ContactRow({ hero, label }) {
  const wa = whatsappLink(hero, 'Hi Vishwjeet, I was chatting with the assistant on your portfolio and have a question.');
  const phone = String(hero.phone || '').replace(/[^\d+]/g, '');
  const btn = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12.5px] font-bold transition-colors';
  return (
    <div className="mt-3">
      {label && <p className="text-[11.5px] font-mono uppercase tracking-wider text-text-dim mb-2">{label}</p>}
      <div className="flex flex-wrap gap-2">
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" className={`${btn} bg-[#25D366] text-white hover:bg-[#1ebe5b]`}>
            <FaWhatsapp size={15} aria-hidden="true" /> WhatsApp
          </a>
        )}
        {phone && (
          <a href={`tel:${phone}`} className={`${btn} bg-white/5 border border-line text-text hover:border-teal`}>
            <Phone size={14} aria-hidden="true" /> Call
          </a>
        )}
        {hero.email && (
          <a href={`mailto:${hero.email}`} className={`${btn} bg-white/5 border border-line text-text hover:border-teal`}>
            <Mail size={14} aria-hidden="true" /> Email
          </a>
        )}
      </div>
    </div>
  );
}

function Avatar({ size = 36 }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className="shrink-0 rounded-full flex items-center justify-center text-white font-extrabold text-[13px] bg-[linear-gradient(135deg,#3B82F6,#8B5CF6)]"
    >
      VK
    </span>
  );
}

export default function ChatPanel({ open, side = 'left', onClose }) {
  const { content } = useContent();
  const cfg = content.chatbot || {};
  const hero = content.hero || {};
  const facts = useMemo(() => buildFacts(content), [content]);
  const suggestions = (cfg.suggestions || []).filter(Boolean).length ? cfg.suggestions.filter(Boolean) : DEFAULT_SUGGESTIONS;

  const [messages, setMessages] = useState(store.load);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [speakingId, setSpeakingId] = useState(null);
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState('');
  const [readAloud, setReadAloud] = useState(() => {
    try {
      const v = localStorage.getItem(VOICE_KEY);
      return v == null ? Boolean(cfg.readAloud) : v === '1';
    } catch {
      return Boolean(cfg.readAloud);
    }
  });

  // Compact window by default; the header button maximizes it (full screen
  // on phones, almost full window on larger screens) and back.
  const [max, setMax] = useState(false);
  const abortRef = useRef(null);
  const stopMicRef = useRef(null);
  const heardRef = useRef('');
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const panelRef = useRef(null);
  const mic = canListen();
  const voice = canSpeak();

  useEffect(() => store.save(messages), [messages]);

  // Keep the newest message in view.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  // Open: focus the input (not on phones: the keyboard would cover the
  // answer). Escape restores a maximized window, then closes it.
  useEffect(() => {
    if (!open) return;
    if (window.innerWidth >= 640) setTimeout(() => inputRef.current?.focus(), 50);
    const onKey = (e) => e.key === 'Escape' && (max ? setMax(false) : onClose());
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, max]);

  // Maximized on a phone: the page behind it shouldn't scroll.
  useEffect(() => {
    if (!open || !max || window.innerWidth >= 640) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open, max]);

  // Closing the window stops voice and the mic.
  useEffect(() => {
    if (open) return;
    setMax(false);
    stopSpeaking();
    setSpeakingId(null);
    stopMicRef.current?.();
  }, [open]);
  useEffect(() => () => (stopSpeaking(), abortRef.current?.abort(), stopMicRef.current?.()), []);

  const update = (id, patch) => setMessages((list) => list.map((m) => (m.id === id ? { ...m, ...(typeof patch === 'function' ? patch(m) : patch) } : m)));

  function say(id, text) {
    if (!voice) return;
    setSpeakingId(id);
    speak(text, { onEnd: () => setSpeakingId((cur) => (cur === id ? null : cur)) });
  }
  function stopAll() {
    abortRef.current?.abort();
    stopSpeaking();
    setSpeakingId(null);
  }

  function offline(id, question, reason) {
    const answer = localAnswer(question, facts);
    const note = reason === 'ai-off' ? '' : cfg.offlineNote;
    const text = answer || cfg.unknownAnswer || "I don't have that detail. Ask Vishwjeet directly:";
    update(id, { content: text, streaming: false, offline: true, note: answer ? note : '', contact: true });
    track('chat-offline');
    return text;
  }

  async function send(raw, { spoken = false } = {}) {
    const question = String(raw || '').trim().slice(0, 600);
    if (!question || busy) return;
    stopAll();
    setInput('');
    setNotice('');
    const userMsg = { id: uid(), role: 'user', content: question };
    const botId = uid();
    const history = [...messages.filter((m) => !m.streaming && m.content), userMsg].slice(-10).map((m) => ({ role: m.role, content: m.content }));
    setMessages((list) => [...list, userMsg, { id: botId, role: 'assistant', content: '', streaming: true }]);
    setBusy(true);
    track('chat-question');

    const controller = new AbortController();
    abortRef.current = controller;
    let text = '';
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
        signal: controller.signal,
      });
      const type = res.headers.get('content-type') || '';
      if (!res.ok || !type.startsWith('text/plain') || !res.body) {
        const data = await res.json().catch(() => ({}));
        text = offline(botId, question, data.reason);
      } else {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          text += decoder.decode(value, { stream: true });
          update(botId, { content: text });
        }
        if (!text.trim()) text = offline(botId, question, 'empty-reply');
        else update(botId, { streaming: false });
      }
    } catch (err) {
      if (err?.name === 'AbortError') {
        update(botId, (m) => ({ streaming: false, content: m.content || 'Stopped.' }));
        text = '';
      } else {
        text = offline(botId, question, 'network');
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
    if (text && (readAloud || spoken)) say(botId, text);
  }

  function toggleMic() {
    if (listening) {
      stopMicRef.current?.();
      return;
    }
    stopAll();
    setNotice('');
    heardRef.current = '';
    setListening(true);
    stopMicRef.current = listen({
      onText: (t) => {
        heardRef.current = t;
        setInput(t);
      },
      onError: (e) => {
        if (e === 'not-allowed' || e === 'service-not-allowed') setNotice('Microphone access is blocked. Allow it in your browser settings, or type your question.');
        else if (e === 'no-speech') setNotice("Didn't catch that. Tap the mic and try again.");
        else if (e !== 'aborted') setNotice('The mic is not available right now. Please type your question.');
      },
      onEnd: () => {
        setListening(false);
        stopMicRef.current = null;
        const heard = heardRef.current.trim();
        heardRef.current = '';
        if (heard) send(heard, { spoken: true });
      },
    });
  }

  function toggleReadAloud() {
    const next = !readAloud;
    setReadAloud(next);
    try {
      localStorage.setItem(VOICE_KEY, next ? '1' : '0');
    } catch {
      // ignore
    }
    if (!next) stopAll();
  }

  function newChat() {
    stopAll();
    setMessages([]);
    setNotice('');
  }

  const showSuggestions = !messages.some((m) => m.role === 'user');
  const lastBot = [...messages].reverse().find((m) => m.role === 'assistant');
  const canStop = busy || speakingId != null;

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="false"
      aria-label={cfg.title || 'Chat assistant'}
      className={`chat-panel fixed z-[60] ${
        max
          ? 'inset-0 sm:inset-6 sm:rounded-2xl sm:border'
          : `inset-x-3 bottom-3 h-[min(540px,calc(100dvh-96px))] rounded-2xl border sm:inset-x-auto sm:bottom-6 sm:w-[390px] sm:h-[min(600px,calc(100dvh-48px))] ${side === 'left' ? 'sm:left-6' : 'sm:right-6'}`
      } ${open ? 'flex' : 'hidden'} flex-col bg-bg border-[rgba(120,150,255,0.22)] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)] overflow-hidden`}
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-line bg-bg-raised">
        <Avatar />
        <div className="min-w-0 flex-1">
          <p className="font-extrabold text-[15px] text-text truncate">{cfg.title || 'AI assistant'}</p>
          <p className="text-[12px] text-text-dim truncate flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#25D366]" aria-hidden="true" />
            {cfg.subtitle || 'Online'}
          </p>
        </div>
        {voice && (
          <button
            type="button"
            onClick={toggleReadAloud}
            aria-pressed={readAloud}
            title={readAloud ? 'Reading replies aloud (tap to turn off)' : 'Read replies aloud'}
            aria-label={readAloud ? 'Turn off reading replies aloud' : 'Read replies aloud'}
            className={`p-2 rounded-full transition-colors ${readAloud ? 'text-teal bg-teal/10' : 'text-text-dim hover:text-text hover:bg-white/5'}`}
          >
            {readAloud ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
        )}
        {messages.length > 0 && (
          <button type="button" onClick={newChat} title="New chat" aria-label="Start a new chat" className="p-2 rounded-full text-text-dim hover:text-text hover:bg-white/5">
            <RotateCcw size={17} />
          </button>
        )}
        <button
          type="button"
          onClick={() => setMax((m) => !m)}
          title={max ? 'Restore size' : 'Maximize'}
          aria-label={max ? 'Restore chat window size' : 'Maximize chat window'}
          aria-pressed={max}
          className="p-2 rounded-full text-text-dim hover:text-text hover:bg-white/5"
        >
          {max ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
        </button>
        <button type="button" onClick={onClose} title="Minimize" aria-label="Minimize chat" className="p-2 rounded-full text-text-dim hover:text-text hover:bg-white/5">
          <X size={19} />
        </button>
      </div>

      {/* Messages */}
      <div ref={listRef} className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 space-y-4" aria-live="polite">
        <div className="flex gap-2.5">
          <Avatar size={28} />
          <div className="chat-bubble-bot">
            <p>{cfg.welcome}</p>
          </div>
        </div>

        {showSuggestions && (
          <div className="flex flex-wrap gap-2 pl-[38px]">
            {suggestions.map((s) => (
              <button key={s} type="button" onClick={() => send(s)} className="text-left px-3 py-1.5 rounded-full text-[13px] text-text-body border border-[rgba(120,150,255,0.28)] bg-white/[0.03] hover:border-teal hover:text-text transition-colors">
                {s}
              </button>
            ))}
          </div>
        )}

        {messages.map((m) =>
          m.role === 'user' ? (
            <div key={m.id} className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-br-md px-3.5 py-2.5 text-[14px] leading-relaxed text-white bg-[linear-gradient(135deg,#3B82F6,#6366F1)] whitespace-pre-wrap break-words">{m.content}</div>
            </div>
          ) : (
            <div key={m.id} className="flex gap-2.5">
              <Avatar size={28} />
              <div className="min-w-0 flex-1">
                {m.note && <p className="text-[11.5px] text-text-dim italic mb-1.5">{m.note}</p>}
                <div className="chat-bubble-bot">
                  {m.content ? (
                    <RichText text={m.content} onNavigate={() => window.innerWidth < 640 && onClose()} />
                  ) : (
                    <span className="chat-typing" aria-label="Typing">
                      <i />
                      <i />
                      <i />
                    </span>
                  )}
                  {m.contact && <ContactRow hero={hero} label={cfg.contactPrompt} />}
                </div>
                {!m.streaming && m.content && voice && (
                  <button
                    type="button"
                    onClick={() => (speakingId === m.id ? stopAll() : say(m.id, m.content))}
                    className="mt-1 ml-1 inline-flex items-center gap-1 text-[11.5px] text-text-dim hover:text-teal"
                  >
                    {speakingId === m.id ? <Square size={11} /> : <Volume2 size={12} />} {speakingId === m.id ? 'Stop' : 'Listen'}
                  </button>
                )}
              </div>
            </div>
          )
        )}
        {lastBot && !lastBot.contact && !busy && messages.length >= 6 && (
          <div className="pl-[38px]">
            <ContactRow hero={hero} label={cfg.contactPrompt} />
          </div>
        )}
      </div>

      {/* Composer */}
      <div className="border-t border-line bg-bg-raised px-3 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
        {notice && <p className="text-[12px] text-amber mb-2 px-1">{notice}</p>}
        {listening && <p className="text-[12px] text-teal mb-2 px-1">Listening… speak now, tap the mic to stop.</p>}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-end gap-2"
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            rows={1}
            maxLength={600}
            placeholder={listening ? 'Listening…' : 'Ask about Vishwjeet…'}
            aria-label="Your question"
            className="flex-1 resize-none max-h-28 min-h-[44px] px-3.5 py-2.5 rounded-xl bg-bg border border-line text-[15px] text-text placeholder:text-text-dim outline-none focus:border-teal"
          />
          {mic && (
            <button
              type="button"
              onClick={toggleMic}
              aria-pressed={listening}
              aria-label={listening ? 'Stop listening' : 'Ask with your voice'}
              title={listening ? 'Stop listening' : 'Ask with your voice'}
              className={`shrink-0 w-11 h-11 rounded-xl flex items-center justify-center border transition-colors ${listening ? 'chat-mic-on bg-red-500 border-red-500 text-white' : 'border-line text-text-dim hover:text-text hover:border-teal'}`}
            >
              <Mic size={19} />
            </button>
          )}
          {canStop ? (
            <button type="button" onClick={stopAll} aria-label="Stop" title="Stop" className="shrink-0 w-11 h-11 rounded-xl flex items-center justify-center bg-white/10 text-text hover:bg-white/15">
              <Square size={16} fill="currentColor" />
            </button>
          ) : (
            <button type="submit" disabled={!input.trim()} aria-label="Send" title="Send" className="shrink-0 w-11 h-11 rounded-xl flex items-center justify-center text-white bg-[linear-gradient(135deg,#3B82F6,#8B5CF6)] disabled:opacity-40">
              <ArrowUp size={19} />
            </button>
          )}
        </form>
        <p className="mt-2 text-center text-[10.5px] text-text-dim">AI answers can be wrong. Confirm important details with Vishwjeet.</p>
      </div>
    </div>
  );
}
