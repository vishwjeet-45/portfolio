import { VS, LANDING_META, GUIDES, guidePath } from './vueScheduler';
// Shared SEO helpers — used by the client (useSeo) and by the build-time
// prerender script (scripts/prerender.mjs), so both emit the same metadata.

// vishwjeet.in permanently redirects to www.vishwjeet.in, so the www host is
// the canonical one (a canonical URL must never point at a redirect).
export const SITE_URL = 'https://www.vishwjeet.in';
export const SITE_NAME = 'Vishwjeet Kumar';
// Link-preview banner (WhatsApp, Facebook, LinkedIn…). Bump ?v= whenever the
// image changes — those apps cache previews by image URL.
export const OG_IMAGE = `${SITE_URL}/og-image.jpg?v=2`;

// Bundled hero cut-out photo (Admin → Hero → "Banner photo" overrides it).
// Phones get the 400/560 versions; the prerender preloads the same srcset.
export const HERO_PHOTO = {
  src: '/images/vishwjeet-kumar-full-stack-developer-banner-720.webp',
  srcSet: [400, 560, 720].map((w) => `/images/vishwjeet-kumar-full-stack-developer-banner-${w}.webp ${w}w`).join(', '),
  width: 720,
  height: 995,
};
// Matches the photo box in Hero.jsx: w-[280px] sm:w-[360px] lg:w-[440px]
export const HERO_SIZES = '(min-width: 1024px) 440px, (min-width: 640px) 360px, 280px';

// The one job title used across the site, SEO and share texts.
export const ROLE = 'Full Stack Laravel & Vue.js Developer';

export const HOME_TITLE = `Vishwjeet Kumar | ${ROLE}`;
export const HOME_DESCRIPTION =
  'Vishwjeet Kumar – Full Stack Laravel & Vue.js Developer with 3.5+ years building SaaS platforms, REST APIs and React Native apps. Projects & contact.';

export function slugify(text) {
  return (text || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Project URLs use a readable slug (/projects/support-on-wheels-...) built
// from the project name — only the part before " — " to keep URLs short.
// Project tag shown above a card, e.g. "03 / Recruitment". The number is the
// project's position among the visible projects, so hiding one never leaves
// gaps; any number typed into the tag in the admin is ignored.
export const projectCategory = (tag) => String(tag || '').replace(/^\s*\d+\s*\/\s*/, '').trim();
export function projectTag(tag, position) {
  const category = projectCategory(tag);
  if (!position) return category;
  const num = String(position).padStart(2, '0');
  return category ? `${num} / ${category}` : num;
}

export function projectSlug(project) {
  return slugify((project?.name || '').split(' — ')[0]) || 'project';
}

export function projectPath(project) {
  return `/projects/${projectSlug(project)}`;
}

function truncate(text, max) {
  const t = (text || '').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  return t.slice(0, t.lastIndexOf(' ', max - 1)) + '…';
}

// Google shows ~60 characters of a title; longer ones get cut mid-word.
const TITLE_MAX = 60;
const SUFFIX = ` | ${SITE_NAME}`;
function pageTitle(main, extra = '') {
  if (extra && `${main}${extra}${SUFFIX}`.length <= TITLE_MAX) return `${main}${extra}${SUFFIX}`;
  if (`${main}${SUFFIX}`.length <= TITLE_MAX) return `${main}${SUFFIX}`;
  return main;
}

export function projectMeta(project) {
  const shortName = (project.name || '').split(' — ')[0];
  return {
    title: pageTitle(shortName, ' – Case Study'),
    description: truncate(`${project.desc || ''} Built with ${project.tech || 'Laravel'}.`, 158),
    path: projectPath(project),
    image: ogImage(project.screenshots?.[0]),
  };
}

// A project's first screenshot as a 1200x630 JPEG banner (Cloudinary crops
// it); falls back to the site banner.
export function ogImage(url, gravity = 'north') {
  // Images bundled with the site (public/…): usable as-is when they're JPG/PNG.
  if (/^\/[^/].*\.(jpe?g|png)$/i.test(url || '')) return `${SITE_URL}${url}`;
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) return OG_IMAGE;
  return url.replace('/image/upload/', `/image/upload/c_fill,g_${gravity},w_1200,h_630,f_jpg,q_80/`);
}

export const homeMeta = () => ({ title: HOME_TITLE, description: HOME_DESCRIPTION, path: '/', image: OG_IMAGE });

// Cloudinary delivers WebP/AVIF at the requested width when the URL carries
// f_auto,q_auto,w_<n> — much smaller than the original uploads.
export function optimizedImage(url, width) {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) return url;
  return url.replace('/image/upload/', `/image/upload/f_auto,q_auto,w_${width}/`);
}

export const PROFILE_LINKS = [
  'https://linkedin.com/in/vishwjeet45',
  'https://github.com/vishwjeet-45',
  'https://packagist.org/packages/ddt/jobbot',
  'https://www.fiverr.com/vishwjeettech',
];

// JSON-LD for the home page: Person + WebSite + ProfilePage. Only facts that
// are on the site itself — no ratings, reviews or invented credentials.
export function homeJsonLd(content) {
  const hero = content.hero || {};
  // Profiles that identify the same person (Google / AI assistants use these
  // to connect the site with LinkedIn, GitHub, Packagist and Fiverr), plus any
  // matching links added later in Admin → Footer.
  const socials = [
    ...PROFILE_LINKS,
    ...(content.footer?.socials || []).map((s) => s.href).filter((h) => /^https:\/\/(www\.)?(github\.com|linkedin\.com|packagist\.org|fiverr\.com)\//.test(h || '')),
  ];
  const person = {
    '@type': 'Person',
    '@id': `${SITE_URL}/#person`,
    name: 'Vishwjeet Kumar',
    url: `${SITE_URL}/`,
    image: `${SITE_URL}/images/vishwjeet-kumar-about.webp`,
    jobTitle: ROLE,
    description: content.summary?.text,
    email: hero.email ? `mailto:${hero.email}` : undefined,
    address: { '@type': 'PostalAddress', addressLocality: 'Aurangabad', addressRegion: 'Bihar', addressCountry: 'IN' },
    worksFor: { '@type': 'Organization', name: 'DDT Software & Ecommerce Pvt Ltd' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Suresh Gyan Vihar University' },
    knowsAbout: ['Laravel', 'PHP', 'Vue.js', 'React Native', 'MySQL', 'PostgreSQL', 'Microsoft SQL Server', 'Redis', 'REST APIs', 'Multi-tenant SaaS', 'AWS'],
    sameAs: [...new Set(socials)],
  };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      person,
      { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: SITE_NAME, inLanguage: 'en', publisher: { '@id': `${SITE_URL}/#person` } },
      {
        '@type': 'ProfilePage',
        '@id': `${SITE_URL}/#profile`,
        url: `${SITE_URL}/`,
        name: HOME_TITLE,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        mainEntity: { '@id': `${SITE_URL}/#person` },
      },
    ],
  };
}

export function projectJsonLd(project) {
  const meta = projectMeta(project);
  const name = (project.name || '').split(' — ')[0];
  const url = `${SITE_URL}${meta.path}`;
  const keywords = String(project.tech || '')
    .split(/[·,|]/)
    .map((t) => t.trim())
    .filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CreativeWork',
        '@id': `${url}#project`,
        name,
        headline: project.name || name,
        description: project.desc || undefined,
        url,
        mainEntityOfPage: url,
        image: project.screenshots?.[0] ? meta.image : undefined,
        keywords: keywords.length ? keywords.join(', ') : undefined,
        inLanguage: 'en',
        author: { '@type': 'Person', '@id': `${SITE_URL}/#person`, name: SITE_NAME, url: `${SITE_URL}/` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Projects', item: `${SITE_URL}/#projects` },
          { '@type': 'ListItem', position: 3, name, item: url },
        ],
      },
    ],
  };
}

// ---- Blog ----

export const BLOG_TITLE = 'Blog — Vishwjeet Kumar | Laravel, Vue.js & Full Stack Development';
export const BLOG_DESCRIPTION =
  'Articles by Vishwjeet Kumar on Laravel, PHP, Vue.js, React Native, REST APIs, SaaS architecture and lessons from real full stack projects.';

export const blogPath = (slug) => `/blog/${slug}`;

export const blogListMeta = () => ({ title: BLOG_TITLE, description: BLOG_DESCRIPTION, path: '/blog', image: OG_IMAGE });

// /review — testimonial form for clients (noindex, not in the menu or sitemap).
export const reviewMeta = () => ({
  title: 'Share your experience | Vishwjeet Kumar',
  description: 'Worked with me? Leave a short review of the project — it appears on my portfolio after approval.',
  path: '/review',
  image: OG_IMAGE,
  noindex: true,
});

export function blogPostMeta(post) {
  return {
    title: pageTitle(post.title),
    description: truncate(post.excerpt || post.content || post.title, 158),
    path: blogPath(post.slug),
    image: ogImage(post.coverImage, 'auto'),
  };
}

const author = { '@type': 'Person', '@id': `${SITE_URL}/#person`, name: 'Vishwjeet Kumar', url: `${SITE_URL}/` };

export function blogListJsonLd(posts) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': `${SITE_URL}/blog#blog`,
        url: `${SITE_URL}/blog`,
        name: 'Vishwjeet Kumar — Blog',
        description: BLOG_DESCRIPTION,
        inLanguage: 'en',
        author,
        blogPost: posts.map((p) => ({
          '@type': 'BlogPosting',
          headline: p.title,
          url: `${SITE_URL}${blogPath(p.slug)}`,
          datePublished: p.publishedAt || undefined,
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
        ],
      },
    ],
  };
}

export function blogPostJsonLd(post) {
  const meta = blogPostMeta(post);
  const url = `${SITE_URL}${meta.path}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        headline: post.title,
        description: meta.description,
        image: meta.image,
        url,
        mainEntityOfPage: url,
        datePublished: post.publishedAt || undefined,
        dateModified: post.updatedAt || post.publishedAt || undefined,
        keywords: (post.tags || []).join(', ') || undefined,
        inLanguage: 'en',
        author,
        publisher: author,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
          { '@type': 'ListItem', position: 3, name: post.title, item: url },
        ],
      },
    ],
  };
}

// ---- /vue-scheduler (open-source package landing page and guides) ----
// JSON-LD for these pages is in vueSchedulerContent.js (page-only chunk).
export const ogAuthor = author;
const VS_IMAGE = `${SITE_URL}/images/vue-scheduler/cover.jpg`;

export const vueSchedulerMeta = () => ({ ...LANDING_META, path: VS.path, image: VS_IMAGE });

export const vueSchedulerGuideMeta = (g) => ({
  title: `${g.title} | Vue Scheduler`,
  description: g.description,
  path: guidePath(g),
  image: VS_IMAGE,
});

export const vueSchedulerPaths = () => [VS.path, ...GUIDES.map(guidePath)];
