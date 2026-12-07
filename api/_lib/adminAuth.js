// Admin check for server functions that act with the site's authority
// (sending email from info@vishwjeet.in). A valid Firebase login is not
// enough on its own — only these accounts count as admin. Override with the
// Vercel env variable ADMIN_UIDS (comma-separated Firebase Auth UIDs).
const DEFAULT_ADMIN_UIDS = ['4OAHcYJLq8gFy0OZvcrbyK6EcUL2', 'oC5nlPQMQIQ2gCRufYRYHmsDD1E3'];

const adminUids = () =>
  (process.env.ADMIN_UIDS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .concat(process.env.ADMIN_UIDS ? [] : DEFAULT_ADMIN_UIDS);

// → the decoded token for an admin, otherwise null.
export async function verifyAdmin(req, auth) {
  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return null;
  try {
    const decoded = await auth().verifyIdToken(token);
    return adminUids().includes(decoded.uid) ? decoded : null;
  } catch {
    return null;
  }
}
