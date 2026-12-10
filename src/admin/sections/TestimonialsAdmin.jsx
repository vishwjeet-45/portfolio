import { useEffect, useMemo, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, setDoc, updateDoc, where, writeBatch } from 'firebase/firestore';
import { AlertTriangle, Check, ChevronDown, ChevronUp, Copy, ExternalLink, Pencil, Plus, Star, Trash2, User, X } from 'lucide-react';
import { FaLinkedin } from 'react-icons/fa6';
import { adminDb } from '../adminDb';
import { scheduleRebuild } from '../rebuild';
import { TextField, TextAreaField } from '../fields';
import ImageUpload from '../ImageUpload';
import { StarPicker } from '../../components/StarRatingWidgets';
import { sortTestimonials } from '../../testimonials';

// Admin → Testimonials. Testimonials live in the Firestore `testimonials`
// collection: clients send them from vishwjeet.in/review (status "pending"),
// and only "approved" ones appear on the site. They can also be added here by
// hand (e.g. a LinkedIn recommendation or a review received by email or
// WhatsApp). Emails are kept in private/tcontact-<id>, never in the public doc.
const REVIEW_URL = 'https://www.vishwjeet.in/review';
const STATUS = [
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved (website par)' },
  { key: 'rejected', label: 'Rejected' },
];
const SOURCES = { form: 'Review form', linkedin: 'LinkedIn', email: 'Email', whatsapp: 'WhatsApp', other: 'Other' };
const blank = { name: '', designation: '', company: '', project: '', linkedinUrl: '', photoUrl: '', message: '', rating: 5, email: '', source: 'linkedin', consent: false, publish: true };
const btn = 'inline-flex items-center gap-1 font-mono text-xs px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50';
const when = (d) => (d ? d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '');

const tRef = (id) => doc(adminDb, 'testimonials', id);
const contactRef = (id) => doc(adminDb, 'private', `tcontact-${id}`);

function TestimonialForm({ initial, onSave, onCancel, isNew }) {
  const [f, setF] = useState(initial);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));

  async function save() {
    setError('');
    if (f.name.trim().length < 2 || f.message.trim().length < 10) return setError('Naam aur testimonial text (kam se kam 10 characters) zaroori hain.');
    if (f.linkedinUrl.trim() && !/^https:\/\/([a-z]{2,3}\.)?(www\.)?linkedin\.com\//i.test(f.linkedinUrl.trim())) return setError('LinkedIn link https://www.linkedin.com/… se shuru hona chahiye.');
    if (isNew && !f.consent) return setError('Pehle confirm karo ki is person ne website par dikhane ki permission di hai.');
    setBusy(true);
    try {
      await onSave(f);
    } catch (err) {
      setError(`Save fail hua: ${err.message || err}`);
      setBusy(false);
    }
  }

  return (
    <div className="border border-teal/40 rounded-lg p-4 bg-bg-raised">
      <div className="grid sm:grid-cols-2 gap-x-4">
        <TextField label="Name *" value={f.name} onChange={set('name')} />
        <TextField label="Email (private — website par nahi dikhta)" value={f.email} onChange={set('email')} />
        <TextField label="Designation" value={f.designation} onChange={set('designation')} placeholder="Founder" />
        <TextField label="Company" value={f.company} onChange={set('company')} />
        <TextField label="Project" value={f.project} onChange={set('project')} />
        <TextField label="LinkedIn profile URL" value={f.linkedinUrl} onChange={set('linkedinUrl')} placeholder="https://www.linkedin.com/in/…" />
      </div>
      <div className="mb-4">
        <label className="block text-xs text-text-dim mb-1 font-mono">Rating</label>
        <StarPicker value={Number(f.rating) || 0} onChange={set('rating')} size={20} />
      </div>
      <TextAreaField label="Testimonial text *" value={f.message} onChange={set('message')} rows={5} />
      <ImageUpload label="Photo (optional)" value={f.photoUrl} onChange={set('photoUrl')} emptyText="No photo — default icon dikhega." />
      {isNew && (
        <>
          <div className="mb-4">
            <label className="block text-xs text-text-dim mb-1 font-mono">Kahan se mila?</label>
            <select value={f.source} onChange={(e) => set('source')(e.target.value)} className="px-3 py-2 rounded-lg bg-bg border border-line text-text text-sm outline-none focus:border-teal">
              {Object.entries(SOURCES)
                .filter(([k]) => k !== 'form')
                .map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
            </select>
          </div>
          <label className="flex items-start gap-2 mb-2 text-sm text-text">
            <input type="checkbox" checked={f.consent} onChange={(e) => set('consent')(e.target.checked)} className="mt-1" />
            Is person ne apna naam aur review website par dikhane ki permission di hai.
          </label>
          <label className="flex items-center gap-2 mb-4 text-sm text-text">
            <input type="checkbox" checked={f.publish} onChange={(e) => set('publish')(e.target.checked)} />
            Turant approve karke website par dikhao
          </label>
        </>
      )}
      {error && (
        <p className="mb-3 flex items-center gap-1.5 text-sm text-red-400">
          <AlertTriangle size={14} /> {error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="button" onClick={save} disabled={busy} className={`${btn} bg-amber hover:bg-amber-hover text-bg font-bold`}>
          <Check size={13} /> {busy ? 'Saving…' : isNew ? 'Add testimonial' : 'Save'}
        </button>
        <button type="button" onClick={onCancel} disabled={busy} className={`${btn} border border-line hover:border-teal text-text`}>
          Cancel
        </button>
      </div>
    </div>
  );
}

export default function TestimonialsAdmin({ value, onChange }) {
  const [list, setList] = useState(null);
  const [emails, setEmails] = useState({});
  const [tab, setTab] = useState('pending');
  const [editing, setEditing] = useState(null); // id | 'new' | null
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const offList = onSnapshot(
      collection(adminDb, 'testimonials'),
      (snap) =>
        setList(
          snap.docs.map((d) => {
            const data = d.data();
            const created = data.createdAt?.toDate?.() || null;
            return { id: d.id, ...data, created, createdAt: created ? created.toISOString() : '' };
          })
        ),
      () => {
        setList([]);
        setError('Testimonials load nahi ho paye — internet / Firestore rules check karo (ADMIN_SETUP.md → Testimonials).');
      }
    );
    const offEmails = onSnapshot(query(collection(adminDb, 'private'), where('kind', '==', 'testimonialContact')), (snap) =>
      setEmails(Object.fromEntries(snap.docs.map((d) => [d.get('testimonialId'), d.get('email')]))),
      () => {} // emails are optional extras; the list itself reports errors
    );
    return () => {
      offList();
      offEmails();
    };
  }, []);

  const groups = useMemo(() => {
    const g = { pending: [], approved: [], rejected: [] };
    for (const t of list || []) (g[t.status] || g.pending).push(t);
    g.pending.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    g.rejected.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    g.approved = sortTestimonials(g.approved);
    return g;
  }, [list]);

  const topOrder = () => Math.min(0, ...groups.approved.map((t) => Number(t.order) || 0)) - 1;

  async function run(fn, failText) {
    setError('');
    try {
      await fn();
      // Approved testimonials are baked into the static HTML — rebuild it.
      scheduleRebuild();
    } catch (err) {
      setError(`${failText}: ${err.message || err}`);
    }
  }

  const setStatus = (t, status) =>
    run(() => updateDoc(tRef(t.id), { status, ...(status === 'approved' ? { order: topOrder(), approvedAt: serverTimestamp() } : {}) }), 'Status change fail hua');

  const toggleFeatured = (t) => run(() => updateDoc(tRef(t.id), { featured: !t.featured }), 'Featured change fail hua');

  // Reorder within the approved list (featured ones always stay on top).
  function move(t, dir) {
    const arr = [...groups.approved];
    const i = arr.findIndex((x) => x.id === t.id);
    const j = i + dir;
    if (j < 0 || j >= arr.length || !!arr[j].featured !== !!t.featured) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    run(async () => {
      const batch = writeBatch(adminDb);
      arr.forEach((x, idx) => batch.update(tRef(x.id), { order: idx }));
      await batch.commit();
    }, 'Order change fail hua');
  }

  function remove(t) {
    if (!window.confirm(`${t.name} ka testimonial hamesha ke liye delete karna hai?`)) return;
    run(async () => {
      await deleteDoc(tRef(t.id));
      await deleteDoc(contactRef(t.id)).catch(() => {});
    }, 'Delete fail hua');
  }

  const pick = (f) => ({
    name: f.name.trim(),
    designation: f.designation.trim(),
    company: f.company.trim(),
    project: f.project.trim(),
    linkedinUrl: f.linkedinUrl.trim(),
    photoUrl: f.photoUrl || '',
    message: f.message.trim(),
    rating: Number(f.rating) || 0,
  });

  async function saveEdit(t, f) {
    await updateDoc(tRef(t.id), pick(f));
    if (t.status === 'approved') scheduleRebuild();
    if ((f.email || '') !== (emails[t.id] || '')) {
      await setDoc(contactRef(t.id), { kind: 'testimonialContact', testimonialId: t.id, email: f.email.trim() }, { merge: true });
    }
    setEditing(null);
  }

  async function addManual(f) {
    const ref = await addDoc(collection(adminDb, 'testimonials'), {
      ...pick(f),
      consent: true,
      status: f.publish ? 'approved' : 'pending',
      featured: false,
      order: topOrder(),
      source: f.source,
      createdAt: serverTimestamp(),
      ...(f.publish ? { approvedAt: serverTimestamp() } : {}),
    });
    if (f.publish) scheduleRebuild();
    if (f.email.trim()) await setDoc(contactRef(ref.id), { kind: 'testimonialContact', testimonialId: ref.id, email: f.email.trim() });
    setEditing(null);
    setTab(f.publish ? 'approved' : 'pending');
  }

  function copyLink() {
    navigator.clipboard?.writeText(REVIEW_URL).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const shown = groups[tab] || [];

  return (
    <div>
      <h2 className="text-lg font-bold text-text mb-1">Testimonials</h2>
      <p className="text-xs text-text-dim mb-4">
        Clients <b>vishwjeet.in/review</b> page se review bhejte hain — wo pehle <b>Pending</b> me aata hai (aapko email bhi aata hai). <b>Approve</b> karte hi website par dikhne lagta hai. LinkedIn / email / WhatsApp par mila review <b>+ Add manually</b> se daalo. Ye sab turant save hota hai.
      </p>

      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-lg border border-line bg-bg px-3 py-2 text-xs font-mono">
        <span className="text-text-dim">Review link:</span>
        <a href={REVIEW_URL} target="_blank" rel="noopener noreferrer" className="text-teal hover:underline inline-flex items-center gap-1">
          {REVIEW_URL.replace('https://www.', '')} <ExternalLink size={11} />
        </a>
        <button type="button" onClick={copyLink} className="ml-auto inline-flex items-center gap-1 text-amber hover:underline">
          <Copy size={12} /> {copied ? 'Copied!' : 'Copy link'}
        </button>
      </div>

      <TextField label='Section heading (iske liye upar "Save changes" dabana hoga)' value={value?.heading} onChange={(v) => onChange({ ...value, heading: v })} />

      {error && (
        <p className="mb-4 flex items-start gap-2 text-sm text-red-400">
          <AlertTriangle size={15} className="mt-0.5 shrink-0" /> {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2 mb-4 border-b border-line pb-3">
        {STATUS.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setTab(s.key)}
            className={`${btn} border ${tab === s.key ? 'border-amber text-amber' : 'border-line text-text-dim hover:text-text'}`}
          >
            {s.label}
            <span className={`ml-1 rounded px-1.5 ${s.key === 'pending' && groups.pending.length ? 'bg-amber text-bg font-bold' : 'bg-white/5'}`}>{groups[s.key].length}</span>
          </button>
        ))}
        <button type="button" onClick={() => setEditing('new')} className={`${btn} ml-auto border border-teal/50 text-teal hover:bg-teal/10`}>
          <Plus size={13} /> Add manually
        </button>
      </div>

      {editing === 'new' && (
        <div className="mb-5">
          <TestimonialForm initial={blank} isNew onSave={addManual} onCancel={() => setEditing(null)} />
        </div>
      )}

      {list === null ? (
        <p className="text-text-dim text-sm font-mono">Loading…</p>
      ) : shown.length === 0 ? (
        <div className="border border-dashed border-line rounded-lg p-8 text-center text-sm text-text-dim">
          {tab === 'pending' ? 'Koi pending testimonial nahi.' : tab === 'approved' ? 'Website par abhi koi testimonial nahi — kisi ko approve karo ya manually add karo.' : 'Koi rejected testimonial nahi.'}
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {shown.map((t, i) => {
            if (editing === t.id) {
              return (
                <li key={t.id}>
                  <TestimonialForm
                    initial={{ ...blank, ...t, email: emails[t.id] || '', rating: Number(t.rating) || 0 }}
                    onSave={(f) => saveEdit(t, f)}
                    onCancel={() => setEditing(null)}
                  />
                </li>
              );
            }
            const role = [t.designation, t.company].filter(Boolean).join(', ');
            const prev = shown[i - 1];
            const next = shown[i + 1];
            return (
              <li key={t.id} className={`border rounded-lg p-4 bg-bg ${t.status === 'pending' ? 'border-amber/60' : t.featured ? 'border-teal/50' : 'border-line'}`}>
                <div className="flex flex-wrap items-start gap-3">
                  {t.photoUrl ? (
                    <img src={t.photoUrl} alt="" className="w-11 h-11 rounded-full object-cover border border-line shrink-0" />
                  ) : (
                    <span className="w-11 h-11 rounded-full bg-white/5 border border-line flex items-center justify-center text-text-dim shrink-0">
                      <User size={18} />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-text flex items-center gap-1.5 flex-wrap">
                      {t.name}
                      {t.linkedinUrl && (
                        <a href={t.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-[#0A66C2]" title="LinkedIn">
                          <FaLinkedin size={14} />
                        </a>
                      )}
                      {t.featured && <span className="text-[10px] font-mono bg-teal/15 text-teal rounded px-1.5 py-0.5">FEATURED</span>}
                      <span className="text-[10px] font-mono bg-white/5 text-text-dim rounded px-1.5 py-0.5">{SOURCES[t.source] || 'Review form'}</span>
                    </p>
                    {role && <p className="text-xs text-text-dim">{role}</p>}
                    <p className="text-[11px] font-mono text-text-dim break-all">
                      {emails[t.id] || 'no email'}
                      {t.created ? ` · ${when(t.created)}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber" aria-label={`${t.rating} out of 5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} size={13} className={n <= Number(t.rating) ? 'fill-amber' : 'text-line'} />
                    ))}
                  </div>
                </div>
                {t.project && <p className="mt-2 text-xs text-text-dim"><span className="text-amber">Project:</span> {t.project}</p>}
                <p className="mt-2 text-sm text-text-body whitespace-pre-wrap break-words">{t.message}</p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {t.status !== 'approved' && (
                    <button type="button" onClick={() => setStatus(t, 'approved')} className={`${btn} bg-teal/15 text-teal hover:bg-teal/25 font-bold`}>
                      <Check size={13} /> Approve
                    </button>
                  )}
                  {t.status !== 'rejected' && (
                    <button type="button" onClick={() => setStatus(t, 'rejected')} className={`${btn} border border-line text-red-400 hover:border-red-400`}>
                      <X size={13} /> {t.status === 'approved' ? 'Hide (reject)' : 'Reject'}
                    </button>
                  )}
                  {t.status === 'rejected' && (
                    <button type="button" onClick={() => setStatus(t, 'pending')} className={`${btn} border border-line text-text-dim hover:text-text`}>
                      Move to pending
                    </button>
                  )}
                  {t.status === 'approved' && (
                    <>
                      <button type="button" onClick={() => toggleFeatured(t)} className={`${btn} border border-line ${t.featured ? 'text-teal' : 'text-text-dim hover:text-teal'}`}>
                        <Star size={13} /> {t.featured ? 'Unfeature' : 'Feature (sabse upar)'}
                      </button>
                      <button type="button" onClick={() => move(t, -1)} disabled={!prev || !!prev.featured !== !!t.featured} className={`${btn} border border-line text-text-dim hover:text-amber`} title="Move up">
                        <ChevronUp size={14} />
                      </button>
                      <button type="button" onClick={() => move(t, 1)} disabled={!next || !!next.featured !== !!t.featured} className={`${btn} border border-line text-text-dim hover:text-amber`} title="Move down">
                        <ChevronDown size={14} />
                      </button>
                    </>
                  )}
                  <button type="button" onClick={() => setEditing(t.id)} className={`${btn} border border-line text-text-dim hover:text-text`}>
                    <Pencil size={12} /> Edit
                  </button>
                  <button type="button" onClick={() => remove(t)} className={`${btn} ml-auto text-red-400 hover:text-red-300`}>
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
