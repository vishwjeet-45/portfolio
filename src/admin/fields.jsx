import { ChevronUp, ChevronDown } from 'lucide-react';
import { parseVideo, videoLabel } from '../video';

// Swap item i with its neighbour (dir -1 = up, +1 = down) in a list field.
function moveItem(list, i, dir) {
  const j = i + dir;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

function MoveButtons({ i, count, onMove }) {
  const cls = 'text-text-dim hover:text-amber disabled:opacity-25 disabled:pointer-events-none';
  return (
    <span className="flex flex-col shrink-0">
      <button type="button" onClick={() => onMove(i, -1)} disabled={i === 0} className={cls} title="Move up" aria-label="Move up">
        <ChevronUp size={14} />
      </button>
      <button type="button" onClick={() => onMove(i, 1)} disabled={i === count - 1} className={cls} title="Move down" aria-label="Move down">
        <ChevronDown size={14} />
      </button>
    </span>
  );
}

export function TextField({ label, value, onChange, placeholder }) {
  return (
    <div className="mb-4">
      <label className="block text-xs text-text-dim mb-1 font-mono">{label}</label>
      <input
        type="text"
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-lg bg-bg border border-line text-text text-sm outline-none focus:border-teal"
      />
    </div>
  );
}

export function TextAreaField({ label, value, onChange, rows = 4, helpText }) {
  return (
    <div className="mb-4">
      <label className="block text-xs text-text-dim mb-1 font-mono">{label}</label>
      {helpText && <p className="text-[11px] text-text-dim mb-1.5">{helpText}</p>}
      <textarea
        value={value ?? ''}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-lg bg-bg border border-line text-text text-sm outline-none focus:border-teal resize-y"
      />
    </div>
  );
}

export function CheckboxField({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-2 mb-4 text-sm text-text font-mono">
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

// On/off switch. `invert` stores the opposite of what is shown — e.g. the
// "Show on website" switch saves `hidden`, so items saved before the switch
// existed (no `hidden` field) stay visible.
export function ToggleField({ label, checked, onChange, invert = false, onText = 'ON', offText = 'OFF', helpText }) {
  const on = invert ? !checked : !!checked;
  return (
    <div className="mb-4">
      <button
        type="button"
        role="switch"
        aria-checked={on}
        onClick={() => onChange(invert ? on : !on)}
        className="flex items-center gap-3 text-sm text-text font-mono"
      >
        <span className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${on ? 'bg-teal' : 'bg-line'}`}>
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
        </span>
        <span>{label}</span>
        <span className={`text-[11px] font-bold ${on ? 'text-teal' : 'text-red-400'}`}>{on ? onText : offText}</span>
      </button>
      {helpText && <p className="text-[11px] text-text-dim mt-1.5 ml-14">{helpText}</p>}
    </div>
  );
}

export function StringListField({ label, value = [], onChange, placeholder }) {
  function update(i, v) {
    const next = [...value];
    next[i] = v;
    onChange(next);
  }
  function remove(i) {
    onChange(value.filter((_, idx) => idx !== i));
  }
  function add() {
    onChange([...value, '']);
  }
  const move = (i, dir) => onChange(moveItem(value, i, dir));
  return (
    <div className="mb-4">
      <label className="block text-xs text-text-dim mb-1 font-mono">{label}</label>
      <div className="flex flex-col gap-2">
        {value.map((v, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              value={v}
              placeholder={placeholder}
              onChange={(e) => update(i, e.target.value)}
              className="flex-1 px-3 py-1.5 rounded-lg bg-bg border border-line text-text text-sm outline-none focus:border-teal"
            />
            <MoveButtons i={i} count={value.length} onMove={move} />
            <button type="button" onClick={() => remove(i)} className="text-red-400 text-xs shrink-0">✕</button>
          </div>
        ))}
      </div>
      <button type="button" onClick={add} className="text-xs text-amber mt-2 hover:underline font-mono">+ Add</button>
    </div>
  );
}

// Generic list of {a, b} pairs — used for nav links, terminal lines, etc.
export function PairListField({ label, value = [], onChange, keyA, keyB, placeholderA, placeholderB }) {
  function update(i, key, v) {
    const next = value.map((item, idx) => (idx === i ? { ...item, [key]: v } : item));
    onChange(next);
  }
  function remove(i) {
    onChange(value.filter((_, idx) => idx !== i));
  }
  function add() {
    onChange([...value, { [keyA]: '', [keyB]: '' }]);
  }
  const move = (i, dir) => onChange(moveItem(value, i, dir));
  return (
    <div className="mb-4">
      <label className="block text-xs text-text-dim mb-1 font-mono">{label}</label>
      <div className="flex flex-col gap-2">
        {value.map((item, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              placeholder={placeholderA}
              value={item[keyA] ?? ''}
              onChange={(e) => update(i, keyA, e.target.value)}
              className="w-2/5 px-3 py-1.5 rounded-lg bg-bg border border-line text-text text-sm outline-none focus:border-teal"
            />
            <input
              placeholder={placeholderB}
              value={item[keyB] ?? ''}
              onChange={(e) => update(i, keyB, e.target.value)}
              className="flex-1 px-3 py-1.5 rounded-lg bg-bg border border-line text-text text-sm outline-none focus:border-teal"
            />
            <MoveButtons i={i} count={value.length} onMove={move} />
            <button type="button" onClick={() => remove(i)} className="text-red-400 text-xs shrink-0">✕</button>
          </div>
        ))}
      </div>
      <button type="button" onClick={add} className="text-xs text-amber mt-2 hover:underline font-mono">+ Add</button>
    </div>
  );
}

// YouTube / Google Drive / .mp4 link, with a live check of what was pasted.
export function VideoUrlField({ label, value, onChange, helpText }) {
  const text = (value || '').trim();
  const video = parseVideo(text);
  return (
    <div className="mb-4">
      <label className="block text-xs text-text-dim mb-1 font-mono">{label}</label>
      {helpText && <p className="text-[11px] text-text-dim mb-1.5">{helpText}</p>}
      <input
        type="url"
        value={value ?? ''}
        placeholder="https://youtu.be/…  ya  https://drive.google.com/file/d/…"
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-lg bg-bg border border-line text-text text-sm outline-none focus:border-teal"
      />
      {text && (
        <p className={`mt-1 text-[11px] ${video ? 'text-teal' : 'text-red-400'}`}>
          {video
            ? `✓ ${videoLabel(video)} — website par lagega.${video.kind === 'drive' ? ' Drive file "Anyone with the link" par share honi chahiye; autoplay ke liye YouTube (Unlisted) zyada reliable hai.' : ''}`
            : '✗ Ye link pehchana nahi gaya — YouTube, Google Drive ya .mp4 link daalo. Website par video nahi dikhega.'}
        </p>
      )}
    </div>
  );
}
