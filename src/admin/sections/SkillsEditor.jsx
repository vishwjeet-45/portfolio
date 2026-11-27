import { TextField, StringListField } from '../fields';
import RepeaterEditor from '../RepeaterEditor';

export default function SkillsEditor({ value, onChange }) {
  const set = (key) => (v) => onChange({ ...value, [key]: v });
  return (
    <div>
      <h2 className="text-lg font-bold text-text mb-1">Technical Stack</h2>
      <TextField label="Section heading" value={value.heading} onChange={set('heading')} />
      <TextField label="Subheading" value={value.subheading} onChange={set('subheading')} />
      <StringListField
        label="Icon cards (top row) — e.g. Laravel, Vue.js, PHP, MySQL, Docker, Git, AWS"
        value={value.featured || []}
        onChange={set('featured')}
      />
      <RepeaterEditor
        items={value.groups || []}
        onChange={set('groups')}
        itemLabel="Skill group"
        emptyItem={{ title: '', items: [] }}
        fields={[
          { key: 'title', label: 'Group title (e.g. Languages)', type: 'text' },
          { key: 'items', label: 'Skills in this group', type: 'stringlist' },
        ]}
      />
    </div>
  );
}
