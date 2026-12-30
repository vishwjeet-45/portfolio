// Runs after `vite build`: renders the home page, every visible project page,
// the blog list, every published blog post and the 404 page to static HTML,
// and writes robots.txt + sitemap.xml.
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

const { render, resolveContent, seo, fetchPostSummaries, fetchPost, fetchApprovedTestimonials, withTestimonials, vueSchedulerJsonLd, vueSchedulerGuideJsonLd, vueSchedulerGuides } = await import(pathToFileURL(path.join(root, 'dist-ssr/entry-server.js')).href);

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

// Preload the self-hosted latin Manrope font (bundled by Vite with a hashed
// name) so text renders in the right font without waiting for the CSS.
const fontFile = fs.readdirSync(path.join(dist, 'assets')).find((f) => /^manrope-latin-wght-normal.*\.woff2$/.test(f));
const fontPreload = fontFile ? `<link rel="preload" href="/assets/${fontFile}" as="font" type="font/woff2" crossorigin />` : '';
if (!fontFile) console.warn('[prerender] Manrope font file not found — no font preload.');
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8').replace('<!--font-preload-->', fontPreload);
// Untouched SPA shell — the fallback for admin and for projects added after
// the last deploy (see vercel.json rewrites).
fs.writeFileSync(path.join(dist, 'spa.html'), template.replace('<!--app-html-->', '').replace('<!--initial-content-->', ''));

async function page(url, content, head, blog) {
  // React 19 adds its own preload for the high-priority hero image at the
  // start of the markup; the <head> already preloads it, so drop the duplicate.
  const html = (await render(url, content, blog)).replace(/^(?:<link rel="preload"[^>]*\/>)+/, '');
  const initialBlog = blog ? `<script>window.__INITIAL_BLOG__=${jsonForHtml(blog)}</script>` : '';
  return template
    .replace(/<!-- seo:start[\s\S]*?<!-- seo:end -->/, head)
    .replace('<!--app-html-->', html)
    .replace('<!--initial-content-->', `<script>window.__INITIAL_CONTENT__=${jsonForHtml(content)}</script>${initialBlog}`);
}

function write(file, html) {
  const out = path.join(dist, file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
}

// Approved testimonials (their own collection) replace the old list in site/content.
let testimonials = [];
try {
  testimonials = await fetchApprovedTestimonials(env.VITE_FIREBASE_PROJECT_ID);
} catch (err) {
  console.warn(`[prerender] Testimonials unavailable (${err.message}) — section renders without them.`);
}
const content = withTestimonials(resolveContent(await loadSavedContent()), testimonials);
// Projects switched off in the admin get no page and no sitemap entry.
const items = (content.projects.items || []).filter((p) => !p.hidden);

// Hero photo preload (LCP) — matches the srcset rendered by Hero.jsx.
const heroPreload = content.hero.photoUrl
  ? content.hero.photoUrl.includes('res.cloudinary.com')
    ? `<link rel="preload" as="image" href="${esc(seo.optimizedImage(content.hero.photoUrl, 720))}" imagesrcset="${esc([400, 560, 720].map((w) => `${seo.optimizedImage(content.hero.photoUrl, w)} ${w}w`).join(', '))}" imagesizes="${seo.HERO_SIZES}" fetchpriority="high" />`
    : `<link rel="preload" as="image" href="${esc(content.hero.photoUrl)}" fetchpriority="high" />`
  : `<link rel="preload" as="image" href="${seo.HERO_PHOTO.src}" imagesrcset="${seo.HERO_PHOTO.srcSet}" imagesizes="${seo.HERO_SIZES}" fetchpriority="high" />`;

write('index.html', await page('/', content, headFor({ ...seo.homeMeta(), ogType: 'profile', jsonLd: seo.homeJsonLd(content), preload: heroPreload })));

const seen = new Set();
for (const project of items) {
  const meta = seo.projectMeta(project);
  if (seen.has(meta.path)) continue;
  seen.add(meta.path);
  // /projects/<slug>.html is served at /projects/<slug> (cleanUrls in vercel.json)
  write(`${meta.path.slice(1)}.html`, await page(meta.path, content, headFor({ ...meta, ogType: 'article', jsonLd: seo.projectJsonLd(project) })));
}

// ---- Blog ----
let posts = [];
try {
  posts = await fetchPostSummaries(env.VITE_FIREBASE_PROJECT_ID);
} catch (err) {
  console.warn(`[prerender] Blog posts unavailable (${err.message}) — /blog renders without posts.`);
}
write('blog.html', await page('/blog', content, headFor({ ...seo.blogListMeta(), jsonLd: seo.blogListJsonLd(posts) }), { posts }));

const postPages = [];
for (const summary of posts) {
  try {
    const post = await fetchPost(summary.slug, env.VITE_FIREBASE_PROJECT_ID);
    if (!post) continue;
    const meta = seo.blogPostMeta(post);
    // /blog/<slug>.html is served at /blog/<slug> (cleanUrls in vercel.json)
    write(`${meta.path.slice(1)}.html`, await page(meta.path, content, headFor({ ...meta, ogType: 'article', jsonLd: seo.blogPostJsonLd(post) }), { post }));
    postPages.push({ path: meta.path, lastmod: (post.updatedAt || post.publishedAt || '').slice(0, 10) });
  } catch (err) {
    console.warn(`[prerender] Blog post "${summary.slug}" skipped (${err.message}).`);
  }
}

// /vue-scheduler — open-source package landing page and its guides.
const vsPages = [
  { path: '/vue-scheduler', meta: seo.vueSchedulerMeta(), jsonLd: vueSchedulerJsonLd() },
  ...vueSchedulerGuides.map((g) => ({ path: `/vue-scheduler/${g.slug}`, meta: seo.vueSchedulerGuideMeta(g), jsonLd: vueSchedulerGuideJsonLd(g) })),
];
for (const vp of vsPages) {
  write(`${vp.path.slice(1)}.html`, await page(vp.path, content, headFor({ ...vp.meta, ogType: vp.path === '/vue-scheduler' ? 'website' : 'article', jsonLd: vp.jsonLd })));
}

// /review — the testimonial form shared with clients. Not linked in the menu,
// kept out of the sitemap and search results.
write('review.html', await page('/review', content, headFor({ ...seo.reviewMeta(), noindex: true })));

write(
  '404.html',
  await page('/404', content, headFor({ title: 'Page not found | Vishwjeet Kumar', description: 'This page does not exist.', path: '/404', image: seo.OG_IMAGE, noindex: true }))
);

const today = new Date().toISOString().slice(0, 10);
const entries = [
  { path: '/', changefreq: 'monthly', priority: '1.0' },
  ...[...seen].map((p) => ({ path: p, changefreq: 'yearly', priority: '0.7' })),
  { path: '/blog', changefreq: 'weekly', priority: '0.8', lastmod: postPages[0]?.lastmod },
  ...postPages.map((p) => ({ ...p, changefreq: 'monthly', priority: '0.7' })),
  ...vsPages.map((vp, i) => ({ path: vp.path, changefreq: 'monthly', priority: i ? '0.7' : '0.9' })),
  // The interactive demo is a static Vite app in public/demos (not prerendered here).
  { path: '/demos/vue-scheduler/', changefreq: 'monthly', priority: '0.6' },
];
const urls = entries.map((e) => e.path);
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries
    .map((e) => `  <url>\n    <loc>${seo.SITE_URL}${e.path}</loc>\n    <lastmod>${e.lastmod || today}</lastmod>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`)
    .join('\n')}\n</urlset>\n`
);
write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${seo.SITE_URL}/sitemap.xml\n`);

// llms.txt (llmstxt.org) — a plain-Markdown summary for AI assistants and
// their crawlers, built from the same content as the pages above.
const line = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const llms = [
  `# ${seo.SITE_NAME}`,
  '',
  `> ${line(content.summary?.text || seo.HOME_DESCRIPTION)}`,
  '',
  `${seo.SITE_NAME} is a ${seo.ROLE} (PHP, React, React Native) based in India and available for Laravel and full stack development work.`,
  content.hero?.email ? `Contact: ${content.hero.email} · ${seo.SITE_URL}/#contact` : `Contact: ${seo.SITE_URL}/#contact`,
  '',
  '## Skills',
  '',
  ...(content.skills?.groups || content.skills?.items || [])
    .filter((g) => g?.title && Array.isArray(g.items))
    .map((g) => `- ${line(g.title)}: ${g.items.map(line).join(', ')}`),
  '',
  '## Services',
  '',
  ...(content.services?.items || []).filter((s) => s?.title).map((s) => `- ${line(s.title)}: ${line(s.desc)}`),
  '',
  '## Projects',
  '',
  ...items.map((p) => `- [${line((p.name || '').split(' — ')[0])}](${seo.SITE_URL}${seo.projectPath(p)}): ${line(p.desc)}${p.tech ? ` (${line(p.tech)})` : ''}`),
  '',
  '## Pages',
  '',
  `- [Home](${seo.SITE_URL}/): profile, skills, experience, projects and contact`,
  `- [Blog](${seo.SITE_URL}/blog): ${seo.BLOG_DESCRIPTION}`,
  ...posts.map((p) => `- [${line(p.title)}](${seo.SITE_URL}${seo.blogPath(p.slug)})${p.excerpt ? `: ${line(p.excerpt)}` : ''}`),
  `- [Resume (PDF)](${seo.SITE_URL}/resume.pdf)`,
  '',
  '## Open source: Vue Scheduler',
  '',
  ...vsPages.map((vp) => `- [${line(vp.meta.title)}](${seo.SITE_URL}${vp.path}): ${line(vp.meta.description)}`),
  `- [Live demo](${seo.SITE_URL}/demos/vue-scheduler/)`,
  '',
].join('\n');
write('llms.txt', llms);

fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true });
console.log(`[prerender] ${urls.length} pages (${postPages.length} blog posts) + 404, sitemap.xml, robots.txt, llms.txt`);
