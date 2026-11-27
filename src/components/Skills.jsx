import useReveal from '../hooks/useReveal';
import { useContent } from '../context/ContentContext';
import { SectionHeading, techIcon } from './ui';
import Carousel from './Carousel';

export default function Skills() {
  const cardsRef = useReveal();
  const groupsRef = useReveal();
  const { content } = useContent();
  const { heading, subheading, featured = [], groups } = content.skills;

  return (
    <section id="skills" aria-labelledby="skills-title" className="relative py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-7">
        <SectionHeading id="skills-title" title={heading} sub={subheading} />

        <ul ref={cardsRef} className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {featured.map((name) => {
            const { Icon, color } = techIcon(name);
            return (
              <li key={name} className="reveal glass glass-hover rounded-2xl py-5 px-2 flex flex-col items-center gap-3 text-center">
                <Icon size={38} color={color} aria-hidden="true" />
                <span className="text-[14px] font-bold text-text">{name}</span>
              </li>
            );
          })}
        </ul>

        <div ref={groupsRef} className="reveal mt-8">
          <Carousel
            label="Skill groups"
            itemLabel="Skill group"
            slideClass="w-[85%] sm:w-[calc((100%-20px)/2)] lg:w-[calc((100%-40px)/3)] xl:w-[calc((100%-60px)/4)]"
          >
          {groups.map((group) => (
            <div key={group.title} className="glass rounded-2xl p-5 w-full min-h-[230px]">
              <h3 className="text-[13px] font-bold uppercase tracking-wider text-teal mb-3">{group.title}</h3>
              <ul className="flex flex-wrap gap-2">
                {(group.items || []).map((label) => (
                  <li key={label} className="text-[13px] text-text-body bg-white/[0.04] border border-white/10 px-2.5 py-1 rounded-md">
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          </Carousel>
        </div>
      </div>
    </section>
  );
}
