// Runs after `vite build`: renders the home page, every project page and the
// 404 page to static HTML, and writes robots.txt + sitemap.xml.
//
// Content comes from Firestore (public read) at build time, so the static
// HTML matches the live site; on failure it falls back to defaultContent.
// Pages still load the latest Firestore content in the browser — a redeploy
// only refreshes what crawlers see without JavaScript.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadEnv } from 'vite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const env = { ...loadEnv('production', root, ''), ...process.env };

const { render, resolveContent, seo } = await import(pathToFileURL(path.join(root, 'dist-ssr/entry-server.js')).href);

// Firestore REST value → plain JS
function fromFirestore(v) {
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, fromFirestore(x)]));
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(fromFirestore);
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) return v.timestampValue;
  return v.stringValue ?? null;
}

async function loadSavedContent() {
  const projectId = env.VITE_FIREBASE_PROJECT_ID;
  if (!projectId) return null;
  try {
    const res = await fetch(`https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/site/content`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const doc = await res.json();
    return fromFirestore({ mapValue: { fields: doc.fields || {} } });
  } catch (err) {
    console.warn(`[prerender] Firestore content unavailable (${err.message}) — using defaults.`);
    return null;
  }
}

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsonForHtml = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

function headFor({ title, description, path: pagePath, image, noindex, ogType = 'website', jsonLd, preload }) {
  const url = `${seo.SITE_URL}${pagePath}`;
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}" />`,
    noindex ? '' : `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="${ogType}" />`,
    `<meta property="og:site_name" content="${esc(seo.SITE_NAME)}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:image:secure_url" content="${esc(image)}" />`,
    '<meta property="og:image:type" content="image/jpeg" />',
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${esc(title)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    preload || '',
    jsonLd ? `<script type="application/ld+json">${jsonForHtml(jsonLd)}</script>` : '',
  ]
    .filter(Boolean)
    .join('\n    ');
}

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
// Untouched SPA shell — the fallback for admin and for projects added after
// the last deploy (see vercel.json rewrites).
fs.writeFileSync(path.join(dist, 'spa.html'), template.replace('<!--app-html-->', '').replace('<!--initial-content-->', ''));

function page(url, content, head) {
  const html = render(url, content);
  return template
    .replace(/<!-- seo:start[\s\S]*?<!-- seo:end -->/, head)
    .replace('<!--app-html-->', html)
    .replace('<!--initial-content-->', `<script>window.__INITIAL_CONTENT__=${jsonForHtml(content)}</script>`);
}

function write(file, html) {
  const out = path.join(dist, file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
}

const content = resolveContent(await loadSavedContent());
const items = content.projects.items || [];

// Hero photo preload (LCP) — matches the srcset rendered by Hero.jsx.
const heroPreload = content.hero.photoUrl
  ? `<link rel="preload" as="image" href="${esc(seo.optimizedImage(content.hero.photoUrl, 640))}" fetchpriority="high" />`
  : '<link rel="preload" as="image" href="/images/vishwjeet-kumar-full-stack-developer-banner-720.webp" imagesrcset="/images/vishwjeet-kumar-full-stack-developer-banner-480.webp 480w, /images/vishwjeet-kumar-full-stack-developer-banner-720.webp 720w" imagesizes="(min-width: 1024px) 420px, (min-width: 640px) 360px, 280px" fetchpriority="high" />';

write('index.html', page('/', content, headFor({ ...seo.homeMeta(), ogType: 'profile', jsonLd: seo.homeJsonLd(content), preload: heroPreload })));

const seen = new Set();
for (const project of items) {
  const meta = seo.projectMeta(project);
  if (seen.has(meta.path)) continue;
  seen.add(meta.path);
  // /projects/<slug>.html is served at /projects/<slug> (cleanUrls in vercel.json)
  write(`${meta.path.slice(1)}.html`, page(meta.path, content, headFor({ ...meta, ogType: 'article', jsonLd: seo.projectJsonLd(project) })));
}

write(
  '404.html',
  page('/404', content, headFor({ title: 'Page not found | Vishwjeet Kumar', description: 'This page does not exist.', path: '/404', image: seo.OG_IMAGE, noindex: true }))
);

const today = new Date().toISOString().slice(0, 10);
const urls = ['/', ...seen];
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url>\n    <loc>${seo.SITE_URL}${u}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u === '/' ? 'monthly' : 'yearly'}</changefreq>\n    <priority>${u === '/' ? '1.0' : '0.7'}</priority>\n  </url>`)
    .join('\n')}\n</urlset>\n`
);
write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${seo.SITE_URL}/sitemap.xml\n`);

fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true });
console.log(`[prerender] ${urls.length} pages + 404, sitemap.xml, robots.txt (${content === null ? 'defaults' : 'live content'})`);
