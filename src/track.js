// Visitor action counters (Admin → Analytics → Actions): CV downloads,
// WhatsApp / email / phone clicks and live-demo opens. One click listener on
// the document recognises the links, so no component needs its own code.
// Contact form submissions are counted from the saved queries instead.
//
// Same skip rules as the page views (src/hooks/usePageView.js): not in local
// dev, not for bots, not in browsers the admin excluded, never on /admin.
import { shouldSkip } from './hooks/usePageView';

function firstTime(key) {
  try {
    if (localStorage.getItem(key)) return false;
    localStorage.setItem(key, '1');
    return true;
  } catch {
    return false;
  }
}

export function track(event) {
  if (shouldSkip() || location.pathname.startsWith('/admin')) return;
  const body = JSON.stringify({ event, newVisitor: firstTime(`ev:${event}`) });
  try {
    if (navigator.sendBeacon?.('/api/track', new Blob([body], { type: 'text/plain' }))) return;
  } catch {
    // fall through to fetch
  }
  fetch('/api/track', { method: 'POST', body, keepalive: true }).catch(() => {});
}

// href → event name, or null for links we don't count.
export function eventFor(href) {
  if (!href) return null;
  if (/\/resume\.pdf(\?|#|$)|\/api\/resume/i.test(href)) return 'cv-download';
  if (/^https:\/\/(wa\.me\/\d|api\.whatsapp\.com\/send\?phone=)/i.test(href)) return 'whatsapp-click'; // not the "share on WhatsApp" link
  if (/^mailto:/i.test(href)) return 'email-click';
  if (/^tel:/i.test(href)) return 'phone-click';
  if (/\/demos\//.test(href)) return 'demo-open';
  return null;
}

export function installClickTracking() {
  const onClick = (e) => {
    const a = e.target.closest?.('a[href]');
    const event = a && eventFor(a.getAttribute('href'));
    if (event) track(event);
  };
  // auxclick: middle-click "open in new tab" counts too.
  document.addEventListener('click', onClick, { capture: true });
  document.addEventListener('auxclick', onClick, { capture: true });
}
