// Vercel deploy hook — rebuilds the static (prerendered) HTML so Google,
// WhatsApp, LinkedIn and AI crawlers see the latest Firestore content.
// The hook URL is saved in Admin → Blog → "Auto rebuild" (private/settings).
import { doc, getDoc } from 'firebase/firestore';
import { adminDb } from './adminDb';

export const settingsRef = () => doc(adminDb, 'private', 'settings');

export async function triggerRebuild(hookUrl) {
  // Deploy hooks don't send CORS headers; "no-cors" still delivers the POST.
  await fetch(hookUrl, { method: 'POST', mode: 'no-cors' });
}

async function savedHookUrl() {
  const snap = await getDoc(settingsRef());
  return snap.exists() ? snap.data().deployHookUrl || '' : '';
}

// Several quick edits (reorder, approve, feature…) should cause one build,
// not one per click: wait until the admin stops for a few seconds.
let timer = null;
export function scheduleRebuild(delayMs = 8000) {
  clearTimeout(timer);
  return new Promise((resolve) => {
    timer = setTimeout(async () => {
      try {
        const url = await savedHookUrl();
        if (!url) return resolve('no-hook');
        await triggerRebuild(url);
        resolve('started');
      } catch {
        resolve('failed');
      }
    }, delayMs);
  });
}
