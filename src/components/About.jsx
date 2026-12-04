import { ArrowRight, Briefcase, Code2, Smartphone, Database, CheckCircle2 } from 'lucide-react';
import useReveal from '../hooks/useReveal';
import { useContent } from '../context/ContentContext';
import { SectionHeading } from './ui';
import { optimizedImage } from '../seo';

const STAT_ICONS = [Briefcase, Code2, Smartphone, Database];

export default function About() {
  const ref = useReveal();
  const { content } = useContent();
  const about = content.about;
  const intro = content.summary.text;
  const photo = about.photoUrl ? optimizedImage(about.photoUrl, 520) : '/images/vishwjeet-kumar-about.webp';

  return (
    <section id="about" aria-labelledby="about-title" className="relative py-12 md:py-16">
      <div ref={ref} className="max-w-[1200px] mx-auto px-5 sm:px-7 grid gap-10 lg:gap-12 md:grid-cols-[0.85fr_1.15fr] lg:grid-cols-[0.8fr_1.3fr_0.75fr] items-center">
        <div className="reveal relative mx-auto w-full max-w-[340px]">
          <div className="absolute -inset-3 rounded-[28px] bg-gradient-to-br from-blue via-violet to-teal opacity-70 blur-xl" aria-hidden="true" />
          <div className="relative rounded-[26px] p-[3px] bg-gradient-to-br from-blue via-violet to-teal">
            <div className="rounded-[23px] overflow-hidden bg-gradient-to-b from-[#1B2A6B] to-[#0C1430] aspect-[4/5] flex items-end justify-center">
              <img
                src={photo}
                srcSet={about.photoUrl ? undefined : '/images/vishwjeet-kumar-about-400.webp 400w, /images/vishwjeet-kumar-about.webp 600w'}
                sizes="(min-width: 768px) 340px, min(340px, 90vw)"
                alt="Vishwjeet Kumar, Full Stack Laravel and Vue.js developer"
                width={600}
                height={750}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
          <span className="float absolute -right-4 top-10 w-14 h-14 rounded-2xl bg-gradient-to-br from-blue to-violet flex items-center justify-center font-mono font-bold text-white shadow-lg" aria-hidden="true">
            &lt;/&gt;
          </span>
        </div>

        <div className="reveal">
          <SectionHeading id="about-title" title={about.heading} />
          <p className="-mt-4 text-[16px] text-text-body leading-relaxed">{intro}</p>
          {about.philosophy && <p className="mt-4 text-[15.5px] text-text-dim leading-relaxed">{about.philosophy}</p>}
          {about.strengths?.length > 0 && (
            <ul className="flex flex-wrap gap-2.5 mt-6" aria-label="Strengths">
              {about.strengths.map((s) => (
                <li key={s} className="inline-flex items-center gap-1.5 glass rounded-full px-3.5 py-1.5 text-[13.5px] text-text">
                  <CheckCircle2 size={15} className="text-teal" aria-hidden="true" /> {s}
                </li>
              ))}
            </ul>
          )}
          <a href="#experience" className="btn-outline mt-7">
            My Experience <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>

        {about.stats?.length > 0 && (
          <dl className="reveal glass rounded-3xl p-6 grid grid-cols-2 lg:grid-cols-1 gap-5 md:col-span-2 lg:col-span-1">
            {about.stats.map((s, i) => {
              const Icon = STAT_ICONS[i % STAT_ICONS.length];
              return (
                // <dl> groups may hold only <dt>/<dd>: label (dt) comes first in
                // the markup and is shown under the number with flex-col-reverse.
                <div key={s.label} className="relative pl-16 min-h-12 flex flex-col-reverse justify-center">
                  <dt className="text-[13px] text-text-dim mt-1">{s.label}</dt>
                  <dd className="text-[28px] font-extrabold leading-none text-text">
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-12 h-12 rounded-xl bg-gradient-to-br from-blue/30 to-violet/30 border border-white/10 flex items-center justify-center text-teal" aria-hidden="true">
                      <Icon size={22} />
                    </span>
                    {s.value}
                  </dd>
                </div>
              );
            })}
          </dl>
        )}
      </div>
    </section>
  );
}
