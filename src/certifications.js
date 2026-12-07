// Certifications content (Admin → Certifications) is one list; each item has
// a type that decides where it shows on the site:
//   certification — a real, verifiable certificate (AWS, Google, Microsoft…)
//   course        — a course completion (Udemy, YouTube, Coursera course…)
//   learning      — a topic I'm currently learning
// Items saved before types existed: certificate-like fields → certification,
// otherwise learning.
export const CERT_TYPES = [
  { value: 'certification', label: 'Certification — verifiable (AWS, Google, Microsoft…)' },
  { value: 'course', label: 'Course — completion (Udemy, YouTube, Coursera course…)' },
  { value: 'learning', label: 'Currently learning — topic' },
];

const KNOWN = new Set(CERT_TYPES.map((t) => t.value));

export function certType(c) {
  if (KNOWN.has(c?.type)) return c.type;
  return c?.issuer || c?.verifyUrl || c?.imageUrl || c?.credentialId ? 'certification' : 'learning';
}

// Fewer than this many certifications → a small row under Education instead
// of a section of their own.
export const BIG_SECTION_MIN = 3;

export function splitCertifications(items = []) {
  const list = items.filter((c) => c?.label);
  return {
    certifications: list.filter((c) => certType(c) === 'certification'),
    courses: list.filter((c) => certType(c) === 'course'),
    learning: list.filter((c) => certType(c) === 'learning'),
  };
}
