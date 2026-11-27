import { TextField } from '../fields';
import RepeaterEditor from '../RepeaterEditor';

export default function ServicesEditor({ value, onChange }) {
  const set = (key) => (v) => onChange({ ...value, [key]: v });
  return (
    <div>
      <h2 className="text-lg font-bold text-text mb-1">My Services</h2>
      <TextField label="Section heading" value={value.heading} onChange={set('heading')} />
      <TextField label="Subheading" value={value.subheading} onChange={set('subheading')} />
      <RepeaterEditor
        items={value.items || []}
        onChange={set('items')}
        itemLabel="Service"
        emptyItem={{ icon: 'web', title: '', desc: '' }}
        fields={[
          { key: 'icon', label: 'Icon (web / laravel / vue / api / mobile / ui / cloud / database)', type: 'text' },
          { key: 'title', label: 'Title', type: 'text' },
          { key: 'desc', label: 'Description', type: 'textarea' },
        ]}
      />
    </div>
  );
}
