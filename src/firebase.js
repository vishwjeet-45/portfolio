import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore/lite';

// All values come from environment variables (set in .env locally and in
// Vercel Project Settings → Environment Variables for production).
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);

// The public site only reads content and comments, so it uses the much smaller
// Firestore Lite SDK (no realtime listeners). The admin panel uses the full
// SDK (admin/adminDb.js) and Auth (firebaseAuth.js), both lazy-loaded.
export const db = getFirestore(app);
export default app;
