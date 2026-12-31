import { useCallback, useEffect, useRef, useState } from 'react';

// Lets a visitor drag a floating button (WhatsApp, chatbot) anywhere along
// the left or right edge. On release it snaps to the nearer side; the spot
// is remembered in localStorage (side + height as a 0–1 share of the
// screen, so it fits other screen sizes too).
//
// Until the visitor moves it, the button keeps its default position from
// its CSS classes, so the prerendered HTML and the first render match.
// A tap still works as a click; a drag never triggers the click.
const TOP_GAP = 76; // keep clear of the sticky header
const margin = () => (window.innerWidth >= 640 ? 24 : 16);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function read(key) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v && (v.side === 'left' || v.side === 'right') && typeof v.y === 'number' ? v : null;
  } catch {
    return null;
  }
}

export default function useFloatingDrag(storageKey, defaultSide = 'right') {
  const ref = useRef(null);
  const drag = useRef(null);
  const blockClick = useRef(false);
  const [pos, setPos] = useState(null); // { side, y } once moved
  const [live, setLive] = useState(null); // { x, y } while dragging
  const [, setTick] = useState(0);
  // Callback ref: re-render once the element exists, so a saved spot applies
  // even when the button mounts after this hook (ChatWidget renders late).
  const [el, setEl] = useState(null);
  const setRef = useCallback((node) => {
    ref.current = node;
    setEl(node);
  }, []);

  useEffect(() => {
    setPos(read(storageKey));
    const onResize = () => setTick((t) => t + 1);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [storageKey]);

  const range = (h) => [TOP_GAP, Math.max(TOP_GAP, window.innerHeight - h - margin())];

  const onPointerMove = useCallback((e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId || !ref.current) return;
    if (!d.moved) {
      if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return;
      d.moved = true;
    }
    const { offsetWidth: w, offsetHeight: h } = ref.current;
    setLive({ x: clamp(e.clientX - d.ox, 0, window.innerWidth - w), y: clamp(e.clientY - d.oy, 0, window.innerHeight - h) });
  }, []);

  const onPointerUp = useCallback(
    (e) => {
      const d = drag.current;
      drag.current = null;
      if (!d || !d.moved || !ref.current) return;
      const r = ref.current.getBoundingClientRect();
      const [min, max] = range(r.height);
      const next = {
        side: r.left + r.width / 2 < window.innerWidth / 2 ? 'left' : 'right',
        y: max > min ? clamp((r.top - min) / (max - min), 0, 1) : 1,
      };
      setPos(next);
      setLive(null);
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // private mode
      }
      blockClick.current = true;
      setTimeout(() => (blockClick.current = false), 80);
      e.preventDefault();
    },
    [storageKey]
  );

  // Move/up are followed on window: the pointer leaves the small button
  // long before the drag threshold is reached.
  const onPointerDown = useCallback(
    (e) => {
      if (e.button !== 0 || !ref.current) return;
      const r = ref.current.getBoundingClientRect();
      drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: e.clientX - r.left, oy: e.clientY - r.top, moved: false };
      const stop = () => {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', cancel);
      };
      const up = (ev) => (stop(), onPointerUp(ev));
      const cancel = () => (stop(), (drag.current = null), setLive(null));
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', cancel);
    },
    [onPointerMove, onPointerUp]
  );

  const onClickCapture = useCallback((e) => {
    if (blockClick.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, []);

  let style;
  if (typeof window !== 'undefined' && el && (live || pos)) {
    const { offsetWidth: w, offsetHeight: h } = el;
    if (live) style = { left: live.x, top: live.y, right: 'auto', bottom: 'auto', transition: 'none' };
    else {
      const [min, max] = range(h);
      style = {
        left: pos.side === 'left' ? margin() : window.innerWidth - w - margin(),
        top: Math.round(min + pos.y * (max - min)),
        right: 'auto',
        bottom: 'auto',
        transition: 'left .25s ease, top .25s ease',
      };
    }
  }

  return {
    ref,
    side: pos?.side || defaultSide,
    // Is the button in the upper part of the screen? (teaser goes below it)
    nearTop: pos ? pos.y < 0.35 : false,
    dragging: Boolean(live),
    props: {
      ref: setRef,
      style: { ...style, touchAction: 'none' },
      onPointerDown,
      onClickCapture,
      onDragStart: (e) => e.preventDefault(),
    },
  };
}
