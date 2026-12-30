// Shared metadata for the landing page and guides for the open-source package @vishwjeet/vue-scheduler
// (/vue-scheduler and /vue-scheduler/<guide>). The text lives here, in the
// code, so it is in the prerendered HTML that search engines read. Every
// option and API below is taken from the package's own docs
// (github.com/vishwjeet-45/vue-scheduler/tree/main/docs) — keep them in sync.

export const VS = {
  name: '@vishwjeet/vue-scheduler',
  npm: 'https://www.npmjs.com/package/@vishwjeet/vue-scheduler',
  github: 'https://github.com/vishwjeet-45/vue-scheduler',
  docs: 'https://github.com/vishwjeet-45/vue-scheduler/tree/main/docs',
  demo: '/demos/vue-scheduler/',
  blogPost: '/blog/i-built-a-zero-dependency-vue-3-scheduler-and-published-it-on-npm',
  project: '/projects/vue-scheduler',
  path: '/vue-scheduler',
};

export const LANDING_META = {
  title: 'Free Vue 3 Scheduler & Calendar Component (Open Source, MIT)',
  description:
    'Free, MIT-licensed Vue 3 scheduler and calendar: month, week, day, resource and timeline views, drag & drop, timezones, REST data. Zero dependencies.',
};

// Guides: /vue-scheduler/<slug>. Their Markdown text is in vueSchedulerGuides.js,
// loaded only by the page itself; this list is shared with seo.js and the prerender.
export const GUIDES = [
  {
    slug: 'drag-and-drop',
    nav: 'Drag & drop',
    title: 'Vue 3 Drag and Drop Calendar: Move, Resize & Create Events',
    description:
      'Drag and drop in a free Vue 3 calendar: move and resize events, drag-select to create, drop in external items, block overlaps and save each change.',
  },
  {
    slug: 'resource-timeline',
    nav: 'Resource timeline',
    title: 'Free Vue 3 Resource Timeline for Staff, Rooms & Vehicles',
    description:
      'A free, MIT-licensed Vue 3 resource timeline: one row per person, room or vehicle, with grouping, working hours and drag-to-reassign. No paid plugin.',
  },
  {
    slug: 'laravel-api',
    nav: 'Laravel API integration',
    title: 'Vue 3 Scheduler with a Laravel API: Sanctum & 422 Errors',
    description:
      'Load and save Vue 3 calendar events from a Laravel API: REST data provider, Sanctum or token auth, pagination, optimistic updates and 422 errors.',
  },
  {
    slug: 'timezones',
    nav: 'Timezones & DST',
    title: 'Timezones and Daylight Saving in a Vue 3 Calendar',
    description:
      'Timezones in a Vue 3 calendar: local, UTC or IANA zones like Australia/Sydney, floating vs absolute times and daylight saving, with no date library.',
  },
];

export const guidePath = (g) => `${VS.path}/${g.slug}`;
