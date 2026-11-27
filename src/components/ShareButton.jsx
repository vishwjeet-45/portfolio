import { useEffect, useRef, useState } from 'react';
import { Share2, X, Link as LinkIcon, Check, Download, Smartphone, ImageIcon } from 'lucide-react';
import { FaWhatsapp, FaFacebook, FaLinkedin, FaXTwitter, FaInstagram } from 'react-icons/fa6';
import { SITE_URL } from '../seo';

// Vertical 9:16 image made for WhatsApp Status / Instagram Story — those
// apps can't post a link from the web, only a picture (add the link as a
// sticker/caption there).
const STATUS_IMAGE = '/share-status.jpg';

// Share dialog: the phone's own share sheet (WhatsApp, Instagram, Facebook…),
// a status/story image, direct share links for desktop, and copy link.
export default function ShareButton({
  path = '/',
  title = 'Vishwjeet Kumar — Full Stack Developer',
  text = 'Check out the portfolio of Vishwjeet Kumar — Full Stack Laravel & Vue.js Developer',
  variant = 'icon',
  label = 'Share',
  className = '',
}) {
  const url = `${SITE_URL}${path}`;
  const message = `${text}\n${url}`;
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [statusFile, setStatusFile] = useState(null);
  const triggerRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    setCanShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
  }, []);

  // Fetch the status image as soon as the dialog opens, so the later share
  // call still runs inside the user's tap (browsers require that).
  useEffect(() => {
    if (!open || statusFile) return;
    let cancelled = false;
    fetch(STATUS_IMAGE)
      .then((r) => r.blob())
      .then((blob) => {
        const file = new File([blob], 'vishwjeet-kumar-portfolio.jpg', { type: 'image/jpeg' });
        if (!cancelled && navigator.canShare?.({ files: [file] })) setStatusFile(file);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open, statusFile]);

  useEffect(() => {
    if (!open) return;
    dialogRef.current?.querySelector('button, a')?.focus();
    const onKey = (e) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  async function nativeShare() {
    try {
      await navigator.share({ title, text, url });
    } catch {
      // cancelled by the user
    }
  }

  async function shareStatus() {
    if (statusFile) {
      try {
        await navigator.share({ files: [statusFile], title, text: message });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    // Desktop / unsupported: download the image to upload manually.
    const a = document.createElement('a');
    a.href = STATUS_IMAGE;
    a.download = 'vishwjeet-kumar-portfolio.jpg';
    a.click();
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      input.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const enc = encodeURIComponent;
  const links = [
    { label: 'WhatsApp', Icon: FaWhatsapp, color: '#25D366', href: `https://wa.me/?text=${enc(message)}` },
    { label: 'Facebook', Icon: FaFacebook, color: '#1877F2', href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    { label: 'LinkedIn', Icon: FaLinkedin, color: '#0A66C2', href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
    { label: 'X', Icon: FaXTwitter, color: '#E7ECF6', href: `https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(url)}` },
  ];

  const itemClass = 'flex items-center gap-3 w-full rounded-xl px-3.5 py-3 text-left text-[14.5px] text-text hover:bg-white/[0.06] transition-colors';

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={variant === 'icon' ? label : undefined}
        title={label}
        className={
          variant === 'icon'
            ? `w-11 h-11 rounded-full glass flex items-center justify-center text-text hover:text-teal transition-colors ${className}`
            : `btn-outline ${className}`
        }
      >
        <Share2 size={variant === 'icon' ? 18 : 16} aria-hidden="true" />
        {variant !== 'icon' && label}
      </button>

      {open && (
        <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && close()}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-none" aria-hidden="true" />
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-title"
            className="relative w-full sm:max-w-[420px] max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-white/10 bg-[#0C1430] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-3">
              <h2 id="share-title" className="text-[18px] font-bold">Share portfolio</h2>
              <button type="button" onClick={close} aria-label="Close" className="w-10 h-10 rounded-full hover:bg-white/[0.06] flex items-center justify-center text-text-dim">
                <X size={18} />
              </button>
            </div>

            <ul className="flex flex-col gap-1">
              {canShare && (
                <li>
                  <button type="button" onClick={nativeShare} className={itemClass}>
                    <Smartphone size={20} className="text-teal" aria-hidden="true" />
                    <span>
                      <span className="block font-semibold">Share via apps</span>
                      <span className="block text-[12.5px] text-text-dim">WhatsApp, Instagram, Facebook, Telegram…</span>
                    </span>
                  </button>
                </li>
              )}
              <li>
                <button type="button" onClick={shareStatus} className={itemClass}>
                  <span className="flex -space-x-1.5" aria-hidden="true">
                    <FaWhatsapp size={20} color="#25D366" />
                    <FaInstagram size={20} color="#E4405F" />
                  </span>
                  <span>
                    <span className="block font-semibold">WhatsApp Status / Instagram Story</span>
                    <span className="block text-[12.5px] text-text-dim">
                      {statusFile ? 'Shares a status image with the link' : 'Downloads a status image — upload it with the link'}
                    </span>
                  </span>
                </button>
              </li>
              {links.map(({ label: name, Icon, color, href }) => (
                <li key={name}>
                  <a href={href} target="_blank" rel="noopener noreferrer" onClick={close} className={itemClass}>
                    <Icon size={20} color={color} aria-hidden="true" />
                    <span className="font-semibold">{name}</span>
                  </a>
                </li>
              ))}
              <li>
                <a href={STATUS_IMAGE} download="vishwjeet-kumar-portfolio.jpg" className={itemClass}>
                  <ImageIcon size={20} className="text-amber" aria-hidden="true" />
                  <span className="font-semibold">Download status image</span>
                  <Download size={15} className="ml-auto text-text-dim" aria-hidden="true" />
                </a>
              </li>
            </ul>

            <div className="mt-3 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-1.5 pl-3.5">
              <span className="flex-1 min-w-0 truncate text-[13.5px] text-text-dim">{url}</span>
              <button type="button" onClick={copyLink} className="btn-primary !min-h-[40px] !px-4 text-[13px] shrink-0">
                {copied ? <Check size={15} aria-hidden="true" /> : <LinkIcon size={15} aria-hidden="true" />}
                {copied ? 'Copied' : 'Copy link'}
              </button>
            </div>
            <p className="sr-only" aria-live="polite">{copied ? 'Link copied' : ''}</p>
          </div>
        </div>
      )}
    </>
  );
}
