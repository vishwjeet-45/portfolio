import { useEffect, useRef } from 'react';
import { SectionHeading } from './ui';

// "Skill → project → who it's for" diagram with dots running along the links.
// One SVG with a fixed viewBox (it scales, so the layout never breaks); phones
// get a narrower SVG with short labels so the text stays readable. Every link
// is real: a skill joins a project only if it is in that project's tech list.

const N = (id, t, s = t) => ({ id, t, s });

const COLS = [
  { title: 'Skill', kind: 'src', nodes: [
    N('s1', 'Laravel & PHP 8', 'Laravel · PHP'), N('s2', 'Vue 3 · Inertia.js', 'Vue 3'), N('s3', 'TypeScript · Vitest', 'TypeScript'),
    N('s4', 'React Native'), N('s5', 'PostgreSQL · MySQL · MSSQL', 'SQL databases'), N('s6', 'Redis · Laravel Reverb', 'Redis · Reverb'),
    N('s7', 'Multi-tenancy'), N('s8', 'AI · OpenRouter'),
  ] },
  { title: 'Used in', kind: 'mid', nodes: [
    N('p1', 'Support on Wheels'), N('p2', 'Vue Scheduler (npm)', 'Vue Scheduler'), N('p3', 'Tenon ClientSphere'),
    N('p4', 'JobBot (Packagist)', 'JobBot'), N('p5', 'Hospital Management', 'Hospital Mgmt'), N('p6', 'AI Job Portal'),
  ] },
  { title: 'Built for', kind: 'out', nodes: [
    N('u1', 'NDIS providers'), N('u2', 'Enterprise teams'), N('u3', 'Clinics & hospitals', 'Clinics'),
    N('u4', 'Developers'), N('u5', 'Recruiters & job seekers', 'Recruiters'),
  ] },
];

const LINKS = [
  ['s1', 'p1'], ['s1', 'p3'], ['s1', 'p4'], ['s1', 'p5'], ['s1', 'p6'],
  ['s2', 'p2'], ['s2', 'p3'], ['s2', 'p5'], ['s3', 'p2'], ['s4', 'p1'],
  ['s5', 'p1'], ['s5', 'p3'], ['s5', 'p5'], ['s5', 'p6'], ['s6', 'p1'],
  ['s7', 'p1'], ['s7', 'p5'], ['s8', 'p4'], ['s8', 'p6'],
  ['p1', 'u1'], ['p2', 'u4'], ['p3', 'u2'], ['p4', 'u4'], ['p5', 'u3'], ['p6', 'u5'],
];

const LAYOUTS = {
  d: { W: 860, colx: [120, 430, 745], w: [200, 230, 190], nh: 38, font: 14, gap: 0.7, r: 3.2 },
  m: { W: 360, colx: [46, 180, 312], w: [86, 102, 90], nh: 26, font: 9.5, gap: 0.62, r: 2.6 },
};

function layout(key) {
  const L = LAYOUTS[key];
  const top = 44;
  const most = Math.max(...COLS.map((c) => c.nodes.length));
  const body = most * L.nh + (most - 1) * L.nh * L.gap;
  const pos = {};
  COLS.forEach((c, ci) => {
    const step = body / c.nodes.length;
    c.nodes.forEach((n, ni) => { pos[n.id] = { x: L.colx[ci], y: top + step * ni + step / 2, w: L.w[ci] }; });
  });
  const paths = LINKS.map(([a, b]) => {
    const A = pos[a], B = pos[b];
    const x1 = A.x + A.w / 2, x2 = B.x - B.w / 2, k = (x2 - x1) / 2;
    return `M${x1} ${A.y.toFixed(1)} C ${x1 + k} ${A.y.toFixed(1)}, ${x2 - k} ${B.y.toFixed(1)}, ${x2} ${B.y.toFixed(1)}`;
  });
  return { ...L, H: Math.round(top + body + 18), pos, paths };
}

const VIEWS = { d: layout('d'), m: layout('m') };

const LABEL = 'Diagram: my skills (Laravel and PHP, Vue 3, TypeScript, React Native, SQL databases, Redis and Laravel Reverb, multi-tenancy, AI with OpenRouter) and the projects I used them in: Support on Wheels for NDIS providers, Vue Scheduler and JobBot for developers, Tenon ClientSphere for enterprise teams, Hospital Management for clinics and hospitals, and AI Job Portal for recruiters and job seekers.';

function FlowSvg({ view }) {
  const v = VIEWS[view];
  const short = view === 'm';
  return (
    <svg
      viewBox={`0 0 ${v.W} ${v.H}`}
      className={`skillflow ${short ? 'block sm:hidden' : 'hidden sm:block'} w-full max-w-[920px] mx-auto h-auto`}
      {...(short ? { 'aria-hidden': true } : { role: 'img', 'aria-label': LABEL })}
    >
      {COLS.map((c, ci) => (
        <text key={c.title} className="colh" x={v.colx[ci]} y="24" fontSize={v.font - 1}>{c.title}</text>
      ))}
      <g className="lk">
        {v.paths.map((d, i) => <path key={i} id={`sf${view}${i}`} d={d} />)}
      </g>
      {v.paths.map((_, i) => (
        <circle key={i} r={v.r} className={i % 3 ? 'pk' : 'pk alt'}>
          <animateMotion dur={`${(2.2 + (i % 4) * 0.45).toFixed(2)}s`} begin={`-${((i * 0.37) % 3).toFixed(2)}s`} repeatCount="indefinite">
            <mpath href={`#sf${view}${i}`} />
          </animateMotion>
        </circle>
      ))}
      {COLS.map((c) => c.nodes.map((n) => {
        const p = v.pos[n.id];
        return (
          <g key={n.id} className={`nd ${c.kind}`}>
            <rect x={p.x - p.w / 2} y={p.y - v.nh / 2} width={p.w} height={v.nh} rx={c.kind === 'mid' ? v.nh / 2 : 8} />
            <text x={p.x} y={p.y} dy="0.35em" fontSize={v.font}>{short ? n.s : n.t}</text>
          </g>
        );
      }))}
    </svg>
  );
}

export default function SkillFlow() {
  const ref = useRef(null);

  // Dots only move while the diagram is on screen.
  useEffect(() => {
    const box = ref.current;
    if (!box || typeof IntersectionObserver === 'undefined') return undefined;
    const svgs = [...box.querySelectorAll('svg')];
    const io = new IntersectionObserver(([e]) => {
      svgs.forEach((s) => (e.isIntersecting ? s.unpauseAnimations?.() : s.pauseAnimations?.()));
    }, { threshold: 0.1 });
    io.observe(box);
    return () => io.disconnect();
  }, []);

  return (
    <section id="skill-flow" aria-labelledby="skill-flow-title" className="relative py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-7">
        <SectionHeading id="skill-flow-title" title="Every skill, shipped in a real project" sub="Each line joins a skill to a project I shipped with it, and the people that project was built for." />
        <div ref={ref} className="rounded-2xl border border-line bg-[#0A1128] overflow-hidden shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)]">
          <div className="flex items-center gap-3 px-4 sm:px-5 py-3 border-b border-line text-[13px] text-text-dim">
            <span className="font-bold text-text">From skill to shipped project</span>
            <span className="ml-auto text-[12px] opacity-75">Simplified view</span>
          </div>
          <div className="px-1.5 py-2.5 sm:p-3.5">
            <FlowSvg view="d" />
            <FlowSvg view="m" />
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-4 sm:px-5 py-3 border-t border-line text-[13px] text-text-dim">
            <span><b className="text-text">6</b> projects shipped</span>
            <span><b className="text-text">2</b> open-source packages</span>
            <span><b className="text-text">3.5+</b> years in production</span>
            <a href="#skills" className="sm:ml-auto font-bold text-teal hover:text-amber">See all skills ↓</a>
          </div>
        </div>
      </div>
    </section>
  );
}
