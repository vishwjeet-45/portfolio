// Starting content for Admin → Resume (the resume as of Dec 2026). Used only
// until the first "Save" — after that the editor loads Firestore private/resume.
//
// Section types:
//   text    — a paragraph                       { text }
//   skills  — "Label: value" lines              { items: [{ label, value }] }
//   entries — jobs / projects / education       { items: [{ title, subtitle, date, bullets: [] }] }
//   list    — plain bullet list                 { items: [string] }
export const resumeSeed = {
  name: 'VISHWJEET KUMAR',
  headline: 'Full Stack Laravel & Vue.js Developer | PHP, React, React Native, AWS',
  contact: [
    'Aurangabad, Bihar, India (Open to Delhi NCR / Remote) | +91 9546977391 | info@vishwjeet.in',
    'Portfolio: vishwjeet.in | LinkedIn: linkedin.com/in/vishwjeet45 | GitHub: github.com/vishwjeet-45',
  ],
  fileName: 'Vishwjeet-Kumar-Resume',
  sections: [
    {
      type: 'text',
      title: 'Professional Summary',
      text: 'Full Stack Laravel & Vue.js Developer with 3.5+ years of experience building multi-tenant SaaS platforms, REST APIs, mobile apps and AI-enabled products with PHP, Laravel, Vue.js, React.js and React Native. Built the backend of a database-per-tenant NDIS workforce platform with 780+ API endpoints across 9 modules, real-time WebSockets and a React Native app for three user roles. Experienced in performance tuning on PostgreSQL, MySQL, Microsoft SQL Server and Redis, including tables with 40M+ rows, and in AWS deployment, CI/CD with GitHub Actions and Linux server administration. Author of two open-source packages: JobBot, a Laravel AI chatbot package on Packagist, and @vishwjeet/vue-scheduler, a zero-dependency Vue 3 scheduler on npm.',
    },
    {
      type: 'skills',
      title: 'Technical Skills',
      items: [
        { label: 'Languages', value: 'PHP 8, JavaScript (ES6+), TypeScript, SQL, HTML5, CSS3' },
        { label: 'Backend', value: 'Laravel, Laravel Octane (Swoole), CodeIgniter, Livewire, RESTful API Design, Repository Pattern, Modular Architecture, Queues, Jobs, Events, Scheduled Commands, Webhooks' },
        { label: 'Frontend and Mobile', value: 'Vue.js 3, Inertia.js, Pinia, React.js, React Native, Tailwind CSS, Bootstrap, ECharts' },
        { label: 'Databases and Caching', value: 'PostgreSQL, MySQL, Microsoft SQL Server (MSSQL), Redis, Eloquent ORM, Indexing, Query Optimization' },
        { label: 'Authentication and Security', value: 'Laravel Sanctum, JWT, OTP Authentication, Role-Based Access Control (Spatie Permissions)' },
        { label: 'Multi-Tenancy and Real-Time', value: 'stancl/tenancy (Database-per-Tenant), Subdomain Tenancy, Laravel Reverb, WebSockets, Live Location Tracking' },
        { label: 'AI and LLM', value: 'OpenAI API, OpenRouter, LLM Integration, Resume Parsing, Skill Extraction, Intent-Based Chatbots' },
        { label: 'Cloud and DevOps', value: 'AWS (EC2, S3, Lightsail), Ubuntu Linux, Nginx, Apache, PHP-FPM, Supervisor, systemd, SSL/TLS, Docker, Git, GitHub Actions CI/CD, Vercel, Firebase' },
        { label: 'Tools', value: 'Git, GitHub, Postman, Composer, npm, VS Code' },
      ],
    },
    {
      type: 'entries',
      title: 'Professional Experience',
      items: [
        {
          title: 'Full Stack Developer',
          subtitle: 'DDT Software & Ecommerce Pvt Ltd, New Delhi',
          date: 'Sep 2025 – Present',
          bullets: [
            'Built the backend of Support on Wheels, a multi-tenant NDIS workforce platform, using modular Laravel with database-per-tenant isolation (stancl/tenancy), UUID keys and 780+ REST API endpoints across 9 modules.',
            'Implemented the booking and shift lifecycle with OTP-verified check-in and check-out, Laravel Sanctum authentication, Spatie role-based permissions, claims and dispute handling, and NDIS rate-band pricing.',
            'Built a React Native app for Worker, Participant and Provider roles with live location tracking and real-time updates over Laravel Reverb WebSockets, sharing one API contract with the Vue.js web app.',
            'Set up production on AWS Lightsail: Nginx, wildcard SSL via DNS-01 challenge, Supervisor queue workers, Reverb as a systemd service and GitHub Actions CI/CD.',
            'Diagnosed sync performance on a 40M-row Microsoft SQL Server attendance table and fixed PHP-FPM pool exhaustion for an enterprise attendance and compliance platform; planned its upgrade from PHP 8.2 to 8.5 and move to Laravel Octane (Swoole).',
            'Built and maintain JobBot, an open-source Laravel AI chatbot package on Packagist with resume parsing, candidate and job search, voice input and configurable intents.',
          ],
        },
        {
          title: 'Laravel / PHP Developer',
          subtitle: 'Ipistis Technologies',
          date: 'Aug 2024 – Sep 2025',
          bullets: [
            'Developed Laravel applications and REST APIs for eCommerce, service-booking and business workflow platforms.',
            'Implemented authentication, roles and permissions using middleware, policies and API security patterns.',
            'Built dynamic modules with Laravel Livewire and defined API contracts with frontend developers.',
            'Improved database performance with eager loading, pagination, Redis caching and SQL query optimization across MySQL, PostgreSQL and MSSQL.',
            'Integrated third-party services and handled deployments, code reviews and production issue resolution.',
          ],
        },
        {
          title: 'Laravel / PHP Developer',
          subtitle: 'Hilt Web Solutions',
          date: 'Mar 2023 – Aug 2024',
          bullets: [
            'Built web application features and reusable backend modules using Laravel and CodeIgniter.',
            'Implemented authentication, form validation, CRUD workflows and database-backed business logic.',
            'Integrated payment gateways and third-party APIs; optimized SQL queries and maintained production applications.',
          ],
        },
      ],
    },
    {
      type: 'entries',
      title: 'Projects',
      items: [
        {
          title: 'JobBot – Open-Source Laravel AI Chatbot Package',
          subtitle: 'Tech: PHP, Laravel, OpenRouter, OpenAI API | packagist.org/packages/ddt/jobbot',
          date: '',
          bullets: ["Installable Laravel package (composer require) that adds an AI recruitment assistant to any Laravel app: intent detection, resume parsing, candidate and job search over the host app's own data, and voice input."],
        },
        {
          title: 'Tenon ClientSphere – Attendance and Compliance Platform',
          subtitle: 'Tech: Laravel, Inertia.js, Vue 3, Microsoft SQL Server, ECharts, Laravel Octane',
          date: '',
          bullets: ['Built an attendance dashboard with ECharts, compliance document tracking, payroll and salary export, and a notification system driven by 11 scheduled commands; moved permissions to role-ID based access control and added dark/light theming.'],
        },
        {
          title: 'Multi-Tenant Hospital Management System',
          subtitle: 'Tech: Laravel, Vue.js, MySQL, Multi-Tenancy, RBAC | Live: hms.startupwebsupport.com',
          date: '',
          bullets: ['Built subdomain-based tenant management with per-tenant data isolation, dynamic branding, role-based access, tenant-aware asset handling and REST APIs.'],
        },
        {
          title: 'AI Job Portal',
          subtitle: 'Tech: Laravel, Livewire, MySQL, LLM Integration',
          date: '',
          bullets: ['Built candidate and employer workflows with job posting, applications, search and dashboards, plus an AI chatbot assistant, LLM resume parsing and skill extraction for job recommendations.'],
        },
        {
          title: 'Vedic Vaani – Multi-Vendor eCommerce Platform',
          subtitle: 'Tech: Laravel, PHP, MySQL, REST APIs, React',
          date: '',
          bullets: ['Developed backend APIs for a React multi-vendor store: vendor management, product catalogue, order workflows and role-based authentication.'],
        },
        {
          title: 'Personal Portfolio and CMS – vishwjeet.in',
          subtitle: 'Tech: React 19, Vite, Tailwind CSS, Firebase (Firestore, Auth), Vercel Serverless Functions, Cloudinary',
          date: '',
          bullets: ['Built a prerendered, SEO-optimized portfolio with an admin panel to manage content, projects and a blog, and a contact form that emails queries over SMTP and stores them in an admin inbox.'],
        },
      ],
    },
    {
      type: 'entries',
      title: 'Education',
      items: [
        { title: 'Diploma in Computer Science', subtitle: 'Suresh Gyan Vihar University | CGPA: 7.5', date: '2024', bullets: [] },
      ],
    },
  ],
};

// Blank sections for the "Add section" buttons.
export const newSection = {
  text: () => ({ type: 'text', title: 'New Section', text: '' }),
  skills: () => ({ type: 'skills', title: 'New Section', items: [{ label: '', value: '' }] }),
  entries: () => ({ type: 'entries', title: 'New Section', items: [{ title: '', subtitle: '', date: '', bullets: [''] }] }),
  list: () => ({ type: 'list', title: 'New Section', items: [''] }),
};
