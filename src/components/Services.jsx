import { AppWindow, Webhook, Smartphone, Palette, Cloud, Database, Code2 } from 'lucide-react';
import { SiLaravel, SiVuedotjs } from 'react-icons/si';
import { useContent } from '../context/ContentContext';
import { SectionHeading } from './ui';
import Carousel from './Carousel';

const ICONS = {
  web: [AppWindow, '#38D5F0'],
  laravel: [SiLaravel, '#FF2D20'],
  vue: [SiVuedotjs, '#42B883'],
  api: [Webhook, '#8B5CF6'],
  mobile: [Smartphone, '#3B82F6'],
  ui: [Palette, '#FF9F2E'],
  cloud: [Cloud, '#38D5F0'],
  database: [Database, '#5E9ED6'],
};

export default function Services() {
  const { content } = useContent();
  const { heading, subheading, items = [] } = content.services || {};
  if (items.length === 0) return null;

  return (
    <section id="services" aria-labelledby="services-title" className="relative py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-7">
        <SectionHeading id="services-title" title={heading} sub={subheading} />
        {/* Phones: a slider. md and up: the grid. */}
        <Carousel
          label="Services"
          itemLabel="Service"
          interval={5000}
          mobileOnly
          desktopClass="md:grid md:grid-cols-2 lg:grid-cols-3"
          slideClass="w-[85%] md:w-auto"
        >
          {items.map((s) => {
            const [Icon, color] = ICONS[(s.icon || '').toLowerCase()] || [Code2, '#38D5F0'];
            return (
              <div key={s.title} className="w-full glass glass-hover rounded-2xl p-6">
                <span className="w-12 h-12 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center mb-4" aria-hidden="true">
                  <Icon size={24} color={color} />
                </span>
                <h3 className="text-[17px] font-bold">{s.title}</h3>
                <p className="text-text-dim text-[14px] mt-1.5 leading-relaxed">{s.desc}</p>
              </div>
            );
          })}
        </Carousel>
      </div>
    </section>
  );
}
