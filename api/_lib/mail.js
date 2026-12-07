// Sending email through the SMTP settings saved in Admin → Email / SMTP
// (Firestore private/smtp). Used by the testimonial and compose functions.

// → the settings, or null if they are incomplete.
export async function smtpSettings(db) {
  const snap = await db.doc('private/smtp').get();
  const s = snap.exists ? snap.data() : {};
  if (!s.host || !s.user || !s.pass || !s.fromEmail || !s.toEmail) return null;
  return s;
}

export async function createTransport(s) {
  const { default: nodemailer } = await import('nodemailer');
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

export const fromAddress = (s) => ({ name: s.fromName || 'Vishwjeet Kumar', address: s.fromEmail });
export const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const isEmail = (v) => /^[^\s@<>(),;]+@[^\s@<>(),;]+\.[^\s@<>(),;]{2,}$/.test(v);

// Plain text → simple HTML email body (escaped, line breaks kept).
export const textToHtml = (text) =>
  `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1f2937;max-width:640px;white-space:pre-wrap">${esc(text)}</div>`;
