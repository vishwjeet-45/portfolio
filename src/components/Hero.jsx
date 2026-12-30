import { useState } from 'react';
import { ArrowRight, Mail, Play } from 'lucide-react';
import { SiLaravel, SiVuedotjs, SiPhp } from 'react-icons/si';
import { useContent } from '../context/ContentContext';
import { SocialLinks } from './ui';
import { HERO_PHOTO as DEFAULT_PHOTO, HERO_SIZES, optimizedImage } from '../seo';
import { parseVideo } from '../video';
import { BackgroundVideo, VideoDialog } from './VideoMedia';

// How long the photo stays before the intro video (if any) fades in.
const INTRO_DELAY_MS = 3000;

function HeroPhoto({ url, alt }) {
  const sizes = HERO_SIZES;
  if (url) {
    return (
      <img
        src={optimizedImage(url, 720)}
        srcSet={url.includes('res.cloudinary.com') ? [400, 560, 720].map((w) => `${optimizedImage(url, w)} ${w}w`).join(', ') : undefined}
        sizes={sizes}
        alt={alt}
        width={622}
        height={1039}
        fetchPriority="high"
        decoding="async"
        className="relative w-full h-full object-contain object-bottom drop-shadow-[0_20px_40px_rgba(0,0,0,0.5)]"
      />
    );
  }
  return (
    <img
      src={DEFAULT_PHOTO.src}
      srcSet={DEFAULT_PHOTO.srcSet}
      sizes={sizes}
      alt={alt}
      width={DEFAULT_PHOTO.width}
      height={DEFAULT_PHOTO.height}
      fetchPriority="high"
      decoding="async"
      className="relative w-full h-full object-contain object-bottom drop-shadow-[0_20px_40px_rgba(0,0,0,0.5)]"
    />
  );
}

export default function Hero() {
  const { content } = useContent();
  const hero = content.hero;
  const socials = content.footer.socials || [];
  const intro = parseVideo(hero.introVideoUrl) ? hero.introVideoUrl : '';
  const [videoOn, setVideoOn] = useState(false);
  const [dialog, setDialog] = useState(false);

  return (
    <section id="home" aria-label="Introduction" className="relative overflow-hidden pt-[104px] md:pt-[120px]">
      <div className="absolute inset-0 bg-aurora pointer-events-none" aria-hidden="true" />
      <div
        className="absolute left-6 top-28 w-24 h-20 opacity-40 pointer-events-none hidden md:block"
        style={{ backgroundImage: 'radial-gradient(#3B82F6 1.2px, transparent 1.2px)', backgroundSize: '12px 12px' }}
        aria-hidden="true"
      />

      <div className="relative max-w-[1200px] mx-auto px-5 sm:px-7 grid lg:grid-cols-[1.08fr_0.92fr] items-center gap-6 lg:gap-4">
        <div className="pb-6 lg:pb-24">
          <p className="enter text-[clamp(20px,2.4vw,28px)] text-text font-medium" style={{ '--d': '0s' }}>
            {hero.greeting} <span aria-hidden="true">👋</span>
          </p>
          <h1 className="mt-1">
            {/* Gradient text is painted only inside the line box: enough
                line-height + a little bottom padding keeps the descender of
                "j" from being clipped. */}
            <span
              className="enter block font-extrabold tracking-tight leading-[1.15] pb-[0.08em] -mb-[0.08em] text-[clamp(42px,5.6vw,76px)] bg-gradient-to-b from-white to-[#C9D6FF] bg-clip-text text-transparent"
              style={{ '--d': '.08s' }}
            >
              {hero.name}
            </span>
            <span className="sr-only"> — </span>
            <span className="enter block font-extrabold tracking-tight text-[clamp(28px,4.2vw,48px)] mt-2" style={{ '--d': '.16s' }}>
              {hero.titleBefore} <span className="text-amber">{hero.titleHighlight}</span>
            </span>
          </h1>
          <p className="enter mt-4 text-[clamp(15px,1.6vw,18px)] font-semibold text-text-body" style={{ '--d': '.24s' }}>
            {hero.techLine}
          </p>
          <p className="enter mt-3 max-w-[540px] text-[16px] text-text-body leading-relaxed" style={{ '--d': '.3s' }}>
            {hero.intro}
          </p>

          <div className="enter flex flex-wrap gap-3.5 mt-8" style={{ '--d': '.38s' }}>
            <a href="#projects" className="btn-primary">
              View My Work <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a href="#contact" className="btn-outline">
              <Mail size={17} aria-hidden="true" /> Contact Me
            </a>
          </div>

          <div className="enter mt-8" style={{ '--d': '.46s' }}>
            <SocialLinks socials={socials} />
          </div>
        </div>

        {/* Photo with glow, animated gradient ring and floating tech elements */}
        <div className="relative mx-auto w-[280px] sm:w-[360px] lg:w-[440px] aspect-[440/560] self-end">
          <div className="absolute left-1/2 bottom-[6%] -translate-x-1/2 w-[96%] aspect-square rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.55),rgba(139,92,246,0.25)_45%,transparent_70%)] blur-2xl" aria-hidden="true" />
          <div className="absolute left-1/2 bottom-[8%] -translate-x-1/2 w-[88%] aspect-square rounded-full bg-gradient-to-b from-[#1B2A6B] to-[#0C1430] border border-white/10" aria-hidden="true" />
          <div className="absolute left-1/2 bottom-[8%] -translate-x-1/2 w-[88%] aspect-square" aria-hidden="true">
            <div className="ring-spin absolute inset-0 rounded-full opacity-90" />
          </div>

          <div
            className={`enter-image absolute inset-x-0 bottom-0 h-full flex justify-center overflow-hidden rounded-b-[999px] transition-opacity duration-700 ${
              videoOn ? 'opacity-0' : ''
            }`}
          >
            <HeroPhoto url={hero.photoUrl} alt={`${hero.name} — ${hero.titleBefore} ${hero.titleHighlight}`} />
          </div>

          {/* Intro video: after a few seconds on the photo it fades in,
              muted and looping, inside the ring. */}
          {intro && (
            <>
              <BackgroundVideo
                url={intro}
                delay={INTRO_DELAY_MS}
                onShow={() => setVideoOn(true)}
                className="absolute left-1/2 bottom-[10.4%] -translate-x-1/2 w-[82%] aspect-square rounded-full"
              />
              <button
                type="button"
                onClick={() => setDialog(true)}
                className="absolute z-20 left-1/2 -translate-x-1/2 bottom-0 translate-y-1/2 inline-flex items-center gap-2 whitespace-nowrap rounded-full glass px-4 py-2 text-[13.5px] font-semibold text-text hover:text-teal hover:border-teal/60 transition-colors"
              >
                <Play size={15} className="text-amber fill-amber" aria-hidden="true" /> Watch my intro
              </button>
            </>
          )}

          <span className="float z-10 absolute -left-2 top-[18%] w-12 h-12 rounded-xl glass flex items-center justify-center" style={{ '--d': '0s', '--r': '-8deg' }} aria-hidden="true">
            <SiLaravel size={22} color="#FF2D20" />
          </span>
          <span className="float z-10 absolute -right-1 top-[30%] w-12 h-12 rounded-xl glass flex items-center justify-center" style={{ '--d': '1.2s', '--r': '6deg' }} aria-hidden="true">
            <SiVuedotjs size={22} color="#42B883" />
          </span>
          <span className="float z-10 absolute left-[2%] bottom-[22%] w-11 h-11 rounded-xl glass hidden sm:flex items-center justify-center" style={{ '--d': '2.1s', '--r': '4deg' }} aria-hidden="true">
            <SiPhp size={24} color="#8892BF" />
          </span>
          <span className="float z-10 absolute right-[8%] top-[6%] font-mono text-[13px] text-teal glass rounded-lg px-2.5 py-1" style={{ '--d': '.6s' }} aria-hidden="true">
            &lt;/&gt;
          </span>
        </div>
      </div>

      {dialog && <VideoDialog url={intro} title={`${hero.name} — intro video`} onClose={() => setDialog(false)} />}

      <svg className="absolute bottom-0 left-0 w-full h-16 md:h-24 pointer-events-none" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="hero-wave" x1="0" x2="1">
            <stop offset="0" stopColor="#3B82F6" stopOpacity=".55" />
            <stop offset=".6" stopColor="#8B5CF6" stopOpacity=".35" />
            <stop offset="1" stopColor="#38D5F0" stopOpacity=".5" />
          </linearGradient>
        </defs>
        <path d="M0 80 C 360 20, 720 130, 1080 60 S 1440 40, 1440 40 V120 H0Z" fill="url(#hero-wave)" opacity=".35" />
        <path d="M0 96 C 420 50, 760 140, 1120 80 S 1440 70, 1440 70 V120 H0Z" fill="#060B1D" />
      </svg>
    </section>
  );
}
