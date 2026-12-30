import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check, ChevronRight, Copy, ExternalLink, Package, Play } from 'lucide-react';
import { FaGithub } from 'react-icons/fa6';
import Header from './Header';
import Footer from './Footer';
import NotFound from './NotFound';
import Markdown from './blog/Markdown';
import useSeo from '../hooks/useSeo';
import { VS, GUIDES, guidePath } from '../vueScheduler';
import { LANDING, GUIDE_CONTENT } from '../vueSchedulerContent';
import { vueSchedulerMeta, vueSchedulerGuideMeta } from '../seo';

// /vue-scheduler — product page for the open-source package, written for
// developers searching for a free Vue 3 scheduler (the /projects page is the
// recruiter-facing case study). /vue-scheduler/<guide> — the how-to guides.

function CopyCommand({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };
  return (
    <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/40 pl-4 pr-1.5 py-1.5 font-mono text-[14px] max-w-full">
      <span className="text-teal select-none" aria-hidden="true">$</span>
      <code className="min-w-0 overflow-x-auto whitespace-nowrap text-text">{text}</code>
      <button type="button" onClick={copy} className="ml-auto shrink-0 inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[12.5px] text-text-dim hover:text-teal hover:bg-white/5" aria-label="Copy install command">
        {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
        <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
      </button>
    </div>
  );
}

function Code({ children, label }) {
  return (
    <figure className="min-w-0">
      {label && <figcaption className="mb-2 text-[12px] font-mono uppercase tracking-wider text-text-dim">{label}</figcaption>}
      <pre className="overflow-x-auto rounded-xl border border-white/10 bg-black/40 p-4 text-[13px] leading-relaxed text-text-body">
        <code>{children}</code>
      </pre>
    </figure>
  );
}

function Links({ center = false }) {
  return (
    <div className={`flex flex-wrap gap-3 ${center ? 'justify-center' : ''}`}>
      <a href={VS.demo} className="btn-primary">
        <Play size={16} aria-hidden="true" /> Live demo
      </a>
      <a href={VS.github} target="_blank" rel="noopener noreferrer" className="btn-outline">
        <FaGithub size={16} aria-hidden="true" /> GitHub
      </a>
      <a href={VS.npm} target="_blank" rel="noopener noreferrer" className="btn-outline">
        <Package size={16} aria-hidden="true" /> npm
      </a>
    </div>
  );
}

function GuideNav({ current }) {
  return (
    <nav aria-label="Vue Scheduler guides" className="flex flex-wrap gap-2">
      <Link to={VS.path} aria-current={current ? undefined : 'page'} className={`rounded-full border px-3.5 py-1.5 text-[13.5px] ${current ? 'border-white/10 text-text-dim hover:text-teal hover:border-teal/50' : 'border-teal/60 text-teal'}`}>
        Overview
      </Link>
      {GUIDES.map((g) => (
        <Link key={g.slug} to={guidePath(g)} aria-current={current === g.slug ? 'page' : undefined} className={`rounded-full border px-3.5 py-1.5 text-[13.5px] ${current === g.slug ? 'border-teal/60 text-teal' : 'border-white/10 text-text-dim hover:text-teal hover:border-teal/50'}`}>
          {g.nav}
        </Link>
      ))}
    </nav>
  );
}

function Shell({ children, wide = false }) {
  return (
    <div id="top" className="relative min-h-screen flex flex-col">
      <Header />
      <div className="absolute inset-x-0 top-0 h-[480px] bg-aurora pointer-events-none" aria-hidden="true" />
      <main id="main" className={`relative grow w-full ${wide ? 'max-w-[1100px]' : 'max-w-[820px]'} mx-auto px-5 sm:px-7 pt-[110px] pb-16`}>
        {children}
      </main>
      <Footer />
    </div>
  );
}

function Crumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex flex-wrap items-center gap-1.5 text-[13.5px] text-text-dim">
        {items.map(([label, to], i) => (
          <li key={label} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight size={14} aria-hidden="true" />}
            {to ? <Link to={to} className="hover:text-teal">{label}</Link> : <span aria-current="page" className="text-text-body">{label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Landing() {
  useSeo(vueSchedulerMeta());
  return (
    <Shell wide>
      <Crumbs items={[['Home', '/'], ['Vue Scheduler']]} />

      <header className="max-w-[820px]">
        <p className="font-mono text-[13px] text-amber">{VS.name} · MIT licence</p>
        <h1 className="mt-3 text-[34px] sm:text-[46px] font-extrabold leading-[1.1] tracking-tight text-text">
          Free Vue 3 Scheduler &amp; Calendar Component
        </h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-body">
          An open-source scheduler for Vue 3 with month, week, day, list, <strong>resource and timeline views</strong>, drag &amp; drop, timezones and a REST data
          layer — all free under the MIT licence, with <strong>zero runtime dependencies</strong>. Built for booking, rostering and staff-scheduling apps.
        </p>
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-4">
          <CopyCommand text={LANDING.install} />
          <Links />
        </div>
      </header>

      <dl className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3">
        {LANDING.facts.map(([value, label]) => (
          <div key={label} className="glass rounded-2xl p-4">
            <dt className="sr-only">{label}</dt>
            <dd>
              <span className="block text-[26px] font-extrabold text-gradient">{value}</span>
              <span className="block mt-1 text-[13.5px] text-text-dim">{label}</span>
            </dd>
          </div>
        ))}
      </dl>

      <figure className="mt-10">
        <img
          src={LANDING.screenshots[0].src}
          alt={LANDING.screenshots[0].alt}
          width={LANDING.screenshots[0].w}
          height={LANDING.screenshots[0].h}
          fetchPriority="high"
          className="w-full h-auto rounded-2xl border border-white/10"
        />
        <figcaption className="mt-2 text-center text-[13px] text-text-dim">Week view with overlapping events and the current-time line.</figcaption>
      </figure>

      <section aria-labelledby="quick-start" className="mt-14">
        <h2 id="quick-start" className="text-[26px] font-bold text-text">Quick start</h2>
        <p className="mt-2 text-text-body">Install the package, register the plugin and its stylesheet, then render the component. Vue 3.3 or newer is the only requirement.</p>
        <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2">
          <Code label="main.ts">{LANDING.setup}</Code>
          <Code label="App.vue">{LANDING.usage}</Code>
        </div>
        <p className="mt-4 text-[14.5px] text-text-dim">
          Prefer a local import? <code className="text-teal">{"import { Scheduler } from '@vishwjeet/vue-scheduler'"}</code>. Using Nuxt? Wrap it in{' '}
          <code className="text-teal">{'<ClientOnly>'}</code>. TypeScript types are included.
        </p>
      </section>

      <section aria-labelledby="features" className="mt-14">
        <h2 id="features" className="text-[26px] font-bold text-text">Features</h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
          {LANDING.features.map((f) => (
            <li key={f.title} className="glass rounded-2xl p-5">
              <h3 className="text-[17px] font-bold text-text">{f.title}</h3>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-text-body">{f.text}</p>
              {f.href && (
                <Link to={f.href} className="mt-3 inline-flex items-center gap-1 text-[14px] text-teal hover:underline">
                  Read the guide <ArrowRight size={14} aria-hidden="true" />
                </Link>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="screenshots" className="mt-14">
        <h2 id="screenshots" className="text-[26px] font-bold text-text">Screenshots</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-3 items-start">
          {LANDING.screenshots.slice(1).map((s) => (
            <figure key={s.src}>
              <img src={s.src} alt={s.alt} width={s.w} height={s.h} loading="lazy" className="w-full h-auto rounded-xl border border-white/10" />
              <figcaption className="mt-2 text-[13px] text-text-dim">{s.alt}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section aria-labelledby="guides" className="mt-14">
        <h2 id="guides" className="text-[26px] font-bold text-text">Guides</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {GUIDES.map((g) => (
            <li key={g.slug}>
              <Link to={guidePath(g)} className="group glass glass-hover rounded-2xl p-5 flex items-start gap-3 h-full">
                <span className="min-w-0">
                  <span className="block text-[16.5px] font-bold text-text group-hover:text-teal">{g.title}</span>
                  <span className="block mt-1 text-[13.5px] text-text-dim line-clamp-2">{g.description}</span>
                </span>
                <ArrowRight size={18} className="ml-auto shrink-0 mt-1 text-teal" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[14.5px] text-text-dim">
          Full reference (every prop, event, slot and option):{' '}
          <a href={VS.docs} target="_blank" rel="noopener noreferrer" className="text-teal hover:underline">
            documentation on GitHub <ExternalLink size={13} className="inline -mt-0.5" aria-hidden="true" />
          </a>
          . The story behind it:{' '}
          <Link to={VS.blogPost} className="text-teal hover:underline">
            why I built a zero-dependency Vue 3 scheduler
          </Link>
          .
        </p>
      </section>

      <section aria-labelledby="faq" className="mt-14 max-w-[820px]">
        <h2 id="faq" className="text-[26px] font-bold text-text">FAQ</h2>
        <div className="mt-5 grid gap-3">
          {LANDING.faq.map((f) => (
            <details key={f.q} className="glass rounded-2xl p-5 group">
              <summary className="cursor-pointer list-none flex items-center justify-between gap-3 text-[16px] font-semibold text-text">
                <h3>{f.q}</h3>
                <ChevronRight size={18} className="shrink-0 text-teal transition-transform group-open:rotate-90" aria-hidden="true" />
              </summary>
              <p className="mt-3 text-[14.5px] leading-relaxed text-text-body">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <aside aria-label="Try it" className="mt-14 rounded-2xl border border-teal/30 bg-gradient-to-br from-blue/15 to-teal/10 p-6 sm:p-8 text-center">
        <p className="text-[22px] font-bold text-text">Try it in your browser</p>
        <p className="mt-1 text-text-body">The demo has every view, the resource timeline, themes, timezones and a mock REST API.</p>
        <div className="mt-5">
          <Links center />
        </div>
        <p className="mt-5 text-[13.5px] text-text-dim">
          Built and maintained by <Link to="/" className="text-teal hover:underline">Vishwjeet Kumar</Link>, a Laravel &amp; Vue.js developer.{' '}
          <Link to={VS.project} className="text-teal hover:underline">Read the case study</Link>.
        </p>
      </aside>
    </Shell>
  );
}

function Guide({ guide }) {
  useSeo(vueSchedulerGuideMeta(guide));
  const i = GUIDES.indexOf(guide);
  const next = GUIDES[(i + 1) % GUIDES.length];
  return (
    <Shell>
      <Crumbs items={[['Home', '/'], ['Vue Scheduler', VS.path], [guide.nav]]} />
      <article>
        <p className="font-mono text-[13px] text-amber">{VS.name} · Guide</p>
        <h1 className="mt-3 text-[30px] sm:text-[40px] font-extrabold leading-[1.15] tracking-tight text-text">{guide.title}</h1>
        <div className="mt-6">
          <GuideNav current={guide.slug} />
        </div>
        <Markdown source={GUIDE_CONTENT[guide.slug]} className="mt-8" />
      </article>
      <div className="mt-12 grid gap-4">
        <Link to={guidePath(next)} className="group glass glass-hover rounded-2xl p-5 flex items-center gap-3">
          <span className="min-w-0">
            <span className="block text-[11.5px] font-mono uppercase tracking-wider text-amber">Next guide</span>
            <span className="block text-[16.5px] font-bold text-text group-hover:text-teal">{next.title}</span>
          </span>
          <ArrowRight size={18} className="ml-auto shrink-0 text-teal" aria-hidden="true" />
        </Link>
        <div className="rounded-2xl border border-teal/30 bg-gradient-to-br from-blue/15 to-teal/10 p-5 sm:p-6">
          <p className="text-[18px] font-bold text-text">Free and MIT-licensed</p>
          <p className="mt-1 text-[14.5px] text-text-body">
            <code className="text-teal">{LANDING.install}</code>
          </p>
          <div className="mt-4">
            <Links />
          </div>
        </div>
      </div>
    </Shell>
  );
}

export default function VueSchedulerPage() {
  const { guide: slug } = useParams();
  if (!slug) return <Landing />;
  const guide = GUIDES.find((g) => g.slug === slug);
  return guide ? <Guide guide={guide} /> : <NotFound />;
}
