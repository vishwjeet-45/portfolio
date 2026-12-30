import { useEffect, useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowRight, ExternalLink, ImageOff, Check, ChevronRight } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import NotFound from './NotFound';
import ShareButton from './ShareButton';
import useSeo from '../hooks/useSeo';
import usePageView from '../hooks/usePageView';
import { optimizedImage, projectMeta, projectPath, projectSlug, projectTag, ROLE } from '../seo';
import { parseVideo } from '../video';
import { VideoPlayer } from './VideoMedia';

// Comments are stored against the project's position (projectIndex), so the
// slug is resolved back to that index.
function findProject(items, slug) {
  const bySlug = items.findIndex((p) => projectSlug(p) === slug);
  if (bySlug !== -1) return { project: items[bySlug], index: bySlug, legacy: false };
  // Old URLs were /projects/<index> — still resolve them, then redirect.
  if (/^\d+$/.test(slug) && items[Number(slug)]) return { project: items[Number(slug)], index: Number(slug), legacy: true };
  return { project: null, index: -1, legacy: false };
}

// Results: [{ value: '780+', label: 'API routes in production' }].
function Results({ items }) {
  const list = (items || []).filter((r) => r?.value && r?.label);
  if (!list.length) return null;
  return (
    <section aria-labelledby="results-title" className="mb-10">
      <h2 id="results-title" className="text-[22px] font-bold mb-4">Results</h2>
      <dl className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(170px,1fr))' }}>
        {list.map((r) => (
          <div key={`${r.value}-${r.label}`} className="glass rounded-2xl p-5 flex flex-col-reverse">
            <dt className="text-[13.5px] text-text-dim mt-1.5 leading-snug">{r.label}</dt>
            <dd className="text-[28px] font-extrabold leading-none text-gradient">{r.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

// Architecture: one line per layer, top to bottom — "Layer: part, part".
// Drawn as stacked boxes with arrows; it stays readable on a phone.
function parseLayers(lines) {
  return (lines || [])
    .map((line) => {
      const i = line.indexOf(':');
      const title = (i > -1 ? line.slice(0, i) : '').trim();
      const parts = (i > -1 ? line.slice(i + 1) : line).split(',').map((x) => x.trim()).filter(Boolean);
      return { title, parts };
    })
    .filter((l) => l.parts.length);
}

function Architecture({ lines, name }) {
  const layers = parseLayers(lines);
  if (layers.length < 2) return null;
  return (
    <section aria-labelledby="architecture-title" className="mb-10">
      <h2 id="architecture-title" className="text-[22px] font-bold mb-4">Architecture</h2>
      <figure className="glass rounded-2xl p-4 sm:p-6">
        <ol className="flex flex-col items-stretch" aria-label={`${name} architecture, top to bottom`}>
          {layers.map((l, i) => (
            <li key={`${l.title}-${i}`} className="flex flex-col items-center">
              <div className="w-full rounded-xl border border-white/10 bg-bg/40 p-3 sm:p-4 sm:flex sm:items-center sm:gap-4">
                {l.title && <p className="text-[11.5px] font-mono font-bold uppercase tracking-wider text-amber mb-2 sm:mb-0 sm:w-36 sm:shrink-0">{l.title}</p>}
                <ul className="flex flex-wrap gap-2">
                  {l.parts.map((part) => (
                    <li key={part} className="text-[13.5px] text-text bg-blue/10 border border-blue/30 px-3 py-1.5 rounded-lg">{part}</li>
                  ))}
                </ul>
              </div>
              {i < layers.length - 1 && <ArrowDown size={20} className="my-1.5 text-teal" aria-hidden="true" />}
            </li>
          ))}
        </ol>
      </figure>
    </section>
  );
}

function ProjectSeo({ project }) {
  useSeo(projectMeta(project));
  return null;
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const { content, loading } = useContent();
  const items = content.projects.items || [];
  const { project, legacy } = findProject(items, slug);
  const [activeImg, setActiveImg] = useState(0);
  // Counted only once the project is known to exist and is visible.
  usePageView('project', project && !project.hidden && !legacy ? projectSlug(project) : null);

  // The router keeps the previous scroll position, so without this the page
  // could open scrolled down. Always start at the top.
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    setActiveImg(0);
  }, [slug]);

  if (!project || project.hidden) {
    // A project added from the admin may not be in the built HTML yet —
    // wait for Firestore before deciding it doesn't exist.
    if (loading) return <div className="min-h-screen" />;
    return <NotFound />;
  }
  if (legacy) {
    // Numeric URLs refer to the saved order — wait for the live content.
    if (loading) return <div className="min-h-screen" />;
    return <Navigate to={projectPath(project)} replace />;
  }

  const screenshots = project.screenshots || [];
  const hasVideo = Boolean(parseVideo(project.videoUrl));
  const shortName = project.name.split(' — ')[0];
  const techs = (project.tech || '').split('·').map((t) => t.trim()).filter(Boolean);
  const listSections = [
    { title: 'Key features', items: project.highlights },
    { title: 'My contribution', items: project.responsibilities },
    { title: 'Challenges & solutions', items: project.challenges },
  ].filter((s) => s.items && s.items.length > 0);

  return (
    <div className="relative min-h-screen">
      <ProjectSeo project={project} />
      <div className="absolute inset-x-0 top-0 h-[480px] bg-aurora pointer-events-none" aria-hidden="true" />
      <main className="relative max-w-[1080px] mx-auto px-5 sm:px-7 py-10 md:py-14">
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex flex-wrap items-center gap-1.5 text-[13.5px] text-text-dim">
            <li>
              <Link to="/" className="hover:text-teal">Home</Link>
            </li>
            <li className="flex items-center gap-1.5">
              <ChevronRight size={14} aria-hidden="true" className="shrink-0" />
              <a href="/#projects" className="hover:text-teal">Projects</a>
            </li>
            <li className="flex items-center gap-1.5 min-w-0 text-text" aria-current="page">
              <ChevronRight size={14} aria-hidden="true" className="shrink-0" />
              <span className="truncate">{shortName}</span>
            </li>
          </ol>
        </nav>

        <p className="font-mono text-text-dim text-xs mb-2">{projectTag(project.tag, items.filter((p) => !p.hidden).indexOf(project) + 1)}</p>
        <div className="flex items-start justify-between gap-4 mb-4">
          <h1 className="text-[clamp(28px,5vw,46px)] font-extrabold tracking-tight leading-tight">{project.name}</h1>
          <ShareButton
            path={projectPath(project)}
            title={`${shortName} — Vishwjeet Kumar`}
            text={`${shortName} — a project by Vishwjeet Kumar, ${ROLE}`}
            label="Share this project"
            className="shrink-0 mt-1"
          />
        </div>
        <p className="max-w-[760px] text-[17px] text-text-body leading-relaxed mb-6">{project.desc}</p>

        {project.feats?.length > 0 && (
          <ul className="flex flex-wrap gap-2 mb-8" aria-label="Highlights">
            {project.feats.map((f) => (
              <li key={f} className="text-[12.5px] text-teal border border-teal/25 bg-teal/5 px-2.5 py-1 rounded-md">{f}</li>
            ))}
          </ul>
        )}

        {hasVideo && (
          <div className="mb-6 glass rounded-2xl overflow-hidden">
            <VideoPlayer url={project.videoUrl} title={`${shortName} — video walkthrough`} />
          </div>
        )}

        {screenshots.length > 0 ? (
          <div className="mb-10">
            <div className="glass rounded-2xl overflow-hidden mb-3">
              <img
                src={optimizedImage(screenshots[activeImg], 1280)}
                alt={`${shortName} — screenshot ${activeImg + 1} of ${screenshots.length}`}
                width={1280}
                height={720}
                fetchPriority={activeImg === 0 ? 'high' : undefined}
                className="w-full h-auto max-h-[540px] object-contain bg-[#0A1128]"
              />
            </div>
            {screenshots.length > 1 && (
              <div className="flex flex-wrap gap-2.5">
                {screenshots.map((url, i) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setActiveImg(i)}
                    aria-label={`Show screenshot ${i + 1}`}
                    aria-pressed={activeImg === i}
                    className={`w-20 h-14 rounded-lg overflow-hidden border-2 transition-colors ${
                      activeImg === i ? 'border-amber' : 'border-line hover:border-teal'
                    }`}
                  >
                    <img src={optimizedImage(url, 160)} alt={`${shortName} — screenshot ${i + 1}`} loading="lazy" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : hasVideo ? (
          <div className="mb-4" />
        ) : (
          <div className="mb-10 glass rounded-2xl p-10 flex flex-col items-center justify-center gap-2 text-text-dim">
            <ImageOff size={22} aria-hidden="true" />
            <span className="text-xs">Screenshots are not public for this project</span>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[1fr_300px] mb-10">
          <section aria-labelledby="overview-title">
            <h2 id="overview-title" className="text-[22px] font-bold mb-3">Project overview</h2>
            <p className="text-[16px] text-text-body leading-relaxed whitespace-pre-wrap">{project.longDescription || project.desc}</p>
          </section>

          <aside className="glass rounded-2xl p-6 h-fit flex flex-col gap-5">
            {project.role && (
              <div>
                <h2 className="text-[12px] uppercase tracking-wider text-text-dim mb-1">My role</h2>
                <p className="text-[15px] text-amber font-semibold">{project.role}</p>
              </div>
            )}
            {techs.length > 0 && (
              <div>
                <h2 className="text-[12px] uppercase tracking-wider text-text-dim mb-2">Tech stack</h2>
                <ul className="flex flex-wrap gap-1.5">
                  {techs.map((t) => (
                    <li key={t} className="text-[12.5px] text-text bg-white/[0.05] border border-white/10 px-2.5 py-1 rounded-md">{t}</li>
                  ))}
                </ul>
              </div>
            )}
            {project.links?.length > 0 && (
              <div>
                <h2 className="text-[12px] uppercase tracking-wider text-text-dim mb-2">Links</h2>
                <ul className="flex flex-col gap-2">
                  {project.links.map(({ label, href }) => {
                    // Links to this site ("/vue-scheduler", "/demos/…") open in the same tab.
                    const internal = href?.startsWith('/');
                    return (
                      <li key={label}>
                        <a href={href} {...(internal ? {} : { target: '_blank', rel: 'noopener noreferrer' })} className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-teal hover:underline">
                          {internal ? <ArrowRight size={14} aria-hidden="true" /> : <ExternalLink size={14} aria-hidden="true" />} {label}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </aside>
        </div>

        <Results items={project.results} />
        <Architecture lines={project.architecture} name={shortName} />

        {listSections.length > 0 && (
          <div className="grid gap-5 mb-10" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(290px,1fr))' }}>
            {listSections.map(({ title, items: list }) => (
              <section key={title} className="glass rounded-2xl p-6">
                <h2 className="text-[17px] font-bold mb-3">{title}</h2>
                <ul className="flex flex-col gap-2.5">
                  {list.filter(Boolean).map((item) => (
                    <li key={item} className="flex gap-2.5 text-[14.5px] text-text-body leading-relaxed">
                      <Check size={16} className="text-teal shrink-0 mt-1" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}

        {project.outcome && (
          <section className="max-w-[760px] border-l-2 border-teal pl-5 mb-10">
            <h2 className="text-teal text-[15px] font-bold mb-1.5">Outcome</h2>
            <p className="text-[15.5px] text-text-body leading-relaxed whitespace-pre-wrap">{project.outcome}</p>
          </section>
        )}

        <a href="/#projects" className="btn-outline">
          <ArrowLeft size={16} aria-hidden="true" /> Back to all projects
        </a>

      </main>
    </div>
  );
}
