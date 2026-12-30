// Two starter articles based on the work shown in the portfolio. Imported
// once from Admin → Blog → "Import starter posts" (writes need the signed-in
// admin, so they can't be created at build time). After import they are
// normal posts — edit or delete them from the Blog tab.
//
// Facts here match the resume/portfolio; code samples are standard Laravel /
// stancl/tenancy / server configuration, not copied from client code.

const multiTenant = `Support on Wheels is a workforce platform for the NDIS (National Disability Insurance Scheme) sector. Participants, service providers and support workers use it to request support, assign workers and manage every shift from booking to completion.

I built its backend at DDT Software as a modular Laravel application: **database-per-tenant isolation**, **780+ REST endpoints across 9 modules**, real-time updates over **Laravel Reverb** and **a React Native app for three roles** (Worker, Participant and Provider) talking to the same API. This post covers the decisions that mattered most, and what I would tell anyone starting a similar SaaS.

## Why database-per-tenant?

There are three common ways to build multi-tenancy:

1. **Shared tables** with a \`tenant_id\` column on every row
2. **Schema per tenant** in one database
3. **Database per tenant**

Shared tables are the cheapest to run, but one missing \`where tenant_id = ?\` leaks data between customers. For a platform holding disability-support and shift data, I wanted isolation that doesn't depend on every developer remembering a filter. With a database per tenant, a query simply *cannot* see another provider's rows.

The trade-off is operational: more databases to migrate, back up and monitor. Good tooling makes that manageable.

## Setting it up with stancl/tenancy

[stancl/tenancy](https://tenancyforlaravel.com) handles the hard parts: identifying the tenant from the domain, switching the database connection, and running migrations for every tenant.

\`\`\`php
use Stancl\\Tenancy\\Database\\Models\\Tenant as BaseTenant;
use Stancl\\Tenancy\\Contracts\\TenantWithDatabase;
use Stancl\\Tenancy\\Database\\Concerns\\HasDatabase;
use Stancl\\Tenancy\\Database\\Concerns\\HasDomains;

class Tenant extends BaseTenant implements TenantWithDatabase
{
    use HasDatabase, HasDomains;
}
\`\`\`

Tenant routes get the tenancy middleware, so by the time a controller runs, the connection already points at the right database:

\`\`\`php
Route::middleware([
    'api',
    InitializeTenancyBySubdomain::class,
    PreventAccessFromCentralDomains::class,
])->group(base_path('routes/tenant.php'));
\`\`\`

Tenant migrations live in \`database/migrations/tenant\` and run for every tenant with \`php artisan tenants:migrate\` — part of the deploy pipeline, never a manual step.

## UUID keys everywhere

Every table uses UUID primary keys (Laravel's \`HasUuids\` trait). With many databases, auto-increment IDs repeat across tenants, which gets confusing in logs, support tickets and mobile caches. UUIDs are unique everywhere, safe to generate on the client, and don't reveal how many records exist.

## One API, four clients

The hardest part of the project wasn't the backend itself — it was keeping **one API contract** in sync with the web app and the mobile app. A few rules made that work:

- **The backend is the source of truth.** Web and mobile consume the same endpoints; no "mobile-only" variants of business logic.
- **API Resources for every response**, so the shape of a booking or shift is defined in one place.
- **One error format** for validation, auth and business-rule errors, so every client handles failures the same way.
- **Shared status values.** A shift moves through fixed states (requested, assigned, in progress, completed…), and every client uses the same values instead of inventing labels.
- **Any change is checked in all clients** before it ships — a renamed field breaks an app that's already installed on someone's phone.

## OTP-verified check-in and check-out

In workforce platforms, *proof that a shift really happened* matters for claims and payments. That's why check-in and check-out are verified with a one-time code instead of a simple button tap. A solid OTP flow follows a few rules:

- generate the code on the server and store it **hashed**, with a short expiry
- rate-limit verification attempts and make every code single-use
- on success, move the shift to its next state and record the time on the server, not the phone

Verified times give claims, disputes and NDIS rate-band pricing a reliable base.

## Real-time with Laravel Reverb

Participants and providers see shift updates and the worker's live location without refreshing. Laravel Reverb (Laravel's own WebSocket server) broadcasts events on **private channels**. Two details matter in a multi-tenant app:

- **Channel names include the tenant**, so events from one provider can never reach another provider's users.
- **Mobile apps authenticate the broadcast with Sanctum tokens**, the same tokens they use for the REST API.

\`\`\`php
Broadcast::routes(['middleware' => ['auth:sanctum']]);
\`\`\`

## Running it in production

The platform runs on AWS Lightsail:

- **Nginx** in front of PHP-FPM
- **Wildcard SSL** for tenant subdomains. Let's Encrypt only issues wildcard certificates through the **DNS-01 challenge**, so the certificate is validated through a DNS record instead of a file on the server.
- **Supervisor** keeps the queue workers running and restarts them after crashes and deploys
- **Reverb as a systemd service**, so the WebSocket server starts on boot and restarts on failure
- **GitHub Actions CI/CD** for deployments

\`\`\`ini
[program:queue-worker]
command=php /var/www/app/artisan queue:work redis --sleep=3 --tries=3 --max-time=3600
numprocs=2
autostart=true
autorestart=true
stopwaitsecs=3600
\`\`\`

## What I'd tell anyone building a multi-tenant SaaS

- **Pick isolation based on the data, not convenience.** Sensitive data deserves database-level isolation.
- **Automate tenant migrations and backups from day one.** They don't scale by hand.
- **Treat the API contract as a product.** With mobile apps in the field, breaking changes are expensive.
- **Make everything tenant-aware** — queries, cache keys, file paths, queue jobs and WebSocket channels.

You can read more about the project on the [Support on Wheels project page](/projects/support-on-wheels). If you're building something similar and want to talk, [get in touch](/#contact).`;

const performance = `Some performance problems come from one slow query. Others come from the whole system: a heavy sync job, a database table that keeps growing and a PHP-FPM pool that runs out of workers at the worst moment.

At DDT Software I worked on an enterprise attendance and compliance platform built with Laravel, Inertia.js and Vue 3 on **Microsoft SQL Server**. Its attendance table holds **more than 40 million rows**. I diagnosed the sync performance on that table and fixed **PHP-FPM pool exhaustion** in production. This post is the checklist I use for this kind of problem.

## Step 1: Measure before you change anything

It's tempting to add an index and hope. Instead, find out where the time actually goes:

- **Slow requests:** PHP-FPM's slow log shows a stack trace for any request that runs too long.
- **Slow queries:** In SQL Server, run the query with the *actual execution plan* and \`SET STATISTICS IO ON\` to see logical reads. A scan over millions of rows shows up immediately.
- **Queue jobs:** Log how long each sync batch takes and how many rows it touches.

\`\`\`ini
; php-fpm pool config
request_slowlog_timeout = 5s
slowlog = /var/log/php-fpm/slow.log
\`\`\`

## Step 2: Understand PHP-FPM pool exhaustion

PHP-FPM has a fixed number of worker processes (\`pm.max_children\`). Each request occupies one worker until it finishes. When every worker is busy, new requests wait in a queue, and users see timeouts or 502/504 errors even though the server's CPU might look fine.

The PHP-FPM log tells you when this happens:

\`\`\`
WARNING: [pool www] server reached pm.max_children setting, consider raising it
\`\`\`

Raising \`pm.max_children\` is not automatically the fix. Each worker uses memory, so the limit has to fit the server:

\`\`\`
pm.max_children ≈ (RAM available for PHP) / (average memory per PHP-FPM process)
\`\`\`

The more important question is **why workers are busy for so long**. Usually it's a few slow requests: a heavy report, a synchronous call to another system, or a query scanning a huge table. Those hold workers while everyone else waits.

## Step 3: Get heavy work out of the request

Anything that takes seconds should not run inside a web request:

- **Sync and import jobs go to the queue**, processed by queue workers, not PHP-FPM workers.
- **Exports and big reports are generated in the background**, and the user is notified when the file is ready.
- **Set timeouts** (\`request_terminate_timeout\`, HTTP client timeouts) so one stuck request can't hold a worker forever.

This alone often removes pool exhaustion, because web workers go back to serving short requests.

## Step 4: Make queries on big tables index-friendly

With 40M+ rows, a query either uses an index well or it hurts. The checklist:

- **Index the columns you filter and join on.** For attendance data that is typically the employee and the date. In SQL Server, a covering index with \`INCLUDE\` columns avoids extra lookups.
- **Keep predicates sargable.** Wrapping a column in a function (\`CAST(punch_time AS date) = ...\`) stops SQL Server from using its index. Compare against a range instead:

\`\`\`php
// Avoid: whereDate() wraps the column in a function
Attendance::whereDate('punch_time', $day)->get();

// Prefer: a range the index can use
Attendance::where('punch_time', '>=', $day->startOfDay())
    ->where('punch_time', '<', $day->copy()->addDay()->startOfDay())
    ->get();
\`\`\`

- **Select only the columns you need**, not \`SELECT *\`.
- **Avoid OFFSET pagination deep into a big table.** \`OFFSET 1000000\` still reads a million rows. Keyset pagination (\`where id > last_id\`) stays fast.

## Step 5: Sync incrementally, in batches

A sync that re-reads the whole table gets slower every day the table grows. Better:

- **Sync only what changed**, using a watermark — the last synced ID or timestamp.
- **Process in chunks** with \`chunkById()\` or \`lazyById()\`, so memory stays flat no matter how many rows there are.
- **Write in batches** with \`upsert()\` instead of one query per row.

\`\`\`php
Attendance::where('id', '>', $lastSyncedId)
    ->orderBy('id')
    ->chunkById(1000, function ($rows) {
        Summary::upsert($this->transform($rows), ['employee_id', 'day'], ['minutes', 'status']);
    });
\`\`\`

## Step 6: Plan the runtime upgrade

Once the code paths are efficient, the runtime is the next step. For this platform I planned the upgrade from **PHP 8.2 to 8.5** and the move to **Laravel Octane (Swoole)**. Octane keeps the application booted in memory between requests, which removes the framework boot cost from every request. It needs care, though: singletons and static state survive between requests, so code has to be checked for state leaking from one request to the next.

## The short version

1. **Measure first:** slow logs, execution plans, job timings.
2. **Pool exhaustion is usually a symptom** of slow requests, not too few workers.
3. **Move heavy work to queues** and add timeouts.
4. **Write index-friendly queries** for big tables.
5. **Sync incrementally and in batches.**
6. **Then upgrade the runtime.**

More about this project is on the [project page](/projects/tenon-clientsphere). If your Laravel app is slowing down as data grows, [let's talk](/#contact).`;

export const starterPosts = [
  {
    slug: 'building-multi-tenant-saas-laravel-database-per-tenant',
    title: 'Building a Multi-Tenant SaaS in Laravel: Lessons from Support on Wheels',
    excerpt:
      'How I built a database-per-tenant Laravel backend with 780+ APIs, OTP-verified shifts, Reverb WebSockets and a React Native app for three roles on one API contract.',
    tags: ['Laravel', 'Multi-Tenancy', 'SaaS', 'React Native', 'WebSockets'],
    content: multiTenant,
  },
  {
    slug: 'laravel-performance-40-million-rows-php-fpm-pool-exhaustion',
    title: 'Laravel Performance at Scale: A 40M-Row SQL Server Table and PHP-FPM Pool Exhaustion',
    excerpt:
      'My checklist for slow Laravel apps on big data: measuring first, fixing PHP-FPM pool exhaustion, index-friendly queries and incremental batch syncs.',
    tags: ['Laravel', 'Performance', 'SQL Server', 'PHP-FPM', 'DevOps'],
    content: performance,
  },
];
