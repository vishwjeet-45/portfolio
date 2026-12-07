import RepeaterEditor from '../RepeaterEditor';
import { CERT_TYPES, certType, splitCertifications, BIG_SECTION_MIN } from '../../certifications';

// Certifications, courses and topics I'm learning — one list, each item with
// a Type. Section headings on the site are automatic (see src/certifications.js).
const BADGE = {
  certification: { text: 'CERTIFICATION', tone: 'on' },
  course: { text: 'COURSE', tone: 'info' },
  learning: { text: 'LEARNING', tone: 'info' },
};

export default function CertificationsEditor({ value, onChange }) {
  const items = value.items || [];
  const { certifications, courses, learning } = splitCertifications(items);
  const where =
    certifications.length === 0
      ? 'Abhi koi Certification nahi hai — website par "Certifications" heading nahi dikhegi.'
      : certifications.length < BIG_SECTION_MIN
        ? `${certifications.length} Certification — Education section ke neeche chhoti row me dikhega (${BIG_SECTION_MIN}+ hone par alag section banega).`
        : `${certifications.length} Certifications — alag "Certifications" section me dikhenge.`;

  return (
    <div>
      <h2 className="text-lg font-bold text-text mb-1">Certifications, Courses & Learning</h2>
      <p className="text-xs text-text-dim mb-2">
        Har item ka <b>Type</b> chuno:
        <br />• <b>Certification</b> — sirf asli, verify hone wale (AWS, Google, Microsoft…). Credential ID + Verify URL zaroor bharo.
        <br />• <b>Course</b> — Udemy / YouTube / course completion. "Learning & Courses" section me alag "Courses" label ke saath dikhega, certifications ke barabar nahi.
        <br />• <b>Currently learning</b> — topic jo abhi seekh rahe ho (sirf Title + Short note).
        <br />Baad me upar <b>Save changes</b> dabana.
      </p>
      <p className="text-xs font-mono text-teal mb-5">
        {where} {courses.length + learning.length > 0 ? `"Learning & Courses": ${courses.length} course, ${learning.length} topic.` : ''}
      </p>
      <RepeaterEditor
        items={items}
        onChange={(v) => onChange({ ...value, items: v })}
        itemLabel="Item"
        itemTitle={(c) => c.label}
        itemBadge={(c) => BADGE[certType(c)]}
        emptyItem={{ type: 'certification', label: '', issuer: '', issuerLogo: '', issueDate: '', expiryDate: '', credentialId: '', verifyUrl: '', skills: [], imageUrl: '', sub: '' }}
        fields={[
          { key: 'type', label: 'Type *', type: 'select', options: CERT_TYPES, current: certType },
          { key: 'label', label: 'Name * (e.g. AWS Certified Cloud Practitioner / Docker)', type: 'text' },
          { key: 'issuer', label: 'Issuer (AWS, Google, Udemy, Coursera…)', type: 'text' },
          { key: 'issuerLogo', label: 'Issuer logo (optional)', type: 'image', helpText: 'Chhota square logo. Khaali = icon.' },
          { key: 'issueDate', label: 'Issue / completion date', type: 'month' },
          { key: 'expiryDate', label: 'Expiry date (khaali = no expiry)', type: 'month', helpText: 'Expire ho chuka ho to website par "Expired" dikhega.' },
          { key: 'credentialId', label: 'Credential ID (Certification ke liye)', type: 'text' },
          { key: 'verifyUrl', label: 'Verify URL (Credly / issuer link / course certificate link)', type: 'text' },
          { key: 'skills', label: 'Skills covered (2–4)', type: 'stringlist' },
          { key: 'imageUrl', label: 'Certificate image / thumbnail', type: 'image', helpText: 'JPG/PNG (PDF ho to screenshot). Click karne par badi khulegi.' },
          { key: 'sub', label: 'Short note (Currently learning topic ke liye, e.g. "Prompting & RAG")', type: 'text' },
        ]}
      />
    </div>
  );
}
