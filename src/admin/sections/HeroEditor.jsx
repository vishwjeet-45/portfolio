import { TextField, TextAreaField, VideoUrlField } from '../fields';
import ImageUpload from '../ImageUpload';

export default function HeroEditor({ value, onChange }) {
  const set = (key) => (v) => onChange({ ...value, [key]: v });
  return (
    <div>
      <h2 className="text-lg font-bold text-text mb-1">Hero Banner</h2>
      <p className="text-xs text-text-dim mb-5">Top banner ka text, banner photo, resume aur contact info.</p>

      <ImageUpload
        label="Banner photo (right side)"
        value={value.photoUrl}
        onChange={set('photoUrl')}
        helpText="Transparent background wali PNG/WebP sabse achhi lagti hai (jaise remove.bg se). Khaali chhodoge to default photo dikhegi."
        emptyText="Default banner photo use ho rahi hai."
      />

      <VideoUrlField
        label="Intro video (YouTube / Google Drive link)"
        value={value.introVideoUrl}
        onChange={set('introVideoUrl')}
        helpText="Banner me pehle photo dikhegi, 3 second baad isi jagah video muted auto play hoga. Neeche 'Watch my intro' button se awaaz ke saath poora video khulega. Khaali chhodoge to sirf photo."
      />

      <TextField label="Greeting" value={value.greeting} onChange={set('greeting')} />
      <TextField label="Name (H1 — SEO ke liye important)" value={value.name} onChange={set('name')} />
      <TextField label="Title — pehla hissa (e.g. Full Stack)" value={value.titleBefore} onChange={set('titleBefore')} />
      <TextField label="Title — highlighted (orange) hissa" value={value.titleHighlight} onChange={set('titleHighlight')} />
      <TextField label="Technologies line" value={value.techLine} onChange={set('techLine')} />
      <TextAreaField label="Short intro" value={value.intro} onChange={set('intro')} rows={3} />

      <p className="mb-4 rounded-lg border border-line bg-bg px-3 py-2 text-xs text-text-dim">
        <b className="text-text">Resume:</b> ab <b className="text-amber">Resume (PDF)</b> tab se edit / upload hota hai. "Download CV" button hamesha <span className="font-mono">/resume.pdf</span> deta hai, jo wahan ka live version hai.
      </p>
      <TextField label="GitHub URL" value={value.githubUrl} onChange={set('githubUrl')} />
      <TextField label="Phone" value={value.phone} onChange={set('phone')} />
      <TextField label="WhatsApp number (country code ke saath, e.g. +91 9546977391) — WhatsApp button isi pe chat kholega" value={value.whatsapp} onChange={set('whatsapp')} />
      <TextField label="Email" value={value.email} onChange={set('email')} />
      <TextField label="Location" value={value.location} onChange={set('location')} />
    </div>
  );
}
