import { useEffect } from 'react';

// Page view counter, shown in the admin panel's Analytics tab.
//
// Each counted page has one Firestore document, pageViews/<type>__<slug>:
//   views    — opens, counted once per page per browser session (so reloads
//              and back/forward don't inflate it)
//   visitors — unique browsers that ever opened the page (kept in
//              localStorage, so a cleared browser counts again)
// plus pageViews/site__site for the whole site: views = visits (sessions),
// visitors = unique browsers.
//
// The Firestore SDK is loaded only when a view is actually counted, after the
// page is idle — so it never competes with the first render.
//
// Not counted: local dev, bots/headless browsers, and browsers where the admin
// turned counting off (Analytics tab → "Is browser ko count mat karo").

export const IGNORE_KEY = 'pv_ignore';
const PREFIX = 'pv:';

export function shouldSkip() {
  if (import.meta.env.DEV || typeof window === 'undefined') return true;
  try {
    if (localStorage.getItem(IGNORE_KEY) === '1') return true;
  } catch {
    // storage blocked — still count
  }
  return navigator.webdriver || /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|whatsapp/i.test(navigator.userAgent);
}

// true the first time `key` is seen in this storage, false afterwards.
function firstTime(storage, key) {
  try {
    if (storage.getItem(PREFIX + key)) return false;
    storage.setItem(PREFIX + key, '1');
    return true;
  } catch {
    return false;
  }
}

const loadFirestore = () => Promise.all([import('firebase/firestore/lite'), import('../firebase')]);

function bump(type, slug) {
  const id = `${type}__${slug}`;
  if (!firstTime(sessionStorage, id)) return;
  const newVisitor = firstTime(localStorage, id);
  loadFirestore()
    .then(([{ doc, setDoc, increment, serverTimestamp }, { db }]) =>
      setDoc(
        doc(db, 'pageViews', id),
        { type, slug, views: increment(1), visitors: increment(newVisitor ? 1 : 0), lastViewedAt: serverTimestamp() },
        { merge: true }
      )
    )
    .catch(() => {}); // counting must never break the page
}

const whenIdle = (fn) =>
  typeof window.requestIdleCallback === 'function' ? window.requestIdleCallback(fn, { timeout: 4000 }) : setTimeout(fn, 2000);

// type: 'home' | 'blogList' | 'project' | 'blog'. Pass no slug until the page
// is known to exist, so missing URLs don't create counters.
export default function usePageView(type, slug) {
  useEffect(() => {
    if (!slug || shouldSkip()) return;
    whenIdle(() => {
      bump('site', 'site');
      bump(type, slug);
    });
  }, [type, slug]);
}
