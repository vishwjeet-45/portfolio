import { useEffect, useRef, useState } from 'react';
import { Bytes, deleteDoc, doc, getDoc, setDoc } from 'firebase/firestore';
import { AlertTriangle, Check, ChevronDown, ChevronUp, Eye, EyeOff, FileText, History, Plus, RotateCcw, Save, Send, Trash2, Upload } from 'lucide-react';
import { adminDb } from '../adminDb';
import { PairListField, StringListField, TextAreaField, TextField } from '../fields';
import { newSection, resumeSeed } from '../resumeSeed';
import { renderResumePdf } from '../resumePdf';

// Admin → Resume. The resume's content lives in Firestore private/resume
// (`data`). "Publish" turns it into a PDF in the browser and stores the file
// as private/resumefile-…; /resume.pdf (api/resume.js) serves whichever
// version is `live` — a published one or a PDF uploaded here.
const metaRef = () => doc(adminDb, 'private', 'resume');
const fileRef = (id) => doc(adminDb, 'private', id);
const MAX_BYTES = 1_000_000; // Firestore document limit is 1 MiB
const KEEP_VERSIONS = 10;

const TYPE_LABEL = { text: 'Paragraph', skills: 'Label: value lines', entries: 'Jobs / projects / education', list: 'Bullet list' };
const btn = 'inline-flex items-center gap-1.5 font-mono text-xs px-4 py-2 rounded-lg transition-colors disabled:opacity-60';
const iconBtn = 'text-text-dim hover:text-amber disabled:opacity-25 disabled:pointer-events-none';
const when = (iso) => (iso ? new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '');
const clone = (v) => JSON.parse(JSON.stringify(v));

function move(list, i, dir) {
  const j = i + dir;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

function MoveDelete({ i, count, onMove, onDelete, deleteLabel }) {
  return (
    <span className="flex items-center gap-2.5 shrink-0">
      <button type="button" onClick={() => onMove(i, -1)} disabled={i === 0} className={iconBtn} title="Move up">
        <ChevronUp size={15} />
      </button>
      <button type="button" onClick={() => onMove(i, 1)} disabled={i === count - 1} className={iconBtn} title="Move down">
        <ChevronDown size={15} />
      </button>
      <button type="button" onClick={onDelete} className="text-red-400 hover:text-red-300" title={deleteLabel}>
        <Trash2 size={15} />
      </button>
    </span>
  );
}

// Bullet points: textareas, since bullets are often two lines long.
function BulletsField({ value = [], onChange }) {
  const set = (i, v) => onChange(value.map((b, idx) => (idx === i ? v : b)));
  return (
    <div className="mb-2">
      <label className="block text-xs text-text-dim mb-1 font-mono">Bullet points</label>
      <div className="flex flex-col gap-2">
        {value.map((b, i) => (
          <div key={i} className="flex items-start gap-2">
            <span className="text-text-dim pt-2">•</span>
            <textarea
              value={b}
              rows={Math.min(4, Math.max(1, Math.ceil((b || '').length / 90)))}
              onChange={(e) => set(i, e.target.value)}
              className="flex-1 px-3 py-1.5 rounded-lg bg-bg border border-line text-text text-sm outline-none focus:border-teal resize-y"
            />
            <span className="pt-2">
              <MoveDelete i={i} count={value.length} onMove={(a, d) => onChange(move(value, a, d))} onDelete={() => onChange(value.filter((_, idx) => idx !== i))} deleteLabel="Delete bullet" />
            </span>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => onChange([...value, ''])} className="text-xs text-amber mt-2 hover:underline font-mono">
        + Add bullet
      </button>
    </div>
  );
}

function EntriesField({ items = [], onChange }) {
  const set = (i, key, v) => onChange(items.map((it, idx) => (idx === i ? { ...it, [key]: v } : it)));
  return (
    <div className="flex flex-col gap-3">
      {items.map((it, i) => (
        <div key={i} className="border border-line rounded-lg p-3 bg-bg-raised">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono text-teal truncate">
              #{i + 1} {it.title && <span className="text-text-dim">— {it.title}</span>}
            </span>
            <MoveDelete
              i={i}
              count={items.length}
              onMove={(a, d) => onChange(move(items, a, d))}
              onDelete={() => window.confirm(`"${it.title || 'Ye item'}" delete karna hai?`) && onChange(items.filter((_, idx) => idx !== i))}
              deleteLabel="Delete item"
            />
          </div>
          <TextField label="Title (role / project / degree)" value={it.title} onChange={(v) => set(i, 'title', v)} />
          <div className="grid sm:grid-cols-[1fr_180px] gap-x-3">
            <TextField label='Second line (company, "Tech: …", university…)' value={it.subtitle} onChange={(v) => set(i, 'subtitle', v)} />
            <TextField label="Date (optional)" value={it.date} onChange={(v) => set(i, 'date', v)} placeholder="e.g. 2024" />
          </div>
          <BulletsField value={it.bullets || []} onChange={(v) => set(i, 'bullets', v)} />
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, { title: '', subtitle: '', date: '', bullets: [''] }])}
        className="self-start inline-flex items-center gap-1.5 text-xs font-mono text-amber border border-line hover:border-amber rounded-lg px-3 py-1.5"
      >
        <Plus size={13} /> Add item
      </button>
    </div>
  );
}

function SectionCard({ section, i, count, onChange, onMove, onDelete }) {
  const set = (key) => (v) => onChange({ ...section, [key]: v });
  return (
    <div className={`border rounded-lg p-4 bg-bg ${section.hidden ? 'border-line opacity-60' : 'border-line'}`}>
      <div className="flex items-center gap-3 mb-3">
        <input
          value={section.title}
          onChange={(e) => set('title')(e.target.value)}
          className="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-bg border border-line text-text text-sm font-bold uppercase tracking-wide outline-none focus:border-teal"
          aria-label="Section title"
        />
        <span className="hidden sm:inline text-[10px] font-mono text-text-dim shrink-0">{TYPE_LABEL[section.type]}</span>
        <button
          type="button"
          onClick={() => set('hidden')(!section.hidden)}
          className={section.hidden ? 'text-red-400' : 'text-teal'}
          title={section.hidden ? 'PDF me nahi dikh raha — dikhane ke liye click karo' : 'PDF me dikh raha hai — chhupane ke liye click karo'}
        >
          {section.hidden ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
        <MoveDelete i={i} count={count} onMove={onMove} onDelete={onDelete} deleteLabel="Delete section" />
      </div>

      {section.type === 'text' && <TextAreaField label="Text (khaali line = naya paragraph)" value={section.text} onChange={set('text')} rows={6} />}
      {section.type === 'skills' && (
        <PairListField label="Lines" value={section.items || []} onChange={set('items')} keyA="label" keyB="value" placeholderA="Backend" placeholderB="Laravel, PHP 8, REST APIs…" />
      )}
      {section.type === 'list' && <StringListField label="Bullets" value={section.items || []} onChange={set('items')} />}
      {section.type === 'entries' && <EntriesField items={section.items || []} onChange={set('items')} />}
    </div>
  );
}

export default function ResumeAdmin() {
  const [data, setData] = useState(null);
  const [live, setLive] = useState(null);
  const [history, setHistory] = useState([]);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [preview, setPreview] = useState(null); // { url, pages, label }
  const previewRef = useRef(null);

  useEffect(() => {
    getDoc(metaRef())
      .then((snap) => {
        const d = snap.exists() ? snap.data() : {};
        setData(d.data ? d.data : clone(resumeSeed));
        setLive(d.live || null);
        setHistory(d.history || []);
      })
      .catch(() => {
        setData(clone(resumeSeed));
        setMsg({ type: 'error', text: 'Saved resume load nahi ho paya — original content dikh raha hai. Save mat karna jab tak connection theek na ho.' });
      });
  }, []);

  // Free the old preview's memory when it changes.
  useEffect(() => () => preview && URL.revokeObjectURL(preview.url), [preview]);

  // Warn before closing the tab with unsaved edits.
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const edit = (patch) => {
    setData((d) => ({ ...d, ...patch }));
    setDirty(true);
  };
  const setSections = (sections) => edit({ sections });
  const ok = (text) => setMsg({ type: 'ok', text });
  const fail = (text) => setMsg({ type: 'error', text });

  function showPreview(blob, pages, label) {
    setPreview({ url: URL.createObjectURL(blob), pages, label });
    setTimeout(() => previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  }

  async function saveDraft() {
    setBusy('save');
    setMsg({ type: '', text: '' });
    try {
      await setDoc(metaRef(), { data, updatedAt: new Date().toISOString() }, { merge: true });
      setDirty(false);
      ok('Draft save ho gaya. Live resume abhi nahi badla — uske liye "Publish" dabao.');
    } catch {
      fail('Save fail hua — internet / login check karo.');
    } finally {
      setBusy('');
    }
  }

  async function doPreview() {
    setBusy('preview');
    setMsg({ type: '', text: '' });
    try {
      const { blob, pages } = await renderResumePdf(data);
      showPreview(blob, pages, 'Preview (abhi publish nahi hua)');
    } catch (err) {
      fail(`PDF ban nahi payi: ${err.message || err}`);
    } finally {
      setBusy('');
    }
  }

  // Stores a PDF as a version and makes it the live resume.
  async function storeAndGoLive(bytes, info) {
    if (bytes.length > MAX_BYTES) throw new Error(`PDF ${Math.round(bytes.length / 1024)} KB ki hai — 975 KB se chhoti chahiye (ilovepdf.com se compress kar sakte ho).`);
    const id = `resumefile-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const entry = { id, ...info, size: bytes.length, publishedAt: new Date().toISOString() };
    await setDoc(fileRef(id), { kind: 'resumeFile', pdf: Bytes.fromUint8Array(bytes), createdAt: entry.publishedAt });

    // Keep the newest versions; delete older files (never the live one).
    const all = [entry, ...history.filter((h) => h.id !== id)];
    const kept = all.slice(0, KEEP_VERSIONS);
    const dropped = all.slice(KEEP_VERSIONS);
    await setDoc(metaRef(), { live: entry, history: kept, ...(info.source === 'editor' ? { data } : {}), updatedAt: entry.publishedAt }, { merge: true });
    await Promise.all(dropped.map((h) => deleteDoc(fileRef(h.id)).catch(() => {})));
    setLive(entry);
    setHistory(kept);
  }

  async function publish() {
    const filled = (data.sections || []).some((s) => !s.hidden);
    if (!data.name?.trim() || !filled) return fail('Naam aur kam se kam ek dikhne wala section zaroori hai.');
    setBusy('publish');
    setMsg({ type: '', text: '' });
    try {
      const { blob, pages } = await renderResumePdf(data);
      await storeAndGoLive(new Uint8Array(await blob.arrayBuffer()), { source: 'editor', pages, fileName: data.fileName || 'Resume' });
      setDirty(false);
      showPreview(blob, pages, 'Ye version ab live hai');
      ok(`Publish ho gaya (${pages} page${pages > 1 ? 's' : ''}). vishwjeet.in/resume.pdf par ~1 minute me naya resume dikhega.`);
    } catch (err) {
      fail(`Publish fail hua: ${err.message || err}`);
    } finally {
      setBusy('');
    }
  }

  async function uploadPdf(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) return fail('Sirf PDF file upload ho sakti hai.');
    setBusy('upload');
    setMsg({ type: '', text: '' });
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (String.fromCharCode(...bytes.slice(0, 5)) !== '%PDF-') throw new Error('Ye file sahi PDF nahi lag rahi.');
      await storeAndGoLive(bytes, { source: 'upload', name: file.name, fileName: data.fileName || 'Resume' });
      ok(`"${file.name}" upload hoke live ho gayi. Editor ka content safe hai — jab chaho "Publish" se wapas editor wala resume live kar sakte ho.`);
    } catch (err) {
      fail(`Upload fail hua: ${err.message || err}`);
    } finally {
      setBusy('');
    }
  }

  async function openVersion(h) {
    setBusy(`open-${h.id}`);
    try {
      const snap = await getDoc(fileRef(h.id));
      if (!snap.exists()) throw new Error('file nahi mili');
      const blob = new Blob([snap.get('pdf').toUint8Array()], { type: 'application/pdf' });
      showPreview(blob, h.pages, `${h.source === 'upload' ? `Uploaded: ${h.name}` : 'Editor version'} — ${when(h.publishedAt)}`);
    } catch (err) {
      fail(`Version khul nahi paya: ${err.message || err}`);
    } finally {
      setBusy('');
    }
  }

  async function makeLive(h) {
    setBusy(`live-${h.id}`);
    try {
      await setDoc(metaRef(), { live: h }, { merge: true });
      setLive(h);
      ok(`Ab ${when(h.publishedAt)} wala version live hai (~1 minute me dikhega).`);
    } catch {
      fail('Live karna fail hua.');
    } finally {
      setBusy('');
    }
  }

  async function removeVersion(h) {
    if (!window.confirm('Ye purana version hamesha ke liye delete karna hai?')) return;
    try {
      await deleteDoc(fileRef(h.id));
      const next = history.filter((x) => x.id !== h.id);
      await setDoc(metaRef(), { history: next }, { merge: true });
      setHistory(next);
    } catch {
      fail('Delete fail hua.');
    }
  }

  function resetToOriginal() {
    if (!window.confirm('Editor me original (Dec 2026 wala) content wapas aa jayega aur aapke unsaved/saved changes form se hat jayenge. Live resume tabhi badlega jab Publish karoge. Continue?')) return;
    setData(clone(resumeSeed));
    setDirty(true);
  }

  if (!data) return <p className="text-text-dim text-sm font-mono">Loading…</p>;

  const actions = (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={saveDraft} disabled={!!busy} className={`${btn} border border-line hover:border-teal text-text`}>
        <Save size={14} /> {busy === 'save' ? 'Saving…' : 'Save draft'}
      </button>
      <button type="button" onClick={doPreview} disabled={!!busy} className={`${btn} border border-line hover:border-teal text-text`}>
        <Eye size={14} /> {busy === 'preview' ? 'Banaya ja raha hai…' : 'Preview PDF'}
      </button>
      <button type="button" onClick={publish} disabled={!!busy} className={`${btn} bg-amber hover:bg-amber-hover text-bg font-bold`}>
        <Send size={14} /> {busy === 'publish' ? 'Publishing…' : 'Publish (live karo)'}
      </button>
      <label className={`${btn} border border-line hover:border-teal text-text cursor-pointer ${busy ? 'opacity-60 pointer-events-none' : ''}`}>
        <Upload size={14} /> {busy === 'upload' ? 'Uploading…' : 'Upload PDF'}
        <input type="file" accept="application/pdf,.pdf" onChange={uploadPdf} className="hidden" />
      </label>
      {dirty && <span className="text-[11px] font-mono text-amber">● unsaved changes</span>}
    </div>
  );

  const sections = data.sections || [];
  const liveText = !live
    ? 'Default resume (abhi tak yahan se kuch publish nahi hua)'
    : live.source === 'upload'
      ? `Uploaded PDF: ${live.name} — ${when(live.publishedAt)}`
      : `Editor se bana resume — ${when(live.publishedAt)}${live.pages ? ` · ${live.pages} page${live.pages > 1 ? 's' : ''}` : ''}`;

  return (
    <div>
      <h2 className="text-lg font-bold text-text mb-1 flex items-center gap-2">
        <FileText size={18} className="text-amber" /> Resume
      </h2>
      <p className="text-xs text-text-dim mb-4">
        Yahan resume ka har hissa edit karo, kuch bhi add / delete karo, phir <b>Preview</b> dekh kar <b>Publish</b> dabao — PDF apne aap ban kar vishwjeet.in/resume.pdf par live ho jayegi. Bani-banayi PDF lagani ho to neeche <b>Upload PDF</b> use karo.
      </p>

      {/* Live status */}
      <div className="mb-5 rounded-lg border border-teal/30 bg-teal/[0.05] px-4 py-3 text-sm flex flex-wrap items-center justify-between gap-2">
        <span>
          <span className="font-mono text-xs text-teal mr-2">LIVE</span>
          {liveText}
        </span>
        <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="text-xs font-mono text-teal hover:underline">
          Open /resume.pdf ↗
        </a>
      </div>

      <div className="mb-5 pb-3 border-b border-line">{actions}</div>

      {msg.text && (
        <div className={`mb-4 flex items-start gap-2 text-sm ${msg.type === 'error' ? 'text-red-400' : 'text-teal'}`}>
          {msg.type === 'error' ? <AlertTriangle size={15} className="mt-0.5 shrink-0" /> : <Check size={15} className="mt-0.5 shrink-0" />} {msg.text}
        </div>
      )}

      {/* Header */}
      <div className="border border-line rounded-lg p-4 bg-bg mb-4">
        <p className="text-xs font-mono text-teal mb-3">HEADER</p>
        <TextField label="Name" value={data.name} onChange={(v) => edit({ name: v })} />
        <TextField label="Headline (naam ke neeche blue line)" value={data.headline} onChange={(v) => edit({ headline: v })} />
        <StringListField label="Contact lines (har line alag; email aur website apne aap clickable link ban jaati hain)" value={data.contact || []} onChange={(v) => edit({ contact: v })} />
        <TextField label="Download file name (bina .pdf)" value={data.fileName} onChange={(v) => edit({ fileName: v })} placeholder="Vishwjeet-Kumar-Resume" />
      </div>

      {/* Sections */}
      <div className="flex flex-col gap-4">
        {sections.map((sec, i) => (
          <SectionCard
            key={i}
            section={sec}
            i={i}
            count={sections.length}
            onChange={(v) => setSections(sections.map((s, idx) => (idx === i ? v : s)))}
            onMove={(a, d) => setSections(move(sections, a, d))}
            onDelete={() => window.confirm(`Poora "${sec.title}" section delete karna hai?`) && setSections(sections.filter((_, idx) => idx !== i))}
          />
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-mono text-text-dim mr-1">+ Add section:</span>
        {Object.keys(newSection).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setSections([...sections, newSection[type]()])}
            className="inline-flex items-center gap-1 text-xs font-mono text-amber border border-line hover:border-amber rounded-lg px-3 py-1.5"
          >
            <Plus size={13} /> {TYPE_LABEL[type]}
          </button>
        ))}
      </div>
      <p className="text-[11px] text-text-dim mt-2">Jaise Certifications → "Bullet list", Achievements → "Bullet list", Internship → "Jobs / projects / education".</p>

      <div className="mt-8 pt-4 border-t border-line">{actions}</div>
      {msg.text && (
        <div className={`mt-3 flex items-start gap-2 text-sm ${msg.type === 'error' ? 'text-red-400' : 'text-teal'}`}>
          {msg.type === 'error' ? <AlertTriangle size={15} className="mt-0.5 shrink-0" /> : <Check size={15} className="mt-0.5 shrink-0" />} {msg.text}
        </div>
      )}

      {/* Preview */}
      {preview && (
        <div ref={previewRef} className="mt-8 scroll-mt-28">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <p className="text-sm font-bold">
              {preview.label}
              {preview.pages ? <span className="ml-2 text-xs font-mono text-text-dim">{preview.pages} page{preview.pages > 1 ? 's' : ''}</span> : null}
            </p>
            <a href={preview.url} download={`${data.fileName || 'Resume'}.pdf`} className="text-xs font-mono text-teal hover:underline">
              Download this PDF
            </a>
          </div>
          {preview.pages > 2 && (
            <p className="mb-2 text-xs text-amber flex items-center gap-1.5">
              <AlertTriangle size={13} /> Resume {preview.pages} pages ka ho gaya — recruiters 1-2 pages pasand karte hain. Kuch bullets chhote karo ya purane projects hide karo.
            </p>
          )}
          <iframe title="Resume preview" src={preview.url} className="w-full h-[85vh] rounded-lg border border-line bg-white" />
        </div>
      )}

      {/* History */}
      <div className="mt-10">
        <h3 className="text-sm font-bold flex items-center gap-2 mb-2">
          <History size={15} className="text-amber" /> Published versions
        </h3>
        {history.length === 0 ? (
          <p className="text-xs text-text-dim">Abhi tak koi version publish / upload nahi hua.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {history.map((h) => {
              const isLive = live?.id === h.id;
              return (
                <li key={h.id} className={`flex flex-wrap items-center gap-3 rounded-lg border px-3 py-2 text-xs font-mono ${isLive ? 'border-teal/50' : 'border-line'}`}>
                  <span className="text-text">{when(h.publishedAt)}</span>
                  <span className="text-text-dim truncate max-w-[260px]">
                    {h.source === 'upload' ? `Uploaded: ${h.name}` : `Editor${h.pages ? ` · ${h.pages}p` : ''}`} · {Math.round((h.size || 0) / 1024)} KB
                  </span>
                  {isLive && <span className="text-[10px] font-bold bg-teal/15 text-teal rounded px-1.5 py-0.5">LIVE</span>}
                  <span className="ml-auto flex items-center gap-3">
                    <button type="button" onClick={() => openVersion(h)} disabled={!!busy} className="text-teal hover:underline">
                      Open
                    </button>
                    {!isLive && (
                      <>
                        <button type="button" onClick={() => makeLive(h)} disabled={!!busy} className="inline-flex items-center gap-1 text-amber hover:underline">
                          <RotateCcw size={12} /> Make live
                        </button>
                        <button type="button" onClick={() => removeVersion(h)} disabled={!!busy} className="text-red-400 hover:underline">
                          Delete
                        </button>
                      </>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <button type="button" onClick={resetToOriginal} className="mt-8 text-[11px] font-mono text-text-dim hover:text-amber underline">
        Editor me original content wapas laao
      </button>
    </div>
  );
}
