import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { driveFile, drivePreview, parseVideo, youtubeBackground, youtubePlayer } from '../video';

// React sets `muted` only as a property; iOS Safari checks the attribute
// before it allows autoplay.
const forceMuted = (el) => {
  if (!el) return;
  el.muted = true;
  el.defaultMuted = true;
  el.setAttribute('muted', '');
};

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// true once the element has been on screen (stays true).
function useSeen(ref, threshold = 0.35) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (!('IntersectionObserver' in window)) return setSeen(true);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, seen, threshold]);
  return seen;
}

// A muted, looping video laid over a photo. Nothing loads until the spot is
// on screen and `delay` ms have passed, so the photo stays the first thing
// people (and Google) see; the video fades in only once it is really playing.
// If it can't play (bad link, Drive refusing), the photo simply stays.
// Fills its parent (position it with `className`), cropping like object-cover.
export function BackgroundVideo({ url, delay = 0, className = '', onShow }) {
  const video = parseVideo(url);
  const ref = useRef(null);
  const seen = useSeen(ref);
  const [mount, setMount] = useState(false);
  const [shown, setShown] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!seen || !video || reducedMotion()) return;
    const t = setTimeout(() => setMount(true), delay);
    return () => clearTimeout(t);
  }, [seen, delay, url]); // eslint-disable-line react-hooks/exhaustive-deps -- `video` comes from `url`

  const show = () => {
    setShown(true);
    onShow?.();
  };

  // YouTube: fade in only once the player reports "playing" (state 1), and
  // a moment later, when its title/pause overlay has gone. If autoplay is
  // blocked it never reports playing, so the photo stays.
  const frameRef = useRef(null);
  useEffect(() => {
    if (!mount || video?.kind !== 'youtube') return;
    let timer;
    const onMessage = (e) => {
      if (e.source !== frameRef.current?.contentWindow || typeof e.data !== 'string') return;
      let data;
      try {
        data = JSON.parse(e.data);
      } catch {
        return;
      }
      const state = data.info?.playerState ?? (data.event === 'onStateChange' ? data.info : undefined);
      if (state === 1 && !timer) timer = setTimeout(show, 2500);
    };
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('message', onMessage);
      clearTimeout(timer);
    };
  }, [mount]); // eslint-disable-line react-hooks/exhaustive-deps -- runs once per mount

  const listen = () => frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*');

  if (!video || failed) return <span ref={ref} className="hidden" aria-hidden="true" />;

  // 16:9 (or 9:16 for Shorts) frame scaled to cover the box — container
  // query units size it from the box itself. YouTube frames are zoomed a
  // little more so its title bar and corner buttons fall outside the box.
  const ratio = video.vertical ? 9 / 16 : 16 / 9;
  const zoom = video.kind === 'youtube' ? 1.3 : 1;
  const cover = {
    width: `calc(max(100cqw, ${100 * ratio}cqh) * ${zoom})`,
    height: `calc(max(100cqh, ${100 / ratio}cqw) * ${zoom})`,
  };

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`overflow-hidden pointer-events-none transition-opacity duration-700 ${shown ? 'opacity-100' : 'opacity-0'} ${className}`}
      style={{ containerType: 'size' }}
    >
      {mount &&
        (video.kind === 'youtube' ? (
          <iframe
            ref={frameRef}
            src={youtubeBackground(video.id)}
            title="Video preview"
            tabIndex={-1}
            allow="autoplay; encrypted-media; picture-in-picture"
            onLoad={listen}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 border-0"
            style={cover}
          />
        ) : (
          <video
            src={video.kind === 'drive' ? driveFile(video.id) : video.src}
            ref={forceMuted}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onPlaying={show}
            onError={() => setFailed(true)}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ))}
    </div>
  );
}

// The project-page player: starts muted on its own (browser rule), with
// controls so visitors can unmute. Rendered only in the browser.
export function VideoPlayer({ url, title }) {
  const video = parseVideo(url);
  const [ready, setReady] = useState(false);
  const [driveFallback, setDriveFallback] = useState(false);
  useEffect(() => setReady(true), []);
  if (!video) return null;

  const box = `relative w-full overflow-hidden bg-[#0A1128] ${video.vertical ? 'aspect-[9/16] max-w-[360px] mx-auto' : 'aspect-video'}`;
  if (!ready) return <div className={box} />;

  if (video.kind === 'youtube' || (video.kind === 'drive' && driveFallback)) {
    return (
      <div className={box}>
        <iframe
          src={video.kind === 'youtube' ? youtubePlayer(video.id) : drivePreview(video.id)}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          loading="lazy"
          className="absolute inset-0 w-full h-full border-0"
        />
      </div>
    );
  }
  return (
    <div className={box}>
      <video
        src={video.kind === 'drive' ? driveFile(video.id) : video.src}
        title={title}
        ref={forceMuted}
        autoPlay
        muted
        loop
        playsInline
        controls
        preload="metadata"
        // Drive sometimes refuses direct playback — use its own player then.
        onError={() => video.kind === 'drive' && setDriveFallback(true)}
        className="absolute inset-0 w-full h-full object-contain"
      />
    </div>
  );
}

// Full-screen dialog for the intro video, opened by a click — so it can
// start with sound.
export function VideoDialog({ url, title, onClose }) {
  const video = parseVideo(url);
  const closeRef = useRef(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);
  if (!video) return null;

  const frame = video.vertical ? 'aspect-[9/16] h-[min(80vh,720px)]' : 'aspect-video w-[min(92vw,960px)]';
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-sm p-4" onClick={onClose}>
      <div className={`relative ${frame} max-w-full rounded-2xl overflow-hidden bg-black shadow-2xl`} onClick={(e) => e.stopPropagation()}>
        {video.kind === 'file' || video.kind === 'drive' ? (
          video.kind === 'drive' ? (
            <iframe src={drivePreview(video.id)} title={title} allow="autoplay; fullscreen" allowFullScreen className="absolute inset-0 w-full h-full border-0" />
          ) : (
            <video src={video.src} title={title} autoPlay controls playsInline className="absolute inset-0 w-full h-full object-contain" />
          )
        ) : (
          <iframe
            src={youtubePlayer(video.id, { withSound: true })}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="absolute inset-0 w-full h-full border-0"
          />
        )}
      </div>
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close video"
        className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
      >
        <X size={22} aria-hidden="true" />
      </button>
    </div>
  );
}
