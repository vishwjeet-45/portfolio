import useReveal from '../hooks/useReveal';
import { Award } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { SectionHeading } from './ui';

export default function Certifications() {
  const ref = useReveal();
  const { content } = useContent();
  const { heading, items } = content.certifications;

  return (
    <section id="certifications" aria-labelledby="certifications-title" className="relative py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-7">
        <SectionHeading id="certifications-title" title={heading} sub="Areas I've studied and keep learning" />
        <ul ref={ref} className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(230px,1fr))' }}>
          {items.map(({ label, sub }) => (
            <li key={label} className="reveal glass glass-hover rounded-2xl p-5 flex items-center gap-3.5">
              <span className="shrink-0 w-11 h-11 rounded-xl bg-gradient-to-br from-amber/25 to-violet/20 border border-white/10 flex items-center justify-center text-amber" aria-hidden="true">
                <Award size={20} />
              </span>
              <span>
                <span className="block text-[15px] font-bold text-text">{label}</span>
                <span className="block text-[12.5px] text-text-dim">{sub}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
