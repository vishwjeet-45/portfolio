import { lazy, Suspense, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Sparkles, X } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { track } from '../track';
import useFloatingDrag from '../hooks/useFloatingDrag';

// Floating "Ask about Vishwjeet" chatbot on every public page. Bottom-left by
// default (WhatsApp is bottom-right); visitors can drag it along either side.
// Settings: Admin → Chatbot (content.chatbot).
// The panel (and the answer engine) is a separate chunk, loaded on first use.
const loadPanel = () => import('./chat/ChatPanel');
const ChatPanel = lazy(loadPanel);

const TEASER_KEY = 'chat:teaser-dismissed';
const OPENED_KEY = 'chat:opened';
const session = {
  get: (k) => {
    try {
      return sessionStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k) => {
    try {
      sessionStorage.setItem(k, '1');
    } catch {
      // private mode
    }
  },
};

export default function ChatWidget() {
  const { content } = useContent();
  const { pathname } = useLocation();
  const cfg = content.chatbot || {};
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [loaded, setLoaded] = useState(false); // keep the panel mounted once opened
  const drag = useFloatingDrag('fab:chat', 'left');

  const hidden = pathname.startsWith('/admin') || cfg.enabled === false;

  useEffect(() => setMounted(true), []);

  // Teaser bubble (or auto-open on large screens) a few seconds after landing.
  useEffect(() => {
    if (!mounted || hidden || session.get(TEASER_KEY) || session.get(OPENED_KEY)) return;
    const delay = Math.max(1, Number(cfg.teaserDelay) || 4) * 1000;
    const t = setTimeout(() => {
      if (cfg.autoOpen && window.innerWidth >= 1024) openChat();
      else if (cfg.showTeaser !== false && cfg.teaser) {
        setTeaser(true);
        loadPanel(); // warm up, so opening is instant
      }
    }, delay);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, hidden, cfg.autoOpen, cfg.showTeaser, cfg.teaser, cfg.teaserDelay]);

  function openChat() {
    setTeaser(false);
    setLoaded(true);
    setOpen(true);
    session.set(OPENED_KEY);
    track('chat-open');
  }
  function dismissTeaser() {
    setTeaser(false);
    session.set(TEASER_KEY);
  }

  if (!mounted || hidden) return null;

  // The greeting bubble sits above the launcher (below it when the launcher
  // was moved to the top of the screen), on the launcher's side.
  let teaserStyle;
  const r = drag.ref.current?.getBoundingClientRect();
  if (r && r.width) {
    teaserStyle = drag.side === 'left' ? { left: r.left, right: 'auto' } : { right: window.innerWidth - r.right, left: 'auto' };
    if (drag.nearTop) Object.assign(teaserStyle, { top: r.bottom + 12, bottom: 'auto' });
    else Object.assign(teaserStyle, { bottom: window.innerHeight - r.top + 12, top: 'auto' });
  }

  return (
    <>
      <button
          type="button"
          {...drag.props}
          aria-hidden={open || undefined}
          tabIndex={open ? -1 : undefined}
          onClick={openChat}
          onMouseEnter={loadPanel}
          onFocus={loadPanel}
          aria-label={cfg.launcherLabel || 'Open chat assistant'}
          title={`${cfg.launcherLabel || 'Open chat assistant'} (drag to move)`}
          className={`chat-launcher fixed z-40 left-4 bottom-4 sm:left-6 sm:bottom-6 w-14 h-14 rounded-full flex items-center justify-center text-white shadow-[0_12px_32px_-8px_rgba(59,130,246,0.8)] bg-[linear-gradient(135deg,#3B82F6,#8B5CF6)] hover:brightness-110 active:scale-95 transition-[filter,transform] select-none ${open ? 'invisible pointer-events-none' : ''}`}
        >
          <Sparkles size={26} aria-hidden="true" />
        </button>

      {teaser && !open && !drag.dragging && (
        <div
          role="status"
          style={teaserStyle}
          className={`chat-teaser fixed z-40 left-4 bottom-[84px] sm:left-6 sm:bottom-[96px] w-[min(300px,calc(100vw-32px))] rounded-2xl ${drag.side === 'left' ? 'rounded-bl-md' : 'rounded-br-md'} bg-bg-raised border border-[rgba(120,150,255,0.25)] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)] p-4 pr-9`}
        >
          <button type="button" onClick={dismissTeaser} aria-label="Dismiss" className="absolute top-2 right-2 p-1.5 rounded-full text-text-dim hover:text-text hover:bg-white/5">
            <X size={15} />
          </button>
          <p className="text-[14px] leading-snug text-text-body">{cfg.teaser}</p>
          <button type="button" onClick={openChat} className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-bold text-teal hover:text-text">
            <Sparkles size={14} aria-hidden="true" /> Ask a question
          </button>
        </div>
      )}

      {loaded && (
        <Suspense fallback={null}>
          <ChatPanel open={open} side={drag.side} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
