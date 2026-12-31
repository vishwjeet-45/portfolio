import { useEffect, useState } from 'react';
import { collection, getCountFromServer, getDocs, onSnapshot, query, where } from 'firebase/firestore';
import { BarChart3, Eye, Users, FolderKanban, FileText, Home, BookOpen, Download, MessageCircle, Mail, Phone, Send, MonitorPlay, Sparkles, MessageSquare, WifiOff } from 'lucide-react';
import { adminDb as db } from '../adminDb';
import { useContent } from '../../context/ContentContext';
import { projectSlug } from '../../seo';
import { IGNORE_KEY } from '../../hooks/usePageView';

// Read-only view of the pageViews counters written by usePageView.
// Saves nothing itself, so it is a standalone tab.

const fmt = (n) => (n || 0).toLocaleString('en-IN');

function fmtDate(ts) {
  const d = ts?.toDate?.();
  if (!d) return '—';
  return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function StatCard({ icon: Icon, label, value, hint }) {
  return (
    <div className="border border-line rounded-lg p-4 bg-bg">
      <div className="flex items-center gap-2 text-text-dim text-xs font-mono">
        <Icon size={14} /> {label}
      </div>
      <div className="text-2xl font-extrabold text-text mt-1.5">{fmt(value)}</div>
      {hint && <div className="text-[11px] text-text-dim mt-1">{hint}</div>}
    </div>
  );
}

function CounterTable({ title, icon: Icon, rows, empty }) {
  const totalViews = rows.reduce((s, r) => s + (r.views || 0), 0);
  const totalVisitors = rows.reduce((s, r) => s + (r.visitors || 0), 0);
  return (
    <section className="mt-8">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text mb-3">
        <Icon size={15} className="text-amber" /> {title}
      </h3>
      {rows.length === 0 ? (
        <div className="text-sm text-text-dim font-mono">{empty}</div>
      ) : (
        <div className="border border-line rounded-lg overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] font-mono uppercase tracking-wide text-text-dim border-b border-line">
                <th className="px-4 py-2.5 font-normal">Page</th>
                <th className="px-4 py-2.5 font-normal text-right">Views</th>
                <th className="px-4 py-2.5 font-normal text-right">Visitors</th>
                <th className="px-4 py-2.5 font-normal text-right">Last viewed</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key} className="border-b border-line last:border-b-0">
                  <td className="px-4 py-2.5 text-text">
                    {r.name}
                    {r.note && <span className="ml-2 text-[10px] font-mono uppercase text-text-dim border border-line px-1.5 py-0.5 rounded">{r.note}</span>}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-text">{fmt(r.views)}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-text-dim">{fmt(r.visitors)}</td>
                  <td className="px-4 py-2.5 text-right text-xs text-text-dim whitespace-nowrap">{fmtDate(r.lastViewedAt)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-line font-bold">
                <td className="px-4 py-2.5 text-text">Total</td>
                <td className="px-4 py-2.5 text-right font-mono text-amber">{fmt(totalViews)}</td>
                <td className="px-4 py-2.5 text-right font-mono text-text-dim">{fmt(totalVisitors)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
}

// Known items first (with their counters, 0 if never viewed), then counters
// for items since renamed or deleted, sorted by views.
function buildRows(known, counters) {
  const rows = known.map((k) => ({ ...k, ...counters[k.slug], key: k.slug }));
  for (const [slug, c] of Object.entries(counters)) {
    if (!known.some((k) => k.slug === slug)) rows.push({ key: slug, name: `/${slug}`, note: 'removed', ...c });
  }
  return rows.sort((a, b) => (b.views || 0) - (a.views || 0));
}

export default function AnalyticsAdmin() {
  const { content } = useContent();
  const [counters, setCounters] = useState(null);
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState('');
  const [queries, setQueries] = useState(null);
  const [ignoreMe, setIgnoreMe] = useState(() => localStorage.getItem(IGNORE_KEY) === '1');

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'pageViews'),
      (snap) => setCounters(snap.docs.map((d) => d.data())),
      () => setError('Analytics load nahi ho paye — Firestore rules publish kiye hain? (ADMIN_SETUP.md dekho)')
    );
    // Contact form submissions = the saved queries (Admin → Queries).
    getCountFromServer(query(collection(db, 'private'), where('kind', '==', 'query')))
      .then((snap) => setQueries(snap.data().count))
      .catch(() => {});
    getDocs(collection(db, 'blogs'))
      .then((snap) => setPosts(snap.docs.map((d) => ({ slug: d.id, title: d.data().title, published: d.data().published }))))
      .catch(() => {});
    return () => unsub();
  }, []);

  function toggleIgnore(e) {
    const on = e.target.checked;
    localStorage.setItem(IGNORE_KEY, on ? '1' : '0');
    setIgnoreMe(on);
  }

  const byType = (type) => Object.fromEntries((counters || []).filter((c) => c.type === type).map((c) => [c.slug, c]));
  const one = (type, slug) => (counters || []).find((c) => c.type === type && c.slug === slug) || {};

  const site = one('site', 'site');
  const home = one('home', 'home');
  const blogList = one('blogList', 'blog');

  const projectRows = buildRows(
    (content.projects.items || []).map((p) => ({ slug: projectSlug(p), name: p.name.split(' — ')[0], note: p.hidden ? 'hidden' : '' })),
    byType('project')
  );
  const blogRows = buildRows(
    posts.map((p) => ({ slug: p.slug, name: p.title || p.slug, note: p.published ? '' : 'draft' })),
    byType('blog')
  );
  const sum = (rows) => rows.reduce((s, r) => s + (r.views || 0), 0);

  return (
    <div>
      <h2 className="flex items-center gap-2 text-lg font-bold text-text mb-1">
        <BarChart3 size={18} className="text-amber" /> Analytics
      </h2>
      <p className="text-xs text-text-dim mb-5 leading-relaxed">
        <b>Views</b> = page kitni baar khula (ek browser session me ek page ek hi baar gina jata hai, refresh se nahi badhta).{' '}
        <b>Visitors</b> = kitne alag browsers/log aaye. Bots aur localhost count nahi hote. Numbers live update hote hain.
      </p>

      <label className="flex items-center gap-2 text-xs text-text-dim font-mono mb-6 cursor-pointer">
        <input type="checkbox" checked={ignoreMe} onChange={toggleIgnore} className="accent-amber" />
        Is browser ke visits count mat karo (apne khud ke visits alag rakhne ke liye)
      </label>

      {error && <div className="text-sm text-red-400 mb-4">{error}</div>}
      {counters === null && !error && <div className="text-text-dim text-sm font-mono">Loading…</div>}

      {counters !== null && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            <StatCard icon={Users} label="Website visitors" value={site.visitors} hint="Unique log jo site pe aaye" />
            <StatCard icon={Eye} label="Total visits" value={site.views} hint={`Last visit: ${fmtDate(site.lastViewedAt)}`} />
            <StatCard icon={Home} label="Home page views" value={home.views} hint={`${fmt(home.visitors)} visitors`} />
            <StatCard icon={FolderKanban} label="Project views" value={sum(projectRows)} hint="Sabhi project pages milake" />
            <StatCard icon={FileText} label="Blog post views" value={sum(blogRows)} hint="Sabhi blog posts milake" />
            <StatCard icon={BookOpen} label="Blog list views" value={blogList.views} hint={`${fmt(blogList.visitors)} visitors · /blog`} />
          </div>

          <section className="mt-8">
            <h3 className="flex items-center gap-2 text-sm font-bold text-text mb-1">
              <Send size={15} className="text-amber" /> Actions
            </h3>
            <p className="text-[11px] text-text-dim mb-3">Clicks = kitni baar click hua · visitors = kitne alag browsers ne kiya. (Ye tracking 30 Dec 2026 se shuru hui.)</p>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              <StatCard icon={Send} label="Contact form submissions" value={queries} hint="Queries tab me saved messages" />
              {[
                ['cv-download', Download, 'CV downloads'],
                ['whatsapp-click', MessageCircle, 'WhatsApp clicks'],
                ['email-click', Mail, 'Email clicks'],
                ['phone-click', Phone, 'Phone clicks'],
                ['demo-open', MonitorPlay, 'Live demo opens'],
                ['chat-open', Sparkles, 'Chatbot opened'],
                ['chat-question', MessageSquare, 'Chatbot questions'],
                ['chat-offline', WifiOff, 'Answered without AI'],
              ].map(([slug, Icon, label]) => {
                const c = one('event', slug);
                return <StatCard key={slug} icon={Icon} label={label} value={c.views} hint={`${fmt(c.visitors)} visitors · last: ${fmtDate(c.lastViewedAt)}`} />;
              })}
            </div>
          </section>

          <CounterTable title="Projects" icon={FolderKanban} rows={projectRows} empty="Koi project nahi hai." />
          <CounterTable title="Blog posts" icon={FileText} rows={blogRows} empty="Koi blog post nahi hai." />
        </>
      )}
    </div>
  );
}
