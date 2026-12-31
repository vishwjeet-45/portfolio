// POST /api/track — counts visitor actions for Admin → Analytics:
// CV downloads, WhatsApp / email / phone clicks, live-demo opens and
// chatbot use (chat opened, questions asked, answered without AI).
// Sent by src/track.js with navigator.sendBeacon, body {"event": "...", "newVisitor": true}.
//
// Counters live next to the page views, as pageViews/event__<name>
// ({ type: 'event', slug, views, visitors, lastViewedAt }). They are written
// here with the admin SDK, so the public Firestore rules stay unchanged.
const EVENTS = new Set(['cv-download', 'whatsapp-click', 'email-click', 'phone-click', 'demo-open', 'chat-open', 'chat-question', 'chat-offline']);

const LIMIT = { max: 40, windowMs: 60 * 60 * 1000 };
const hits = new Map(); // ip → timestamps (per warm instance; a light spam brake)

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < LIMIT.windowMs);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > LIMIT.max;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method-not-allowed' });
  }

  let body = req.body || {};
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }
  const event = String(body.event || '');
  if (!EVENTS.has(event)) return res.status(400).json({ ok: false, error: 'unknown-event' });

  const ua = String(req.headers['user-agent'] || '');
  if (/bot|crawl|spider|slurp|headless|lighthouse|preview/i.test(ua)) return res.status(204).end();

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (rateLimited(ip)) return res.status(429).json({ ok: false, error: 'rate-limited' });

  let lib;
  try {
    lib = await import('./_lib/firebaseAdmin.js');
  } catch (err) {
    console.error('track: library load failed', err);
    return res.status(500).json({ ok: false, error: 'server-error' });
  }
  if (!lib.isConfigured()) return res.status(503).json({ ok: false, error: 'not-configured' });

  try {
    const { FieldValue } = await import('firebase-admin/firestore');
    await lib
      .db()
      .doc(`pageViews/event__${event}`)
      .set(
        {
          type: 'event',
          slug: event,
          views: FieldValue.increment(1),
          visitors: FieldValue.increment(body.newVisitor === true ? 1 : 0),
          lastViewedAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
    return res.status(204).end();
  } catch (err) {
    console.error('track: save failed', err.message);
    return res.status(500).json({ ok: false, error: 'server-error' });
  }
}
