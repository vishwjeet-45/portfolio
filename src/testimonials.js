// Testimonials data layer for the public site and the build-time prerender.
//
// Each testimonial is a document in the Firestore `testimonials` collection.
// Visitors submit them on /review through /api/testimonial, which saves them
// with status "pending"; they appear on the site only after the admin approves
// them (Admin → Testimonials), where testimonials can also be added by hand.
// Security rules let visitors read approved testimonials only. The submitter's
// email is kept separately in the admin-only `private` collection.

import { PROJECT_ID, documentsUrl as base, fieldsToObject } from './firestoreRest';

// Fields shown on the site.
export const PUBLIC_FIELDS = ['name', 'designation', 'company', 'photoUrl', 'linkedinUrl', 'project', 'rating', 'message', 'featured', 'order', 'createdAt'];

// Featured first, then the admin's order, then newest.
export function sortTestimonials(list) {
  return [...list].sort(
    (a, b) =>
      Number(!!b.featured) - Number(!!a.featured) ||
      (Number(a.order) || 0) - (Number(b.order) || 0) ||
      String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
  );
}

export async function fetchApprovedTestimonials(projectId = PROJECT_ID) {
  if (!projectId) return [];
  const res = await fetch(`${base(projectId)}:runQuery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: 'testimonials' }],
        where: { fieldFilter: { field: { fieldPath: 'status' }, op: 'EQUAL', value: { stringValue: 'approved' } } },
        select: { fields: PUBLIC_FIELDS.map((fieldPath) => ({ fieldPath })) },
      },
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const rows = await res.json();
  return sortTestimonials(rows.filter((r) => r.document).map((r) => ({ id: r.document.name.split('/').pop(), ...fieldsToObject(r.document.fields) })));
}

// The site shows approved testimonials from the collection; the old
// testimonials list saved inside site/content is no longer used.
export const withTestimonials = (content, items) => ({ ...content, testimonials: { ...content.testimonials, items } });
