// POST /api/contact — the website's query form.
//
// 1. Validates the form (plus a hidden honeypot field and a per-IP limit).
// 2. Saves the query in Firestore (private/q-…), shown in Admin → Queries.
// 3. Emails it through the SMTP settings saved in Admin → Email / SMTP
//    (Firestore private/smtp — admin-only), with Reply-To set to the visitor.
//
// POST /api/contact { test: true } with the admin's Firebase ID token
// (Authorization: Bearer …) sends a test email to check the SMTP settings.
// Heavy server libraries are loaded on first use, so a load failure returns
// a readable error instead of crashing the function.
let nodemailer, FieldValue, auth, db, isConfigured;
async function loadLibs() {
  if (db) return;
  ({ default: nodemailer } = await import('nodemailer'));
  ({ FieldValue } = await import('firebase-admin/firestore'));
  ({ auth, db, isConfigured } = await import('./_lib/firebaseAdmin.js'));
}

const LIMIT = { max: 5, windowMs: 10 * 60 * 1000 };
const hits = new Map(); // ip → timestamps (per warm instance; a light spam brake)

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < LIMIT.windowMs);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > LIMIT.max;
}

const clean = (v, max) => String(v ?? '').replace(/\r/g, '').trim().slice(0, max);
const oneLine = (v, max) => clean(v, max).replace(/\s+/g, ' ');
const isEmail = (v) => /^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]{2,}$/.test(v);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function smtpSettings() {
  const snap = await db().doc('private/smtp').get();
  const s = snap.exists ? snap.data() : {};
  if (!s.host || !s.user || !s.pass || !s.fromEmail || !s.toEmail) return null;
  return s;
}

function transport(s) {
  const port = Number(s.port) || 587;
  return nodemailer.createTransport({
    host: s.host,
    port,
    secure: port === 465,
    auth: { user: s.user, pass: s.pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

const from = (s) => ({ name: s.fromName || 'Portfolio', address: s.fromEmail });

function queryEmail(q, s) {
  const rows = [
    ['Name', q.name],
    ['Email', q.email],
    ['Phone', q.phone || '—'],
    ['Subject', q.subject || '—'],
    ['Page', q.page || '—'],
  ];
  return {
    from: from(s),
    to: s.toEmail,
    replyTo: { name: q.name, address: q.email },
    subject: `New portfolio query${q.subject ? `: ${q.subject}` : ''} — ${q.name}`,
    text: `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nMessage:\n${q.message}\n\nReply to this email to answer ${q.name} directly.`,
    html: `<div style="font-family:Arial,sans-serif;font-size:15px;color:#1f2937;max-width:600px">
<h2 style="margin:0 0 12px;color:#2563eb">New query from your portfolio</h2>
<table style="border-collapse:collapse;margin-bottom:16px">${rows
      .map(([k, v]) => `<tr><td style="padding:4px 14px 4px 0;color:#6b7280">${k}</td><td style="padding:4px 0"><b>${esc(v)}</b></td></tr>`)
      .join('')}</table>
<div style="white-space:pre-wrap;background:#f3f4f6;border-radius:8px;padding:14px">${esc(q.message)}</div>
<p style="color:#6b7280;font-size:13px">Reply to this email to answer ${esc(q.name)} directly.</p></div>`,
  };
}

async function sendTest(req, res) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  try {
    await auth().verifyIdToken(token);
  } catch {
    return res.status(401).json({ ok: false, error: 'unauthorized' });
  }
  const s = await smtpSettings();
  if (!s) return res.status(400).json({ ok: false, error: 'smtp-missing' });
  try {
    await transport(s).sendMail({
      from: from(s),
      to: s.toEmail,
      subject: 'Test email — portfolio contact form',
      text: `SMTP settings work. Queries from the website form will arrive at ${s.toEmail}.`,
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(502).json({ ok: false, error: 'smtp-failed', detail: String(err.message || err).slice(0, 300) });
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method-not-allowed' });
  }
  try {
    await loadLibs();
  } catch (err) {
    console.error('contact: library load failed', err);
    return res.status(500).json({ ok: false, error: 'server-error', detail: String(err.message || err).slice(0, 300) });
  }
  if (!isConfigured()) return res.status(503).json({ ok: false, error: 'not-configured' });

  let body = req.body || {};
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }
  if (body.test) return sendTest(req, res);

  // Bots fill every field, including the hidden one.
  if (body.website) return res.status(200).json({ ok: true });

  const q = {
    name: oneLine(body.name, 100),
    email: oneLine(body.email, 150).toLowerCase(),
    phone: oneLine(body.phone, 30),
    subject: oneLine(body.subject, 150),
    message: clean(body.message, 5000),
    page: oneLine(body.page, 200),
  };
  const errors = {};
  if (!q.name) errors.name = 'required';
  if (!isEmail(q.email)) errors.email = 'invalid';
  if (q.message.length < 10) errors.message = 'too-short';
  if (Object.keys(errors).length) return res.status(400).json({ ok: false, error: 'invalid', fields: errors });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (rateLimited(ip)) return res.status(429).json({ ok: false, error: 'rate-limited' });

  // Save first, so a query is never lost even if the email fails.
  const ref = db().collection('private').doc(`q-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  await ref.set({ kind: 'query', ...q, status: 'new', mailed: false, createdAt: FieldValue.serverTimestamp() });

  const s = await smtpSettings();
  if (!s) {
    await ref.update({ mailError: 'SMTP settings missing' });
    return res.status(200).json({ ok: true, mailed: false });
  }
  try {
    await transport(s).sendMail(queryEmail(q, s));
    await ref.update({ mailed: true });
    return res.status(200).json({ ok: true, mailed: true });
  } catch (err) {
    await ref.update({ mailError: String(err.message || err).slice(0, 300) });
    // The query is saved and visible in the admin panel, so the visitor
    // still gets a success message.
    return res.status(200).json({ ok: true, mailed: false });
  }
}
