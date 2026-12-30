import { TextField } from '../fields';
import RepeaterEditor from '../RepeaterEditor';

export default function ProjectsEditor({ value, onChange }) {
  const set = (key) => (v) => onChange({ ...value, [key]: v });
  return (
    <div>
      <h2 className="text-lg font-bold text-text mb-1">Key Projects</h2>
      <TextField label="Section heading" value={value.heading} onChange={set('heading')} />

      <RepeaterEditor
        items={value.items || []}
        onChange={set('items')}
        itemLabel="Project"
        itemTitle={(p) => (p.name || '').split(' — ')[0]}
        itemBadge={(p) => (p.hidden ? { text: 'HIDDEN', tone: 'off' } : null)}
        emptyItem={{
          hidden: false,
          tag: '',
          name: '',
          desc: '',
          feats: [],
          tech: '',
          links: [],
          highlight: false,
          role: '',
          longDescription: '',
          highlights: [],
          responsibilities: [],
          challenges: [],
          outcome: '',
          results: [],
          architecture: [],
          screenshots: [],
          videoUrl: '',
        }}
        fields={[
          {
            key: 'hidden',
            label: 'Show on website',
            type: 'toggle',
            invert: true,
            onText: 'VISIBLE',
            offText: 'HIDDEN',
            helpText: "OFF karoge to ye project website ke slider, detail page aur sitemap se hat jayega (data delete nahi hoga). 'Save changes' dabana mat bhoolna.",
          },
          { key: 'tag', label: 'Category (e.g. Open Source) — number (01, 02…) website khud lagati hai', type: 'text' },
          { key: 'name', label: 'Project name', type: 'text' },
          { key: 'desc', label: 'Short description (shown on card)', type: 'textarea' },
          { key: 'role', label: 'My role (detail page)', type: 'text' },
          {
            key: 'longDescription',
            label: 'Overview / full description (shown on project detail page)',
            type: 'textarea',
            helpText: 'Khaali chhodoge to short description hi detail page pe bhi dikhegi.',
          },
          { key: 'highlights', label: 'Key features (detail page)', type: 'stringlist' },
          { key: 'responsibilities', label: 'My contribution (detail page)', type: 'stringlist' },
          { key: 'challenges', label: 'Challenges & solutions (detail page)', type: 'stringlist' },
          { key: 'outcome', label: 'Outcome / impact (detail page)', type: 'textarea' },
          {
            key: 'results',
            label: 'Results — numbers (detail page, e.g. "780+" / "API routes in production")',
            type: 'metrics',
            helpText: 'Sirf asli, measure kiye hue numbers. Before/after ho to label me likho, jaise "Sync time: 40 min → 4 min".',
          },
          {
            key: 'architecture',
            label: 'Architecture diagram — ek line = ek layer, upar se neeche (format: "Layer: part 1, part 2")',
            type: 'stringlist',
            helpText: 'Jaise "Clients: Vue web app, React Native app" → "API: Laravel, Sanctum" → "Data: PostgreSQL, Redis". Website par boxes aur arrows ka diagram banega.',
          },
          { key: 'screenshots', label: 'Screenshots (up to 8, gallery on detail page)', type: 'imagelist' },
          {
            key: 'videoUrl',
            label: 'Project video (YouTube / Google Drive link)',
            type: 'video',
            helpText:
              'Video ho to card par screenshot ki jagah chup-chaap (muted) auto play hoga, aur detail page par video player + screenshots dono dikhenge. Khaali chhodoge to sirf screenshot.',
          },
          { key: 'feats', label: 'Feature tags', type: 'stringlist' },
          { key: 'tech', label: 'Tech stack line', type: 'text' },
          { key: 'links', label: 'Links (label / URL)', type: 'linklist' },
          { key: 'highlight', label: 'Highlight this project (teal border)', type: 'checkbox' },
        ]}
      />
    </div>
  );
}
