import { useState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa6';

const empty = { name: '', email: '', phone: '', subject: '', message: '', website: '' };

const inputClass =
  'w-full rounded-xl bg-white/[0.04] border border-white/12 px-4 py-3 text-[15px] text-text placeholder:text-text-dim/70 outline-none transition-colors focus:border-teal focus:bg-white/[0.06] aria-[invalid=true]:border-red-400';

function Field({ id, label, required, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-[13px] font-semibold text-text-body mb-1.5">
        {label} {required && <span className="text-amber" aria-hidden="true">*</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-[12.5px] text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

// Query form → POST /api/contact (emails it via the SMTP settings in the
// admin and saves it in Admin → Queries).
export default function ContactForm({ email, whatsapp }) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('idle'); // idle | sending | sent | error
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) e.email = 'Please enter a valid email address.';
    if (form.message.trim().length < 10) e.message = 'Please write a few words about your query (at least 10 characters).';
    return e;
  }

  async function submit(e) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(`cf-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    setState('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, page: window.location.pathname }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || res.status);
      setState('sent');
      setForm(empty);
    } catch {
      setState('error');
    }
  }

  if (state === 'sent') {
    return (
      <div role="status" className="rounded-2xl border border-teal/30 bg-teal/[0.06] p-7 text-center">
        <CheckCircle2 size={40} className="mx-auto text-teal" aria-hidden="true" />
        <h3 className="mt-3 text-[19px] font-bold">Thank you — your message has been sent!</h3>
        <p className="mt-2 text-text-body text-[15px]">I'll get back to you soon, usually within 24 hours.</p>
        <button type="button" onClick={() => setState('idle')} className="btn-outline mt-5 !min-h-[42px]">
          Send another message
        </button>
      </div>
    );
  }

  const err = (k) => (errors[k] ? { 'aria-invalid': true, 'aria-describedby': `cf-${k}-error` } : {});

  return (
    <form onSubmit={submit} noValidate className="relative grid gap-4" aria-label="Contact form">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="cf-name" label="Your name" required error={errors.name}>
          <input id="cf-name" value={form.name} onChange={set('name')} autoComplete="name" maxLength={100} className={inputClass} {...err('name')} />
        </Field>
        <Field id="cf-email" label="Email" required error={errors.email}>
          <input id="cf-email" type="email" value={form.email} onChange={set('email')} autoComplete="email" maxLength={150} className={inputClass} {...err('email')} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="cf-phone" label="Phone / WhatsApp (optional)">
          <input id="cf-phone" type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" maxLength={30} className={inputClass} />
        </Field>
        <Field id="cf-subject" label="Subject (optional)">
          <input id="cf-subject" value={form.subject} onChange={set('subject')} maxLength={150} placeholder="Project, job offer, freelance…" className={inputClass} />
        </Field>
      </div>
      <Field id="cf-message" label="Message" required error={errors.message}>
        <textarea id="cf-message" value={form.message} onChange={set('message')} rows={5} maxLength={5000} placeholder="Tell me about your project or query…" className={`${inputClass} resize-y`} {...err('message')} />
      </Field>

      {/* Honeypot — hidden from people, filled in by spam bots. */}
      <div className="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
        <label htmlFor="cf-website">Website</label>
        <input id="cf-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
      </div>

      {state === 'error' && (
        <p role="alert" className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-[14px] text-red-300">
          Sorry, your message could not be sent right now. Please email{' '}
          <a href={`mailto:${email}`} className="underline font-semibold">{email}</a>
          {whatsapp && (
            <>
              {' '}or{' '}
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="underline font-semibold">message me on WhatsApp</a>
            </>
          )}
          .
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={state === 'sending'} className="btn-primary disabled:opacity-70">
          {state === 'sending' ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Send size={16} aria-hidden="true" />}
          {state === 'sending' ? 'Sending…' : 'Send Message'}
        </button>
        {whatsapp && (
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-outline !border-[#25D366]/60 hover:!border-[#25D366] hover:!bg-[#25D366]/10">
            <FaWhatsapp size={18} color="#25D366" aria-hidden="true" /> WhatsApp
          </a>
        )}
      </div>
    </form>
  );
}
