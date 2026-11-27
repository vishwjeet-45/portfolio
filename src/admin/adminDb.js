import { getFirestore, doc } from 'firebase/firestore';
import app from '../firebase';

// Full Firestore SDK (realtime listeners) — admin panel only.
export const adminDb = getFirestore(app);
export const contentDocRef = () => doc(adminDb, 'site', 'content');
