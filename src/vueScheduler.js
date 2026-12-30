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
    'Free, MIT-licensed Vue 3 scheduler and calendar: month, week, day, list, resource and timeline views, drag & drop, timezones, themes and a REST data layer. Zero dependencies.',
};

// Guides: /vue-scheduler/<slug>. Their Markdown text is in vueSchedulerGuides.js,
// loaded only by the page itself; this list is shared with seo.js and the prerender.
export const GUIDES = [
  {
    slug: 'drag-and-drop',
    nav: 'Drag & drop',
    title: 'Vue 3 Drag and Drop Calendar: Move, Resize and Create Events',
    description:
      'How drag and drop works in @vishwjeet/vue-scheduler, a free Vue 3 calendar: move and resize events, drag-select to create, drag in external items, prevent overlaps and save changes.',
  },
  {
    slug: 'resource-timeline',
    nav: 'Resource timeline',
    title: 'Free Vue 3 Resource Timeline: Schedule Staff, Rooms and Vehicles',
    description:
      'A free, MIT-licensed resource timeline for Vue 3: one row per staff member, room or vehicle, grouping, availability, working hours and drag-to-reassign. No commercial plugin.',
  },
  {
    slug: 'laravel-api',
    nav: 'Laravel API integration',
    title: 'Connect a Vue 3 Scheduler to a Laravel API (Sanctum, 422 Errors)',
    description:
      'Load and save calendar events from a Laravel API with @vishwjeet/vue-scheduler: REST data provider, Sanctum or bearer-token auth, pagination, optimistic updates and 422 validation errors.',
  },
  {
    slug: 'timezones',
    nav: 'Timezones & DST',
    title: 'Timezones and Daylight Saving in a Vue 3 Calendar',
    description:
      'How @vishwjeet/vue-scheduler handles timezones in Vue 3: local, UTC or IANA zones like Australia/Sydney, floating vs absolute times, and daylight-saving changes — with no date library.',
  },
];

export const guidePath = (g) => `${VS.path}/${g.slug}`;
