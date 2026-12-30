import { TextField, TextAreaField, PairListField } from '../fields';
import ImageUpload from '../ImageUpload';
import RepeaterEditor from '../RepeaterEditor';

const ICONS = [
  { value: 'architecture', label: 'Architecture (grid)' },
  { value: 'performance', label: 'Performance (lightning)' },
  { value: 'mobile', label: 'Web + mobile (phone)' },
  { value: 'deploy', label: 'Deploy / open source (box)' },
];

export default function AboutEditor({ value, onChange }) {
  const set = (key) => (v) => onChange({ ...value, [key]: v });
  const setIn = (key, sub) => (v) => onChange({ ...value, [key]: { ...(value[key] || {}), [sub]: v } });
  const role = value.currentRole || {};
  const open = value.availability || {};
  return (
    <div>
      <h2 className="text-lg font-bold text-text mb-1">About Me</h2>
      <p className="text-xs text-text-dim mb-5">
        Headline, intro, photo cards, stats aur "What I bring" cards yaha edit karo. Stats hamesha real rakho.
      </p>
      <TextField label="Small label above headline (e.g. About Me)" value={value.heading} onChange={set('heading')} />
      <TextField label="Headline" value={value.headline} onChange={set('headline')} placeholder="I build Laravel & Vue systems that" />
      <TextField label="Headline highlight (blue gradient)" value={value.headlineHighlight} onChange={set('headlineHighlight')} placeholder="stay fast at scale" />
      <TextAreaField
        label="Intro"
        value={value.lead}
        onChange={set('lead')}
        rows={4}
        helpText="Kisi shabd ko **do star** ke beech likho to wo bold dikhega, jaise **3.5+ years**. Khaali chhodoge to Summary tab ka text dikhega."
      />
      <TextAreaField label="Second paragraph (how I work)" value={value.philosophy} onChange={set('philosophy')} rows={3} />
      <ImageUpload
        label="About photo"
        value={value.photoUrl}
        onChange={set('photoUrl')}
        helpText="Khaali chhodoge to default photo dikhegi."
        emptyText="Default about photo use ho rahi hai."
      />

      <h3 className="text-sm font-bold text-text mt-6 mb-2">Photo card: current role</h3>
      <p className="text-[11px] text-text-dim mb-3">Title khaali chhodoge to ye card nahi dikhega.</p>
      <TextField label="Badge (2-4 letters)" value={role.badge} onChange={setIn('currentRole', 'badge')} placeholder="DDT" />
      <TextField label="Title" value={role.title} onChange={setIn('currentRole', 'title')} placeholder="Full Stack Developer" />
      <TextField label="Line below" value={role.sub} onChange={setIn('currentRole', 'sub')} placeholder="DDT Software · since Sep 2025" />

      <h3 className="text-sm font-bold text-text mt-6 mb-2">Photo card: availability</h3>
      <p className="text-[11px] text-text-dim mb-3">Naukri mil jaye to Title khaali kar do, card chhup jayega.</p>
      <TextField label="Title" value={open.title} onChange={setIn('availability', 'title')} placeholder="Open to work" />
      <TextField label="Line below" value={open.sub} onChange={setIn('availability', 'sub')} placeholder="Delhi NCR / Remote" />

      <div className="mt-6">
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

      <h3 className="text-sm font-bold text-text mt-6 mb-2">"What I bring" cards</h3>
      <TextField label="Heading" value={value.bringHeading} onChange={set('bringHeading')} />
      <TextField label="Line on the right" value={value.bringSub} onChange={set('bringSub')} />
      <RepeaterEditor
        items={value.bring || []}
        onChange={set('bring')}
        itemLabel="Card"
        itemTitle={(c) => c.title}
        emptyItem={{ icon: 'architecture', title: '', desc: '', tags: [] }}
        fields={[
          { key: 'icon', label: 'Icon', type: 'select', options: ICONS },
          { key: 'title', label: 'Title', type: 'text' },
          { key: 'desc', label: 'One line', type: 'textarea' },
          { key: 'tags', label: 'Tags', type: 'stringlist' },
        ]}
      />
    </div>
  );
}
