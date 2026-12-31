import { useLocation } from 'react-router-dom';
import { FaWhatsapp } from 'react-icons/fa6';
import { useContent } from '../context/ContentContext';
import { whatsappLink } from './ui';
import useFloatingDrag from '../hooks/useFloatingDrag';

// Floating "Chat on WhatsApp" button on every public page (not in the admin).
// Bottom-right by default; visitors can drag it anywhere along either side.
export default function WhatsAppButton() {
  const { content } = useContent();
  const { pathname } = useLocation();
  const drag = useFloatingDrag('fab:whatsapp', 'right');
  const href = whatsappLink(content.hero);
  if (!href || pathname.startsWith('/admin')) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp (opens WhatsApp)"
      title="Chat on WhatsApp (drag to move)"
      draggable={false}
      {...drag.props}
      className="group fixed z-40 right-4 bottom-4 sm:right-6 sm:bottom-6 flex items-center gap-2 rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-8px_rgba(37,211,102,0.7)] hover:bg-[#1ebe5b] active:scale-95 transition-[background-color,transform] select-none h-14 pl-4 pr-4 sm:pr-5"
    >
      <FaWhatsapp size={28} aria-hidden="true" />
      <span className="hidden sm:inline font-bold text-[14.5px]">Chat on WhatsApp</span>
    </a>
  );
}
