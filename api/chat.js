// POST /api/chat — the portfolio chatbot (src/components/ChatWidget.jsx).
//
// Body: { messages: [{ role: 'user' | 'assistant', content: '...' }] }
//
// Answers with an AI model chosen in Admin → Chatbot (Firestore
// private/chatbot, admin-only):
//   - provider "openrouter": OpenRouter, free models by default
//     ("openrouter/free" picks any free model that is up)
//   - provider "anthropic": Claude through the Anthropic API (paid)
//   - provider "off": no AI, the widget answers from the site data
// API keys come from that document or the Vercel env variables
// OPENROUTER_API_KEY / ANTHROPIC_API_KEY. They never reach the browser.
//
// Success: 200 text/plain, the reply streamed as it is written.
// No AI available (no key, limit reached, model down, timeout): 200 JSON
// { fallback: true, reason } — the widget then answers from the site data
// itself (src/chatbot/knowledge.js → localAnswer) and shows WhatsApp / call.
//
// Admin test (Admin → Chatbot → "Send test question"): { test: true,
// question } with the admin's Firebase ID token → JSON { ok, model, reply,
// reason, detail } with the provider's error message, no rate limit.
import { buildFacts, systemPrompt } from '../src/chatbot/knowledge.js';
import { verifyAdmin } from './_lib/adminAuth.js';

const LIMIT = { max: 30, windowMs: 60 * 60 * 1000 }; // questions per IP per hour
const MAX_QUESTION = 600;
const MAX_HISTORY = 10;
const FIRST_TOKEN_MS = 25000;
const TOTAL_MS = 55000;
const DEFAULT_FREE_MODELS = ['openrouter/free', 'google/gemma-4-31b-it:free', 'z-ai/glm-5.3:free'];
const DEFAULT_CLAUDE_MODEL = 'claude-haiku-5-5';
const OPENROUTER_URL = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1';

const hits = new Map(); // ip → timestamps (per warm instance)
function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < LIMIT.windowMs);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > LIMIT.max;
}

// Settings + site content, cached for a minute per warm instance.
let cache = { at: 0, data: null };
async function loadSettings(lib) {
  if (cache.data && Date.now() - cache.at < 60000) return cache.data;
  const db = lib.db();
  const [priv, site] = await Promise.all([db.doc('private/chatbot').get(), db.doc('site/content').get()]);
  const data = { settings: priv.exists ? priv.data() : {}, content: site.exists ? site.data() : {} };
  cache = { at: Date.now(), data };
  return data;
}

class ChatError extends Error {
  constructor(reason, detail) {
    super(detail || reason);
    this.reason = reason;
    this.detail = detail || '';
  }
}

function reasonForStatus(status) {
  if (status === 401 || status === 403) return 'bad-key';
  if (status === 402) return 'no-credit';
  if (status === 429) return 'limit';
  if (status === 404 || status === 400) return 'model-error';
  return 'provider-error';
}

// Removes <think>…</think> blocks some free reasoning models put in the text.
function thinkFilter() {
  let raw = '';
  let sent = 0;
  return (chunk) => {
    raw += chunk;
    let clean = raw.replace(/<think>[\s\S]*?(<\/think>\s*|$)/g, '');
    // Hold back a half-received "<think" tag.
    const lt = clean.lastIndexOf('<');
    if (lt !== -1 && '<think>'.startsWith(clean.slice(lt))) clean = clean.slice(0, lt);
    const out = clean.slice(sent);
    sent = Math.max(sent, clean.length);
    return out;
  };
}

async function* openRouter({ key, models, system, messages, signal }) {
  const body = {
    messages: [{ role: 'system', content: system }, ...messages],
    stream: true,
    max_tokens: 700,
    temperature: 0.3,
    reasoning: { exclude: true },
  };
  if (models.length > 1) body.models = models.slice(0, 3);
  else body.model = models[0];

  const res = await fetch(`${OPENROUTER_URL}/chat/completions`, {
    method: 'POST',
    signal,
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://www.vishwjeet.in',
      'X-Title': 'Portfolio chatbot',
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    let detail = text.slice(0, 300);
    try {
      detail = JSON.parse(text).error?.message || detail;
    } catch {
      // keep raw text
    }
    throw new ChatError(reasonForStatus(res.status), `${res.status} ${detail}`);
  }

  const decoder = new TextDecoder();
  const filter = thinkFilter();
  let buffer = '';
  for await (const part of res.body) {
    buffer += decoder.decode(part, { stream: true });
    let nl;
    while ((nl = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (!line.startsWith('data:')) continue; // ": OPENROUTER PROCESSING" keep-alives
      const data = line.slice(5).trim();
      if (data === '[DONE]') return;
      let json;
      try {
        json = JSON.parse(data);
      } catch {
        continue;
      }
      if (json.error) throw new ChatError(reasonForStatus(Number(json.error.code) || 500), json.error.message);
      if (json.model) yield { model: json.model };
      const text = json.choices?.[0]?.delta?.content;
      if (text) {
        const out = filter(text);
        if (out) yield { text: out };
      }
    }
  }
}

async function* anthropic({ key, model, system, messages, signal }) {
  const { default: Anthropic } = await import('@anthropic-ai/sdk');
  const client = new Anthropic({ apiKey: key, maxRetries: 1 });
  const params = {
    model,
    max_tokens: 1500,
    // The knowledge is the same for every visitor: cache it.
    system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
    messages,
  };
  // Claude 5 models: short chat answers don't need deep thinking.
  if (/^claude-(opus|sonnet|haiku|fable)-5/.test(model)) params.output_config = { effort: 'low' };
  // Opus / Sonnet / Fable 5.x: if a safety classifier declines, the API
  // retries on a fallback model inside the same call.
  const withFallback = /^claude-(opus-5|sonnet-5-[56]|fable-5)/.test(model);
  const stream = withFallback
    ? client.beta.messages.stream({ ...params, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' }, { signal })
    : client.messages.stream(params, { signal });

  yield { model };
  try {
    for await (const ev of stream) {
      if (ev.type === 'content_block_delta' && ev.delta.type === 'text_delta') yield { text: ev.delta.text };
      if (ev.type === 'message_delta' && ev.delta?.stop_reason === 'refusal') throw new ChatError('refusal', 'The model declined to answer.');
    }
  } catch (err) {
    if (err instanceof ChatError) throw err;
    if (err?.name === 'AbortError') throw err;
    throw new ChatError(reasonForStatus(err?.status || 500), err?.message);
  }
}

function pickProvider(settings) {
  const provider = settings.provider || 'openrouter';
  if (provider === 'off') throw new ChatError('ai-off');
  if (provider === 'anthropic') {
    const key = settings.anthropicKey || process.env.ANTHROPIC_API_KEY;
    if (!key) throw new ChatError('no-key', 'No Anthropic API key saved.');
    const model = String(settings.anthropicModel || DEFAULT_CLAUDE_MODEL).trim();
    return { name: 'anthropic', run: (o) => anthropic({ ...o, key, model }) };
  }
  const key = settings.openrouterKey || process.env.OPENROUTER_API_KEY;
  if (!key) throw new ChatError('no-key', 'No OpenRouter API key saved.');
  const models = String(settings.openrouterModels || '')
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
  return { name: 'openrouter', run: (o) => openRouter({ ...o, key, models: models.length ? models : DEFAULT_FREE_MODELS }) };
}

function cleanMessages(list) {
  const msgs = (Array.isArray(list) ? list : [])
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-MAX_HISTORY)
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, m.role === 'user' ? MAX_QUESTION : 2000) }));
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  // Merge back-to-back turns of the same role (both providers want alternation).
  const out = [];
  for (const m of msgs) {
    if (out.length && out[out.length - 1].role === m.role) out[out.length - 1].content += `\n${m.content}`;
    else out.push({ ...m });
  }
  return out;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method-not-allowed' });
  }
  let body = req.body || {};
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }

  const fallback = (reason, detail) => res.status(200).json({ fallback: true, reason, ...(body.test ? { detail } : {}) });

  let lib;
  try {
    lib = await import('./_lib/firebaseAdmin.js');
  } catch (err) {
    console.error('chat: library load failed', err);
    return fallback('server-error');
  }
  if (!lib.isConfigured()) return fallback('not-configured');

  const isTest = body.test === true;
  if (isTest && !(await verifyAdmin(req, lib.auth))) return res.status(401).json({ ok: false, error: 'unauthorized' });

  const messages = isTest ? [{ role: 'user', content: String(body.question || 'Which companies has he worked at?').slice(0, MAX_QUESTION) }] : cleanMessages(body.messages);
  if (!messages.length || messages[messages.length - 1].role !== 'user') return res.status(400).json({ ok: false, error: 'no-question' });

  if (!isTest) {
    const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
    if (rateLimited(ip)) return fallback('rate-limited');
  }

  let settings, content;
  try {
    ({ settings, content } = await loadSettings(lib));
  } catch (err) {
    console.error('chat: settings load failed', err.message);
    return fallback('server-error');
  }
  if (content.chatbot?.enabled === false) return fallback('ai-off');

  let provider;
  try {
    provider = pickProvider(settings);
  } catch (err) {
    return isTest ? res.status(200).json({ ok: false, reason: err.reason, detail: err.detail }) : fallback(err.reason);
  }

  const system = systemPrompt(buildFacts(content, new Date()));
  const controller = new AbortController();
  const firstTimer = setTimeout(() => controller.abort(), FIRST_TOKEN_MS);
  const totalTimer = setTimeout(() => controller.abort(), TOTAL_MS);
  req.on?.('close', () => {
    if (!res.writableEnded) controller.abort();
  });

  let started = false;
  let model = '';
  let reply = '';
  try {
    for await (const ev of provider.run({ system, messages, signal: controller.signal })) {
      if (ev.model) model = ev.model;
      if (!ev.text) continue;
      reply += ev.text;
      if (isTest) continue;
      if (!started) {
        clearTimeout(firstTimer);
        started = true;
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader('X-Accel-Buffering', 'no');
        res.setHeader('X-Chat-Model', model || provider.name);
        res.flushHeaders?.();
      }
      res.write(ev.text);
    }
    clearTimeout(firstTimer);
    clearTimeout(totalTimer);
    if (isTest) return res.status(200).json({ ok: Boolean(reply.trim()), model, reply, reason: reply.trim() ? '' : 'empty-reply' });
    if (!started) return fallback('empty-reply');
    return res.end();
  } catch (err) {
    clearTimeout(firstTimer);
    clearTimeout(totalTimer);
    const reason = err instanceof ChatError ? err.reason : err?.name === 'AbortError' ? 'timeout' : 'provider-error';
    const detail = err?.detail || err?.message || '';
    console.error(`chat: ${provider.name} failed (${reason})`, detail.slice(0, 300));
    if (isTest) return res.status(200).json({ ok: false, model, reply, reason, detail });
    if (!started) return fallback(reason);
    return res.end(); // part of the reply already went out; the widget keeps it
  }
}
