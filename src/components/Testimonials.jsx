import { Quote, User } from 'lucide-react';
import { FaLinkedin } from 'react-icons/fa6';
import { useContent } from '../context/ContentContext';
import { StarRating } from './StarRatingWidgets';
import { SectionHeading } from './ui';
import Carousel from './Carousel';
import { optimizedImage } from '../seo';

// Approved testimonials (Firestore `testimonials`, see src/testimonials.js),
// featured first. Clients submit them on /review; the admin approves them.
function Card({ t }) {
  const role = [t.designation, t.company].filter(Boolean).join(', ');
  const rating = Math.round(Number(t.rating) || 0);
  return (
    <figure className={`w-full h-full glass glass-hover rounded-2xl p-6 flex flex-col gap-4 ${t.featured ? 'ring-1 ring-teal/50' : ''}`}>
      <div className="flex items-center justify-between gap-3">
        <Quote size={22} className="text-amber shrink-0" aria-hidden="true" />
        {rating > 0 && (
          <div role="img" aria-label={`Rated ${rating} out of 5`}>
            <StarRating rating={rating} size={14} />
          </div>
        )}
      </div>
      <blockquote className="text-text-body text-[14.5px] leading-relaxed grow whitespace-pre-line">{t.message}</blockquote>
      {t.project && (
        <p className="text-[12.5px] text-text-dim">
          <span className="text-amber font-semibold">Project:</span> {t.project}
        </p>
      )}
      <figcaption className="flex items-center gap-3 pt-4 border-t border-white/10">
        {t.photoUrl ? (
          <img
            src={optimizedImage(t.photoUrl, 96)}
            alt={t.name}
            width={44}
            height={44}
            loading="lazy"
            className="w-11 h-11 rounded-full object-cover border border-white/15 shrink-0"
          />
        ) : (
          <span className="w-11 h-11 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center text-text-dim shrink-0" aria-hidden="true">
            <User size={18} />
          </span>
        )}
        <span className="min-w-0">
          <span className="flex items-center gap-1.5 text-sm font-bold text-text">
            {t.name}
            {t.linkedinUrl && (
              <a href={t.linkedinUrl} target="_blank" rel="noopener noreferrer nofollow" className="text-[#0A66C2] hover:opacity-80">
                <FaLinkedin size={15} aria-hidden="true" />
                <span className="sr-only">{t.name} on LinkedIn (opens in a new tab)</span>
              </a>
            )}
          </span>
          {role && <span className="block text-[12.5px] text-text-dim">{role}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

export default function Testimonials() {
  const { content } = useContent();
  const heading = content.testimonials?.heading || 'Testimonials';
  const items = content.testimonials?.items || [];

  if (items.length === 0) return null;

  return (
    <section id="testimonials" aria-labelledby="testimonials-title" className="relative py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-7">
        <SectionHeading id="testimonials-title" title={heading} sub="What people I've worked with say" />
        {items.length > 3 ? (
          <Carousel label="Testimonials" itemLabel="Testimonial" interval={6000} slideClass="w-[88%] sm:w-[calc((100%-20px)/2)] lg:w-[calc((100%-40px)/3)]">
            {items.map((t, i) => (
              <Card key={t.id || i} t={t} />
            ))}
          </Carousel>
        ) : (
          <ul className="grid gap-5" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(290px,1fr))' }}>
            {items.map((t, i) => (
              <li key={t.id || i} className="flex">
                <Card t={t} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
