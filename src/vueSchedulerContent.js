// Page-only content for /vue-scheduler and its guides. Kept out of
// vueScheduler.js (which seo.js imports) so it isn't bundled into every page.
// Every option and API is taken from the package's docs — keep them in sync.
import { SITE_URL, ogAuthor } from './seo';
import { VS, LANDING_META, GUIDES, guidePath } from './vueScheduler';

export const LANDING = {
  ...LANDING_META,
  install: 'npm install @vishwjeet/vue-scheduler',
  setup: `import { createApp } from 'vue'
import VueScheduler from '@vishwjeet/vue-scheduler'
import '@vishwjeet/vue-scheduler/style.css'
import App from './App.vue'

createApp(App).use(VueScheduler).mount('#app')`,
  usage: `<script setup>
import { ref } from 'vue'

const events = ref([
  { id: '1', title: 'Client visit', start: '2026-12-21T09:00:00', end: '2026-12-21T10:30:00', status: 'confirmed' },
  { id: '2', title: 'Team lunch', start: '2026-12-22T12:30:00', end: '2026-12-22T13:30:00' },
])
</script>

<template>
  <Scheduler
    v-model:events="events"
    :views="['month', 'week', 'day', 'listWeek']"
    default-view="week"
    timezone="Australia/Sydney"
  />
</template>`,
  facts: [
    ['MIT', 'Free for commercial use, no licence key'],
    ['0', 'Runtime dependencies — Vue 3.3+ is the only peer'],
    ['13+', 'Calendar, list, resource and timeline views'],
    ['≈ 57 kB', 'JavaScript, gzipped (CSS ≈ 8 kB)'],
  ],
  features: [
    {
      title: 'Every common view',
      text: 'Month, week, day, day-grid, list (day, week, month, year), year overview and a custom date range.',
    },
    {
      title: 'Resource timeline — free',
      text: 'One row per staff member, room or vehicle (timeline day, week, month or custom), or one column per resource. Grouping, availability and working hours.',
      href: '/vue-scheduler/resource-timeline',
    },
    {
      title: 'Drag & drop',
      text: 'Move, resize and drag-select to create, with mouse, pen and touch long-press. Drag items in from outside, block overlaps, switch each interaction off on its own.',
      href: '/vue-scheduler/drag-and-drop',
    },
    {
      title: 'Connect any REST API',
      text: 'A data provider loads only the visible dates, cancels stale requests, applies changes instantly and rolls back on errors. Laravel 422 errors show in the form.',
      href: '/vue-scheduler/laravel-api',
    },
    {
      title: 'Timezones & daylight saving',
      text: "Local, UTC or any IANA zone such as Australia/Sydney, using the browser's Intl API. A 9 AM shift stays at 9 AM when the clocks change.",
      href: '/vue-scheduler/timezones',
    },
    {
      title: 'Built-in event dialogs',
      text: 'Details, create, edit, duplicate and delete out of the box — or turn them off and build your own from the callbacks.',
    },
    {
      title: 'Recurring events',
      text: 'Weekly patterns with start and end dates, all-day or timed, including occurrences that end the next day.',
    },
    {
      title: 'Themes and slots',
      text: 'Light, dark and system themes, 25+ CSS variables and slots to replace the toolbar, event content, sidebar sections and more.',
    },
    {
      title: 'Languages and accessibility',
      text: 'English, Australian English and Hindi built in, custom locales and right-to-left. ARIA roles, focus management and keyboard navigation.',
    },
    {
      title: 'TypeScript first',
      text: 'Strict types for props, events, slots, configuration and the imperative API ship with the package.',
    },
  ],
  screenshots: [
    { src: '/images/vue-scheduler/week.webp', alt: 'Vue 3 scheduler week view with overlapping events, an all-day event and the current-time line', w: 1148, h: 782 },
    { src: '/images/vue-scheduler/resources.webp', alt: 'Resource sidebar with staff grouped as support workers, nurses and coordinators', w: 832, h: 861 },
    { src: '/images/vue-scheduler/dark.webp', alt: 'Vue 3 calendar in the dark theme', w: 1148, h: 1012 },
    { src: '/images/vue-scheduler/api.webp', alt: 'Events loaded from a REST API, with loading and error states', w: 832, h: 1078 },
  ],
  faq: [
    {
      q: 'Is it really free for commercial projects?',
      a: 'Yes. The package is MIT-licensed, including the resource and timeline views. There is no paid tier, no licence key and no feature behind a commercial plugin.',
    },
    {
      q: 'Does it use another calendar library underneath?',
      a: 'No. The date maths, timezone handling, event layout and drag & drop are written from scratch. The only peer dependency is Vue 3.3 or newer — no date library, CSS framework or HTTP library is needed.',
    },
    {
      q: 'Can it show staff, rooms or vehicles on a timeline?',
      a: 'Yes. Pass resources and use the timelineDay, timelineWeek, timelineMonth or timelineCustom views (one row per resource), or resourceDay and resourceWeek (one column per resource). Dragging an event to another row re-assigns it.',
    },
    {
      q: 'Can I connect it to Laravel or another backend?',
      a: 'Yes. createRestDataProvider works with fetch, Axios or any HTTP client. It understands Laravel-style responses ({ data: [...] } with pagination metadata) and shows 422 validation errors next to the form fields. You can also write your own provider for GraphQL, Firebase or a Pinia store.',
    },
    {
      q: 'Does it work with Nuxt?',
      a: 'Yes, render it on the client: wrap it in <ClientOnly>. Layout measurement and drag & drop need the browser.',
    },
    {
      q: 'Does it work on phones?',
      a: 'Yes. Breakpoints are measured on the scheduler itself, the view switcher becomes a select, the sidebar becomes a drawer, and touch users drag events with a long-press.',
    },
    {
      q: 'What is not supported yet?',
      a: 'Dragging a single occurrence of a recurring event (edit the series instead) and full iCalendar RRULE recurrence rules. It is tested in Chrome; Firefox and Safari testing is on the roadmap.',
    },
  ],
};

// Markdown text of the guides (rendered by src/components/blog/Markdown.jsx).
export const GUIDE_CONTENT = {
  'drag-and-drop': `Drag and drop is on by default in **@vishwjeet/vue-scheduler**. Users can move an event, drag its edge to resize it, and drag over empty time to create a new one — with a mouse, a pen or a long-press on touch screens. Press **Escape** to cancel a drag.

## Save a moved or resized event

Every change emits a callback with the new and the previous version of the event, so you can persist it however you like:

\`\`\`vue
<Scheduler
  v-model:events="events"
  @event-drop="({ event, oldEvent, delta }) => save(event)"
  @event-resize="({ event }) => save(event)"
/>
\`\`\`

\`delta\` tells you how far the event moved (\`{ days, minutes }\`). Both callbacks also emit \`event-update\`, which fires for every kind of change (form, drag, resize, status, assignment). With \`v-model:events\` the scheduler never mutates your array: it emits the next array instead.

If you connect a data provider (see [Laravel API integration](/vue-scheduler/laravel-api)), drags are saved for you: the event moves immediately and moves back if the server rejects the change.

## Turn interactions on and off

Each interaction has its own switch under \`config.interactions\`:

\`\`\`ts
const config = {
  interactions: {
    dragAndDrop: true,   // move events
    resize: true,        // resize events
    selectRange: true,   // drag over empty slots (emits date-select)
    createOn: 'select',  // 'select' | 'dateClick' | 'both' | 'none'
    preventOverlap: false,
    externalDrop: false, // accept items dragged in from outside
  },
}
\`\`\`

The shortcut props \`:editable="false"\` (no drag, resize or editing) and \`:selectable="false"\` (no range selection) cover the common read-only cases. For a single event, set \`editable: false\`, \`startEditable: false\` (no drag) or \`durationEditable: false\` (no resize).

## Prevent double bookings

Set \`interactions.preventOverlap: true\` and no two events may overlap — per resource when you use resources. To protect just one event, give it \`overlap: false\`.

## Drag items in from outside the calendar

Turn on \`interactions.externalDrop\` and make any element draggable with the \`useExternalDraggable\` composable:

\`\`\`ts
import { useExternalDraggable } from '@vishwjeet/vue-scheduler'

useExternalDraggable(cardEl, {
  draft: { title: 'New client visit', category: 'visit' },
  duration: 60, // minutes
})
\`\`\`

Dropping it emits \`event-receive\` and \`event-create\` with \`source: 'external'\`.

## Drag between staff or rooms

In resource views, dragging an event to another row or column re-assigns it. The \`event-drop\` payload then includes \`oldResourceId\` and \`newResourceId\`. See [Resource timeline](/vue-scheduler/resource-timeline).

## Limits

Dragging or resizing a single occurrence of a recurring event is disabled, because it would change the whole series — edit the series through the form or your own UI.

[Try drag and drop in the live demo](/demos/vue-scheduler/).`,
  'resource-timeline': `Resources are anything an event can be assigned to: support workers, nurses, rooms, vehicles or machines. In **@vishwjeet/vue-scheduler** the resource views are part of the free, MIT-licensed package — there is no separate commercial plugin or licence key.

## The views

- \`timelineDay\` — horizontal hours, one row per resource
- \`timelineWeek\`, \`timelineMonth\`, \`timelineCustom\` — horizontal days, one row per resource (\`calendar.timelineDays\` sets the length of the custom one)
- \`resourceDay\` — a time grid with one column per resource
- \`resourceWeek\` — one column per resource per day

Timeline rows can be grouped under collapsible headers, overlapping events stack into lanes, events without a resource appear in an **Unassigned** row, and the resource column stays visible while you scroll sideways.

## Define resources

\`\`\`ts
const workers = [
  { id: 'w1', title: 'Aarav Sharma', group: 'Support workers', color: '#3554d1' },
  { id: 'w2', title: 'Priya Patel', group: 'Nurses',
    businessHours: { daysOfWeek: [1, 2, 3, 4, 5], startTime: '08:00', endTime: '16:00' } },
  { id: 'w3', title: 'Liam Wilson', group: 'Nurses', available: false },
]
\`\`\`

Assign an event with \`resourceId\` (one) or \`resourceIds\` (several — the event then appears in each row).

## Show the timeline

\`\`\`vue
<Scheduler
  v-model:events="events"
  :resources="workers"
  :views="['timelineDay', 'timelineWeek', 'resourceDay', 'week']"
  default-view="timelineWeek"
  :config="{
    sidebar: { show: true, sections: ['miniCalendar', 'resources', 'legend'] },
    eventStyle: { colorBy: 'resource' },
    resources: { groupBy: 'group', areaHeaderText: 'Staff', areaWidth: '240px' },
  }"
  @event-drop="({ event, newResourceId }) => newResourceId && reassign(event, newResourceId)"
/>
\`\`\`

## What you get

- **Grouping** by the \`group\` field, or any field with \`resources.groupBy\` (for example \`'extendedProps.team'\`)
- **Search and filtering** of resources in the sidebar
- **Availability**: \`available: false\` greys a resource out and refuses drops and new events there
- **Working hours** per resource, shaded outside those hours
- **Colours** per resource with \`eventStyle.colorBy: 'resource'\`
- **Re-assignment** by dragging between rows or columns
- **Row notes** with \`resources.notes: true\`
- A **resource picker** in the toolbar (\`resourceSelect\`) to show one person at a time

## Load resources from an API

\`\`\`ts
const provider = createRestDataProvider({
  client,
  endpoints: { events: '/events', event: '/events/:id', resources: '/staff', resource: '/staff/:id' },
})
\`\`\`

Resources load when the scheduler mounts. With \`config.api.resourcesPerRange: true\` they reload with every date range — useful to show only the staff rostered that week. More in [Laravel API integration](/vue-scheduler/laravel-api).

If you never pass resources, nothing resource-related is rendered.

[Open the resource scheduling demo](/demos/vue-scheduler/).`,
  'laravel-api': `The scheduler never talks to a backend on its own. It calls a **data provider**, and the package ships one for REST APIs that works with fetch, Axios or any other HTTP client. This guide connects it to a Laravel API.

## 1. Laravel: routes and controller

\`\`\`php
// routes/api.php
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/events', [EventController::class, 'index']);
    Route::post('/events', [EventController::class, 'store']);
    Route::patch('/events/{event}', [EventController::class, 'update']);
    Route::delete('/events/{event}', [EventController::class, 'destroy']);
});
\`\`\`

The scheduler asks only for the dates on screen, as \`start\` and \`end\` query parameters (ISO dates with the calendar's offset). Return the events that overlap that range:

\`\`\`php
public function index(Request $request)
{
    $request->validate(['start' => 'required|date', 'end' => 'required|date']);

    $events = Event::where('start', '<', $request->date('end'))
        ->where('end', '>', $request->date('start'))
        ->get();

    return EventResource::collection($events); // → { "data": [ ... ] }
}
\`\`\`

Each event needs at least \`id\`, \`title\` and \`start\` (plus \`end\`, \`allDay\`, \`status\`, \`resourceId\` … as you need). Extra fields you return are kept in \`extendedProps\`, so nothing is lost when an event is dragged and saved again.

Use a Form Request for \`store\` and \`update\`. When validation fails, Laravel answers **422** with \`{ "errors": { "title": ["…"] } }\` — the built-in event form shows those messages next to the fields.

## 2. Vue: the client and the provider

\`\`\`ts
import { createFetchClient, createRestDataProvider } from '@vishwjeet/vue-scheduler'

const client = createFetchClient({
  baseURL: import.meta.env.VITE_API_URL,
  headers: () => ({ Authorization: \`Bearer \${auth.token}\` }), // evaluated per request
})

const provider = createRestDataProvider({
  client,
  endpoints: { events: '/events', event: '/events/:id' },
  updateMethod: 'PATCH', // default is PUT
})
\`\`\`

\`\`\`vue
<Scheduler :data-provider="provider" />
\`\`\`

**Sanctum with cookies (SPA auth)** instead of tokens: pass \`credentials: 'include'\` to \`createFetchClient\` and add the \`X-XSRF-TOKEN\` header in \`onRequest\`. **Already using Axios?** Pass your instance to \`createAxiosClient(http)\` and your interceptors keep working.

## 3. What the provider handles for you

- **Range loading**: only the visible dates are requested; identical queries are not repeated
- **Cancellation**: moving to another week aborts the running request
- **Optimistic updates**: a dragged event moves at once and moves back if the server says no (\`config.api.optimistic\`)
- **Retries** with backoff for network errors, 5xx, 408 and 429 — never for validation errors
- **Pagination**: \`config.api.pagination: { pageSize: 100 }\` loads every page; Laravel's \`meta.last_page\` and \`total\` are understood
- **Loading and error states**, with a Retry button

## Different parameter names or response format?

\`\`\`ts
createRestDataProvider({
  client,
  endpoints: { events: '/bookings', event: '/bookings/:id' },
  paramNames: { start: 'from', end: 'to' },
  transform: {
    events: (raw) => raw.payload.items.map(toSchedulerEvent),
    eventRequest: (event) => ({ ...event, starts_at: event.start }),
  },
})
\`\`\`

## Security

The scheduler's permission settings only control the UI. Always authorise every request on the server — with Laravel policies or gates.

[See the API demo](/demos/vue-scheduler/) (it runs against a mock API in your browser).`,
  'timezones': `Timezone bugs are the most common calendar bugs: a shift that moves an hour on the night the clocks change, or a booking that shows on the wrong day for a user in another country. **@vishwjeet/vue-scheduler** handles this with the browser's built-in \`Intl\` API — no date library is bundled.

## Pick the calendar's timezone

\`\`\`vue
<Scheduler v-model:events="events" timezone="Australia/Sydney" />
\`\`\`

\`timezone\` accepts \`'local'\` (the default), \`'UTC'\` or any IANA name. You can also set a default for every scheduler: \`app.use(VueScheduler, { timezone: 'Australia/Sydney' })\`.

## How dates are read

- \`'2026-12-21'\` — an all-day date
- \`'2026-12-21T09:00:00'\` — a **floating** wall-clock time, in the scheduler's timezone
- \`'2026-12-21T09:00:00Z'\` or \`'…+05:30'\` — an absolute instant
- \`Date\` objects and epoch milliseconds — absolute instants

Use floating times for things that happen "at 9 AM wherever the calendar is" (a shift roster for one city). Use absolute instants for things fixed in time (an online meeting with people in several countries).

## Daylight saving

- Moving an event "one day later" keeps its wall-clock time across a DST change: 09:00 stays 09:00.
- A time that falls in the spring-forward gap moves forward.
- An ambiguous fall-back time resolves to its first occurrence.

## Your format is kept

When the scheduler writes dates back (drag, resize, the form), it keeps the format you gave it: floating strings stay floating, \`Z\` strings stay UTC, strings with an offset keep an offset, and all-day dates stay \`YYYY-MM-DD\` with an exclusive \`end\`. Your backend gets back exactly the shape it sent.

## With an API

Each \`fetchEvents\` request carries the visible range with the calendar's offset, plus a \`timeZone\` parameter:

\`\`\`
GET /events?start=2026-12-21T00:00:00%2B11:00&end=2026-12-28T00:00:00%2B11:00&timeZone=Australia/Sydney
\`\`\`

Rename or drop it with \`paramNames: { timeZone: false }\`. See [Laravel API integration](/vue-scheduler/laravel-api).

## How it was tested

The date maths works in whole days and minutes rather than raw timestamps, and is tested against Sydney, New York and India — including the nights the clocks change.

[Switch timezones in the live demo](/demos/vue-scheduler/).`,
};

// JSON-LD, used by the prerender. No rating markup on purpose: there are no
// real reviews to back it.
const VS_IMAGE = `${SITE_URL}/images/vue-scheduler/cover.jpg`;
const crumbs = (extra = []) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: 'Vue Scheduler', item: `${SITE_URL}${VS.path}` },
    ...extra.map((e, i) => ({ '@type': 'ListItem', position: 3 + i, ...e })),
  ],
});

export function vueSchedulerJsonLd() {
  const url = `${SITE_URL}${VS.path}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareSourceCode',
        '@id': `${url}#software`,
        name: VS.name,
        description: LANDING.description,
        url,
        codeRepository: VS.github,
        programmingLanguage: ['TypeScript', 'Vue'],
        runtimePlatform: 'Vue 3',
        license: 'https://opensource.org/licenses/MIT',
        image: VS_IMAGE,
        author: ogAuthor,
        sameAs: [VS.npm, VS.github],
      },
      {
        '@type': 'FAQPage',
        mainEntity: LANDING.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
      crumbs(),
    ],
  };
}

export function vueSchedulerGuideJsonLd(g) {
  const url = `${SITE_URL}${guidePath(g)}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        '@id': `${url}#article`,
        headline: g.title,
        description: g.description,
        url,
        mainEntityOfPage: url,
        image: VS_IMAGE,
        inLanguage: 'en',
        author: ogAuthor,
        publisher: ogAuthor,
        about: { '@id': `${SITE_URL}${VS.path}#software` },
      },
      crumbs([{ name: g.nav, item: url }]),
    ],
  };
}
