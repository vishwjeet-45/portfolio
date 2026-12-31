import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { AlertTriangle, Bot, Check, KeyRound, Save, Send } from 'lucide-react';
import { adminDb } from '../adminDb';
import { auth } from '../../firebaseAuth';
import { TextField, TextAreaField, ToggleField, StringListField } from '../fields';

// Admin → Chatbot.
//  1. "AI model" card: provider, model and API keys, saved straight to
//     Firestore private/chatbot (admin-only, read by /api/chat). Keys are
//     never shown again and never reach the public site.
//  2. Widget texts below: part of the site content, saved with "Save changes".
const aiRef = () => doc(adminDb, 'private', 'chatbot');
const inputClass = 'w-full px-3 py-2 rounded-lg bg-bg border border-line text-text text-sm outline-none focus:border-teal';

const FREE_MODELS = 'openrouter/free\ngoogle/gemma-4-31b-it:free\nz-ai/glm-5.3:free';
const CLAUDE_MODELS = [
  ['claude-haiku-5-5', 'Claude Haiku 5.5 — cheapest (about $0.0005 per question)'],
  ['claude-sonnet-5-6', 'Claude Sonnet 5.6 — better answers (about $0.005 per question)'],
  ['claude-opus-5-6', 'Claude Opus 5.6 — best answers (about $0.01 per question, needs 30-day data retention)'],
];

const REASONS = {
  'no-key': 'No API key saved for this provider.',
  'bad-key': 'The API key was rejected. Check it and save again.',
  'no-credit': 'The account has no credit left.',
  limit: 'Rate limit reached (free models allow a limited number of questions per day).',
  'model-error': 'The model ID is wrong or the model is not available.',
  timeout: 'The model took too long to answer.',
  refusal: 'The model declined to answer.',
  'ai-off': 'AI is turned off. The bot answers from your site data only.',
  'empty-reply': 'The model sent an empty reply.',
  'not-configured': 'Server setup missing: FIREBASE_SERVICE_ACCOUNT env variable on Vercel.',
  unauthorized: 'Your login session expired. Log in again.',
};

function Row({ label, help, children }) {
  return (
    <div className="mb-4">
      <label className="block text-xs text-text-dim mb-1 font-mono">{label}</label>
      {children}
      {help && <p className="text-[11px] text-text-dim mt-1">{help}</p>}
    </div>
  );
}

function AiSettings() {
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState({ openrouter: false, anthropic: false });
  const [keys, setKeys] = useState({ openrouter: '', anthropic: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState('');
  const [question, setQuestion] = useState('Which companies has he worked at?');
  const [result, setResult] = useState(null);

  useEffect(() => {
    getDoc(aiRef())
      .then((snap) => {
        const d = snap.exists() ? snap.data() : {};
        setSaved({ openrouter: Boolean(d.openrouterKey), anthropic: Boolean(d.anthropicKey) });
        setForm({ provider: d.provider || 'openrouter', openrouterModels: d.openrouterModels || FREE_MODELS, anthropicModel: d.anthropicModel || 'claude-haiku-5-5' });
      })
      .catch(() => {
        setForm({ provider: 'openrouter', openrouterModels: FREE_MODELS, anthropicModel: 'claude-haiku-5-5' });
        setMsg({ type: 'error', text: 'Could not load the AI settings.' });
      });
  }, []);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function save() {
    setMsg({ type: '', text: '' });
    setBusy('save');
    try {
      const data = { ...form, openrouterModels: form.openrouterModels.trim(), anthropicModel: form.anthropicModel.trim(), updatedAt: new Date().toISOString() };
      if (keys.openrouter.trim()) data.openrouterKey = keys.openrouter.trim();
      if (keys.anthropic.trim()) data.anthropicKey = keys.anthropic.trim();
      await setDoc(aiRef(), data, { merge: true });
      setSaved((s) => ({ openrouter: s.openrouter || Boolean(data.openrouterKey), anthropic: s.anthropic || Boolean(data.anthropicKey) }));
      setKeys({ openrouter: '', anthropic: '' });
      setMsg({ type: 'ok', text: 'Saved. The live chatbot uses it within a minute. Send a test question to check.' });
    } catch {
      setMsg({ type: 'error', text: 'Save failed.' });
    } finally {
      setBusy('');
    }
  }

  async function removeKey(which) {
    setBusy('save');
    try {
      await setDoc(aiRef(), { [which === 'openrouter' ? 'openrouterKey' : 'anthropicKey']: '' }, { merge: true });
      setSaved((s) => ({ ...s, [which]: false }));
      setMsg({ type: 'ok', text: 'Key removed.' });
    } catch {
      setMsg({ type: 'error', text: 'Could not remove the key.' });
    } finally {
      setBusy('');
    }
  }

  async function test() {
    setResult(null);
    setBusy('test');
    try {
      const token = await auth.currentUser?.getIdToken();
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ test: true, question }),
      });
      const data = await res.json().catch(() => ({}));
      setResult(res.status === 401 ? { ok: false, reason: 'unauthorized' } : data);
    } catch {
      setResult({ ok: false, reason: 'network', detail: 'Could not reach /api/chat (it only runs on the live site, not in local dev).' });
    } finally {
      setBusy('');
    }
  }

  if (!form) return <p className="text-text-dim text-sm font-mono">Loading…</p>;
  const keyField = (which, label, placeholder, help) => (
    <Row label={label} help={help}>
      <div className="flex gap-2">
        <input
          type="password"
          autoComplete="off"
          value={keys[which]}
          onChange={(e) => setKeys((k) => ({ ...k, [which]: e.target.value }))}
          placeholder={saved[which] ? 'Saved ✓ — type a new key to replace it' : placeholder}
          className={inputClass}
        />
        {saved[which] && (
          <button type="button" onClick={() => removeKey(which)} className="shrink-0 px-3 rounded-lg border border-line text-xs text-text-dim hover:text-red-400 hover:border-red-400">
            Remove
          </button>
        )}
      </div>
    </Row>
  );

  return (
    <div className="mb-8 p-4 md:p-5 rounded-xl border border-line bg-bg-raised">
      <h3 className="flex items-center gap-2 font-bold text-text mb-1">
        <KeyRound size={16} className="text-amber" /> AI model
      </h3>
      <p className="text-xs text-text-dim mb-4">
        Saved separately with its own button. If the AI fails, runs out of free questions or is turned off, the chatbot still answers from your site data and shows WhatsApp, call and email buttons.
      </p>

      {msg.text && (
        <div className={`mb-4 flex items-start gap-2 text-sm ${msg.type === 'error' ? 'text-red-400' : 'text-teal'}`}>
          {msg.type === 'error' ? <AlertTriangle size={15} className="mt-0.5 shrink-0" /> : <Check size={15} className="mt-0.5 shrink-0" />} {msg.text}
        </div>
      )}

      <Row label="Provider">
        <select value={form.provider} onChange={set('provider')} className={inputClass}>
          <option value="openrouter">OpenRouter (free models, or any paid model there)</option>
          <option value="anthropic">Claude by Anthropic (paid)</option>
          <option value="off">No AI: answer from site data only</option>
        </select>
      </Row>

      {form.provider === 'openrouter' && (
        <>
          {keyField(
            'openrouter',
            'OpenRouter API key',
            'sk-or-v1-…',
            'openrouter.ai → Keys → Create key. Free models need no credit, but allow only a limited number of questions per day; free providers may use chats to train their models.'
          )}
          <Row
            label="Models (one per line, tried in order, max 3)"
            help='Default "openrouter/free" picks any free model that is up. For a paid model, put its OpenRouter ID first (for example anthropic/… or openai/…) and add credit on OpenRouter.'
          >
            <textarea value={form.openrouterModels} onChange={set('openrouterModels')} rows={3} className={`${inputClass} font-mono`} />
          </Row>
        </>
      )}

      {form.provider === 'anthropic' && (
        <>
          {keyField('anthropic', 'Anthropic API key', 'sk-ant-…', 'console.anthropic.com → API keys. Add credit and set a monthly spend limit there first.')}
          <Row label="Claude model" help="Opus and Sonnet automatically retry on a fallback model if they decline a question.">
            <select value={form.anthropicModel} onChange={set('anthropicModel')} className={inputClass}>
              {CLAUDE_MODELS.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
              {!CLAUDE_MODELS.some(([id]) => id === form.anthropicModel) && <option value={form.anthropicModel}>{form.anthropicModel}</option>}
            </select>
          </Row>
        </>
      )}

      <button type="button" onClick={save} disabled={busy === 'save'} className="btn-primary !py-2 !px-4 text-sm inline-flex items-center gap-2 disabled:opacity-60">
        <Save size={15} /> {busy === 'save' ? 'Saving…' : 'Save AI settings'}
      </button>

      <div className="mt-6 pt-5 border-t border-line">
        <Row label="Test question (uses the saved settings, works on the live site)">
          <div className="flex gap-2">
            <input value={question} onChange={(e) => setQuestion(e.target.value)} className={inputClass} />
            <button type="button" onClick={test} disabled={busy === 'test'} className="shrink-0 px-4 rounded-lg border border-teal text-teal text-sm font-bold inline-flex items-center gap-1.5 disabled:opacity-60">
              <Send size={14} /> {busy === 'test' ? 'Asking…' : 'Send'}
            </button>
          </div>
        </Row>
        {result && (
          <div className={`text-sm rounded-lg p-3 border ${result.ok ? 'border-teal/40 text-text-body' : 'border-red-400/40 text-red-300'}`}>
            {result.ok ? (
              <>
                <p className="text-[11px] font-mono text-teal mb-1">Answered by {result.model || 'the model'}</p>
                <p className="whitespace-pre-wrap">{result.reply}</p>
              </>
            ) : (
              <>
                <p className="font-bold">{REASONS[result.reason] || 'The AI did not answer.'}</p>
                {result.detail && <p className="text-[12px] mt-1 font-mono break-words opacity-80">{result.detail}</p>}
                <p className="text-[12px] mt-1 text-text-dim">Visitors still get answers from your site data.</p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ChatbotEditor({ value = {}, onChange }) {
  const set = (key) => (v) => onChange({ ...value, [key]: v });
  return (
    <div>
      <h2 className="text-lg font-bold text-text mb-1 flex items-center gap-2">
        <Bot size={18} className="text-amber" /> Chatbot
      </h2>
      <p className="text-xs text-text-dim mb-5">
        The assistant in the bottom-right corner of the site. It knows everything on the site (experience, projects, skills, education, contact). Visitors can type or speak, and hear the answers.
      </p>

      <AiSettings />

      <h3 className="font-bold text-text mb-1">Widget texts</h3>
      <p className="text-xs text-text-dim mb-4">These are saved with "Save changes" at the top.</p>
      <ToggleField label="Show the chatbot on the site" checked={value.enabled !== false} onChange={set('enabled')} />
      <TextField label="Button label (screen readers and tooltip)" value={value.launcherLabel} onChange={set('launcherLabel')} />
      <ToggleField label="Show the greeting bubble a few seconds after the page opens" checked={value.showTeaser !== false} onChange={set('showTeaser')} />
      <TextAreaField label="Greeting bubble text" value={value.teaser} onChange={set('teaser')} rows={2} />
      <TextField label="Greeting delay (seconds)" value={String(value.teaserDelay ?? 4)} onChange={(v) => set('teaserDelay')(Number(v.replace(/\D/g, '')) || 4)} />
      <ToggleField
        label="Open the chat window by itself (small size) instead of showing the bubble"
        checked={Boolean(value.autoOpen)}
        onChange={set('autoOpen')}
        helpText="Browsers don't allow sound before the visitor clicks, so the first answer is text. Voice starts once they use the mic or the speaker button."
      />
      <TextField label="Chat window title" value={value.title} onChange={set('title')} />
      <TextField label="Chat window subtitle" value={value.subtitle} onChange={set('subtitle')} />
      <TextAreaField label="Welcome message" value={value.welcome} onChange={set('welcome')} rows={3} />
      <StringListField label="Suggested questions" value={value.suggestions || []} onChange={set('suggestions')} placeholder="Which companies has he worked at?" />
      <ToggleField label="Read replies aloud by default" checked={Boolean(value.readAloud)} onChange={set('readAloud')} helpText="Visitors can switch it with the speaker button. Replies to voice questions are always read aloud." />
      <TextAreaField label="Note shown when the AI is not available" value={value.offlineNote} onChange={set('offlineNote')} rows={2} />
      <TextAreaField label="Reply when the bot doesn't know (WhatsApp / call / email buttons follow)" value={value.unknownAnswer} onChange={set('unknownAnswer')} rows={2} />
      <TextField label="Label above the contact buttons" value={value.contactPrompt} onChange={set('contactPrompt')} />
      <TextAreaField
        label="Extra facts for the chatbot (optional)"
        value={value.extraInfo}
        onChange={set('extraInfo')}
        rows={5}
        helpText="Anything not on the site that the bot may tell visitors, one fact per line, e.g. notice period or preferred work hours. This text is public."
      />
    </div>
  );
}
