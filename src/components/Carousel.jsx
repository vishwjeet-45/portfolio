import { Children, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

// Horizontal slider with auto-scroll, prev/next buttons, a pause toggle and
// an "03 / 07" counter. Built on native scroll-snap, so touch swipe and
// keyboard scrolling work without a library. Auto-scroll pauses on hover,
// focus or touch, while the tab is hidden, and is off for users who prefer
// reduced motion. All slides share one row, so they get equal heights.
//
// mobileOnly: a slider on phones only; from the md breakpoint the list is a
// normal layout given by desktopClass (e.g. a grid) and the controls hide.
export default function Carousel({ label, itemLabel = 'Item', interval = 4000, slideClass = '', autoPlay = true, mobileOnly = false, desktopClass = '', children }) {
  const slides = Children.toArray(children);
  const total = slides.length;
  const trackRef = useRef(null);
  const [current, setCurrent] = useState(0);
  const [visible, setVisible] = useState(1);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const [desktop, setDesktop] = useState(false);

  useEffect(() => {
    if (!autoPlay || window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
  }, [autoPlay]);

  useEffect(() => {
    if (!mobileOnly) return;
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [mobileOnly]);

  // Only auto-scroll while the slider is on screen.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.4 });
    io.observe(track);
    return () => io.disconnect();
  }, []);

  const slideWidth = useCallback(() => {
    const first = trackRef.current?.firstElementChild;
    if (!first) return 1;
    const gap = parseFloat(getComputedStyle(trackRef.current).columnGap) || 0;
    return first.getBoundingClientRect().width + gap;
  }, []);

  // Track which slide is first in view and how many fit at once.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const update = () => {
      const w = slideWidth();
      setCurrent(Math.round(track.scrollLeft / w));
      setVisible(Math.max(1, Math.round(track.clientWidth / w)));
    };
    update();
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      track.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [slideWidth, total]);

  const lastStart = Math.max(0, total - visible);

  const goTo = useCallback(
    (index) => {
      const track = trackRef.current;
      if (!track) return;
      const target = index > lastStart ? 0 : index < 0 ? lastStart : index;
      track.scrollTo({ left: target * slideWidth(), behavior: 'smooth' });
    },
    [lastStart, slideWidth]
  );

  useEffect(() => {
    if (!playing || hovered || !inView || desktop || total <= visible) return;
    const id = setInterval(() => {
      if (!document.hidden) goTo(current + 1);
    }, interval);
    return () => clearInterval(id);
  }, [playing, hovered, inView, desktop, current, total, visible, interval, goTo]);

  const pad = (n) => String(n).padStart(2, '0');
  const from = Math.min(current + 1, total);
  const to = Math.min(current + visible, total);
  const canSlide = total > visible;
  const slider = !desktop; // false only for mobileOnly sliders on md+ screens

  return (
    <div
      role={slider ? 'region' : undefined}
      aria-roledescription={slider ? 'carousel' : undefined}
      aria-label={slider ? label : undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={() => setHovered(false)}
      onTouchStart={() => setHovered(true)}
    >
      <ul
        ref={trackRef}
        // scroll-px-1 matches px-1, so the first slide's snap point is 0. Without
        // it the browser snapped the track 4px on load, and Chrome treats that
        // as a scroll — which stops Largest Contentful Paint (mobile
        // Lighthouse reported NO_LCP).
        // relative: absolutely positioned bits inside slides (sr-only link
        // text) must stay inside the scroll box — otherwise they sit far to
        // the right and widen the whole page on phones.
        className={`relative no-scrollbar flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-px-1 scroll-smooth pb-2 -mx-1 px-1 ${
          mobileOnly ? `md:overflow-visible md:snap-none md:mx-0 md:px-0 md:pb-0 ${desktopClass}` : ''
        }`}
      >
        {slides.map((slide, i) => (
          <li
            key={i}
            role={slider ? 'group' : undefined}
            aria-roledescription={slider ? 'slide' : undefined}
            aria-label={slider ? `${itemLabel} ${i + 1} of ${total}` : undefined}
            className={`relative snap-start shrink-0 flex ${slideClass}`}
          >
            {slide}
          </li>
        ))}
      </ul>

      <div className={`flex items-center justify-between gap-4 mt-6 ${mobileOnly ? 'md:hidden' : ''}`}>
        <p data-carousel-count className="font-mono text-[14px] text-text-dim" aria-live={playing ? 'off' : 'polite'}>
          <span aria-hidden="true">
            <span className="text-text font-bold text-[18px]">{visible > 1 && to > from ? `${pad(from)}–${pad(to)}` : pad(from)}</span>
            <span className="mx-1.5">/</span>
            {pad(total)}
          </span>
          <span className="sr-only">{`Showing ${itemLabel.toLowerCase()}${visible > 1 && to > from ? `s ${from}–${to}` : ` ${from}`} of ${total}`}</span>
        </p>

        {canSlide && (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause auto-scroll' : 'Start auto-scroll'}
              className="w-11 h-11 rounded-full glass flex items-center justify-center text-text-dim hover:text-teal transition-colors"
            >
              {playing ? <Pause size={16} /> : <Play size={16} />}
            </button>
            <button
              type="button"
              onClick={() => goTo(current - 1)}
              aria-label={`Previous ${itemLabel.toLowerCase()}`}
              className="w-11 h-11 rounded-full glass flex items-center justify-center text-text hover:text-teal hover:border-teal/60 active:scale-95 transition-all"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={() => goTo(current + 1)}
              aria-label={`Next ${itemLabel.toLowerCase()}`}
              className="w-11 h-11 rounded-full btn-primary !min-h-0 !p-0 flex items-center justify-center"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
