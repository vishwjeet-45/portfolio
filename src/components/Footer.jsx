import { ArrowUp } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import { navLinks } from './ui';

export default function Footer() {
  const { content } = useContent();
  const f = content.footer;
  const isHome = useLocation().pathname === '/';
  const links = navLinks(content.header.links, isHome);

  return (
    <footer className="relative mt-6 border-t border-line">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue to-transparent" aria-hidden="true" />
      <div className="max-w-[1200px] mx-auto px-5 sm:px-7 py-8 flex flex-col md:flex-row items-center justify-between gap-5">
        <p className="text-[13px] text-text-dim text-center md:text-left">{f.copyright}</p>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-[13px]">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.to} className="text-text-dim hover:text-teal transition-colors">{l.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <a href={isHome ? '#home' : '#top'} aria-label="Back to top" className="w-11 h-11 rounded-full glass flex items-center justify-center text-text hover:text-teal hover:-translate-y-0.5 transition-all">
          <ArrowUp size={18} />
        </a>
      </div>
    </footer>
  );
}
