import useReveal from '../hooks/useReveal';
import { Briefcase } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { SectionHeading } from './ui';

export default function Experience() {
  const ref = useReveal();
  const { content } = useContent();
  const { heading, jobs } = content.experience;

  return (
    <section id="experience" aria-labelledby="experience-title" className="relative py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-7">
        <SectionHeading id="experience-title" title={heading} sub="My journey so far" />

        <ol ref={ref} className="relative pl-8 md:pl-12">
          <span className="absolute left-[9px] md:left-[13px] top-2 bottom-2 w-[2px] bg-gradient-to-b from-blue via-violet to-transparent" aria-hidden="true" />
          {jobs.map((job) => (
            <li key={`${job.company}-${job.date}`} className="reveal relative mb-6 last:mb-0">
              <span
                className={`absolute -left-8 md:-left-12 top-6 w-5 h-5 md:w-7 md:h-7 rounded-full flex items-center justify-center ${
                  job.current ? 'bg-gradient-to-br from-blue to-teal shadow-[0_0_0_6px_rgba(59,130,246,0.18)]' : 'bg-bg-raised border-2 border-blue/60'
                }`}
                aria-hidden="true"
              >
                <Briefcase size={12} className="text-white hidden md:block" />
              </span>
              <article className="glass glass-hover rounded-2xl p-5 md:p-7">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <p className="text-[13.5px] font-semibold text-teal">{job.date}</p>
                  {job.current && (
                    <span className="text-[11px] font-bold uppercase tracking-wider text-bg bg-amber px-2 py-0.5 rounded-full">Current</span>
                  )}
                </div>
                <h3 className="text-[20px] font-bold mt-1">{job.role}</h3>
                <p className="text-text-dim text-[14.5px]">{job.company}</p>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {(job.points || []).map((p) => (
                    <li key={p} className="relative pl-5 text-text-body text-[14.5px] leading-relaxed">
                      <span className="absolute left-0 top-[9px] w-1.5 h-1.5 rounded-full bg-amber" aria-hidden="true" />
                      {p}
                    </li>
                  ))}
                </ul>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
