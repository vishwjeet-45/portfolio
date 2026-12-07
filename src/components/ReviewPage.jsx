import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronRight, ImagePlus, Loader2, Send, Star, X } from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import useSeo from '../hooks/useSeo';
import { useContent } from '../context/ContentContext';
import { reviewMeta } from '../seo';
import { uploadToCloudinary } from '../cloudinary';

// /review — a page to share with clients (not in the menu). Submissions go to
// /api/testimonial and stay "pending" until approved in Admin → Testimonials.
const empty = { name: '', email: '', designation: '', company: '', project: '', linkedinUrl: '', message: '', rating: 0, photoUrl: '', consent: false, website: '' };
const MAX_PHOTO = 5 * 1024 * 1024;

const inputClass =
  'w-full rounded-xl bg-white/[0.04] border border-white/12 px-4 py-3 text-[15px] text-text placeholder:text-text-dim/70 outline-none transition-colors focus:border-teal focus:bg-white/[0.06] aria-[invalid=true]:border-red-400';

function Field({ id, label, required, hint, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-[13px] font-semibold text-text-body mb-1.5">
        {label} {required && <span className="text-amber" aria-hidden="true">*</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-[12.5px] text-text-dim">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-[12.5px] text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

export default function ReviewPage() {
  useSeo(reviewMeta());
  const { content } = useContent();
  const projects = (content.projects?.items || []).filter((p) => !p.hidden).map((p) => p.name.split(' — ')[0]);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('idle'); // idle | sending | sent | error
  const [photo, setPhoto] = useState({ busy: false, error: '' });
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  function validate() {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) e.email = 'Please enter a valid email address.';
    if (!form.rating) e.rating = 'Please choose a rating.';
    if (form.message.trim().length < 20) e.message = 'Please write a little more (at least 20 characters).';
    if (form.linkedinUrl.trim() && !/^https:\/\/([a-z]{2,3}\.)?(www\.)?linkedin\.com\/\S+$/i.test(form.linkedinUrl.trim()))
      e.linkedinUrl = 'Please paste your full LinkedIn profile link (https://www.linkedin.com/in/…).';
    if (!form.consent) e.consent = 'Please confirm that your review may be shown on this website.';
    return e;
  }

  async function choosePhoto(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return setPhoto({ busy: false, error: 'Please choose a JPG, PNG or WebP image.' });
    if (file.size > MAX_PHOTO) return setPhoto({ busy: false, error: 'Please choose an image under 5 MB.' });
    setPhoto({ busy: true, error: '' });
    try {
      const url = await uploadToCloudinary(file, 'image');
      setForm((f) => ({ ...f, photoUrl: url }));
      setPhoto({ busy: false, error: '' });
    } catch {
      setPhoto({ busy: false, error: 'The photo could not be uploaded. You can send the review without it.' });
    }
  }

  async function submit(e) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(`rv-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    setState('sending');
    try {
      const res = await fetch('/api/testimonial', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || res.status);
      setState('sent');
      setForm(empty);
      window.scrollTo({ top: 0 });
    } catch {
      setState('error');
    }
  }

  const err = (k) => (errors[k] ? { 'aria-invalid': true, 'aria-describedby': `rv-${k}-error` } : {});

  return (
    <div className="relative min-h-screen flex flex-col">
      <Header />
      <div className="absolute inset-x-0 top-0 h-[480px] bg-aurora pointer-events-none" aria-hidden="true" />
      <main id="main" className="relative grow max-w-[760px] w-full mx-auto px-5 sm:px-7 pt-[110px] pb-16">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-1.5 text-[13.5px] text-text-dim">
            <li>
              <Link to="/" className="hover:text-teal">Home</Link>
            </li>
            <li className="flex items-center gap-1.5 text-text" aria-current="page">
              <ChevronRight size={14} aria-hidden="true" className="shrink-0" />
              <span>Review</span>
            </li>
          </ol>
        </nav>

        {state === 'sent' ? (
          <div role="status" className="glass rounded-2xl p-8 text-center">
            <CheckCircle2 size={44} className="mx-auto text-teal" aria-hidden="true" />
            <h1 className="mt-4 text-[26px] font-extrabold">Thank you for your review!</h1>
            <p className="mt-3 text-text-body text-[16px] leading-relaxed">
              I really appreciate you taking the time. Your review will appear on my portfolio once I've checked it.
            </p>
            <Link to="/" className="btn-outline mt-6 inline-flex">
              Visit my portfolio
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-[clamp(30px,5vw,44px)] font-extrabold tracking-tight leading-tight">
              Share your <span className="text-gradient">experience</span>
            </h1>
            <p className="mt-3 text-[17px] text-text-body leading-relaxed">
              Have we worked together? A short review of the project helps other clients — it takes about two minutes. It will appear on my portfolio after I approve it.
            </p>

            <form onSubmit={submit} noValidate className="relative mt-8 glass rounded-2xl p-6 sm:p-8 grid gap-5" aria-label="Review form">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="rv-name" label="Your name" required error={errors.name}>
                  <input id="rv-name" value={form.name} onChange={set('name')} autoComplete="name" maxLength={80} className={inputClass} {...err('name')} />
                </Field>
                <Field id="rv-email" label="Email" required hint="Kept private — never shown on the site." error={errors.email}>
                  <input id="rv-email" type="email" value={form.email} onChange={set('email')} autoComplete="email" maxLength={150} className={inputClass} {...err('email')} />
                </Field>
                <Field id="rv-designation" label="Your role (optional)">
                  <input id="rv-designation" value={form.designation} onChange={set('designation')} autoComplete="organization-title" maxLength={80} placeholder="e.g. Founder, Product Manager" className={inputClass} />
                </Field>
                <Field id="rv-company" label="Company (optional)">
                  <input id="rv-company" value={form.company} onChange={set('company')} autoComplete="organization" maxLength={100} className={inputClass} />
                </Field>
              </div>

              <Field id="rv-project" label="Project we worked on (optional)">
                <input id="rv-project" list="rv-projects" value={form.project} onChange={set('project')} maxLength={120} placeholder="Choose or type a project" className={inputClass} />
                <datalist id="rv-projects">
                  {projects.map((p) => (
                    <option key={p} value={p} />
                  ))}
                </datalist>
              </Field>

              <fieldset>
                <legend className="block text-[13px] font-semibold text-text-body mb-1.5">
                  Rating <span className="text-amber" aria-hidden="true">*</span>
                </legend>
                <div className="flex items-center gap-1" id="rv-rating" tabIndex={-1}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <label key={n} className="cursor-pointer p-0.5 rounded focus-within:outline focus-within:outline-2 focus-within:outline-teal">
                      <input
                        type="radio"
                        name="rating"
                        value={n}
                        checked={form.rating === n}
                        onChange={() => setForm((f) => ({ ...f, rating: n }))}
                        className="sr-only"
                        {...(errors.rating ? { 'aria-describedby': 'rv-rating-error' } : {})}
                      />
                      <Star size={30} aria-hidden="true" className={n <= form.rating ? 'text-amber fill-amber' : 'text-text-dim/50 hover:text-amber'} />
                      <span className="sr-only">
                        {n} star{n > 1 ? 's' : ''}
                      </span>
                    </label>
                  ))}
                </div>
                {errors.rating && (
                  <p id="rv-rating-error" className="mt-1 text-[12.5px] text-red-400">
                    {errors.rating}
                  </p>
                )}
              </fieldset>

              <Field id="rv-message" label="Your review" required error={errors.message}>
                <textarea
                  id="rv-message"
                  value={form.message}
                  onChange={set('message')}
                  rows={6}
                  maxLength={1500}
                  placeholder="What did we build, how was working together, and what was the result?"
                  className={`${inputClass} resize-y`}
                  {...err('message')}
                />
              </Field>

              <Field id="rv-linkedinUrl" label="LinkedIn profile (optional)" hint="Adds a link to your profile, so readers know the review is real." error={errors.linkedinUrl}>
                <input id="rv-linkedinUrl" type="url" value={form.linkedinUrl} onChange={set('linkedinUrl')} maxLength={300} placeholder="https://www.linkedin.com/in/…" className={inputClass} {...err('linkedinUrl')} />
              </Field>

              <div>
                <p className="block text-[13px] font-semibold text-text-body mb-1.5">Your photo (optional)</p>
                <div className="flex items-center gap-4">
                  {form.photoUrl ? (
                    <>
                      <img src={form.photoUrl} alt="Your uploaded photo" width={56} height={56} className="w-14 h-14 rounded-full object-cover border border-white/15" />
                      <button type="button" onClick={() => setForm((f) => ({ ...f, photoUrl: '' }))} className="inline-flex items-center gap-1 text-[13.5px] text-text-dim hover:text-red-400">
                        <X size={15} aria-hidden="true" /> Remove photo
                      </button>
                    </>
                  ) : (
                    <label className={`btn-outline !min-h-[44px] cursor-pointer ${photo.busy ? 'opacity-60 pointer-events-none' : ''}`}>
                      {photo.busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <ImagePlus size={16} aria-hidden="true" />}
                      {photo.busy ? 'Uploading…' : 'Upload a photo'}
                      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} className="sr-only" />
                    </label>
                  )}
                </div>
                {photo.error && <p className="mt-1 text-[12.5px] text-red-400">{photo.error}</p>}
              </div>

              <div>
                <label className="flex items-start gap-3 text-[14.5px] text-text-body cursor-pointer">
                  <input
                    id="rv-consent"
                    type="checkbox"
                    checked={form.consent}
                    onChange={(e) => setForm((f) => ({ ...f, consent: e.target.checked }))}
                    className="mt-1 w-4 h-4 accent-[#38D5F0] shrink-0"
                    {...err('consent')}
                  />
                  <span>
                    I agree that my name, role, company, photo and review may be shown on vishwjeet.in. <span className="text-amber" aria-hidden="true">*</span>
                  </span>
                </label>
                {errors.consent && (
                  <p id="rv-consent-error" className="mt-1 text-[12.5px] text-red-400">
                    {errors.consent}
                  </p>
                )}
              </div>

              {/* Honeypot — hidden from people, filled in by spam bots. */}
              <div className="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
                <label htmlFor="rv-website">Website</label>
                <input id="rv-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
              </div>

              {state === 'error' && (
                <p role="alert" className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-[14px] text-red-300">
                  Sorry, your review could not be sent right now. Please try again in a minute.
                </p>
              )}

              <div>
                <button type="submit" disabled={state === 'sending' || photo.busy} className="btn-primary disabled:opacity-70">
                  {state === 'sending' ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Send size={16} aria-hidden="true" />}
                  {state === 'sending' ? 'Sending…' : 'Submit review'}
                </button>
              </div>
            </form>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
