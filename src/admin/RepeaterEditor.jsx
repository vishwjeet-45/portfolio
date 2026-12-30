import { Plus, Trash2, ChevronUp, ChevronDown } from 'lucide-react';
import { TextField, TextAreaField, CheckboxField, ToggleField, StringListField, PairListField, VideoUrlField } from './fields';
import ImageUpload from './ImageUpload';
import ImageListUpload from './ImageListUpload';
import { StarPicker } from '../components/StarRatingWidgets';

/**
 * fields: [{ key, label, type }]
 * type: 'text' | 'textarea' | 'video' | 'checkbox' | 'toggle' | 'stringlist' | 'image' | 'imagelist' | 'linklist' | 'rating' | 'month'
 * itemTitle: optional (item) => string shown next to "Project #1"
 * itemBadge: optional (item) => { text, tone: 'off' | 'on' | 'info' } | null
 */
export default function RepeaterEditor({ items = [], onChange, fields, emptyItem, itemLabel = 'Item', folder, itemTitle, itemBadge }) {
  function update(idx, key, val) {
    onChange(items.map((it, i) => (i === idx ? { ...it, [key]: val } : it)));
  }
  function remove(idx) {
    onChange(items.filter((_, i) => i !== idx));
  }
  function add() {
    onChange([...items, { ...emptyItem }]);
  }
  function move(idx, dir) {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  }

  return (
    <div className="flex flex-col gap-4">
      {items.map((item, idx) => (
        <div key={idx} className="border border-line rounded-lg p-4 bg-bg">
          <div className="flex items-center justify-between mb-3">
            <span className="flex items-center gap-2 min-w-0 text-xs font-mono text-teal">
              <span className="shrink-0">{itemLabel} #{idx + 1}</span>
              {itemTitle?.(item) && <span className="truncate text-text-dim">— {itemTitle(item)}</span>}
              {itemBadge?.(item) && (
                <span
                  className={`shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    { off: 'bg-red-500/15 text-red-400', info: 'bg-white/10 text-text-dim' }[itemBadge(item).tone] || 'bg-teal/15 text-teal'
                  }`}
                >
                  {itemBadge(item).text}
                </span>
              )}
            </span>
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => move(idx, -1)} className="text-text-dim hover:text-amber" title="Move up">
                <ChevronUp size={15} />
              </button>
              <button type="button" onClick={() => move(idx, 1)} className="text-text-dim hover:text-amber" title="Move down">
                <ChevronDown size={15} />
              </button>
              <button type="button" onClick={() => remove(idx)} className="text-red-400 hover:text-red-300" title="Delete">
                <Trash2 size={15} />
              </button>
            </div>
          </div>

          {fields.map((f) => {
            const val = item[f.key];
            if (f.type === 'video') {
              return <VideoUrlField key={f.key} label={f.label} value={val} onChange={(v) => update(idx, f.key, v)} helpText={f.helpText} />;
            }
            if (f.type === 'textarea') {
              return (
                <TextAreaField key={f.key} label={f.label} value={val} onChange={(v) => update(idx, f.key, v)} helpText={f.helpText} />
              );
            }
            if (f.type === 'select') {
              // f.options: [{ value, label }]; f.current(item) gives the value
              // shown when the item has none saved yet.
              const current = val || f.current?.(item) || f.options[0].value;
              return (
                <div key={f.key} className="mb-4">
                  <label className="block text-xs text-text-dim mb-1 font-mono">{f.label}</label>
                  <select
                    value={current}
                    onChange={(e) => update(idx, f.key, e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-bg border border-line text-text text-sm outline-none focus:border-teal [color-scheme:dark]"
                  >
                    {f.options.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  {f.helpText && <p className="text-[11px] text-text-dim mt-1">{f.helpText}</p>}
                </div>
              );
            }
            if (f.type === 'month') {
              return (
                <div key={f.key} className="mb-4">
                  <label className="block text-xs text-text-dim mb-1 font-mono">{f.label}</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="month"
                      value={val || ''}
                      onChange={(e) => update(idx, f.key, e.target.value)}
                      className="px-3 py-2 rounded-lg bg-bg border border-line text-text text-sm outline-none focus:border-teal [color-scheme:dark]"
                    />
                    {val && (
                      <button type="button" onClick={() => update(idx, f.key, '')} className="text-xs text-red-400 font-mono">
                        Clear
                      </button>
                    )}
                  </div>
                  {f.helpText && <p className="text-[11px] text-text-dim mt-1">{f.helpText}</p>}
                </div>
              );
            }
            if (f.type === 'checkbox') {
              return <CheckboxField key={f.key} label={f.label} checked={val} onChange={(v) => update(idx, f.key, v)} />;
            }
            if (f.type === 'toggle') {
              return (
                <ToggleField
                  key={f.key}
                  label={f.label}
                  checked={val}
                  invert={f.invert}
                  onText={f.onText}
                  offText={f.offText}
                  helpText={f.helpText}
                  onChange={(v) => update(idx, f.key, v)}
                />
              );
            }
            if (f.type === 'stringlist') {
              return (
                <div key={f.key}>
                  <StringListField label={f.label} value={val || []} onChange={(v) => update(idx, f.key, v)} />
                  {f.helpText && <p className="text-[11px] text-text-dim -mt-3 mb-4">{f.helpText}</p>}
                </div>
              );
            }
            if (f.type === 'metrics') {
              // [{ value: '780+', label: 'API routes' }] — the Results strip on a project page
              return (
                <div key={f.key}>
                <PairListField
                  label={f.label}
                  value={val || []}
                  onChange={(v) => update(idx, f.key, v)}
                  keyA="value"
                  keyB="label"
                  placeholderA="780+"
                  placeholderB="What the number means"
                />
                {f.helpText && <p className="text-[11px] text-text-dim -mt-3 mb-4">{f.helpText}</p>}
                </div>
              );
            }
            if (f.type === 'linklist') {
              return (
                <PairListField
                  key={f.key}
                  label={f.label}
                  value={val || []}
                  onChange={(v) => update(idx, f.key, v)}
                  keyA="label"
                  keyB="href"
                  placeholderA="Label"
                  placeholderB="https://..."
                />
              );
            }
            if (f.type === 'rating') {
              return (
                <div key={f.key} className="mb-4">
                  <label className="block text-xs text-text-dim mb-1 font-mono">{f.label}</label>
                  <StarPicker value={val || 0} onChange={(v) => update(idx, f.key, v)} size={20} />
                </div>
              );
            }
            if (f.type === 'image') {
              return (
                <ImageUpload
                  key={f.key}
                  label={f.label}
                  value={val}
                  onChange={(v) => update(idx, f.key, v)}
                  helpText={f.helpText}
                />
              );
            }
            if (f.type === 'imagelist') {
              return (
                <ImageListUpload
                  key={f.key}
                  label={f.label}
                  value={val || []}
                  onChange={(v) => update(idx, f.key, v)}
                  helpText={f.helpText}
                  max={f.max || 8}
                />
              );
            }
            return <TextField key={f.key} label={f.label} value={val} onChange={(v) => update(idx, f.key, v)} />;
          })}
        </div>
      ))}

      <button
        type="button"
        onClick={add}
        className="self-start inline-flex items-center gap-1.5 text-sm font-mono text-amber border border-line hover:border-amber rounded-lg px-3 py-2 transition-colors"
      >
        <Plus size={14} /> Add {itemLabel}
      </button>
    </div>
  );
}
