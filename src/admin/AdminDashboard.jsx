import { useEffect, useState } from 'react';
import { getDoc, setDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { LayoutGrid, LogOut, Save, ExternalLink, Check, AlertTriangle, FileText, Menu, X } from 'lucide-react';
import { auth } from '../firebaseAuth';
import { contentDocRef } from './adminDb';
import { scheduleRebuild } from './rebuild';
import { applyResumeContent, resolveContent } from '../contentSync';

import HeaderEditor from './sections/HeaderEditor';
import HeroEditor from './sections/HeroEditor';
import SummaryEditor from './sections/SummaryEditor';
import AboutEditor from './sections/AboutEditor';
import ServicesEditor from './sections/ServicesEditor';
import SkillsEditor from './sections/SkillsEditor';
import ExperienceEditor from './sections/ExperienceEditor';
import ProjectsEditor from './sections/ProjectsEditor';
import TestimonialsAdmin from './sections/TestimonialsAdmin';
import CertificationsEditor from './sections/CertificationsEditor';
import EducationEditor from './sections/EducationEditor';
import FooterEditor from './sections/FooterEditor';
import BlogAdmin from './sections/BlogAdmin';
import AnalyticsAdmin from './sections/AnalyticsAdmin';
import QueriesAdmin from './sections/QueriesAdmin';
import SmtpAdmin from './sections/SmtpAdmin';
import ComposeAdmin from './sections/ComposeAdmin';
import ResumeAdmin from './sections/ResumeAdmin';
import ChatbotEditor from './sections/ChatbotEditor';
import { IGNORE_KEY } from '../hooks/usePageView';

const TABS = [
  // Read-only page view counters — nothing to save.
  { key: 'analytics', label: 'Analytics', Editor: AnalyticsAdmin, standalone: true },
  // Contact form inbox and its SMTP settings — save their own documents.
  { key: 'queries', label: 'Queries', Editor: QueriesAdmin, standalone: true },
  { key: 'smtp', label: 'Email / SMTP', Editor: SmtpAdmin, standalone: true },
  { key: 'compose', label: 'Compose email', Editor: ComposeAdmin, standalone: true },
  // Resume editor + PDF versions — saves its own documents.
  { key: 'resume', label: 'Resume (PDF)', Editor: ResumeAdmin, standalone: true },
  { key: 'header', label: 'Header', Editor: HeaderEditor },
  { key: 'hero', label: 'Hero', Editor: HeroEditor },
  { key: 'summary', label: 'Summary (About intro)', Editor: SummaryEditor },
  { key: 'about', label: 'About (photo & stats)', Editor: AboutEditor },
  { key: 'skills', label: 'Skills', Editor: SkillsEditor },
  { key: 'experience', label: 'Experience', Editor: ExperienceEditor },
  { key: 'projects', label: 'Projects', Editor: ProjectsEditor },
  // Saves its own documents — the "Save changes" button doesn't apply.
  { key: 'blog', label: 'Blog', Editor: BlogAdmin, standalone: true },
  { key: 'services', label: 'Services', Editor: ServicesEditor },
  // Testimonials save themselves; only the section heading uses "Save changes".
  { key: 'testimonials', label: 'Testimonials', Editor: TestimonialsAdmin },
  { key: 'certifications', label: 'Certifications', Editor: CertificationsEditor },
  { key: 'education', label: 'Education', Editor: EducationEditor },
  { key: 'footer', label: 'Footer', Editor: FooterEditor },
  // Widget texts use "Save changes"; the AI model card saves itself.
  { key: 'chatbot', label: 'Chatbot', Editor: ChatbotEditor },
];

export default function AdminDashboard() {
  const [draft, setDraft] = useState(null);
  const [activeTab, setActiveTab] = useState('hero');
  const [menuOpen, setMenuOpen] = useState(false); // sidebar drawer on phones
  const [status, setStatus] = useState({ state: 'idle', message: '' }); // idle | saving | saved | error
  const navigate = useNavigate();

  useEffect(() => {
    // The admin's own browser isn't counted in Analytics, unless they
    // switched that back on in the Analytics tab.
    try {
      if (localStorage.getItem(IGNORE_KEY) === null) localStorage.setItem(IGNORE_KEY, '1');
    } catch {
      // storage blocked — nothing to remember
    }
    (async () => {
      const snap = await getDoc(contentDocRef());
      setDraft(resolveContent(snap.exists() ? snap.data() : null));
    })();
  }, []);

  async function handleSave() {
    setStatus({ state: 'saving', message: '' });
    try {
      await setDoc(contentDocRef(), draft);
      setStatus({ state: 'saved', message: 'Saved! Site par 1-2 second me update dikhega.' });
      setTimeout(() => setStatus({ state: 'idle', message: '' }), 3000);
      // Rebuild the static HTML so Google / link previews get the new content
      // (and new project pages exist). Needs the hook from Admin → Blog.
      scheduleRebuild(3000).then((r) => {
        if (r === 'no-hook') setStatus({ state: 'saved', message: 'Saved. Google/preview ke liye Admin → Blog me "Auto rebuild" hook set karo.' });
      });
    } catch (err) {
      setStatus({ state: 'error', message: 'Save fail hua — Firestore rules/connection check karo.' });
    }
  }

  function handleApplyResume() {
    const ok = window.confirm(
      'Summary, Skills, Experience, Hero text, Footer subtext aur Projects ka text latest resume content se replace ho jayega. ' +
        'Photos, screenshots, links, testimonials safe rahenge. Continue?'
    );
    if (!ok) return;
    setDraft((d) => applyResumeContent(d));
    setStatus({ state: 'saved', message: "Resume content load ho gaya — review karke 'Save changes' dabao." });
  }

  async function handleLogout() {
    await signOut(auth);
    navigate('/admin/login');
  }

  if (!draft) {
    return <div className="min-h-screen flex items-center justify-center text-text-dim font-mono text-sm">Loading content…</div>;
  }

  const activeDef = TABS.find((t) => t.key === activeTab);
  const ActiveEditor = activeDef?.Editor;

  return (
    <div className="min-h-screen bg-bg text-text md:flex">
      {/* Sidebar — fixed column on desktop, slide-in drawer on phones */}
      {menuOpen && <div className="fixed inset-0 z-30 bg-black/60 md:hidden" onClick={() => setMenuOpen(false)} aria-hidden="true" />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 max-w-[80vw] border-r border-line bg-bg-raised flex flex-col transition-transform md:sticky md:top-0 md:h-screen md:w-60 md:translate-x-0 ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-5 py-5 border-b border-line flex items-center gap-2">
          <LayoutGrid size={17} className="text-amber" />
          <span className="font-mono font-bold text-sm">Admin Panel</span>
          <button type="button" onClick={() => setMenuOpen(false)} className="ml-auto md:hidden text-text-dim hover:text-text" aria-label="Close menu">
            <X size={18} />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto py-3">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => {
                setActiveTab(t.key);
                setMenuOpen(false);
                window.scrollTo({ top: 0 });
              }}
              className={`w-full text-left px-5 py-2.5 text-sm font-mono transition-colors ${
                activeTab === t.key ? 'bg-bg text-amber border-r-2 border-amber' : 'text-text-dim hover:text-text'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-line flex flex-col gap-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-text-dim hover:text-teal font-mono"
          >
            <ExternalLink size={13} /> View live site
          </a>
          <button onClick={handleLogout} className="inline-flex items-center gap-1.5 text-xs text-text-dim hover:text-red-400 font-mono">
            <LogOut size={13} /> Sign out
          </button>
        </div>
      </aside>

      {/* Main panel */}
      <main className="flex-1 min-w-0">
        <div className="sticky top-0 z-20 bg-bg/90 backdrop-blur-md border-b border-line px-4 md:px-8 py-3 md:py-4 flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-3 min-w-0">
            <button type="button" onClick={() => setMenuOpen(true)} className="md:hidden p-1.5 -ml-1.5 rounded-lg border border-line text-text" aria-label="Open menu">
              <Menu size={18} />
            </button>
            <span className="font-mono text-xs text-text-dim truncate">
              <span className="hidden sm:inline">Editing: </span>
              {TABS.find((t) => t.key === activeTab)?.label}
            </span>
          </span>
          <div className={`flex flex-wrap items-center gap-2 md:gap-3 ${activeDef?.standalone ? 'hidden' : ''}`}>
            {status.state === 'saved' && (
              <span className="inline-flex items-center gap-1.5 text-xs text-teal font-mono">
                <Check size={14} /> {status.message}
              </span>
            )}
            {status.state === 'error' && (
              <span className="inline-flex items-center gap-1.5 text-xs text-red-400 font-mono">
                <AlertTriangle size={14} /> {status.message}
              </span>
            )}
            <button
              onClick={handleApplyResume}
              className="inline-flex items-center gap-1.5 border border-line hover:border-teal text-text font-mono text-xs px-4 py-2 rounded-lg transition-colors"
            >
              <FileText size={14} /> <span className="hidden sm:inline">Apply latest resume content</span><span className="sm:hidden">Resume content</span>
            </button>
            <button
              onClick={handleSave}
              disabled={status.state === 'saving'}
              className="inline-flex items-center gap-1.5 bg-amber hover:bg-amber-hover text-bg font-mono font-bold text-xs px-4 py-2 rounded-lg transition-colors disabled:opacity-60"
            >
              <Save size={14} /> {status.state === 'saving' ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </div>

        <div className={`${activeDef?.standalone ? 'max-w-[900px]' : 'max-w-[720px]'} px-4 md:px-8 py-6 md:py-8`}>
          {ActiveEditor && (
            <ActiveEditor value={draft[activeTab]} onChange={(v) => setDraft((d) => ({ ...d, [activeTab]: v }))} />
          )}
        </div>
      </main>
    </div>
  );
}
