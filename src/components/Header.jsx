import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Download, Menu, X } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import ShareButton from './ShareButton';
import { navLinks } from './ui';

function Logo() {
  return (
    <svg width="38" height="30" viewBox="0 0 38 30" aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id="vk-logo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3B82F6" />
          <stop offset="1" stopColor="#38D5F0" />
        </linearGradient>
      </defs>
      <path d="M1 2h7l7 17 7-17h7L18 28h-6z" fill="url(#vk-logo)" />
      <path d="M26 15h11l-6 13h-7z" fill="#FF9F2E" opacity=".9" />
    </svg>
  );
}

export default function Header() {
  const { content } = useContent();
  const { brand, brandSuffix } = content.header;
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const links = navLinks(content.header.links, isHome);
  const resumeUrl = content.hero.resumeUrl;
  const [open, setOpen] = useState(false);
  const [sectionActive, setActive] = useState('#home');
  const active = isHome ? sectionActive : pathname.startsWith('/blog') ? '/blog' : '';
  const [scrolled, setScrolled] = useState(false);

  // Highlight the link of the section currently in view.
  const linkKey = links.map((l) => l.href).join(' ');
  useEffect(() => {
    const ids = isHome ? linkKey.split(' ').filter((h) => h.startsWith('#')) : [];
    const sections = ids.map((h) => document.querySelector(h)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    sections.forEach((s) => io.observe(s));
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [linkKey, isHome]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
        scrolled || open ? 'bg-bg/85 backdrop-blur-md border-b border-line' : 'bg-transparent'
      }`}
    >
      <nav aria-label="Main" className="max-w-[1200px] mx-auto px-5 sm:px-7 h-[72px] flex items-center justify-between gap-3">
        <a href={isHome ? '#home' : '/'} className="flex items-center gap-2.5 min-w-0" aria-label={`${brand} — home`}>
          <Logo />
          <span className="leading-tight min-w-0">
            <span className="block font-extrabold text-[17px] text-text">{brand}</span>
            <span className="block text-[11px] text-text-dim">{brandSuffix}</span>
          </span>
        </a>

        <ul className="hidden lg:flex items-center gap-1 text-[14px]">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.to}
                aria-current={active === l.href ? 'true' : undefined}
                className={`px-3.5 py-2 rounded-lg transition-colors ${
                  active === l.href ? 'bg-blue text-white font-semibold' : 'text-text-body hover:text-teal'
                }`}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2 shrink-0">
          <ShareButton label="Share portfolio" />
          <a
            href={resumeUrl}
            download="Vishwjeet_Kumar_Resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex btn-outline !min-h-[42px] !px-4 text-[13.5px]"
          >
            <Download size={16} aria-hidden="true" /> Download CV
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="lg:hidden w-11 h-11 rounded-lg glass flex items-center justify-center text-text"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="lg:hidden border-t border-line bg-bg/95 backdrop-blur-md">
          <ul className="max-w-[1200px] mx-auto px-5 py-3 flex flex-col">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.to}
                  onClick={() => setOpen(false)}
                  className={`block px-3 py-3 rounded-lg text-[15px] ${active === l.href ? 'text-teal font-semibold' : 'text-text-body'}`}
                >
                  {l.label}
                </a>
              </li>
            ))}
            <li className="pt-2 pb-1 sm:hidden">
              <a href={resumeUrl} download="Vishwjeet_Kumar_Resume.pdf" target="_blank" rel="noopener noreferrer" className="btn-primary w-full">
                <Download size={16} aria-hidden="true" /> Download CV
              </a>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
