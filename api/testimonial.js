// POST /api/testimonial — the review form on /review.
//
// 1. Validates the form (plus a hidden honeypot field and a per-IP limit).
// 2. Saves it as testimonials/<id> with status "pending" — it shows on the
//    site only after the admin approves it in Admin → Testimonials. The
//    submitter's email goes to private/tcontact-<id> (admin-only), because
//    approved testimonial documents are publicly readable.
// 3. Emails the admin about it and sends the reviewer a thank-you note, through
//    the SMTP settings (Admin → Email / SMTP), if they are set. A failed email
//    never fails the submission.
import { createTransport, esc, fromAddress, smtpSettings } from './_lib/mail.js';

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

// Emails the admin about the new review and thanks the reviewer — both from
// the site's address (Admin → Email / SMTP). Skipped if SMTP isn't set up.
async function sendEmails(db, t, email) {
  const s = await smtpSettings(db);
  if (!s) return;
  const transport = await createTransport(s);
  const rows = [
    ['Name', t.name],
    ['Email', email],
    ['Designation', [t.designation, t.company].filter(Boolean).join(', ') || '—'],
    ['Project', t.project || '—'],
    ['Rating', `${t.rating} / 5`],
    ['LinkedIn', t.linkedinUrl || '—'],
  ];
  const results = await Promise.allSettled([
    transport.sendMail({
      from: fromAddress(s),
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
    }),
    // Thank-you note to the reviewer. Fixed text — only their first name is
    // used, and not even that if it looks like a link (spam).
    transport.sendMail({
      from: fromAddress(s),
      to: { name: t.name, address: email },
      replyTo: s.toEmail,
      subject: 'Thank you for your review!',
      text: thankYouText(t.name),
      html: thankYouHtml(t.name),
    }),
  ]);
  results.forEach((r, i) => r.status === 'rejected' && console.error(`testimonial: ${i ? 'thank-you' : 'admin'} email failed`, r.reason?.message));
}

function firstName(name) {
  if (/https?:|www\.|\.[a-z]{2,}\b|@/i.test(name)) return 'there';
  return name.split(' ')[0].slice(0, 40) || 'there';
}

const thankYouText = (name) => `Hi ${firstName(name)},

Thank you so much for taking the time to review our work together — I really appreciate it.

I've received your review. It will appear on my portfolio (https://www.vishwjeet.in) once I've checked it.

If there's anything else I can help you with, just reply to this email.

Best regards,
Vishwjeet Kumar
Full Stack Laravel & Vue.js Developer
https://www.vishwjeet.in`;

const thankYouHtml = (name) => `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1f2937;max-width:600px">
<p>Hi ${esc(firstName(name))},</p>
<p>Thank you so much for taking the time to review our work together — I really appreciate it.</p>
<p>I've received your review. It will appear on <a href="https://www.vishwjeet.in" style="color:#2563eb">my portfolio</a> once I've checked it.</p>
<p>If there's anything else I can help you with, just reply to this email.</p>
<p>Best regards,<br><b>Vishwjeet Kumar</b><br>Full Stack Laravel &amp; Vue.js Developer<br><a href="https://www.vishwjeet.in" style="color:#2563eb">www.vishwjeet.in</a></p>
</div>`;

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
      await sendEmails(db, t, email);
    } catch (err) {
      console.error('testimonial: emails failed', err.message);
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('testimonial: save failed', err);
    return res.status(500).json({ ok: false, error: 'server-error' });
  }
}
