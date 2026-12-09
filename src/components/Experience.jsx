import { Briefcase } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { SectionHeading } from './ui';
import { optimizedImage } from '../seo';
import Carousel from './Carousel';

// Saved experience in Firestore predates the logo/website fields, so known
// companies fall back to the bundled logos.
const KNOWN_COMPANIES = [
  { match: /ddt/i, website: 'https://ddtsoftwareandecommerce.com/', logo: '/images/companies/ddt-software-and-ecommerce.webp' },
  { match: /ipistis/i, website: 'https://www.ipistis.com/', logo: '/images/companies/ipistis-technologies.webp' },
  { match: /hilt/i, website: 'https://hiltweb.com/', logo: '/images/companies/hilt-web-solutions.webp' },
];

// Logo priority: uploaded logo → bundled logo → the website's own icon
// (fetched automatically, like LinkedIn does) → initials.
function companyInfo(job) {
  const known = KNOWN_COMPANIES.find((c) => c.match.test(job.company || ''));
  const website = job.website || known?.website || '';
  let logo = job.logoUrl ? optimizedImage(job.logoUrl, 112) : known?.logo;
  if (!logo && website) {
    try {
      logo = `https://www.google.com/s2/favicons?domain=${new URL(website).hostname}&sz=128`;
    } catch {
      logo = '';
    }
  }
  return { website, logo };
}

function CompanyLogo({ job }) {
  const { website, logo } = companyInfo(job);
  const name = (job.company || '').split(',')[0];
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const tile = (
    <span className="w-14 h-14 md:w-16 md:h-16 shrink-0 rounded-xl bg-white overflow-hidden flex items-center justify-center shadow-[0_6px_20px_-8px_rgba(0,0,0,0.6)] ring-1 ring-white/10">
      {logo ? (
        <img src={logo} alt={`${name} logo`} width={64} height={64} loading="lazy" decoding="async" className="w-full h-full object-contain" />
      ) : (
        <span className="text-[18px] font-extrabold text-[#0C1430]" aria-hidden="true">{initials}</span>
      )}
    </span>
  );
  return website ? (
    <a href={website} target="_blank" rel="noopener noreferrer" aria-label={`${name} website (opens in a new tab)`} className="hover:scale-105 transition-transform">
      {tile}
    </a>
  ) : (
    tile
  );
}

export default function Experience() {
  const { content } = useContent();
  const { heading, jobs } = content.experience;

  return (
    <section id="experience" aria-labelledby="experience-title" className="relative py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-7">
        <SectionHeading id="experience-title" title={heading} sub="My journey so far" />

        {/* Phones: a slider of job cards. md and up: the timeline (its line
            sits outside the list — lists may only contain <li>). */}
        <div className="relative">
        <span className="hidden md:block absolute left-[13px] top-2 bottom-2 w-[2px] bg-gradient-to-b from-blue via-violet to-transparent" aria-hidden="true" />
        <Carousel label="Work experience" itemLabel="Job" autoPlay={false} mobileOnly desktopClass="md:block md:pl-12" slideClass="w-[88%] md:w-auto md:mb-6 md:last:mb-0">
          {jobs.map((job) => (
            <div key={`${job.company}-${job.date}`} className="w-full">
              <span
                className={`hidden md:flex absolute -left-12 top-6 w-7 h-7 rounded-full items-center justify-center ${
                  job.current ? 'bg-gradient-to-br from-blue to-teal shadow-[0_0_0_6px_rgba(59,130,246,0.18)]' : 'bg-bg-raised border-2 border-blue/60'
                }`}
                aria-hidden="true"
              >
                <Briefcase size={12} className="text-white" />
              </span>
              <article className="h-full glass glass-hover rounded-2xl p-5 md:p-7">
                <div className="flex items-start gap-4">
                  <CompanyLogo job={job} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <p className="text-[13.5px] font-semibold text-teal">{job.date}</p>
                      {job.current && (
                        <span className="text-[11px] font-bold uppercase tracking-wider text-bg bg-amber px-2 py-0.5 rounded-full">Current</span>
                      )}
                    </div>
                    <h3 className="text-[20px] font-bold mt-1">{job.role}</h3>
                    {companyInfo(job).website ? (
                      <a
                        href={companyInfo(job).website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-text-dim text-[14.5px] hover:text-teal transition-colors"
                      >
                        {job.company}
                      </a>
                    ) : (
                      <p className="text-text-dim text-[14.5px]">{job.company}</p>
                    )}
                  </div>
                </div>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {(job.points || []).map((p) => (
                    <li key={p} className="relative pl-5 text-text-body text-[14.5px] leading-relaxed">
                      <span className="absolute left-0 top-[9px] w-1.5 h-1.5 rounded-full bg-amber" aria-hidden="true" />
                      {p}
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          ))}
        </Carousel>
        </div>
      </div>
    </section>
  );
}
