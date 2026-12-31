// This is the fallback content shown on the live site whenever Firestore
// has no saved data yet (or a field wasn't edited). Once you save changes
// from /admin, Firestore data overrides these defaults automatically.

export const defaultContent = {
  // Bump when resume-driven text changes — see upgradeContent() in contentSync.js.
  contentVersion: 3,

  header: {
    brand: 'Vishwjeet',
    brandSuffix: 'Full Stack Laravel & Vue.js Developer',
    links: [
      { href: '#home', label: 'Home' },
      { href: '#about', label: 'About' },
      { href: '#skills', label: 'Skills' },
      { href: '#projects', label: 'Projects' },
      { href: '#experience', label: 'Experience' },
      { href: '#services', label: 'Services' },
      { href: '#contact', label: 'Contact' },
    ],
  },

  hero: {
    greeting: "Hello, I'm",
    name: 'Vishwjeet Kumar',
    titleBefore: 'Full Stack Laravel & Vue.js',
    titleHighlight: 'Developer',
    techLine: 'Laravel | Vue.js | PHP | MySQL | React Native | And More...',
    intro:
      'I build multi-tenant SaaS platforms with Laravel & Vue: 780+ APIs, a React Native app for 3 user roles and 40M-row databases in production.',
    // Banner photo — empty means the bundled cut-out photo is used. Upload a
    // new one from Admin → Hero (transparent PNG/WebP looks best).
    photoUrl: '',
    // Intro video (YouTube / Google Drive / .mp4) — fades in over the photo.
    introVideoUrl: '',
    resumeUrl: '/resume.pdf',
    githubUrl: 'https://github.com/vishwjeet-45',
    phone: '+91 9546977391',
    // WhatsApp chat button (floating + Contact). Digits with country code.
    whatsapp: '+91 9546977391',
    email: 'info@vishwjeet.in',
    location: 'Aurangabad, Bihar, India (Open to Delhi NCR / Remote)',
    liveProjectLabel: 'Portfolio / Live Project',
    liveProjectUrl: 'https://hms.startupwebsupport.com/login',
  },

  summary: {
    heading: 'Summary',
    text: 'Full Stack Laravel & Vue.js Developer with 3.5+ years of experience building multi-tenant SaaS platforms, REST APIs, mobile apps and AI-enabled products with PHP/Laravel, Vue.js, React.js and React Native. Designed and shipped a database-per-tenant NDIS workforce platform with 780+ API endpoints across 9 modules, real-time WebSockets and a React Native app for three user roles. Experienced in PostgreSQL, MySQL, Microsoft SQL Server and Redis performance tuning, including large tables of 40M+ rows, plus AWS deployment, CI/CD with GitHub Actions and Linux server administration. Author of two open-source packages: JobBot, a Laravel AI chatbot package on Packagist, and @vishwjeet/vue-scheduler, a zero-dependency Vue 3 scheduler on npm.',
  },

  skills: {
    heading: 'My Skills',
    subheading: 'Technologies I work with',
    // Icon cards at the top of the Skills section (icons matched by name).
    featured: ['Laravel', 'PHP', 'Vue.js', 'React Native', 'MySQL', 'PostgreSQL', 'JavaScript', 'Tailwind CSS', 'Redis', 'Docker', 'Git', 'AWS'],
    groups: [
      { title: 'Backend', items: ['PHP 8', 'Laravel', 'Laravel Octane (Swoole)', 'CodeIgniter', 'Livewire', 'REST API Design', 'Repository Pattern', 'Modular Architecture'] },
      { title: 'Frontend & Mobile', items: ['JavaScript', 'Vue.js 3', 'Inertia.js', 'Pinia', 'React.js', 'React Native', 'ECharts', 'Bootstrap'] },
      { title: 'Database & Caching', items: ['PostgreSQL', 'MySQL', 'MSSQL', 'Redis', 'Eloquent ORM', 'Indexing', 'Query Optimization'] },
      { title: 'Auth & Security', items: ['Laravel Sanctum', 'JWT', 'OTP Authentication', 'RBAC (Spatie Permissions)'] },
      { title: 'Multi-Tenancy & Real-time', items: ['stancl/tenancy (DB-per-Tenant)', 'Subdomain Tenancy', 'Laravel Reverb', 'WebSockets', 'Live Location Tracking'] },
      { title: 'Async & Integrations', items: ['Queues & Jobs', 'Events', 'Scheduled Commands', 'Notifications', 'Webhooks', 'Payment Gateways'] },
      { title: 'AI & LLM', items: ['OpenAI API', 'OpenRouter', 'Resume Parsing', 'Skill Extraction', 'Intent-based Chatbots'] },
      { title: 'Cloud & DevOps', items: ['AWS (EC2, S3, Lightsail)', 'Ubuntu Linux', 'Nginx', 'Apache', 'PHP-FPM', 'Supervisor', 'systemd', 'SSL/TLS', 'Docker', 'GitHub Actions CI/CD'] },
    ],
  },

  about: {
    heading: 'About Me',
    // Big headline; the highlight part is shown in the blue gradient.
    headline: 'I build Laravel & Vue systems that',
    headlineHighlight: 'stay fast at scale',
    // Short intro under the headline. Wrap words in **double stars** to make them bold.
    lead:
      'Full Stack Developer with **3.5+ years** building multi-tenant SaaS, REST APIs and mobile apps. My biggest project is **Support on Wheels**, an NDIS platform with one database per provider, realtime updates and a React Native app for three user roles.',
    // Small cards on the photo. Leave a title empty to hide that card.
    currentRole: { badge: 'DDT', title: 'Full Stack Developer', sub: 'DDT Software · since Sep 2025' },
    availability: { title: 'Open to work', sub: 'Delhi NCR / Remote' },
    bringHeading: 'What I bring to a team',
    bringSub: 'Four things I do every week',
    // icon: architecture | performance | mobile | deploy
    bring: [
      { icon: 'architecture', title: 'SaaS architecture', desc: 'Multi-tenant Laravel with one database per tenant, split into clear modules.', tags: ['stancl/tenancy', '9 modules', 'RBAC'] },
      { icon: 'performance', title: 'Performance tuning', desc: 'Indexes and queries on 40M-row tables, plus fixing PHP-FPM pool exhaustion.', tags: ['MSSQL', 'PostgreSQL', 'Redis'] },
      { icon: 'mobile', title: 'Web + mobile, end to end', desc: 'One Laravel API behind a Vue web app and a React Native app, with realtime updates.', tags: ['Vue 3', 'React Native', 'Reverb'] },
      { icon: 'deploy', title: 'Deploy & open source', desc: 'AWS servers with CI/CD, and two packages others install: vue-scheduler and JobBot.', tags: ['AWS', 'GitHub Actions', 'npm'] },
    ],
    // About photo — empty means the bundled photo is used.
    photoUrl: '',
    philosophy:
      'I care about code that stays easy to change: clear module boundaries, one API contract for web and mobile, and databases tuned for real data.',
    strengths: ['Clean, maintainable code', 'Problem solving', 'Performance tuning', 'Team player'],
    // Real numbers from my resume — keep these factual.
    stats: [
      { value: '3.5+', label: 'Years of experience' },
      { value: '780+', label: 'REST API endpoints shipped' },
      { value: '2', label: 'Open-source packages (npm & Packagist)' },
      { value: '40M+', label: 'Rows in the largest table I tuned' },
    ],
  },

  services: {
    heading: 'My Services',
    subheading: 'What I can build for you',
    items: [
      { icon: 'web', title: 'Web Application Development', desc: 'End-to-end web apps and SaaS platforms — database design, backend, frontend and production deployment.' },
      { icon: 'laravel', title: 'Laravel Development', desc: 'Modular Laravel backends with multi-tenancy, queues, scheduled jobs, RBAC and performance tuning.' },
      { icon: 'vue', title: 'Vue.js Development', desc: 'Responsive Vue 3 and Inertia.js interfaces, dashboards and admin panels with Pinia state.' },
      { icon: 'api', title: 'API Development', desc: 'Secure REST APIs with Sanctum/JWT auth and third-party integrations, shared by web and mobile clients.' },
      { icon: 'mobile', title: 'Mobile App Development', desc: 'React Native apps with real-time updates and live location tracking, backed by Laravel APIs.' },
      { icon: 'ui', title: 'UI Implementation', desc: 'Accessible, responsive and pixel-accurate interfaces implemented from your designs.' },
    ],
  },

  experience: {
    heading: 'Professional Experience',
    jobs: [
      {
        role: 'Full Stack Developer',
        company: 'DDT Software & Ecommerce Pvt Ltd, New Delhi',
        website: 'https://ddtsoftwareandecommerce.com/',
        logoUrl: '/images/companies/ddt-software-and-ecommerce.webp',
        date: 'Sep 2025 — Present',
        current: true,
        points: [
          'Built the backend of Support on Wheels, a multi-tenant NDIS workforce platform: modular Laravel with database-per-tenant isolation (stancl/tenancy), UUID keys and 780+ REST endpoints across 9 modules.',
          'Implemented the booking and shift lifecycle with OTP-verified check-in/check-out, Sanctum authentication, Spatie role-based permissions, claims/dispute handling and NDIS rate-band pricing.',
          'Built a React Native app for Worker, Participant and Provider roles with live location tracking and real-time updates over Laravel Reverb WebSockets.',
          'Set up production on AWS Lightsail: Nginx, wildcard SSL via DNS-01 challenge, Supervisor queue workers, Reverb as a systemd service and GitHub Actions CI/CD.',
          'Diagnosed sync performance on a 40M-row MS SQL Server attendance table and fixed PHP-FPM pool exhaustion for an enterprise attendance and compliance platform; planned its PHP 8.2 → 8.5 upgrade and move to Laravel Octane (Swoole).',
          'Built and maintain JobBot, an open-source Laravel AI chatbot package on Packagist with resume parsing, candidate/job search, voice input and configurable intents.',
        ],
      },
      {
        role: 'Laravel / PHP Developer',
        company: 'Ipistis Technologies',
        website: 'https://www.ipistis.com/',
        logoUrl: '/images/companies/ipistis-technologies.webp',
        date: 'Aug 2024 — Sep 2025',
        current: false,
        points: [
          'Developed Laravel applications and REST APIs for eCommerce, service-booking and business workflow platforms.',
          'Implemented authentication, roles and permissions using middleware, policies and API security patterns.',
          'Built dynamic modules with Laravel Livewire and defined API contracts with frontend developers.',
          'Improved database performance with eager loading, pagination, Redis caching and SQL query optimization across MySQL, PostgreSQL and MSSQL.',
          'Integrated third-party services and handled deployments, code reviews and production issue resolution.',
        ],
      },
      {
        role: 'Laravel / PHP Developer',
        company: 'Hilt Web Solutions',
        website: 'https://hiltweb.com/',
        logoUrl: '/images/companies/hilt-web-solutions.webp',
        date: 'Mar 2023 — Aug 2024',
        current: false,
        points: [
          'Built web application features and reusable backend modules using Laravel and CodeIgniter.',
          'Implemented authentication, form validation, CRUD workflows and database-backed business logic.',
          'Integrated payment gateways and third-party APIs; optimized SQL queries and maintained production applications.',
        ],
      },
    ],
  },

  projects: {
    heading: 'Key Projects',
    // Note: comments are linked to a project by its position (projectIndex),
    // so new projects are appended at the end to keep existing comments intact.
    items: [
      {
        tag: 'Open Source',
        name: 'JobBot — Laravel AI Chatbot Package',
        desc: 'Open-source Laravel package powering AI chatbots for recruitment platforms — resume parsing, candidate search, and voice input, distributed via Packagist.',
        feats: ['AI Chatbot', 'Resume Parser', 'Voice Input', 'Custom Intents'],
        tech: 'Laravel Package · OpenRouter AI · PHP',
        links: [
          { label: 'Packagist', href: 'https://packagist.org/packages/ddt/jobbot' },
          { label: 'GitHub', href: 'https://github.com/vishwjeet-45' },
        ],
        highlight: true,
        role: 'Author & Maintainer',
        longDescription:
          'JobBot is an installable Laravel package that drops an AI-powered recruitment assistant into any Laravel application. It is published on Packagist and can be added with a single composer require.\n\nThe package connects to LLMs through OpenRouter, understands what the user is asking through configurable intents, and answers using the host application\'s own data — jobs, candidates and resumes — instead of generic AI responses.',
        highlights: [
          'Configurable intents — the host app decides what the bot can answer and how',
          'Resume parsing that extracts skills, experience and contact details from uploaded CVs',
          'Candidate and job search driven by natural-language queries',
          'Voice input so users can talk to the bot instead of typing',
          'Publishable config, migrations and views following Laravel package conventions',
        ],
        responsibilities: [
          'Designed the package architecture, service provider and configuration layer',
          'Built the OpenRouter LLM integration and the intent-handling pipeline',
          'Implemented resume parsing and candidate/job search features',
          'Published and versioned the package on Packagist',
        ],
        challenges: [
          'Keeping the package framework-friendly — everything configurable without editing vendor code',
          'Turning free-form LLM output into structured data the host application can safely use',
        ],
        outcome: 'A reusable, installable package that lets any Laravel recruitment platform add an AI chatbot without building it from scratch.',
        screenshots: [],
      },
      {
        tag: 'Boilerplate',
        name: 'Laravel API Boilerplate',
        desc: 'Production-ready Laravel starter kit with authentication, RBAC, and a standardized REST API response layer — reused as the foundation across client projects.',
        feats: ['Sanctum Auth', 'RBAC', 'API Responses', 'Rate Limiting'],
        tech: 'Laravel · Sanctum · MySQL',
        links: [],
        highlight: false,
        role: 'Backend Developer',
        longDescription:
          'A production-ready Laravel starter kit used as the base for new API projects. It bundles the pieces every client project needs on day one — authentication, roles and permissions, consistent JSON responses and sensible security defaults — so new projects start from a tested foundation instead of an empty skeleton.',
        highlights: [
          'Token-based API authentication with Laravel Sanctum',
          'Role-based access control with middleware and policies',
          'Standardized success/error JSON response format across all endpoints',
          'Rate limiting and request validation through Form Requests',
          'Clean folder structure with services and API resources',
        ],
        responsibilities: [
          'Built the authentication and RBAC layer',
          'Designed the shared API response and exception-handling format',
          'Documented setup so other developers could start new projects quickly',
        ],
        challenges: ['Keeping the boilerplate generic enough to fit very different client projects'],
        outcome: 'Faster project kick-off and a consistent API contract for frontend and mobile teams across projects.',
        screenshots: [],
      },
      {
        tag: 'AI Integration',
        name: 'AI Chatbot Engine',
        desc: 'Reusable AI chatbot engine integrating OpenRouter / OpenAI models into Laravel apps, with intent detection and conversational context handling.',
        feats: ['Intent Detection', 'Context Memory', 'OpenRouter API'],
        tech: 'Laravel · OpenAI · Livewire',
        links: [],
        highlight: false,
        role: 'Backend Developer',
        longDescription:
          'A reusable chatbot engine for Laravel applications that connects to OpenAI and OpenRouter models. It detects user intent, keeps conversation context across messages and routes each request either to an application action or to the LLM for a free-form answer. The chat UI is built with Livewire for a real-time feel without a separate SPA.',
        highlights: [
          'Intent detection to route messages to the correct handler',
          'Conversation context memory across a chat session',
          'Pluggable model provider — OpenAI or any OpenRouter model',
          'Livewire-powered real-time chat interface',
        ],
        responsibilities: [
          'Built the LLM provider integration and prompt handling',
          'Implemented intent detection and context management',
          'Developed the Livewire chat component',
        ],
        challenges: ['Controlling token usage while still giving the model enough conversation context'],
        outcome: 'The engine became the foundation for the chatbot features later shipped in JobBot and the AI Job Portal.',
        screenshots: [],
      },
      {
        tag: 'Multi-Tenant SaaS',
        name: 'Multi-Tenant Hospital Management System',
        desc: 'Super-admin controlled, subdomain-based multi-tenant HMS with isolated tenant data, dynamic theming, and role-based access control.',
        feats: ['Tenant Isolation', 'Subdomain Tenancy', 'Dynamic Theming'],
        tech: 'Laravel · Vue.js · MySQL · Multi-Tenancy',
        links: [{ label: 'View project', href: 'https://hms.startupwebsupport.com/login' }],
        highlight: false,
        role: 'Full Stack Developer',
        longDescription:
          'A SaaS Hospital Management System where every hospital runs as its own tenant on its own subdomain. A super-admin onboards hospitals, and each hospital gets isolated data, its own branding and its own staff with role-based access.\n\nThe frontend is built with Vue.js on top of Laravel REST APIs.',
        highlights: [
          'Subdomain-based tenant identification and routing',
          'Tenant-specific data isolation so hospitals never see each other\'s data',
          'Dynamic branding — logo, colours and theme per tenant',
          'Super-admin panel to create, manage and suspend tenants',
          'Role-based access for doctors, staff and administrators',
          'Tenant-aware asset handling and REST APIs',
        ],
        responsibilities: [
          'Implemented tenant resolution, onboarding and data isolation',
          'Built REST APIs and Vue.js screens for core hospital modules',
          'Implemented RBAC with roles and permissions per tenant',
        ],
        challenges: [
          'Making every query, file and cache key tenant-aware without leaking data between tenants',
          'Supporting per-tenant theming without duplicating frontend code',
        ],
        outcome: 'One codebase serving multiple hospitals, each with its own isolated, branded workspace.',
        screenshots: [],
      },
      {
        tag: 'Recruitment',
        name: 'AI Job Portal',
        desc: 'Full recruitment platform with an AI-powered chatbot for candidate assistance, resume parsing, skill extraction, and job recommendations.',
        feats: ['Job Recommendations', 'Resume Parsing', 'Employer Dashboard'],
        tech: 'Laravel · Livewire · AI · MySQL',
        links: [],
        highlight: false,
        role: 'Full Stack Developer',
        longDescription:
          'A complete recruitment platform for candidates and employers. Employers post jobs and manage applicants from a dashboard; candidates search, apply and get help from an AI assistant. Uploaded resumes are parsed by an LLM to extract skills, which power better search and job recommendations.',
        highlights: [
          'Candidate and employer workflows with separate dashboards',
          'Job posting, search and application tracking',
          'AI chatbot that helps candidates find relevant jobs',
          'Resume parsing and skill extraction using LLMs',
          'Skill-based job recommendations',
        ],
        responsibilities: [
          'Built candidate and employer modules with Livewire',
          'Integrated the AI chatbot and resume-parsing pipeline',
          'Designed the database schema for jobs, applications and skills',
        ],
        challenges: ['Normalizing skills extracted from very different resume formats so matching stays accurate'],
        outcome: 'An end-to-end hiring platform where AI reduces manual resume screening for employers.',
        screenshots: [],
      },
      {
        tag: 'Food-Tech',
        name: 'MealBoy — Restaurant Ordering System',
        desc: 'Complete food ordering platform with cart, checkout, order lifecycle, user roles, and admin order tracking.',
        feats: ['Cart & Checkout', 'Order Tracking', 'Admin Dashboard'],
        tech: 'Laravel · Livewire · MySQL · REST API',
        links: [{ label: 'View project', href: 'https://mealboy.ipistisdemo.com' }],
        highlight: false,
        role: 'Laravel Developer',
        longDescription:
          'An online food ordering platform for restaurants. Customers browse the menu, add items to the cart and check out; the restaurant manages menu items and tracks every order through its lifecycle from an admin dashboard.',
        highlights: [
          'Menu browsing with categories and item options',
          'Cart and checkout flow',
          'Order lifecycle — placed, preparing, out for delivery, delivered',
          'Customer and admin roles',
          'Admin dashboard for menu and order management',
          'REST APIs for mobile/frontend consumption',
        ],
        responsibilities: [
          'Built the cart, checkout and order management modules',
          'Developed the admin dashboard with Livewire',
          'Exposed REST APIs for the ordering flow',
        ],
        challenges: ['Keeping order status consistent between the customer view and the admin dashboard'],
        outcome: 'A complete ordering system that lets a restaurant take and manage orders online.',
        screenshots: [],
      },
      {
        tag: 'Marketplace',
        name: 'Vedic Vaani — Multi-Vendor eCommerce Platform',
        desc: 'Backend APIs for a React multi-vendor store: vendor management, product catalogue, order workflows and role-based authentication.',
        feats: ['Vendor Mgmt', 'Product APIs', 'React Integration'],
        tech: 'Laravel · React · MySQL · REST API',
        links: [{ label: 'View project', href: 'https://vedicvaani-front.vercel.app/' }],
        highlight: false,
        role: 'Backend / API Developer',
        longDescription:
          'Vedic Vaani is a multi-vendor marketplace where several sellers list and sell products on one storefront. I built the Laravel REST APIs consumed by the React frontend — covering vendors, products, carts and orders.',
        highlights: [
          'Vendor onboarding and vendor-specific product management',
          'Product catalogue APIs with categories, filtering and pagination',
          'Cart, checkout and order workflows',
          'Admin control over vendors and orders',
          'Role-based authentication for customers, vendors and admins',
        ],
        responsibilities: [
          'Designed and built the REST APIs used by the React frontend',
          'Agreed API contracts with the frontend developers',
          'Implemented vendor and order business logic',
        ],
        challenges: ['Handling orders that contain products from multiple vendors'],
        outcome: 'A stable API layer that let the React team build the storefront independently.',
        screenshots: [],
      },
      {
        tag: 'Booking System',
        name: 'AutoInspectPro',
        desc: 'Appointment booking platform with calendar integration, real-time notifications, and role-based access.',
        feats: ['Calendar Booking', 'Notifications', 'RBAC'],
        tech: 'Laravel · MySQL',
        links: [{ label: 'View project', href: 'https://booking.smartcctvguard.com/login' }],
        highlight: false,
        role: 'Laravel Developer',
        longDescription:
          'An appointment booking platform for inspection services. Customers pick an available slot on a calendar, staff manage their schedule, and everyone is notified when bookings are created, changed or cancelled.',
        highlights: [
          'Calendar-based slot booking',
          'Notifications for new, updated and cancelled bookings',
          'Role-based access for admins, staff and customers',
          'Booking management dashboard',
        ],
        responsibilities: [
          'Built the booking and calendar availability logic',
          'Implemented notifications and role-based permissions',
        ],
        challenges: ['Preventing double-booking of the same slot'],
        outcome: 'Customers book online instead of over the phone, and staff see their schedule in one place.',
        screenshots: [],
      },
      {
        tag: 'NDIS Platform',
        name: 'Support on Wheels — NDIS Workforce Platform',
        desc: 'Multi-tenant NDIS workforce platform — database-per-tenant Laravel backend with 780+ REST endpoints across 9 modules, OTP-verified shifts, real-time WebSockets and a React Native app for three user roles.',
        feats: ['DB-per-Tenant', '780+ APIs', 'OTP Check-in/out', 'Reverb WebSockets', 'React Native App (3 Roles)'],
        tech: 'Laravel · stancl/tenancy · PostgreSQL · Redis · Sanctum · Spatie Permission · Laravel Reverb · React Native · AWS Lightsail',
        links: [],
        highlight: true,
        role: 'Full Stack Developer — backend, mobile apps & deployment (DDT Software)',
        longDescription:
          'Support on Wheels is a workforce platform for the NDIS (National Disability Insurance Scheme) sector. It connects participants, service providers and support workers on one platform to request support, assign workers and manage every shift from booking to completion.\n\nI built the backend as a modular Laravel application with database-per-tenant isolation (stancl/tenancy) and UUID keys, exposing 780+ REST endpoints across 9 modules. The same API powers the Vue.js web app and a React Native app for three roles — Worker, Participant and Provider — with real-time updates over Laravel Reverb WebSockets.',
        highlights: [
          'Database-per-tenant multi-tenancy with stancl/tenancy and UUID primary keys',
          '780+ REST endpoints organised across 9 modules',
          'Booking and shift lifecycle with OTP-verified check-in / check-out',
          'Claims and dispute handling with NDIS rate-band pricing',
          'Sanctum authentication and Spatie role-based permissions',
          'Live location tracking and real-time updates over Laravel Reverb WebSockets',
          'One React Native app for three roles — Worker, Participant and Provider',
        ],
        responsibilities: [
          'Designed and built the modular, multi-tenant Laravel backend',
          'Implemented the booking/shift lifecycle, OTP verification, claims and pricing logic',
          'Built the React Native app with its Worker, Participant and Provider roles',
          'Set up production on AWS Lightsail — Nginx, wildcard SSL via DNS-01 challenge, Supervisor queue workers, Reverb as a systemd service',
          'Set up CI/CD with GitHub Actions',
        ],
        challenges: [
          'Keeping one API contract in sync across backend, web and the mobile app',
          'Wildcard SSL for tenant subdomains — solved with DNS-01 challenge certificates',
          'Running WebSockets and queue workers reliably in production with systemd and Supervisor',
        ],
        outcome: 'A production multi-tenant platform where every provider gets an isolated database, and participants, providers and workers coordinate shifts in real time across web and mobile.',
        screenshots: [],
      },
      {
        tag: 'Enterprise',
        name: 'Tenon ClientSphere — Attendance & Compliance Platform',
        desc: 'Enterprise attendance and compliance platform — ECharts dashboard, compliance document tracking, payroll export and scheduled notifications on a 40M-row Microsoft SQL Server database.',
        feats: ['Attendance Dashboard', 'Compliance Tracking', 'Payroll Export', '40M-row MSSQL'],
        tech: 'Laravel · Inertia.js · Vue 3 · Microsoft SQL Server · ECharts · Laravel Octane',
        links: [],
        highlight: false,
        role: 'Full Stack Developer (DDT Software)',
        longDescription:
          'Tenon ClientSphere is an enterprise attendance and compliance platform. It tracks employee attendance, compliance documents and payroll data stored in Microsoft SQL Server, with a Laravel + Inertia.js + Vue 3 frontend.\n\nBesides building new features, I worked on performance: diagnosing slow sync on a 40-million-row attendance table, fixing PHP-FPM pool exhaustion in production, and planning the upgrade from PHP 8.2 to 8.5 and the move to Laravel Octane (Swoole).',
        highlights: [
          'Attendance dashboard with ECharts visualisations',
          'Compliance document tracking',
          'Payroll / salary export',
          'Notification system driven by 11 scheduled commands',
          'Role-ID based access control',
          'Dark / light theming',
        ],
        responsibilities: [
          'Built the attendance dashboard, compliance tracking and payroll export',
          'Built the scheduled-command notification system',
          'Moved permissions from role-name strings to role-ID based access control',
          'Diagnosed sync performance on a 40M-row MS SQL Server table',
          'Fixed PHP-FPM pool exhaustion and planned the PHP 8.2 → 8.5 and Laravel Octane (Swoole) migration',
        ],
        challenges: [
          'Querying and syncing a 40M-row attendance table without slowing the application',
          'Production outages caused by PHP-FPM worker pool exhaustion',
        ],
        outcome: 'A faster, more stable attendance platform with a clear upgrade path to PHP 8.5 and Laravel Octane.',
        screenshots: [],
      },
    ],
  },

  testimonials: {
    heading: 'Testimonials',
    items: [],
  },
  // Note: each testimonial item shape: { name, role, quote, imageUrl, rating (1-5) }

  certifications: {
    heading: 'Learning & Courses', // not shown — headings are automatic (src/certifications.js)
    items: [
      { type: 'learning', label: 'LLM Application Development', sub: 'RAG & AI agents' },
      { type: 'learning', label: 'Laravel Octane (Swoole)', sub: 'Long-running PHP for high traffic' },
    ],
  },

  education: {
    heading: 'Education',
    items: [
      { title: 'Diploma in Computer Science', school: 'Suresh Gyan Vihar University', meta: '2024 · 7.5 CGPA' },
    ],
    highlightsHeading: 'Additional Highlights',
    highlights: [
      'Strong experience with multi-tenant SaaS systems',
      'Hands-on with AI chatbot & LLM integration',
      'Comfortable with product-based architectures',
      'Hands-on with performance optimization & debugging',
    ],
  },

  // Chat widget (src/components/ChatWidget.jsx) — Admin → Chatbot.
  // The AI model and its API key are in Firestore private/chatbot instead.
  chatbot: {
    enabled: true,
    launcherLabel: 'Ask about Vishwjeet',
    showTeaser: true,
    teaserDelay: 4,
    teaser: "Hi! I'm Vishwjeet's AI assistant. Ask me anything about his experience, projects or skills.",
    autoOpen: false,
    title: "Vishwjeet's AI assistant",
    subtitle: 'Type or use your voice',
    welcome:
      "Hi! I'm Vishwjeet's AI assistant. Ask me about the companies he has worked at, his projects, his skills or how to hire him. You can type, or tap the mic and ask out loud.",
    suggestions: [
      'Which companies has he worked at?',
      'What are his main skills?',
      'How does Support on Wheels work?',
      'Is he open to new roles?',
    ],
    offlineNote: "The AI is busy right now, so here's a quick answer from Vishwjeet's profile.",
    unknownAnswer: "I don't have that detail. Ask Vishwjeet directly, he usually replies quickly:",
    contactPrompt: 'Talk to Vishwjeet directly',
    readAloud: false,
    extraInfo: '',
  },
  footer: {
    heading: "Let's build something scalable.",
    subtext: 'Open to Full Stack / Laravel Developer roles and freelance projects — product and SaaS teams, remote or on-site in Delhi NCR, and clients worldwide.',
    ctaEmail: 'info@vishwjeet.in',
    ctaPhone: '+91 9546977391',
    ctaProjectLabel: 'View live HMS project',
    ctaProjectUrl: 'https://hms.startupwebsupport.com/login',
    socials: [
      { label: 'GitHub', href: 'https://github.com/vishwjeet-45' },
      { label: 'LinkedIn', href: 'https://linkedin.com/in/vishwjeet45' },
      { label: 'Email', href: 'mailto:info@vishwjeet.in' },
      { label: 'LeetCode', href: 'https://leetcode.com/vishwjeet-45' },
      { label: 'Packagist', href: 'https://packagist.org/packages/ddt/jobbot' },
    ],
    copyright: '© 2026 Vishwjeet Kumar · Aurangabad, Bihar, India',
  },
};
