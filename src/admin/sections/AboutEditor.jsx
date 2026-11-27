import { TextField, TextAreaField, StringListField, PairListField } from '../fields';
import ImageUpload from '../ImageUpload';

export default function AboutEditor({ value, onChange }) {
  const set = (key) => (v) => onChange({ ...value, [key]: v });
  return (
    <div>
      <h2 className="text-lg font-bold text-text mb-1">About Me</h2>
      <p className="text-xs text-text-dim mb-5">
        Intro paragraph "Summary" tab se aata hai. Yaha photo, philosophy, strengths aur stats edit karo — stats hamesha real rakho.
      </p>
      <TextField label="Section heading" value={value.heading} onChange={set('heading')} />
      <ImageUpload
        label="About photo"
        value={value.photoUrl}
        onChange={set('photoUrl')}
        helpText="Khaali chhodoge to default photo dikhegi."
        emptyText="Default about photo use ho rahi hai."
      />
      <TextAreaField label="Development philosophy" value={value.philosophy} onChange={set('philosophy')} rows={3} />
      <StringListField label="Strengths (chips)" value={value.strengths || []} onChange={set('strengths')} />
      <PairListField
        label="Stats (value / label)"
        value={value.stats || []}
        onChange={set('stats')}
        keyA="value"
        keyB="label"
        placeholderA="3.5+"
        placeholderB="Years of experience"
      />
    </div>
  );
}
