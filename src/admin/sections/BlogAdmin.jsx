import { useEffect, useRef, useState } from 'react';
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc } from 'firebase/firestore';
import {
  AlertTriangle,
  ArrowLeft,
  Bold,
  Check,
  Code,
  ExternalLink,
  Eye,
  Heading2,
  ImagePlus,
  Italic,
  Link as LinkIcon,
  List,
  Pencil,
  Plus,
  Quote,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import { adminDb } from '../adminDb';
import { settingsRef, triggerRebuild } from '../rebuild';
import { TextField, TextAreaField, ToggleField } from '../fields';
import ImageUpload from '../ImageUpload';
import { uploadToCloudinary } from '../../cloudinary';
import Markdown from '../../components/blog/Markdown';
import { formatDate, readingMinutes, sortPosts } from '../../blog';
import { starterPosts } from '../starterPosts';
import { blogPath, projectSlug, slugify } from '../../seo';
import { useContent } from '../../context/ContentContext';

// Blog posts are separate Firestore documents (collection `blogs`, document
// ID = slug), saved from here directly — not with the dashboard's
// "Save changes" button, which only saves the site content document.
const postsCol = () => collection(adminDb, 'blogs');
const postRef = (slug) => doc(adminDb, 'blogs', slug);

const today = () => new Date().toISOString().slice(0, 10);

const emptyPost = () => ({
  title: '',
  slug: '',
  excerpt: '',
  coverImage: '',
  coverAlt: '',
  tags: '',
  relatedProject: '',
  publishedAt: today(),
  content: '',
  published: false,
});

const inputClass = 'w-full px-3 py-2 rounded-lg bg-bg border border-line text-text text-sm outline-none focus:border-teal';

function PostEditor({ initial, originalSlug, hookUrl, onDone }) {
  const projects = (useContent().content.projects?.items || []).filter((p) => !p.hidden && p.name);
  const [form, setForm] = useState(initial);
  const [slugEdited, setSlugEdited] = useState(Boolean(originalSlug));
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const contentRef = useRef(null);
  const fileRef = useRef(null);
  const savedJson = useRef(JSON.stringify(initial));

  const set = (key) => (v) => setForm((f) => ({ ...f, [key]: v }));
  const slug = slugify(form.slug || form.title);
  const dirty = JSON.stringify(form) !== savedJson.current;

  function setTitle(v) {
    setForm((f) => ({ ...f, title: v, slug: slugEdited ? f.slug : slugify(v) }));
  }

  // Wraps the selected text (or inserts a snippet) in the content box.
  function insert(before, after = '', placeholder = '') {
    const ta = contentRef.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const selected = value.slice(s, e) || placeholder;
    const next = value.slice(0, s) + before + selected + after + value.slice(e);
    set('content')(next);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(s + before.length, s + before.length + selected.length);
    });
  }

  function linePrefix(prefix, placeholder) {
    const ta = contentRef.current;
    const atLineStart = !ta || ta.selectionStart === 0 || ta.value[ta.selectionStart - 1] === '\n';
    insert(`${atLineStart ? '' : '\n'}${prefix}`, '', placeholder);
  }

  async function handleImage(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    setMsg({ type: '', text: '' });
    try {
      const url = await uploadToCloudinary(file);
      const alt = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
      insert(`\n\n![${alt}](${url})\n\n`);
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Image upload fail hua.' });
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    setMsg({ type: '', text: '' });
    if (!form.title.trim()) return setMsg({ type: 'error', text: 'Title zaroori hai.' });
    if (!slug) return setMsg({ type: 'error', text: 'URL (slug) zaroori hai — sirf a-z, 0-9 aur "-".' });
    if (form.published && !form.content.trim()) return setMsg({ type: 'error', text: 'Publish karne ke liye content likho.' });

    setSaving(true);
    try {
      if (slug !== originalSlug) {
        const existing = await getDoc(postRef(slug));
        if (existing.exists()) {
          setSaving(false);
          return setMsg({ type: 'error', text: `"/blog/${slug}" pehle se hai — title ya URL badlo.` });
        }
      }
      const now = new Date().toISOString();
      const data = {
        slug,
        title: form.title.trim(),
        excerpt: form.excerpt.trim(),
        coverImage: form.coverImage || '',
        coverAlt: form.coverAlt.trim(),
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        relatedProject: form.relatedProject || '',
        publishedAt: form.publishedAt || today(),
        content: form.content,
        published: Boolean(form.published),
        readMinutes: readingMinutes(form.content),
        createdAt: initial.createdAt || now,
        updatedAt: now,
      };
      await setDoc(postRef(slug), data);
      if (originalSlug && originalSlug !== slug) await deleteDoc(postRef(originalSlug));

      let text = data.published ? 'Published! Blog page par turant dikhega.' : 'Draft save ho gaya (website par nahi dikhega).';
      if (hookUrl && (data.published || initial.wasPublished)) {
        try {
          await triggerRebuild(hookUrl);
          text += ' Site rebuild shuru — 1-2 min me Google/WhatsApp preview bhi update.';
        } catch {
          text += ' (Auto rebuild fail — "Rebuild site now" dabao.)';
        }
      }
      setSaving(false);
      onDone(text);
    } catch {
      setSaving(false);
      setMsg({ type: 'error', text: 'Save fail hua — Firestore rules me "blogs" ka rule add kiya hai? (ADMIN_SETUP.md dekho)' });
    }
  }

  function back() {
    if (dirty && !window.confirm('Unsaved changes hat jayenge. Wapas jaana hai?')) return;
    onDone('');
  }

  const toolbar = [
    { Icon: Heading2, label: 'Heading', run: () => linePrefix('## ', 'Heading') },
    { Icon: Bold, label: 'Bold', run: () => insert('**', '**', 'bold text') },
    { Icon: Italic, label: 'Italic', run: () => insert('*', '*', 'italic text') },
    { Icon: LinkIcon, label: 'Link', run: () => insert('[', '](https://)', 'link text') },
    { Icon: List, label: 'Bullet list', run: () => linePrefix('- ', 'List item') },
    { Icon: Quote, label: 'Quote', run: () => linePrefix('> ', 'Quote') },
    { Icon: Code, label: 'Code block', run: () => insert('\n```\n', '\n```\n', 'code here') },
  ];

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-5">
        <button type="button" onClick={back} className="inline-flex items-center gap-1.5 text-xs font-mono text-text-dim hover:text-teal">
          <ArrowLeft size={14} /> All posts
        </button>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="inline-flex items-center gap-1.5 bg-amber hover:bg-amber-hover text-bg font-mono font-bold text-xs px-4 py-2 rounded-lg transition-colors disabled:opacity-60"
        >
          <Save size={14} /> {saving ? 'Saving…' : form.published ? 'Save & publish' : 'Save draft'}
        </button>
      </div>

      <h2 className="text-lg font-bold text-text mb-4">{originalSlug ? 'Edit post' : 'New post'}</h2>
      {msg.text && (
        <div className={`mb-4 flex items-start gap-2 text-sm ${msg.type === 'error' ? 'text-red-400' : 'text-teal'}`}>
          <AlertTriangle size={15} className="mt-0.5 shrink-0" /> {msg.text}
        </div>
      )}

      <ToggleField
        label="Publish on website"
        checked={form.published}
        onChange={set('published')}
        onText="PUBLISHED"
        offText="DRAFT"
        helpText="DRAFT me post sirf yahan admin me dikhega. PUBLISHED karte hi /blog par aa jayega."
      />

      <TextField label="Title *" value={form.title} onChange={setTitle} placeholder="e.g. How I built a multi-tenant SaaS in Laravel" />

      <div className="mb-4">
        <label className="block text-xs text-text-dim mb-1 font-mono">URL (slug)</label>
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-dim font-mono shrink-0">/blog/</span>
          <input
            value={form.slug}
            onChange={(e) => {
              setSlugEdited(true);
              set('slug')(e.target.value);
            }}
            onBlur={() => set('slug')(slugify(form.slug))}
            className={inputClass}
          />
        </div>
        <p className="text-[11px] text-text-dim mt-1">
          Title se apne aap banta hai. Publish ke baad URL mat badlo — purane shared links toot jayenge.
        </p>
      </div>

      <TextAreaField
        label="Short summary (card + Google description, ~150 characters)"
        value={form.excerpt}
        onChange={set('excerpt')}
        rows={2}
      />
      <p className={`-mt-3 mb-4 text-[11px] font-mono ${form.excerpt.length > 170 ? 'text-amber' : 'text-text-dim'}`}>{form.excerpt.length} / 160</p>

      <ImageUpload
        label="Cover image (banner — 1200×630 best; WhatsApp/Facebook share par yahi dikhega)"
        value={form.coverImage}
        onChange={set('coverImage')}
        emptyText="No cover — portfolio ka banner use hoga."
      />
      {form.coverImage && <TextField label="Cover image description (alt text, SEO)" value={form.coverAlt} onChange={set('coverAlt')} />}

      <div className="grid sm:grid-cols-2 gap-x-4">
        <TextField label="Tags (comma se alag: Laravel, Vue.js, API)" value={form.tags} onChange={set('tags')} />
        <div className="mb-4">
          <label className="block text-xs text-text-dim mb-1 font-mono">Publish date</label>
          <input type="date" value={form.publishedAt} onChange={(e) => set('publishedAt')(e.target.value)} className={inputClass} />
        </div>
      </div>

      <div className="mb-4">
        <label htmlFor="blog-related" className="block text-xs text-text-dim mb-1 font-mono">Related project (post ke end me card + "Hire me")</label>
        <select id="blog-related" value={form.relatedProject || ''} onChange={(e) => set('relatedProject')(e.target.value)} className={`${inputClass} [color-scheme:dark]`}>
          <option value="">— None —</option>
          {projects.map((p) => (
            <option key={projectSlug(p)} value={projectSlug(p)}>
              {p.name.split(' — ')[0]}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-2 flex items-center justify-between gap-3">
        <label htmlFor="blog-content" className="block text-xs text-text-dim font-mono">
          Content * <span className="text-text-dim/70">({readingMinutes(form.content)} min read)</span>
        </label>
        <div className="flex rounded-lg border border-line overflow-hidden text-xs font-mono">
          <button type="button" onClick={() => setPreview(false)} className={`px-3 py-1.5 ${!preview ? 'bg-bg-raised text-amber' : 'text-text-dim'}`}>
            <Pencil size={12} className="inline mr-1" /> Write
          </button>
          <button type="button" onClick={() => setPreview(true)} className={`px-3 py-1.5 ${preview ? 'bg-bg-raised text-amber' : 'text-text-dim'}`}>
            <Eye size={12} className="inline mr-1" /> Preview
          </button>
        </div>
      </div>

      {preview ? (
        <div className="min-h-[420px] rounded-lg border border-line bg-bg p-5">
          {form.content.trim() ? <Markdown source={form.content} /> : <p className="text-text-dim text-sm">Kuch likha nahi hai abhi.</p>}
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-1 mb-1.5">
            {toolbar.map(({ Icon, label, run }) => (
              <button key={label} type="button" onClick={run} title={label} aria-label={label} className="w-8 h-8 rounded-md border border-line text-text-dim hover:text-teal hover:border-teal flex items-center justify-center">
                <Icon size={14} />
              </button>
            ))}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="h-8 px-2.5 rounded-md border border-line text-text-dim hover:text-teal hover:border-teal inline-flex items-center gap-1.5 text-xs font-mono disabled:opacity-60"
            >
              <ImagePlus size={14} /> {uploading ? 'Uploading…' : 'Insert image'}
            </button>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleImage} className="hidden" />
          </div>
          <textarea
            id="blog-content"
            ref={contentRef}
            value={form.content}
            onChange={(e) => set('content')(e.target.value)}
            rows={22}
            placeholder={'Yahan article likho…\n\n## Heading\nNormal paragraph. **bold**, *italic*, `code`, [link](https://...)\n\n- point one\n- point two'}
            className={`${inputClass} font-mono text-[13.5px] leading-relaxed resize-y`}
          />
        </>
      )}
      <p className="text-[11px] text-text-dim mt-2 mb-6 leading-relaxed">
        Formatting: <code>## Heading</code> · <code>**bold**</code> · <code>*italic*</code> · <code>`code`</code> · <code>[text](https://link)</code> ·{' '}
        <code>- list</code> · <code>1. list</code> · <code>&gt; quote</code> · <code>```</code> code block <code>```</code> · <code>---</code> divider.
        Khaali line = naya paragraph.
      </p>

      <button
        type="button"
        onClick={save}
        disabled={saving}
        className="inline-flex items-center gap-1.5 bg-amber hover:bg-amber-hover text-bg font-mono font-bold text-xs px-5 py-2.5 rounded-lg transition-colors disabled:opacity-60"
      >
        <Save size={14} /> {saving ? 'Saving…' : form.published ? 'Save & publish' : 'Save draft'}
      </button>
    </div>
  );
}

export default function BlogAdmin() {
  const [posts, setPosts] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(null); // { initial, originalSlug }
  const [hookUrl, setHookUrl] = useState('');
  const [hookDraft, setHookDraft] = useState('');
  const [hookMsg, setHookMsg] = useState('');

  async function load() {
    setError('');
    try {
      const snap = await getDocs(postsCol());
      setPosts(sortPosts(snap.docs.map((d) => ({ ...d.data(), slug: d.id }))));
    } catch {
      setPosts([]);
      setError('Posts load nahi ho paye — Firestore rules me "blogs" ka rule add karo (ADMIN_SETUP.md → Blog).');
    }
  }

  useEffect(() => {
    load();
    getDoc(settingsRef())
      .then((s) => {
        const url = s.exists() ? s.data().deployHookUrl || '' : '';
        setHookUrl(url);
        setHookDraft(url);
      })
      .catch(() => {});
  }, []);

  const missingStarters = posts ? starterPosts.filter((sp) => !posts.some((p) => p.slug === sp.slug)) : [];
  const [importing, setImporting] = useState(false);

  async function importStarters() {
    setImporting(true);
    setError('');
    try {
      const now = new Date().toISOString();
      for (const sp of missingStarters) {
        await setDoc(postRef(sp.slug), {
          ...sp,
          coverImage: '',
          coverAlt: '',
          publishedAt: today(),
          published: true,
          readMinutes: readingMinutes(sp.content),
          createdAt: now,
          updatedAt: now,
        });
      }
      let text = `${missingStarters.length} post publish ho gaye — /blog par dikh rahe hain. Edit karke cover image add kar sakte ho.`;
      if (hookUrl) {
        await triggerRebuild(hookUrl).catch(() => {});
        text += ' Site rebuild shuru.';
      }
      setNotice(text);
      await load();
    } catch {
      setError('Import fail hua — Firestore rules me "blogs" ka rule add kiya hai?');
    } finally {
      setImporting(false);
    }
  }

  function openPost(post) {
    if (!post) return setEditing({ initial: emptyPost(), originalSlug: '' });
    setEditing({
      originalSlug: post.slug,
      initial: {
        ...emptyPost(),
        ...post,
        tags: (post.tags || []).join(', '),
        relatedProject: post.relatedProject || '',
        coverAlt: post.coverAlt || '',
        excerpt: post.excerpt || '',
        content: post.content || '',
        wasPublished: Boolean(post.published),
      },
    });
  }

  async function remove(post) {
    if (!window.confirm(`"${post.title}" delete karna hai? Ye wapas nahi aayega.`)) return;
    try {
      await deleteDoc(postRef(post.slug));
      setNotice('Post delete ho gaya.');
      if (hookUrl && post.published) triggerRebuild(hookUrl).catch(() => {});
      load();
    } catch {
      setError('Delete fail hua.');
    }
  }

  async function saveHook() {
    const url = hookDraft.trim();
    if (url && !url.startsWith('https://api.vercel.com/')) {
      setHookMsg('Ye Vercel deploy hook URL nahi lagta (https://api.vercel.com/... se shuru hota hai).');
      return;
    }
    try {
      await setDoc(settingsRef(), { deployHookUrl: url }, { merge: true });
      setHookUrl(url);
      setHookMsg(url ? 'Saved — ab har publish ke baad site apne aap rebuild hogi.' : 'Auto rebuild band.');
    } catch {
      setHookMsg('Save fail — Firestore rules me "private" ka rule add karo (ADMIN_SETUP.md).');
    }
  }

  async function rebuildNow() {
    try {
      await triggerRebuild(hookUrl);
      setHookMsg('Rebuild shuru — 1-2 minute me live.');
    } catch {
      setHookMsg('Rebuild request fail hui.');
    }
  }

  if (editing) {
    return (
      <PostEditor
        key={editing.originalSlug || 'new'}
        initial={editing.initial}
        originalSlug={editing.originalSlug}
        hookUrl={hookUrl}
        onDone={(text) => {
          setEditing(null);
          setNotice(text);
          load();
        }}
      />
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-1">
        <h2 className="text-lg font-bold text-text">Blog</h2>
        <button
          type="button"
          onClick={() => openPost(null)}
          className="inline-flex items-center gap-1.5 bg-amber hover:bg-amber-hover text-bg font-mono font-bold text-xs px-4 py-2 rounded-lg transition-colors"
        >
          <Plus size={14} /> New post
        </button>
      </div>
      <p className="text-xs text-text-dim mb-5">
        Har post yahin se save hoti hai (upar wala "Save changes" button blog ke liye nahi hai).{' '}
        <a href="/blog" target="_blank" rel="noopener noreferrer" className="text-teal hover:underline">/blog dekho ↗</a>
      </p>

      {notice && (
        <div className="mb-4 flex items-start gap-2 text-sm text-teal">
          <Check size={15} className="mt-0.5 shrink-0" /> {notice}
        </div>
      )}
      {error && (
        <div className="mb-4 flex items-start gap-2 text-sm text-red-400">
          <AlertTriangle size={15} className="mt-0.5 shrink-0" /> {error}
        </div>
      )}

      {missingStarters.length > 0 && !error && (
        <div className="mb-5 border border-teal/40 bg-teal/5 rounded-lg p-4">
          <p className="text-sm font-semibold text-text mb-1">{missingStarters.length} ready-made posts (aapke portfolio ke kaam par)</p>
          <ul className="text-xs text-text-dim mb-3 list-disc pl-4">
            {missingStarters.map((sp) => (
              <li key={sp.slug}>{sp.title}</li>
            ))}
          </ul>
          <button
            type="button"
            onClick={importStarters}
            disabled={importing}
            className="inline-flex items-center gap-1.5 bg-teal text-bg font-mono font-bold text-xs px-4 py-2 rounded-lg disabled:opacity-60"
          >
            <Plus size={14} /> {importing ? 'Publishing…' : 'Import & publish'}
          </button>
        </div>
      )}

      {posts === null ? (
        <p className="text-text-dim text-sm font-mono">Loading posts…</p>
      ) : posts.length === 0 ? (
        <div className="border border-dashed border-line rounded-lg p-8 text-center text-sm text-text-dim">
          Abhi koi post nahi hai — "New post" dabakar pehla blog likho.
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {posts.map((p) => (
            <li key={p.slug} className="border border-line rounded-lg p-3.5 bg-bg flex items-center gap-3">
              {p.coverImage ? (
                <img src={p.coverImage} alt="" className="w-16 h-10 object-cover rounded border border-line shrink-0" />
              ) : (
                <div className="w-16 h-10 rounded border border-line bg-bg-raised shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-text truncate">{p.title || '(untitled)'}</p>
                <p className="text-[11px] font-mono text-text-dim flex flex-wrap gap-x-3">
                  <span className={p.published ? 'text-teal font-bold' : 'text-amber font-bold'}>{p.published ? 'PUBLISHED' : 'DRAFT'}</span>
                  <span>{formatDate(p.publishedAt)}</span>
                  <span>/blog/{p.slug}</span>
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {p.published && (
                  <a href={blogPath(p.slug)} target="_blank" rel="noopener noreferrer" title="View" className="text-text-dim hover:text-teal">
                    <ExternalLink size={15} />
                  </a>
                )}
                <button type="button" onClick={() => openPost(p)} title="Edit" className="text-text-dim hover:text-amber">
                  <Pencil size={15} />
                </button>
                <button type="button" onClick={() => remove(p)} title="Delete" className="text-red-400 hover:text-red-300">
                  <Trash2 size={15} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <section className="mt-10 border border-line rounded-lg p-4 bg-bg-raised">
        <h3 className="text-sm font-bold text-text mb-1">Auto rebuild (Google & WhatsApp preview ke liye)</h3>
        <p className="text-[11.5px] text-text-dim mb-3 leading-relaxed">
          Post publish karte hi /blog par dikh jaati hai. Lekin Google, WhatsApp aur Facebook ko title + banner tabhi milta hai jab site rebuild ho.
          Vercel → Project → Settings → Git → <b>Deploy Hooks</b> me ek hook (branch: main) banao aur uska URL yahan paste karo — phir har publish
          par rebuild apne aap hoga.
        </p>
        <div className="flex gap-2">
          <input
            type="url"
            value={hookDraft}
            onChange={(e) => setHookDraft(e.target.value)}
            placeholder="https://api.vercel.com/v1/integrations/deploy/..."
            className={inputClass}
          />
          <button type="button" onClick={saveHook} className="shrink-0 border border-line hover:border-teal text-text font-mono text-xs px-3 rounded-lg">
            Save
          </button>
        </div>
        {hookUrl && (
          <button type="button" onClick={rebuildNow} className="mt-3 inline-flex items-center gap-1.5 text-xs font-mono text-teal hover:underline">
            <RefreshCw size={13} /> Rebuild site now
          </button>
        )}
        {hookMsg && <p className="text-[11.5px] text-amber mt-2">{hookMsg}</p>}
      </section>
    </div>
  );
}
