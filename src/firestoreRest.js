// Minimal Firestore reads over the REST API for the public site. Reading a
// couple of public documents doesn't need the Firestore SDK, so keeping it out
// of the first page load saves tens of KB of JavaScript. Security rules apply
// exactly as with the SDK.

export const PROJECT_ID = import.meta.env.VITE_FIREBASE_PROJECT_ID;
export const documentsUrl = (projectId = PROJECT_ID) =>
  `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;

// Firestore REST value → plain JS
export function fromFirestore(v) {
  if (!v) return null;
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, fromFirestore(x)]));
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(fromFirestore);
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) return v.timestampValue;
  return v.stringValue ?? null;
}

export const fieldsToObject = (fields) => fromFirestore({ mapValue: { fields: fields || {} } });

// One document as a plain object; null if it doesn't exist.
export async function getDocument(path, projectId = PROJECT_ID) {
  if (!projectId) throw new Error('Firebase project ID missing');
  const res = await fetch(`${documentsUrl(projectId)}/${path}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return fieldsToObject((await res.json()).fields);
}
