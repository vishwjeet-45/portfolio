import { useRef, useState } from 'react';
import { Award, BadgeCheck, BookOpen, CalendarDays, ExternalLink, Sparkles, X } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { SectionHeading } from './ui';
import { optimizedImage } from '../seo';
import { BIG_SECTION_MIN, splitCertifications } from '../certifications';

// Admin → Certifications holds one list; each item's type decides where it
// shows (src/certifications.js):
//   • Certifications (verifiable) — a section of their own only when there
//     are 3 or more; 1–2 show as a small row under Education
//     (CertificationsRow); none → no "Certifications" heading anywhere.
//   • Courses + Currently learning — the "Learning & Courses" section, with
//     courses under their own label, never mixed with certifications.

// "2025-08" → "Aug 2025"; anything else is shown as typed.
function formatMonth(v) {
  const m = /^(\d{4})-(\d{2})/.exec(v || '');
  if (!m) return v || '';
  return new Date(Date.UTC(+m[1], +m[2] - 1, 1)).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}
const isExpired = (v) => /^\d{4}-\d{2}/.test(v || '') && new Date(`${v.slice(0, 7)}-01T00:00:00Z`) < new Date(new Date().toISOString().slice(0, 7) + '-01T00:00:00Z');
const safeUrl = (u) => (/^https?:\/\//i.test(u || '') ? u : '');
const key = (c) => `${c.label}-${c.credentialId || c.issuer || ''}`;

function IssuerMark({ c, size = 48, Icon = Award }) {
  const box = size === 48 ? 'w-12 h-12' : 'w-10 h-10';
  if (c.issuerLogo) {
    return (
      <span className={`shrink-0 ${box} rounded-xl bg-white flex items-center justify-center overflow-hidden border border-white/10 p-1.5`}>
        <img src={optimizedImage(c.issuerLogo, size * 2)} alt={c.issuer ? `${c.issuer} logo` : ''} width={size} height={size} loading="lazy" className="w-full h-full object-contain" />
      </span>
    );
  }
  return (
    <span className={`shrink-0 ${box} rounded-xl bg-gradient-to-br from-amber/25 to-violet/20 border border-white/10 flex items-center justify-center text-amber`} aria-hidden="true">
      <Icon size={size === 48 ? 21 : 18} />
    </span>
  );
}

function VerifyLink({ c, label = 'Verify', className = '' }) {
  const url = safeUrl(c.verifyUrl);
  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 font-semibold text-amber hover:underline ${className}`}>
      <BadgeCheck size={15} aria-hidden="true" /> {label} <ExternalLink size={13} aria-hidden="true" />
      <span className="sr-only"> {c.label} (opens in a new tab)</span>
    </a>
  );
}

// Certificate image lightbox — native <dialog>: Esc closes, focus is trapped.
function useLightbox() {
  const ref = useRef(null);
  const [open, setOpen] = useState(null);
  const show = (c) => {
    setOpen(c);
    ref.current?.showModal();
  };
  const dialog = (
    <dialog
      ref={ref}
      onClose={() => setOpen(null)}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      aria-label={open ? `${open.label} certificate` : 'Certificate'}
      className="m-auto w-[min(1000px,94vw)] max-h-[92vh] rounded-2xl bg-bg-raised text-text p-0 backdrop:bg-black/80 backdrop:backdrop-blur-sm"
    >
      {open && (
        <div className="flex flex-col max-h-[92vh]">
          <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10">
            <p className="font-bold text-[15px] truncate">{open.label}</p>
            <span className="flex items-center gap-3 shrink-0">
              <VerifyLink c={open} className="text-[13px]" />
              <button type="button" onClick={() => ref.current.close()} className="w-9 h-9 rounded-full glass flex items-center justify-center hover:text-teal" aria-label="Close" autoFocus>
                <X size={18} />
              </button>
            </span>
          </div>
          <div className="overflow-auto p-3 sm:p-4">
            <img src={optimizedImage(open.imageUrl, 1600)} alt={`${open.label} certificate`} className="w-full h-auto rounded-lg" />
          </div>
        </div>
      )}
    </dialog>
  );
  return { show, dialog };
}

function ViewButton({ c, onOpen, className = '' }) {
  if (!c.imageUrl) return null;
  return (
    <button type="button" onClick={() => onOpen(c)} className={`inline-flex items-center gap-1 font-semibold text-teal hover:underline ${className}`}>
      View certificate<span className="sr-only">: {c.label}</span>
    </button>
  );
}

function Dates({ c }) {
  const issued = formatMonth(c.issueDate);
  const expires = formatMonth(c.expiryDate);
  const expired = isExpired(c.expiryDate);
  if (!issued && !expires) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <CalendarDays size={13} aria-hidden="true" className="shrink-0" />
      {issued && (
        <>
          <dt className="sr-only">Issued</dt>
          <dd>Issued {issued}</dd>
        </>
      )}
      {expires && (
        <>
          <dt className="sr-only">Expiry</dt>
          <dd className={expired ? 'text-red-400' : ''}>· {expired ? `Expired ${expires}` : `Expires ${expires}`}</dd>
        </>
      )}
    </div>
  );
}

// Full card — the big Certifications section (3+ certifications).
function CertificateCard({ c, onOpen }) {
  const skills = (c.skills || []).filter(Boolean).slice(0, 4);
  return (
    <article className="h-full glass glass-hover rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex items-start gap-3.5">
        <IssuerMark c={c} />
        <div className="min-w-0">
          <h3 className="text-[15.5px] font-bold text-text leading-snug">{c.label}</h3>
          {c.issuer && <p className="text-[13px] text-text-body">{c.issuer}</p>}
        </div>
      </div>

      {c.imageUrl && (
        <button
          type="button"
          onClick={() => onOpen(c)}
          className="group/thumb relative block w-full aspect-[16/10] rounded-xl overflow-hidden border border-white/10 bg-bg-raised"
          aria-label={`View certificate: ${c.label}`}
        >
          <img src={optimizedImage(c.imageUrl, 480)} alt={`${c.label} certificate`} loading="lazy" decoding="async" className="w-full h-full object-cover object-top transition-transform duration-300 group-hover/thumb:scale-[1.03]" />
          <span className="absolute bottom-2 right-2 text-[11.5px] font-semibold bg-black/60 text-white rounded-md px-2 py-0.5">View</span>
        </button>
      )}

      {(c.issueDate || c.expiryDate || c.credentialId) && (
        <dl className="grid gap-1 text-[12.5px] text-text-dim">
          <Dates c={c} />
          {c.credentialId && (
            <div className="flex items-center gap-1.5 min-w-0">
              <dt>Credential ID:</dt>
              <dd className="font-mono text-text-body break-all">{c.credentialId}</dd>
            </div>
          )}
        </dl>
      )}

      {skills.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Skills covered">
          {skills.map((s) => (
            <li key={s} className="text-[11.5px] text-teal border border-teal/25 bg-teal/5 px-2 py-0.5 rounded-md">
              {s}
            </li>
          ))}
        </ul>
      )}

      <VerifyLink c={c} className="mt-auto self-start text-[13.5px]" />
    </article>
  );
}

// Compact card — 1–2 certifications under Education.
function CompactCertificate({ c, onOpen }) {
  return (
    <article className="h-full glass glass-hover rounded-2xl p-4 flex gap-3.5">
      <IssuerMark c={c} />
      <div className="min-w-0 flex-1">
        <h4 className="text-[15px] font-bold text-text leading-snug">{c.label}</h4>
        <p className="text-[13px] text-text-body">{[c.issuer, formatMonth(c.issueDate)].filter(Boolean).join(' · ')}</p>
        {c.credentialId && <p className="text-[12px] text-text-dim break-all">Credential ID: <span className="font-mono">{c.credentialId}</span></p>}
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
          <VerifyLink c={c} />
          <ViewButton c={c} onOpen={onOpen} />
        </div>
      </div>
    </article>
  );
}

// Course completion — smaller and plainer than a certification card.
function CourseCard({ c, onOpen }) {
  const link = safeUrl(c.verifyUrl);
  return (
    <div className="h-full glass glass-hover rounded-2xl p-4 flex items-start gap-3">
      <IssuerMark c={c} size={40} Icon={BookOpen} />
      <div className="min-w-0">
        <p className="text-[14.5px] font-bold text-text leading-snug">{c.label}</p>
        <p className="text-[12.5px] text-text-dim">{[c.issuer, formatMonth(c.issueDate)].filter(Boolean).join(' · ') || c.sub}</p>
        {(link || c.imageUrl) && (
          <div className="mt-1 flex flex-wrap gap-x-3 text-[12.5px]">
            {c.imageUrl ? (
              <ViewButton c={c} onOpen={onOpen} />
            ) : (
              <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-teal hover:underline">
                Certificate <ExternalLink size={12} aria-hidden="true" />
                <span className="sr-only"> {c.label} (opens in a new tab)</span>
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function LearningCard({ c }) {
  return (
    <div className="h-full glass glass-hover rounded-2xl p-5 flex items-center gap-3.5">
      <IssuerMark c={c} Icon={Sparkles} />
      <span>
        <span className="block text-[15px] font-bold text-text">{c.label}</span>
        {c.sub && <span className="block text-[12.5px] text-text-dim">{c.sub}</span>}
      </span>
    </div>
  );
}

const SubHeading = ({ id, children }) => (
  <h3 id={id} className="text-[13px] font-mono font-bold uppercase tracking-wider text-text-dim mb-3">
    {children}
  </h3>
);

// The Certifications section (3+) and the Learning & Courses section.
export default function Certifications() {
  const { content } = useContent();
  const { certifications, courses, learning } = splitCertifications(content.certifications?.items);
  const { show, dialog } = useLightbox();
  const big = certifications.length >= BIG_SECTION_MIN;
  if (!big && courses.length + learning.length === 0) return null;

  return (
    <>
      {big && (
        <section id="certifications" aria-labelledby="certifications-title" className="relative py-12 md:py-16">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-7">
            <SectionHeading id="certifications-title" title="Certifications" sub="Verified certificates — click Verify to check each one with the issuer" />
            <ul className="grid gap-5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))' }}>
              {certifications.map((c) => (
                <li key={key(c)}>
                  <CertificateCard c={c} onOpen={show} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {courses.length + learning.length > 0 && (
        <section id="learning" aria-labelledby="learning-title" className="relative py-12 md:py-16">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-7">
            <SectionHeading id="learning-title" title="Learning & Courses" sub={courses.length ? "Courses I've completed and what I'm learning right now" : "What I'm learning right now"} />

            {courses.length > 0 && (
              <div role="group" aria-labelledby="courses-title">
                <SubHeading id="courses-title">Courses</SubHeading>
                <ul className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px,1fr))' }}>
                  {courses.map((c) => (
                    <li key={key(c)}>
                      <CourseCard c={c} onOpen={show} />
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {learning.length > 0 && (
              <div role="group" aria-labelledby="now-learning-title" className={courses.length ? 'mt-8' : ''}>
                <SubHeading id="now-learning-title">Currently Learning</SubHeading>
                <ul className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(230px,1fr))' }}>
                  {learning.map((c) => (
                    <li key={key(c)}>
                      <LearningCard c={c} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}
      {dialog}
    </>
  );
}

// 1–2 certifications: a small row inside the Education section.
export function CertificationsRow() {
  const { content } = useContent();
  const { certifications } = splitCertifications(content.certifications?.items);
  const { show, dialog } = useLightbox();
  if (certifications.length === 0 || certifications.length >= BIG_SECTION_MIN) return null;

  return (
    <div id="certifications" role="group" aria-labelledby="certifications-title" className="mt-8">
      <h3 id="certifications-title" className="text-[13px] font-mono font-bold uppercase tracking-wider text-text-dim mb-3">
        Certifications
      </h3>
      <ul className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))' }}>
        {certifications.map((c) => (
          <li key={key(c)}>
            <CompactCertificate c={c} onOpen={show} />
          </li>
        ))}
      </ul>
      {dialog}
    </div>
  );
}
