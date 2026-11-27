// Blog data layer for the public site and the build-time prerender.
//
// Posts live in the Firestore `blogs` collection, one document per post with
// the slug as the document ID. They are read over Firestore's REST API: the
// list asks only for the fields a card needs (not the full article text), so
// the blog page stays light even after hundreds of posts, and the public site
// needs no extra Firestore SDK code. Security rules only let visitors read
// posts with `published: true`.

const PROJECT_ID = import.meta.env.VITE_FIREBASE_PROJECT_ID;
const base = (projectId) => `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;

// Fields shown on blog cards — everything except the article body.
export const SUMMARY_FIELDS = ['slug', 'title', 'excerpt', 'coverImage', 'tags', 'publishedAt', 'updatedAt', 'readMinutes'];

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

function docToPost(doc) {
  const data = fromFirestore({ mapValue: { fields: doc.fields || {} } });
  return { ...data, slug: data.slug || doc.name.split('/').pop() };
}

export const sortPosts = (posts) => [...posts].sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));

// Published posts, newest first, without the article body.
export async function fetchPostSummaries(projectId = PROJECT_ID) {
  if (!projectId) return [];
  const res = await fetch(`${base(projectId)}:runQuery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: 'blogs' }],
        where: { fieldFilter: { field: { fieldPath: 'published' }, op: 'EQUAL', value: { booleanValue: true } } },
        select: { fields: SUMMARY_FIELDS.map((fieldPath) => ({ fieldPath })) },
      },
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const rows = await res.json();
  return sortPosts(rows.filter((r) => r.document).map((r) => docToPost(r.document)));
}

// One published post with its body, or null if it doesn't exist / isn't
// published (the rules reject reading drafts, which also lands here).
export async function fetchPost(slug, projectId = PROJECT_ID) {
  if (!projectId || !slug) return null;
  const res = await fetch(`${base(projectId)}/blogs/${encodeURIComponent(slug)}`);
  if (res.status === 404 || res.status === 403) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const post = docToPost(await res.json());
  return post.published ? post : null;
}

export function readingMinutes(text) {
  const words = (text || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}
