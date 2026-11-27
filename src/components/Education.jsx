import useReveal from '../hooks/useReveal';
import { GraduationCap, Sparkles } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { SectionHeading } from './ui';

export default function Education() {
  const ref = useReveal();
  const highlightsRef = useReveal();
  const { content } = useContent();
  const { heading, items, highlightsHeading, highlights } = content.education;

  return (
    <>
      <section id="education" aria-labelledby="education-title" className="relative py-12 md:py-16">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-7">
          <SectionHeading id="education-title" title={heading} />
          <ul ref={ref} className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px,1fr))' }}>
            {items.map((e) => (
              <li key={e.title} className="reveal glass glass-hover rounded-2xl p-6 flex gap-4">
                <span className="shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-blue/30 to-teal/20 border border-white/10 flex items-center justify-center text-teal" aria-hidden="true">
                  <GraduationCap size={22} />
                </span>
                <span>
                  <h3 className="text-[16px] font-bold">{e.title}</h3>
                  <span className="block text-teal text-[14px] mt-0.5">{e.school}</span>
                  <span className="block text-text-dim text-[13px] mt-0.5">{e.meta}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {highlights?.length > 0 && (
        <section id="highlights" aria-labelledby="highlights-title" className="relative py-12 md:py-16">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-7">
            <SectionHeading id="highlights-title" title={highlightsHeading} />
            <ul ref={highlightsRef} className="flex flex-wrap gap-3">
              {highlights.map((h) => (
                <li key={h} className="reveal inline-flex items-center gap-2 glass rounded-full px-4 py-2.5 text-[14px] text-text">
                  <Sparkles size={15} className="text-amber" aria-hidden="true" />
                  {h}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
