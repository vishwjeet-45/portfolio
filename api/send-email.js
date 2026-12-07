// POST /api/send-email — Admin → Compose email. Sends an email the admin
// writes, from the site's address (Admin → Email / SMTP), to any address.
//
// Only the admin accounts in api/_lib/adminAuth.js may use it (Firebase ID
// token in "Authorization: Bearer …"). Every send — and every failure — is
// logged as private/sent-<time> (kind: "sentEmail"), shown under the form.
import { verifyAdmin } from './_lib/adminAuth.js';
import { createTransport, fromAddress, isEmail, smtpSettings, textToHtml } from './_lib/mail.js';

const MAX_RECIPIENTS = 20;

// "a@x.com, b@y.com; c@z.com" → { list, bad }
function parseList(value) {
  const list = String(value || '')
    .split(/[,;\n]/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return { list: [...new Set(list)], bad: list.filter((e) => !isEmail(e)) };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method-not-allowed' });
  }

  let lib;
  try {
    lib = await import('./_lib/firebaseAdmin.js');
  } catch (err) {
    console.error('send-email: library load failed', err);
    return res.status(500).json({ ok: false, error: 'server-error' });
  }
  if (!lib.isConfigured()) return res.status(503).json({ ok: false, error: 'not-configured' });
  if (!(await verifyAdmin(req, lib.auth))) return res.status(401).json({ ok: false, error: 'unauthorized' });

  let body = req.body || {};
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }

  const to = parseList(body.to);
  const cc = parseList(body.cc);
  const subject = String(body.subject || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 200);
  const message = String(body.message || '').replace(/\r/g, '').trim().slice(0, 20000);

  const fields = {};
  if (!to.list.length) fields.to = 'required';
  else if (to.bad.length) fields.to = `invalid: ${to.bad.join(', ')}`;
  if (cc.bad.length) fields.cc = `invalid: ${cc.bad.join(', ')}`;
  if (to.list.length + cc.list.length > MAX_RECIPIENTS) fields.to = `max ${MAX_RECIPIENTS} recipients`;
  if (!subject) fields.subject = 'required';
  if (!message) fields.message = 'required';
  if (Object.keys(fields).length) return res.status(400).json({ ok: false, error: 'invalid', fields });

  const db = lib.db();
  const s = await smtpSettings(db);
  if (!s) return res.status(400).json({ ok: false, error: 'smtp-missing' });

  const { FieldValue } = await import('firebase-admin/firestore');
  const log = { kind: 'sentEmail', to: to.list, cc: cc.list, subject, message, sentAt: FieldValue.serverTimestamp() };
  const logRef = db.doc(`private/sent-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);

  try {
    const transport = await createTransport(s);
    await transport.sendMail({
      from: fromAddress(s),
      to: to.list,
      cc: cc.list.length ? cc.list : undefined,
      replyTo: s.toEmail,
      subject,
      text: message,
      html: textToHtml(message),
    });
    await logRef.set({ ...log, ok: true });
    return res.status(200).json({ ok: true });
  } catch (err) {
    const detail = String(err.message || err).slice(0, 300);
    await logRef.set({ ...log, ok: false, error: detail }).catch(() => {});
    return res.status(502).json({ ok: false, error: 'smtp-failed', detail });
  }
}
