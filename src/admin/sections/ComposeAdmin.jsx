import { useEffect, useState } from 'react';
import { collection, deleteDoc, doc, onSnapshot, query, where } from 'firebase/firestore';
import { AlertTriangle, Check, Copy, Mail, Send, Trash2 } from 'lucide-react';
import { adminDb } from '../adminDb';
import { auth } from '../../firebaseAuth';

// Admin → Compose email: write an email and send it from the site's address
// (Admin → Email / SMTP) to anyone, through /api/send-email. Sent emails are
// logged in Firestore private/sent-… and listed below the form.
const input = 'w-full px-3 py-2 rounded-lg bg-bg border border-line text-text text-sm outline-none focus:border-teal';
const empty = { to: '', cc: '', subject: '', message: '' };
const when = (ts) => (ts?.toDate ? ts.toDate().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '');

const ERRORS = {
  unauthorized: 'Ye account email bhejne ke liye allowed nahi hai, ya login expire ho gaya — dobara login karo.',
  'smtp-missing': 'SMTP settings adhoori hain — pehle "Email / SMTP" tab me save karo.',
  'not-configured': 'Server setup baaki hai (FIREBASE_SERVICE_ACCOUNT).',
};

export default function ComposeAdmin() {
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [sent, setSent] = useState(null);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  useEffect(
    () =>
      onSnapshot(
        query(collection(adminDb, 'private'), where('kind', '==', 'sentEmail')),
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          list.sort((a, b) => (b.sentAt?.seconds || 0) - (a.sentAt?.seconds || 0));
          setSent(list);
        },
        () => setSent([])
      ),
    []
  );

  async function send(e) {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    if (!form.to.trim() || !form.subject.trim() || !form.message.trim()) return setMsg({ type: 'error', text: 'To, Subject aur Message — teeno zaroori hain.' });
    if (!window.confirm(`Ye email ${form.to.trim()} ko bhejna hai?`)) return;
    setBusy(true);
    try {
      const token = await auth.currentUser?.getIdToken();
      const res = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setMsg({ type: 'ok', text: `Email bhej diya — ${form.to.trim()}` });
        setForm(empty);
      } else if (data.error === 'invalid') {
        setMsg({ type: 'error', text: `Check karo: ${Object.entries(data.fields || {}).map(([k, v]) => `${k} — ${v}`).join('; ')}` });
      } else {
        setMsg({ type: 'error', text: ERRORS[data.error] || `Email nahi gaya: ${data.detail || data.error || res.status}` });
      }
    } catch {
      setMsg({ type: 'error', text: 'Server se connect nahi ho paya (local dev me /api nahi chalta — live site par use karo).' });
    } finally {
      setBusy(false);
    }
  }

  const reuse = (m) => {
    setForm({ to: (m.to || []).join(', '), cc: (m.cc || []).join(', '), subject: m.subject || '', message: m.message || '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div>
      <h2 className="text-lg font-bold text-text mb-1 flex items-center gap-2">
        <Mail size={18} className="text-amber" /> Compose email
      </h2>
      <p className="text-xs text-text-dim mb-5">
        Kisi bhi email par aapke address (Email / SMTP tab wala, jaise info@vishwjeet.in) se mail bhejo. Reply aapke inbox me aayega. Ek se zyada log: comma se alag karo.
      </p>

      <form onSubmit={send} className="flex flex-col gap-3">
        <label className="block">
          <span className="block text-xs text-text-dim mb-1 font-mono">To *</span>
          <input type="text" inputMode="email" value={form.to} onChange={set('to')} className={input} placeholder="client@example.com, other@example.com" autoComplete="off" />
        </label>
        <label className="block">
          <span className="block text-xs text-text-dim mb-1 font-mono">Cc (optional)</span>
          <input type="text" inputMode="email" value={form.cc} onChange={set('cc')} className={input} autoComplete="off" />
        </label>
        <label className="block">
          <span className="block text-xs text-text-dim mb-1 font-mono">Subject *</span>
          <input value={form.subject} onChange={set('subject')} maxLength={200} className={input} />
        </label>
        <label className="block">
          <span className="block text-xs text-text-dim mb-1 font-mono">Message *</span>
          <textarea value={form.message} onChange={set('message')} rows={12} className={`${input} resize-y leading-relaxed`} placeholder={'Hi …,\n\n…\n\nBest regards,\nVishwjeet Kumar'} />
        </label>

        {msg.text && (
          <p className={`flex items-start gap-2 text-sm ${msg.type === 'error' ? 'text-red-400' : 'text-teal'}`}>
            {msg.type === 'error' ? <AlertTriangle size={15} className="mt-0.5 shrink-0" /> : <Check size={15} className="mt-0.5 shrink-0" />} {msg.text}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 bg-amber hover:bg-amber-hover text-bg font-mono font-bold text-xs px-5 py-2.5 rounded-lg disabled:opacity-60">
            <Send size={14} /> {busy ? 'Sending…' : 'Send email'}
          </button>
          <button type="button" onClick={() => setForm(empty)} disabled={busy} className="inline-flex items-center gap-1.5 border border-line hover:border-teal text-text font-mono text-xs px-4 py-2.5 rounded-lg">
            Clear
          </button>
        </div>
      </form>

      <h3 className="mt-10 mb-3 text-sm font-bold">Sent emails</h3>
      {sent === null ? (
        <p className="text-text-dim text-sm font-mono">Loading…</p>
      ) : sent.length === 0 ? (
        <p className="text-xs text-text-dim">Abhi tak yahan se koi email nahi bheja.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {sent.slice(0, 50).map((m) => (
            <li key={m.id} className={`rounded-lg border px-3 py-2.5 text-sm ${m.ok ? 'border-line' : 'border-red-400/50'}`}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-semibold text-text break-all">{m.subject}</span>
                <span className={`text-[10px] font-mono rounded px-1.5 py-0.5 ${m.ok ? 'bg-teal/15 text-teal' : 'bg-red-500/15 text-red-400'}`}>{m.ok ? 'SENT' : 'FAILED'}</span>
                <span className="ml-auto text-[11px] font-mono text-text-dim">{when(m.sentAt)}</span>
              </div>
              <p className="text-xs text-text-dim font-mono break-all mt-0.5">
                To: {(m.to || []).join(', ')}
                {m.cc?.length ? ` · Cc: ${m.cc.join(', ')}` : ''}
              </p>
              {!m.ok && m.error && <p className="text-[11px] text-red-400 font-mono mt-1 break-words">{m.error}</p>}
              <div className="mt-1.5 flex gap-4 text-xs font-mono">
                <button type="button" onClick={() => reuse(m)} className="inline-flex items-center gap-1 text-teal hover:underline">
                  <Copy size={12} /> Use again
                </button>
                <button
                  type="button"
                  onClick={() => window.confirm('Is record ko list se hatana hai? (Email wapas nahi aayega)') && deleteDoc(doc(adminDb, 'private', m.id))}
                  className="inline-flex items-center gap-1 text-red-400 hover:underline"
                >
                  <Trash2 size={12} /> Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
