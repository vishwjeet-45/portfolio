# Admin Panel Setup Guide (Hinglish)

Aapke portfolio me ab ek `/admin` panel hai jaha se **Header, Hero, Summary,
Skills, Experience, Projects, Testimonials, Certifications, Education, aur
Footer** — sab kuchh edit ho sakta hai. Testimonials aur Hero photo ke liye
image upload bhi hai, aur agar image na daalo to sirf text dikhega (jaisa
abhi hai).

Ye sab **Firebase** (free) use karke kaam karta hai:
- **Firestore** → saara text data store hota hai
- **Storage** → uploaded images store hoti hain
- **Authentication** → sirf aap admin panel me login kar sako

---

## Step 1 — Firebase project banao

1. https://console.firebase.google.com pe jao → **Add project**
2. Naam do (e.g. `vishwjeet-portfolio`) → project create karo (Google
   Analytics skip kar sakte ho)

## Step 2 — Web app add karo aur config copy karo

1. Project overview me `</>` (Web) icon click karo
2. App nickname do → **Register app**
3. Jo `firebaseConfig` object dikhega, usme se values copy karo
4. Is project ke root me `.env.example` ko `.env` naam se copy karo aur
   values fill karo:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

## Step 3 — Firestore Database enable karo

1. Firebase Console → **Build → Firestore Database → Create database**
2. **Production mode** select karo, location choose karo → Create
3. **Rules** tab me jao, is repo ki `firestore.rules` file ka content
   paste karke **Publish** karo (ye ensure karta hai ki content sabko
   dikhe but sirf logged-in admin edit kar sake)

## Step 4 — Storage enable karo (images ke liye)

1. Firebase Console → **Build → Storage → Get started**
2. Default location accept karo → Done
3. **Rules** tab me is repo ki `storage.rules` file ka content paste
   karke **Publish** karo

## Step 5 — Authentication enable karo aur apna admin account banao

1. Firebase Console → **Build → Authentication → Get started**
2. **Sign-in method** tab → **Email/Password** → Enable → Save
3. **Users** tab → **Add user** → apna email + password daalo

   Yehi email/password aap `/admin/login` pe use karoge. Koi public
   signup form nahi hai, isliye site secure rehti hai.

## Step 5.5 — Cloudinary setup karo (image uploads ke liye — free, no card)

Firebase Storage ke liye card chahiye, isliye images (Hero photo,
Testimonial photos, Project screenshots) ke liye hum **Cloudinary** use
kar rahe hain — bilkul free, koi card nahi maangta.

1. https://cloudinary.com/users/register/free pe jao → free account banao
2. Login karne ke baad **Dashboard** pe upar apka **"Cloud name"** dikhega
   — usko copy karo
3. Left sidebar → **Settings (gear icon) → Upload** tab pe jao
4. **"Upload presets"** section me **"Add upload preset"** click karo
5. **Signing Mode** ko **"Unsigned"** kar do (bahut zaroori — isse hi
   browser se directly upload ho payega bina backend ke)
6. Preset name kuch bhi rakho (ya default rehne do) → **Save**
7. Us preset ka naam copy karo

`.env` file me ye 2 lines add karo:

```
VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
VITE_CLOUDINARY_UPLOAD_PRESET=your-preset-name
```

Vercel Environment Variables me bhi yehi 2 keys add karke redeploy karna
mat bhoolna.

## Step 6 — Locally test karo

```bash
npm install
npm run dev
```

- Site: `http://localhost:5173/`
- Admin: `http://localhost:5173/admin` (login page pe redirect hoga)

Login karke koi bhi section edit karo → **Save changes** → site turant
update ho jayegi (real-time).

## Step 7 — Vercel pe deploy karo

1. Vercel dashboard → aapka `portfolio` project → **Settings →
   Environment Variables**
2. `.env` ki saari 6 keys yaha bhi add karo (Production + Preview dono
   environment ke liye)
3. **Redeploy** karo (Deployments tab → latest deployment → "..." →
   Redeploy) taaki naye env vars apply ho jayein

Bas — ab `https://<your-domain>/admin` pe jaake login karo aur poora
site edit karo.

---

### Notes

- Testimonials section tabhi dikhta hai jab kam se kam ek testimonial
  add ho — khaali hone par woh section site pe hide rehta hai.
- Hero photo aur testimonial photos optional hain — na daalo to sirf
  text dikhega, exactly jaisa aapne bola tha.
- Sirf **ek** admin account rakhna recommended hai (jo aapne Step 5 me
  banaya). Chaho to Authentication → Users me se aur add kar sakte ho.
- Har project card ab **clickable** hai — click karne pe ek detail page
  khulta hai jaha full description aur **screenshots gallery** (max 8
  images) dikhti hai. Admin panel → Projects → har project ke andar
  "Full description" aur "Screenshots" fields se manage karo.
- Project detail page pe **comments + star rating** section hai — koi
  bhi visitor apna naam, rating (1-5 stars), aur comment daal sakta hai
  (email/phone optional, sirf record ke liye — publicly kabhi nahi
  dikhta). Naye comments turant live dikhte hain.
- **Admin panel → Comments tab** se aap sabhi comments dekh sakte ho,
  koi ajeeb/spam comment ho to **hide** (site se turant gayab ho jayega)
  ya **permanently delete** kar sakte ho.
- Testimonials me bhi ab **star rating** field hai — admin panel me
  har testimonial ke saath 1-5 stars select kar sakte ho.

### ⚠️ Zaroori — Firestore rules dobara update karo

Comments feature ke liye Firestore rules me naya rule add hua hai. Agar
aapne pehle wali rules already publish kar rakhi hain, to **dobara**
Firebase Console → Firestore Database → Rules me jaake is repo ki
naya `firestore.rules` file ka poora content paste karke **Publish**
karna zaroori hai — warna comments submit/manage nahi ho payenge.

### Resume upload

- **Admin panel → Hero → "Resume (PDF upload)"** se nayi resume PDF upload
  karo, phir **Save changes** dabao. "Download Resume" button turant nayi
  file dega.
- PDF Cloudinary pe "raw" file ke roop me upload hoti hai. Agar download
  link 401/blocked aaye to Cloudinary Console → **Settings → Security** me
  **"Allow delivery of PDF and ZIP files"** ON kar do.

### Project detail page — extra content

- Har project me ab ye fields hain: **My role, Key features, My
  contribution, Challenges & solutions, Outcome** — sab detail page pe
  alag sections me dikhte hain (khaali fields hide rehte hain).
- **Resume se content update:** naya resume aane par `src/defaultContent.js`
  update hota hai. Live site Firestore se chalti hai, isliye admin panel me
  upar **"Apply latest resume content"** button dabao, review karo, phir
  **Save changes**. Ye Summary, Skills, Experience, Hero text, Footer subtext
  aur Projects ka text replace karta hai — photos, screenshots, links,
  testimonials aur projects ka order safe rehta hai (deleted projects wapas
  nahi aate).

### Redesign (2026-11) — naye admin options

- **Hero → Banner photo:** right side wali photo yaha se badlo. Transparent
  background wali PNG/WebP sabse achhi lagti hai. Khaali chhodoge to bundled
  photo (`public/images/vishwjeet-kumar-full-stack-developer-*.webp`) dikhegi.
- **About (photo & stats):** about photo, philosophy, strengths aur stats.
  Stats hamesha real numbers rakho.
- **Services:** "My Services" cards (icon: web / laravel / vue / api / mobile
  / ui / cloud / database).
- **Skills → Icon cards:** top row ke technology cards.

### SEO — kaise kaam karta hai

- `npm run build` ke baad `scripts/prerender.mjs` home, har project page aur
  404 page ko static HTML me render karta hai (Firestore content build time pe
  fetch hota hai), aur `sitemap.xml` + `robots.txt` banata hai.
- Admin se content badalne par live site turant update hoti hai, lekin
  Google ko jo static HTML milta hai wo **agle deploy** pe update hota hai.
  Bada content change karne ke baad Vercel pe ek redeploy kar dena.
- Project URLs ab `/projects/<slug>` hain (jaise `/projects/support-on-wheels`).
  Purane `/projects/0` links naye URL pe redirect ho jaate hain.

## Blog

Admin → **Blog** tab → **New post**. Title, short summary, cover image, tags,
publish date and the article (Markdown: `## heading`, `**bold**`, `- list`,
```` ``` ```` code, **Insert image** button uploads to Cloudinary). Turn
**Publish on website** ON and press **Save & publish**. Drafts stay admin-only.

- Public pages: `/blog` (all posts, tag filter) and `/blog/<slug>`.
- Posts are stored in the Firestore `blogs` collection (one document per post,
  document ID = slug), not in `site/content` — so the main content document
  never grows. Blog posts are saved from the Blog tab itself, not with
  "Save changes".
- Don't change a post's URL after publishing — shared links would break.

### One-time setup (required)

1. **Firestore rules** — Firebase Console → Firestore → Rules → paste the
   whole `firestore.rules` file from this repo → **Publish**. It adds the
   `blogs` (public reads published posts only) and `private` (admin only)
   rules. Without this the Blog tab shows a load error.
2. **Auto rebuild (recommended)** — posts appear on /blog immediately, but
   Google/WhatsApp/Facebook get the post's title and banner from the
   prerendered HTML, which updates on deploy. Vercel → Project → Settings →
   Git → **Deploy Hooks** → create one for branch `main` → paste its URL in
   Admin → Blog → *Auto rebuild* → Save. Every publish then triggers a
   rebuild (1–2 min). The URL is stored in Firestore `private/settings`,
   readable only by the signed-in admin.

## Hide / show a project

Admin → Projects → each project has a **Show on website** switch. OFF hides it
from the slider, its detail page and the sitemap (data is kept). Press
**Save changes** afterwards.

## Analytics (page views)

Admin → **Analytics** shows how many people opened the site, the home page,
each project and each blog post, plus the totals.

- **Views** — how many times a page was opened. Counted once per page per
  browser session, so a refresh doesn't add a view.
- **Visitors** — how many different browsers opened it.
- Not counted: localhost/dev, bots and headless browsers, and your own
  browser (switched off automatically when you open the admin panel; the
  checkbox in the Analytics tab turns it back on). On another device, open
  the admin panel there once to stop it counting too.
- Counters are stored in the Firestore `pageViews` collection; visitors can
  only add 1, only the signed-in admin can read or reset them.

### One-time setup (required)

Firebase Console → Firestore → Rules → paste the whole `firestore.rules` file
from this repo → **Publish**. Until then nothing is counted and the
Analytics tab shows a load error.

## Contact form, WhatsApp button & SMTP

- **Query form** (Contact section) → `POST /api/contact` (Vercel serverless
  function in `api/contact.js`). Each query is saved in Firestore
  (`private/q-…`, admin-only) and emailed with Reply-To = the visitor, so you
  can answer by simply replying. Spam protection: hidden honeypot field + max
  5 queries per IP per 10 minutes.
- **Admin → Queries**: inbox of all queries (new/read, reply by email or
  WhatsApp, delete). Shows "email failed" with the error if SMTP failed.
- **Admin → Email / SMTP**: server, port, login, SMTP key, from/to email and a
  **Send test email** button. Stored in Firestore `private/smtp` (only the
  signed-in admin and the server can read it; the key is never shown again).
  Brevo values: server `smtp-relay.brevo.com`, port `587`, login from Brevo →
  SMTP & API, key from "Generate SMTP key". The from address must be on a
  domain verified in Brevo (vishwjeet.in is: DKIM + SPF records are set).
- **WhatsApp**: floating "Chat on WhatsApp" button on every public page + in
  Contact. Number = Admin → Hero → *WhatsApp number* (falls back to Phone).

### One-time setup (required for the form to send)

The server function reads the admin-only SMTP settings with a Firebase
service account. The repo is public, so the key goes in Vercel, not in code:

1. Firebase Console → ⚙ Project settings → **Service accounts** →
   **Generate new private key** → a `.json` file downloads.
2. Vercel → project → Settings → **Environment Variables** → add
   `FIREBASE_SERVICE_ACCOUNT` = the **entire contents** of that JSON file
   (Production + Preview) → Save.
3. Vercel → Deployments → latest → **Redeploy**.
4. Admin → Email / SMTP → **Send test email**.

If Brevo rejects the test with an "unauthorized IP" error: Brevo → Security →
**Authorized IPs** → deactivate IP blocking (Vercel's server IPs change, so
they can't be whitelisted).

## Resume (PDF) — edit, add, upload

Admin → **Resume (PDF)**:

- Every part of the resume is editable: header, sections, items (jobs / projects / education) and bullets — each can be **added**, edited, deleted, moved up/down, and a section can be hidden from the PDF (eye icon). **+ Add section** adds new sections (Certifications, Achievements, …).
- **Save draft** stores the edits without changing the live resume. **Preview PDF** shows the exact PDF (and its page count). **Publish** makes it live.
- **Upload PDF** makes a ready-made PDF live instead (max ~975 KB). The editor content stays saved — Publish again any time to switch back.
- **Published versions** keeps the last 10; any of them can be opened or made live again.

How it works: content and PDFs are stored in Firestore `private/resume` and `private/resumefile-…` (admin-only, no rule changes needed). `/resume.pdf` is served by `api/resume.js` (needs the same `FIREBASE_SERVICE_ACCOUNT` as the contact form) with a 1-minute cache, so a publish shows up within about a minute. Until something is published — or if Firestore can't be reached — it serves `public/resume-default.pdf`.

## Testimonials (client reviews)

- Share **vishwjeet.in/review** with clients (it's not in the menu, sitemap or search results). Their review is saved as **Pending** and you get an email (if Email / SMTP is set up).
- Admin → **Testimonials**: Approve (shows on the site), Reject / Hide, Edit, Delete, **Feature** (always first) and move up/down. **+ Add manually** adds a review you received on LinkedIn, email or WhatsApp — only with the person's permission.
- Data: Firestore `testimonials` (public can read approved ones only); the submitter's email is in `private/tcontact-<id>`, never public. The form posts to `api/testimonial.js` (needs `FIREBASE_SERVICE_ACCOUNT`).
- **Firestore rules:** the `match /testimonials/{id}` block in `firestore.rules` must be published (Firebase Console → Firestore → Rules → paste the whole file → Publish). Until then the admin tab can't load testimonials and the site shows none.
