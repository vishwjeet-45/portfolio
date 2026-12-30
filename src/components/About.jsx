import { Fragment, useEffect, useRef, useState } from 'react';
import { ArrowRight, Download, LayoutGrid, Zap, Smartphone, Package } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { optimizedImage } from '../seo';
import { SectionHeading } from './ui';

const BRING_ICONS = {
  architecture: [LayoutGrid, 'bg-blue/15 text-[#60A5FA]'],
  performance: [Zap, 'bg-amber/15 text-amber'],
  mobile: [Smartphone, 'bg-teal/15 text-teal'],
  deploy: [Package, 'bg-violet/15 text-[#A78BFA]'],
};

// "**bold**" in admin text → <b>.
function richText(text = '') {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
    i % 2 ? <b key={i} className="font-bold text-text">{part}</b> : <Fragment key={i}>{part}</Fragment>
  );
}

// Counts a stat like "40M+" up from 0 the first time it scrolls into view.
// The server HTML has the final value, so search engines and no-JS visitors see it.
function CountUp({ value }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const m = /^(\D*)(\d+(?:\.\d+)?)(.*)$/.exec(value || '');
    const el = ref.current;
    if (!m || !el || typeof IntersectionObserver === 'undefined') return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const [, pre, num, post] = m;
    const target = parseFloat(num);
    const decimals = (num.split('.')[1] || '').length;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / 1200);
        const eased = 1 - (1 - t) ** 3;
        setShown(`${pre}${(target * eased).toFixed(decimals)}${post}`);
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  return <span ref={ref}>{shown}</span>;
}

function PhotoChip({ className, children }) {
  return (
    <div className={`absolute flex items-center gap-2.5 rounded-2xl border border-white/12 bg-[#0A1128]/85 backdrop-blur-md px-3.5 py-2.5 shadow-[0_14px_34px_-14px_rgba(0,0,0,0.8)] ${className}`}>
      {children}
    </div>
  );
}

export default function About() {
  const { content } = useContent();
  const about = content.about;
  const hero = content.hero || {};
  const photo = about.photoUrl ? optimizedImage(about.photoUrl, 520) : '/images/vishwjeet-kumar-about.webp';
  const role = about.currentRole || {};
  const open = about.availability || {};
  const bring = about.bring || [];
  const [active, setActive] = useState(0);
  const onBringScroll = (e) => {
    const el = e.currentTarget;
    const card = el.firstElementChild;
    if (!card) return;
    setActive(Math.round(el.scrollLeft / (card.offsetWidth + 12)));
  };

  return (
    <section id="about" aria-labelledby="about-title" className="relative py-12 md:py-16 overflow-x-clip">
      <div className="pointer-events-none absolute -left-40 top-10 w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.16),transparent_65%)]" aria-hidden="true" />
      <div className="relative max-w-[1200px] mx-auto px-5 sm:px-7">
        {/* Same place as every other section heading: top left, full width. */}
        <SectionHeading id="about-title" title={about.heading} />
        <div className="grid gap-9 md:gap-12 lg:gap-14 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] lg:grid-cols-[360px_minmax(0,1fr)] items-center">
          {/* Text first in the markup (and on phones); the photo moves left from md up. */}
          <div className="md:order-2 min-w-0">
            {about.headline && (
              <p className="mb-4 text-[clamp(22px,2.6vw,30px)] font-extrabold tracking-tight leading-[1.2] text-text max-w-[640px]">
                {about.headline}{' '}
                {about.headlineHighlight && <span className="text-gradient">{about.headlineHighlight}</span>}
              </p>
            )}
            <p className="text-[15.5px] sm:text-[17px] text-text-body leading-[1.75] max-w-[640px]">
              {richText(about.lead || content.summary?.text)}
            </p>
            {about.philosophy && (
              <p className="mt-3 text-[14.5px] sm:text-[15.5px] text-text-dim leading-[1.75] max-w-[640px]">{about.philosophy}</p>
            )}

            {about.stats?.length > 0 && (
              <dl className="mt-6 mb-6 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
                {about.stats.map((s) => (
                  // <dl> groups may hold only <dt>/<dd>: the label (dt) comes first in
                  // the markup and is shown under the number with flex-col-reverse.
                  <div key={s.label} className="glass relative overflow-hidden rounded-2xl px-4 pt-4 pb-3.5 flex flex-col-reverse justify-end">
                    <dt className="mt-1.5 text-[12.5px] leading-snug text-text-dim">{s.label}</dt>
                    <dd className="text-[26px] sm:text-[30px] font-extrabold leading-none">
                      <span className="text-gradient"><CountUp value={s.value} /></span>
                    </dd>
                    <span className="absolute left-4 right-4 bottom-0 h-0.5 rounded bg-gradient-to-r from-blue to-teal opacity-70" aria-hidden="true" />
                  </div>
                ))}
              </dl>
            )}

            <div className="flex flex-wrap gap-3">
              <a href="#experience" className="btn-primary">
                My Experience <ArrowRight size={16} aria-hidden="true" />
              </a>
              {hero.resumeUrl && (
                <a href={hero.resumeUrl} download className="btn-outline">
                  <Download size={16} aria-hidden="true" /> Download CV
                </a>
              )}
            </div>
          </div>

          <div className="md:order-1 relative mx-auto w-full max-w-[250px] sm:max-w-[300px] md:max-w-none">
            <div className="absolute -inset-3.5 rounded-[30px] bg-[conic-gradient(from_200deg,var(--color-blue),var(--color-violet),var(--color-teal),var(--color-blue))] blur-[26px] opacity-45" aria-hidden="true" />
            <div className="relative rounded-[26px] p-[3px] bg-gradient-to-br from-blue via-violet to-teal">
              <div className="rounded-[23px] overflow-hidden bg-gradient-to-b from-[#1B2A6B] to-[#0C1430] aspect-[4/5]">
                <img
                  src={photo}
                  srcSet={about.photoUrl ? undefined : '/images/vishwjeet-kumar-about-400.webp 400w, /images/vishwjeet-kumar-about.webp 600w'}
                  sizes="(min-width: 1024px) 360px, (min-width: 768px) 300px, 250px"
                  alt="Vishwjeet Kumar, Full Stack Laravel & Vue.js Developer"
                  width={600}
                  height={750}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
            {role.title && (
              <PhotoChip className="top-3.5 -left-3.5 lg:top-5 lg:-left-6 max-w-[calc(100%+12px)]">
                {role.badge && (
                  <span className="shrink-0 w-[34px] h-[34px] rounded-[10px] bg-white text-[#0C1430] text-[11px] font-extrabold grid place-items-center" aria-hidden="true">
                    {role.badge}
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block text-[13.5px] font-bold text-text leading-tight">{role.title}</span>
                  {role.sub && <span className="block text-[11.5px] text-text-dim mt-0.5">{role.sub}</span>}
                </span>
              </PhotoChip>
            )}
            {open.title && (
              <PhotoChip className="bottom-3.5 -right-3.5 lg:bottom-5 lg:-right-5">
                <span className="shrink-0 w-[9px] h-[9px] rounded-full bg-[#34D399] shadow-[0_0_0_4px_rgba(52,211,153,0.18)]" aria-hidden="true" />
                <span>
                  <span className="block text-[13.5px] font-bold text-text leading-tight">{open.title}</span>
                  {open.sub && <span className="block text-[11.5px] text-text-dim mt-0.5">{open.sub}</span>}
                </span>
              </PhotoChip>
            )}
          </div>
        </div>

        {bring.length > 0 && (
          <div className="mt-12 md:mt-16">
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-4">
              <h3 className="text-[20px] sm:text-[22px] font-extrabold">{about.bringHeading}</h3>
              {about.bringSub && <p className="text-[14px] text-text-dim">{about.bringSub}</p>}
            </div>
            {/* Phones: swipe row with snap; from sm up: grid. */}
            <ul className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 overflow-x-auto sm:overflow-visible snap-x snap-mandatory scroll-px-5 -mx-5 px-5 sm:mx-0 sm:px-0 pb-1.5 sm:pb-0 [scrollbar-width:none]" aria-label={about.bringHeading} onScroll={onBringScroll}>
              {bring.map((b) => {
                const [Icon, tone] = BRING_ICONS[b.icon] || BRING_ICONS.architecture;
                return (
                  <li key={b.title} className="glass glass-hover rounded-[20px] p-5 shrink-0 w-[82%] sm:w-auto snap-start">
                    <span className={`w-11 h-11 rounded-[13px] grid place-items-center mb-3.5 ${tone}`} aria-hidden="true">
                      <Icon size={22} />
                    </span>
                    <h4 className="text-[16.5px] font-extrabold mb-1.5">{b.title}</h4>
                    <p className="text-[14px] text-text-dim leading-relaxed mb-3.5">{b.desc}</p>
                    {b.tags?.length > 0 && (
                      <ul className="flex flex-wrap gap-1.5" aria-label="Tools">
                        {b.tags.map((t) => (
                          <li key={t} className="text-[11.5px] text-text-body bg-white/[0.05] border border-white/10 px-2 py-0.5 rounded-md">{t}</li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="sm:hidden flex justify-center gap-1.5 mt-3.5" aria-hidden="true">
              {bring.map((b, i) => (
                <span key={b.title} className={`h-[7px] rounded-full transition-all ${i === active ? 'w-5 bg-teal' : 'w-[7px] bg-[#2A3866]'}`} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
