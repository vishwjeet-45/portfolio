import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, FolderGit2 } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { SectionHeading, techIcon } from './ui';
import Carousel from './Carousel';
import { optimizedImage, projectPath, projectTag } from '../seo';
import { parseVideo, youtubeThumb } from '../video';
import { BackgroundVideo } from './VideoMedia';

// Card cover: the first screenshot (or the video's thumbnail); when the
// project has a video it starts playing silently over it once the card is
// on screen.
function ProjectCover({ project }) {
  const video = parseVideo(project.videoUrl);
  return (
    <div className="relative w-full h-full">
      <ProjectImage project={project} video={video} />
      {video && <BackgroundVideo url={project.videoUrl} delay={800} className="absolute inset-0" />}
    </div>
  );
}

function ProjectImage({ project, video }) {
  const shot = project.screenshots?.[0];
  if (!shot && video?.kind === 'youtube') {
    return (
      <img
        src={youtubeThumb(video.id)}
        alt={`${project.name.split(' — ')[0]} video`}
        width={480}
        height={360}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover"
      />
    );
  }
  if (shot) {
    return (
      <img
        src={optimizedImage(shot, 640)}
        alt={`${project.name.split(' — ')[0]} screenshot`}
        width={640}
        height={360}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
      />
    );
  }
  const { Icon, color } = techIcon(project.tech);
  return (
    <div className="w-full h-full flex items-center justify-center bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.35),transparent_60%),radial-gradient(circle_at_80%_90%,rgba(139,92,246,0.35),transparent_55%)]">
      <Icon size={54} color={color} aria-hidden="true" />
    </div>
  );
}

export default function Projects() {
  const { content } = useContent();
  // Projects switched off in Admin → Projects ("Show on website") are skipped.
  const items = (content.projects.items || []).filter((p) => !p.hidden);
  if (items.length === 0) return null;
  return <ProjectsSection heading={content.projects.heading} items={items} />;
}

function ProjectsSection({ heading, items }) {

  return (
    <section id="projects" aria-labelledby="projects-title" className="relative py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-7">
        <SectionHeading id="projects-title" title={heading} sub="Some of my recent work — open a project for the full case study" />

        <div>
        <Carousel
          label="Projects"
          itemLabel="Project"
          interval={5000}
          slideClass="w-[88%] sm:w-[calc((100%-20px)/2)] lg:w-[calc((100%-40px)/3)]"
        >
          {items.map((p, i) => {
            const techs = (p.tech || '').split('·').map((t) => t.trim()).filter(Boolean);
            return (
                <article
                  key={p.name}
                  className={`group relative w-full glass glass-hover rounded-2xl overflow-hidden flex flex-col ${
                    p.highlight ? 'ring-1 ring-teal/50' : ''
                  }`}
                >
                  <div className="aspect-[16/9] overflow-hidden border-b border-white/10 bg-bg-raised">
                    <ProjectCover project={p} />
                  </div>
                  <div className="p-5 flex flex-col gap-3 grow">
                    <p className="text-[12px] font-mono text-text-dim">{projectTag(p.tag, i + 1)}</p>
                    <h3 className="text-[18px] font-bold leading-snug">
                      <Link to={projectPath(p)} className="after:absolute after:inset-0 after:content-[''] hover:text-teal transition-colors">
                        {p.name}
                      </Link>
                    </h3>
                    <p className="text-text-body text-[14px] leading-relaxed line-clamp-4">{p.desc}</p>
                    {p.role && (
                      <p className="text-[13px] text-text-dim line-clamp-2">
                        <span className="text-amber font-semibold">My role:</span> {p.role}
                      </p>
                    )}
                    {techs.length > 0 && (
                      <ul className="flex flex-wrap gap-1.5" aria-label="Technologies">
                        {techs.slice(0, 5).map((t) => (
                          <li key={t} className="text-[11.5px] text-teal border border-teal/25 bg-teal/5 px-2 py-0.5 rounded-md">
                            {t}
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="relative z-10 flex flex-wrap items-center gap-x-4 gap-y-2 pt-3 mt-auto border-t border-white/10 text-[13.5px] font-semibold">
                      <Link to={projectPath(p)} className="inline-flex items-center gap-1.5 text-teal hover:underline">
                        Details<span className="sr-only"> — {p.name.split(' — ')[0]}</span> <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                      {(p.links || []).map(({ label, href }) => {
                        // Links to this site ("/vue-scheduler", "/demos/…") open in the same tab.
                        const internal = href?.startsWith('/');
                        return (
                          <a
                            key={label}
                            href={href}
                            {...(internal ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                            className="inline-flex items-center gap-1.5 text-amber hover:underline"
                          >
                            {/github/i.test(label) ? <FolderGit2 size={14} aria-hidden="true" /> : internal ? <ArrowRight size={14} aria-hidden="true" /> : <ExternalLink size={14} aria-hidden="true" />}
                            {label}
                            <span className="sr-only"> — {p.name.split(' — ')[0]}{internal ? '' : ' (opens in a new tab)'}</span>
                          </a>
                        );
                      })}
                    </div>
                  </div>
                </article>
            );
          })}
        </Carousel>
        </div>
      </div>
    </section>
  );
}
