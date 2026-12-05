import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { AlertTriangle, Check, Mail, Save, Send } from 'lucide-react';
import { adminDb } from '../adminDb';
import { auth } from '../../firebaseAuth';

// SMTP settings for the contact form, in Firestore private/smtp (readable
// only by the signed-in admin and by the server function /api/contact).
const smtpRef = () => doc(adminDb, 'private', 'smtp');

const inputClass = 'w-full px-3 py-2 rounded-lg bg-bg border border-line text-text text-sm outline-none focus:border-teal';
const defaults = { host: 'smtp-relay.brevo.com', port: 587, user: '', fromEmail: 'info@vishwjeet.in', fromName: 'Vishwjeet Kumar Portfolio', toEmail: 'info@vishwjeet.in' };

function Row({ label, help, children }) {
  return (
    <div className="mb-4">
      <label className="block text-xs text-text-dim mb-1 font-mono">{label}</label>
      {children}
      {help && <p className="text-[11px] text-text-dim mt-1">{help}</p>}
    </div>
  );
}

const TEST_ERRORS = {
  'not-configured': 'Server setup baaki hai: Vercel me FIREBASE_SERVICE_ACCOUNT env variable add karo (ADMIN_SETUP.md → Contact form).',
  unauthorized: 'Login session expire ho gaya — dobara login karo.',
  'smtp-missing': 'SMTP settings adhoori hain — sab fields bhar ke Save karo.',
};

export default function SmtpAdmin() {
  const [form, setForm] = useState(null);
  const [hasPass, setHasPass] = useState(false);
  const [newPass, setNewPass] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState('');

  useEffect(() => {
    getDoc(smtpRef())
      .then((snap) => {
        const d = snap.exists() ? snap.data() : {};
        setHasPass(Boolean(d.pass));
        setForm({ ...defaults, ...d, pass: undefined });
      })
      .catch(() => {
        setForm({ ...defaults });
        setMsg({ type: 'error', text: 'Settings load nahi ho payi.' });
      });
  }, []);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function save() {
    setMsg({ type: '', text: '' });
    const required = ['host', 'user', 'fromEmail', 'toEmail'];
    if (required.some((k) => !String(form[k] || '').trim()) || (!hasPass && !newPass.trim())) {
      return setMsg({ type: 'error', text: 'Server, login, SMTP key, from aur to email — sab zaroori hain.' });
    }
    setBusy('save');
    try {
      const data = {
        host: form.host.trim(),
        port: Number(form.port) || 587,
        user: form.user.trim(),
        fromEmail: form.fromEmail.trim(),
        fromName: (form.fromName || '').trim(),
        toEmail: form.toEmail.trim(),
        updatedAt: new Date().toISOString(),
      };
      if (newPass.trim()) data.pass = newPass.trim();
      await setDoc(smtpRef(), data, { merge: true });
      if (newPass.trim()) setHasPass(true);
      setNewPass('');
      setMsg({ type: 'ok', text: 'Saved. Ab "Send test email" se check kar lo.' });
    } catch {
      setMsg({ type: 'error', text: 'Save fail hua.' });
    } finally {
      setBusy('');
    }
  }

  async function sendTest() {
    setMsg({ type: '', text: '' });
    setBusy('test');
    try {
      const token = await auth.currentUser?.getIdToken();
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ test: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) setMsg({ type: 'ok', text: `Test email bhej diya — ${form.toEmail} ka inbox (aur spam folder) check karo.` });
      else setMsg({ type: 'error', text: TEST_ERRORS[data.error] || `SMTP error: ${data.detail || data.error || res.status}` });
    } catch {
      setMsg({ type: 'error', text: 'Server se connect nahi ho paya (local dev me /api nahi chalta — live site par test karo).' });
    } finally {
      setBusy('');
    }
  }

  if (!form) return <p className="text-text-dim text-sm font-mono">Loading…</p>;

  return (
    <div>
      <h2 className="text-lg font-bold text-text mb-1 flex items-center gap-2">
        <Mail size={18} className="text-amber" /> Email / SMTP
      </h2>
      <p className="text-xs text-text-dim mb-5">
        Website ke contact form ki queries in settings se email hoti hain. Brevo: SMTP & API page par server, port aur login milta hai; "Generate SMTP key" se key.
      </p>

      {msg.text && (
        <div className={`mb-4 flex items-start gap-2 text-sm ${msg.type === 'error' ? 'text-red-400' : 'text-teal'}`}>
          {msg.type === 'error' ? <AlertTriangle size={15} className="mt-0.5 shrink-0" /> : <Check size={15} className="mt-0.5 shrink-0" />} {msg.text}
        </div>
      )}

      <div className="grid sm:grid-cols-[1fr_120px] gap-x-4">
        <Row label="SMTP server">
          <input value={form.host} onChange={set('host')} className={inputClass} />
        </Row>
        <Row label="Port">
          <input type="number" value={form.port} onChange={set('port')} className={inputClass} />
        </Row>
      </div>
      <Row label="Login">
        <input value={form.user} onChange={set('user')} autoComplete="off" className={inputClass} placeholder="xxxx@smtp-brevo.com" />
      </Row>
      <Row
        label="SMTP key (password)"
        help={hasPass ? 'Key saved hai (security ke liye dikhai nahi jaati). Badalni ho tabhi nayi key paste karo.' : 'Brevo ki SMTP key paste karo (xsmtpsib-…).'}
      >
        <input type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} autoComplete="new-password" className={inputClass} placeholder={hasPass ? '•••••••••••• (saved)' : ''} />
      </Row>
      <div className="grid sm:grid-cols-2 gap-x-4">
        <Row label="From email (Brevo me verified domain ka)">
          <input value={form.fromEmail} onChange={set('fromEmail')} className={inputClass} />
        </Row>
        <Row label="From name">
          <input value={form.fromName} onChange={set('fromName')} className={inputClass} />
        </Row>
      </div>
      <Row label="Queries kis email par aayein" help="Visitor ka email Reply-To me hota hai — email par seedha Reply karke jawab de sakte ho.">
        <input value={form.toEmail} onChange={set('toEmail')} className={inputClass} />
      </Row>

      <div className="flex flex-wrap gap-3 mt-2">
        <button type="button" onClick={save} disabled={!!busy} className="inline-flex items-center gap-1.5 bg-amber hover:bg-amber-hover text-bg font-mono font-bold text-xs px-4 py-2 rounded-lg disabled:opacity-60">
          <Save size={14} /> {busy === 'save' ? 'Saving…' : 'Save settings'}
        </button>
        <button type="button" onClick={sendTest} disabled={!!busy} className="inline-flex items-center gap-1.5 border border-line hover:border-teal text-text font-mono text-xs px-4 py-2 rounded-lg disabled:opacity-60">
          <Send size={14} /> {busy === 'test' ? 'Sending…' : 'Send test email'}
        </button>
      </div>
    </div>
  );
}
