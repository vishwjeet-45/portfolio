import { Quote, User } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { StarRating } from './StarRatingWidgets';
import { SectionHeading } from './ui';
import { optimizedImage } from '../seo';

export default function Testimonials() {
  const { content } = useContent();
  const { heading, items } = content.testimonials || { heading: 'Testimonials', items: [] };

  if (!items || items.length === 0) return null;

  return (
    <section id="testimonials" aria-labelledby="testimonials-title" className="relative py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-7">
        <SectionHeading id="testimonials-title" title={heading} sub="What people I've worked with say" />
        <ul className="grid gap-5" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(290px,1fr))' }}>
          {items.map((t, i) => (
            <li key={i}>
              <figure className="h-full glass glass-hover rounded-2xl p-6 flex flex-col gap-4">
                <Quote size={22} className="text-amber shrink-0" aria-hidden="true" />
                {t.rating > 0 && <StarRating rating={t.rating} size={14} />}
                <blockquote className="text-text-body text-[14.5px] leading-relaxed grow">{t.quote}</blockquote>
                <figcaption className="flex items-center gap-3 pt-4 border-t border-white/10">
                  {t.imageUrl ? (
                    <img
                      src={optimizedImage(t.imageUrl, 96)}
                      alt={t.name}
                      width={44}
                      height={44}
                      loading="lazy"
                      className="w-11 h-11 rounded-full object-cover border border-white/15"
                    />
                  ) : (
                    <span className="w-11 h-11 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center text-text-dim" aria-hidden="true">
                      <User size={18} />
                    </span>
                  )}
                  <span>
                    <span className="block text-sm font-bold text-text">{t.name}</span>
                    <span className="block text-[12.5px] text-text-dim">{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
