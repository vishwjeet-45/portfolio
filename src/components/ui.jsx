import {
  SiLaravel, SiPhp, SiVuedotjs, SiReact, SiMysql, SiPostgresql, SiJavascript, SiTypescript, SiTailwindcss,
  SiRedis, SiDocker, SiGit, SiLivewire, SiCodeigniter, SiInertia, SiNginx, SiLinux, SiPinia, SiGithubactions,
  SiPackagist, SiLeetcode,
} from 'react-icons/si';
import { FaAws, FaGithub, FaLinkedin, FaEnvelope, FaYoutube, FaXTwitter } from 'react-icons/fa6';
import { Code2, Link as LinkIcon } from 'lucide-react';

// Section title — the last word gets the blue gradient, like "My <Skills>".
export function SectionHeading({ id, title, sub, center = false, as: Tag = 'h2' }) {
  const words = (title || '').trim().split(' ');
  const last = words.length > 1 ? words.pop() : null;
  return (
    <div className={`mb-9 ${center ? 'text-center' : ''}`}>
      <Tag id={id} className="text-[clamp(26px,3.4vw,36px)] font-extrabold tracking-tight leading-tight">
        {words.join(' ')} {last && <span className="text-gradient">{last}</span>}
      </Tag>
      {sub && <p className="text-text-dim mt-1.5 text-[15px]">{sub}</p>}
    </div>
  );
}

const TECH = [
  ['react native', SiReact, '#61DAFB'],
  ['laravel', SiLaravel, '#FF2D20'],
  ['php', SiPhp, '#8892BF'],
  ['vue', SiVuedotjs, '#42B883'],
  ['react', SiReact, '#61DAFB'],
  ['mysql', SiMysql, '#5E9ED6'],
  ['postgres', SiPostgresql, '#699ECA'],
  ['typescript', SiTypescript, '#3178C6'],
  ['javascript', SiJavascript, '#F7DF1E'],
  ['tailwind', SiTailwindcss, '#38BDF8'],
  ['redis', SiRedis, '#FF4438'],
  ['docker', SiDocker, '#2496ED'],
  ['github actions', SiGithubactions, '#5B9CF2'],
  ['git', SiGit, '#F05032'],
  ['livewire', SiLivewire, '#FB70A9'],
  ['codeigniter', SiCodeigniter, '#EF4223'],
  ['inertia', SiInertia, '#9553E9'],
  ['nginx', SiNginx, '#2BA84A'],
  ['linux', SiLinux, '#FCC624'],
  ['pinia', SiPinia, '#FFD859'],
  ['aws', FaAws, '#FF9900'],
];

export function techIcon(name) {
  const key = (name || '').toLowerCase();
  const hit = TECH.find(([k]) => key.includes(k));
  return hit ? { Icon: hit[1], color: hit[2] } : { Icon: Code2, color: '#38D5F0' };
}

const SOCIAL = [
  ['github', FaGithub],
  ['linkedin', FaLinkedin],
  ['leetcode', SiLeetcode],
  ['packagist', SiPackagist],
  ['youtube', FaYoutube],
  ['twitter', FaXTwitter],
  ['x.com', FaXTwitter],
  ['email', FaEnvelope],
  ['mail', FaEnvelope],
];

export function socialIcon(label, href = '') {
  const key = `${label} ${href}`.toLowerCase();
  const hit = SOCIAL.find(([k]) => key.includes(k));
  return hit ? hit[1] : LinkIcon;
}

export function SocialLinks({ socials = [], size = 18, className = '' }) {
  return (
    <ul className={`flex flex-wrap gap-3 ${className}`}>
      {socials.map(({ label, href }) => {
        const Icon = socialIcon(label, href);
        const external = /^https?:/.test(href);
        return (
          <li key={label}>
            <a
              href={href}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              aria-label={label}
              title={label}
              className="w-11 h-11 rounded-full glass flex items-center justify-center text-text hover:text-teal hover:border-teal/60 hover:-translate-y-0.5 transition-all"
            >
              <Icon size={size} aria-hidden="true" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}

// Nav links from the admin are in-page anchors (#about); the Blog link is a
// page. Adds the Blog link (before Contact) unless the admin already has one,
// and turns anchors into /#about when not on the home page.
export function navLinks(links = [], isHome = true) {
  const list = [...links];
  if (!list.some((l) => l.href.startsWith('/blog'))) {
    const at = list.findIndex((l) => l.href === '#contact');
    list.splice(at === -1 ? list.length : at, 0, { href: '/blog', label: 'Blog' });
  }
  return list.map((l) => ({ ...l, to: !isHome && l.href.startsWith('#') ? `/${l.href}` : l.href }));
}

// wa.me chat link for the WhatsApp number in Admin → Hero (falls back to the
// phone number). Returns null when no number is set.
export function whatsappLink(hero, text = "Hi Vishwjeet, I saw your portfolio and would like to talk about a project.") {
  const digits = String(hero?.whatsapp || hero?.phone || '').replace(/\D/g, '');
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
