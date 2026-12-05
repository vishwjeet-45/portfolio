// Firebase Admin for the serverless API (server-side only — never bundled
// into the website). Reads the admin-only SMTP settings and stores contact
// queries, bypassing security rules.
//
// Needs the Vercel environment variable FIREBASE_SERVICE_ACCOUNT: the whole
// JSON of a service account key (Firebase Console → Project settings →
// Service accounts → Generate new private key). See ADMIN_SETUP.md.
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

export function isConfigured() {
  return Boolean(process.env.FIREBASE_SERVICE_ACCOUNT);
}

function app() {
  if (getApps().length) return getApps()[0];
  const account = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  return initializeApp({ credential: cert(account) });
}

export const db = () => getFirestore(app());
export const auth = () => getAuth(app());
