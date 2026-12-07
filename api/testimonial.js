// POST /api/testimonial — the review form on /review.
//
// 1. Validates the form (plus a hidden honeypot field and a per-IP limit).
// 2. Saves it as testimonials/<id> with status "pending" — it shows on the
//    site only after the admin approves it in Admin → Testimonials. The
//    submitter's email goes to private/tcontact-<id> (admin-only), because
//    approved testimonial documents are publicly readable.
// 3. Emails the admin about it through the SMTP settings (Admin → Email /
//    SMTP), if they are set. A failed email never fails the submission.
const LIMIT = { max: 3, windowMs: 60 * 60 * 1000 };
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
const isLinkedIn = (v) => /^https:\/\/([a-z]{2,3}\.)?(www\.)?linkedin\.com\/[^\s<>"]+$/i.test(v);
const isCloudinaryImage = (v) => /^https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/[^\s<>"]+$/.test(v);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function notifyAdmin(db, t, email) {
  const snap = await db.doc('private/smtp').get();
  const s = snap.exists ? snap.data() : {};
  if (!s.host || !s.user || !s.pass || !s.fromEmail || !s.toEmail) return;
  const { default: nodemailer } = await import('nodemailer');
  const port = Number(s.port) || 587;
  const rows = [
    ['Name', t.name],
    ['Email', email],
    ['Designation', [t.designation, t.company].filter(Boolean).join(', ') || '—'],
    ['Project', t.project || '—'],
    ['Rating', `${t.rating} / 5`],
    ['LinkedIn', t.linkedinUrl || '—'],
  ];
  await nodemailer
    .createTransport({ host: s.host, port, secure: port === 465, auth: { user: s.user, pass: s.pass }, connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000 })
    .sendMail({
      from: { name: s.fromName || 'Portfolio', address: s.fromEmail },
      to: s.toEmail,
      replyTo: { name: t.name, address: email },
      subject: `New testimonial pending approval — ${t.name}`,
      text: `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${t.message}\n\nApprove or reject it in Admin → Testimonials: https://www.vishwjeet.in/admin`,
      html: `<div style="font-family:Arial,sans-serif;font-size:15px;color:#1f2937;max-width:600px">
<h2 style="margin:0 0 12px;color:#2563eb">New testimonial — pending approval</h2>
<table style="border-collapse:collapse;margin-bottom:16px">${rows
        .map(([k, v]) => `<tr><td style="padding:4px 14px 4px 0;color:#6b7280">${k}</td><td style="padding:4px 0"><b>${esc(v)}</b></td></tr>`)
        .join('')}</table>
<div style="white-space:pre-wrap;background:#f3f4f6;border-radius:8px;padding:14px">${esc(t.message)}</div>
<p><a href="https://www.vishwjeet.in/admin" style="color:#2563eb">Approve or reject it in Admin → Testimonials</a></p></div>`,
    });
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
    console.error('testimonial: library load failed', err);
    return res.status(500).json({ ok: false, error: 'server-error' });
  }
  if (!lib.isConfigured()) return res.status(503).json({ ok: false, error: 'not-configured' });

  let body = req.body || {};
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }

  // Bots fill every field, including the hidden one.
  if (body.website) return res.status(200).json({ ok: true });

  const t = {
    name: oneLine(body.name, 80),
    designation: oneLine(body.designation, 80),
    company: oneLine(body.company, 100),
    project: oneLine(body.project, 120),
    message: clean(body.message, 1500),
    rating: Number(body.rating),
    linkedinUrl: oneLine(body.linkedinUrl, 300),
    photoUrl: oneLine(body.photoUrl, 500),
  };
  const email = oneLine(body.email, 150).toLowerCase();

  const errors = {};
  if (t.name.length < 2) errors.name = 'required';
  if (!isEmail(email)) errors.email = 'invalid';
  if (!Number.isInteger(t.rating) || t.rating < 1 || t.rating > 5) errors.rating = 'invalid';
  if (t.message.length < 20) errors.message = 'too-short';
  if (t.linkedinUrl && !isLinkedIn(t.linkedinUrl)) errors.linkedinUrl = 'invalid';
  if (t.photoUrl && !isCloudinaryImage(t.photoUrl)) errors.photoUrl = 'invalid';
  if (body.consent !== true) errors.consent = 'required';
  if (Object.keys(errors).length) return res.status(400).json({ ok: false, error: 'invalid', fields: errors });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (rateLimited(ip)) return res.status(429).json({ ok: false, error: 'rate-limited' });

  try {
    const { FieldValue } = await import('firebase-admin/firestore');
    const db = lib.db();
    const ref = db.collection('testimonials').doc();
    const batch = db.batch();
    batch.set(ref, {
      ...t,
      consent: true,
      status: 'pending',
      featured: false,
      order: 0,
      source: 'form',
      createdAt: FieldValue.serverTimestamp(),
    });
    batch.set(db.doc(`private/tcontact-${ref.id}`), { kind: 'testimonialContact', testimonialId: ref.id, email, createdAt: FieldValue.serverTimestamp() });
    await batch.commit();

    try {
      await notifyAdmin(db, t, email);
    } catch (err) {
      console.error('testimonial: admin email failed', err.message);
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('testimonial: save failed', err);
    return res.status(500).json({ ok: false, error: 'server-error' });
  }
}
