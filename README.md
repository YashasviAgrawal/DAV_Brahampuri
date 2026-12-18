# D.A.V. Senior Secondary School — Website

A dynamic, multi-page school website with an admin panel and an AI assistant ("DAV Sahayak").

## What's inside

**Public pages:** Home, About (history, vision, mission, values, principal's message), Academics, Admissions (process, age criteria, documents, fees and an enquiry form), Facilities, Gallery (albums with a lightbox), News & Events, Faculty, FAQs, Contact (details, form and Google map) and Mandatory Public Disclosure.

**Admin panel** at `/admin`:

- **Site content:** every heading, paragraph, list, image, contact detail and setting on the site, grouped as School details, Contact & social, Home page, About & principal, Academics, Admissions, Mandatory disclosure and AI assistant.
- **Collections:** add, edit, hide or delete Notices, Events, Gallery photos, Faculty, Facilities, Achievements, Testimonials and FAQs.
- **Enquiries:** every Admissions and Contact form submission, with New, Contacted and Closed status.
- **Uploads:** upload images and PDFs from any image field (8 MB max).
- **Accounts:** change your password and add or remove other admins.
- **Dashboard:** counts, the latest enquiries, and a "Please check these details" list of school facts that came from public listings and still need confirming.

**AI assistant:** a chat button on every page. It answers only from what's in the admin panel (site content, FAQs, notices, events, facilities, faculty and an extra notes box), in English or Hindi, and points people to the office or the enquiry form when it doesn't know. Without an API key it runs in basic mode and uses published school records and exact FAQ matches.

## Tech stack

| Part | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4; colours taken from the school logo (DAV orange `#e2582a`, charcoal and cream) |
| Database | Prisma ORM with SQLite by default (one file, no database server needed). PostgreSQL and MySQL work by changing one line. |
| Admin login | Email and password (bcrypt hashed) with a signed, http-only session cookie (jose) |
| AI | Gemini via the official `@google/genai`, streamed replies |
| Icons and fonts | lucide-react, Poppins and Playfair Display (Google Fonts via `next/font`) |

## Run it on your computer

You need Node.js 20 or newer.

```bash
npm install                 # also generates the Prisma client
cp .env.example .env        # then edit .env (see below)
npm run setup               # creates the database and fills it with starter content
npm run dev                 # open http://localhost:3000
```

Log in at http://localhost:3000/admin/login with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`. The first login creates that admin account; change the password afterwards from **My account**.

To check a production build locally:

```bash
npm run build
npm start
```

## Environment variables

| Variable | Required | What it does |
| --- | --- | --- |
| `DATABASE_URL` | yes | `file:./dev.db` for SQLite, or a PostgreSQL/MySQL connection string |
| `ADMIN_EMAIL` | yes, first run | Email of the first admin account |
| `ADMIN_PASSWORD` | yes, first run | Password of the first admin account |
| `AUTH_SECRET` | yes in production | Long random string used to sign login sessions (32+ characters). Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `GEMINI_API_KEY` | for full AI answers | Gemini API key from https://aistudio.google.com/apikey. Without it, the assistant uses published school records and exact FAQ matches. |
| `GEMINI_MODEL` | no | Defaults to `gemini-3.5-flash-lite` |
| `SITE_URL` | recommended | Public address, for example `https://www.davbrahampuri.in`. Used for the sitemap and link previews. |
| `UPLOAD_DIR` | no | Where admin uploads are saved. Defaults to `./uploads` |
| `INSECURE_COOKIES` | no | Set to `true` only if the live site runs on plain http without SSL |

### About the AI assistant

- **Where it gets answers:** the code is in `src/app/api/chat/route.ts`, and the knowledge it reads is assembled in `src/lib/knowledge.ts`. Change what it knows from **Admin › AI assistant**, the FAQs and the other content pages; no code changes are needed.
- The server streams Gemini replies and uses published school records and exact FAQ matches if Gemini is unavailable.
- Set GEMINI_API_KEY and GEMINI_MODEL in the server environment. Keep the key private and restart the server after editing .env.
- **Cost control:** each visitor is limited to 20 messages a minute, and replies are kept short.

## Deploying

### Option A: VPS or Hostinger VPS (recommended, works with SQLite)

```bash
# on the server, inside the project folder
npm ci
cp .env.example .env && nano .env        # set real values, a strong AUTH_SECRET and SITE_URL
npm run setup                            # first time only
npm run build
npm i -g pm2
pm2 start npm --name dav-school -- start # runs on port 3000
pm2 save && pm2 startup
```

Put nginx (or Hostinger's proxy) in front, forwarding your domain to `http://127.0.0.1:3000`, and turn on SSL (for example, `certbot --nginx`). Back up `prisma/dev.db` and the `uploads/` folder regularly; together they hold all the school's content.

To update later: copy the new code, then run `npm ci && npx prisma db push && npm run build && pm2 restart dav-school`.

### Option B: Vercel or another serverless host

Serverless hosts don't keep files between requests, so:

1. Use PostgreSQL (for example Neon, Supabase or Vercel Postgres). In `prisma/schema.prisma` change `provider = "sqlite"` to `provider = "postgresql"`, set `DATABASE_URL`, then run `npx prisma db push && npm run db:seed` once from your computer.
2. Admin uploads saved to the local `uploads/` folder will not last. Paste image links from an image host (Cloudinary, S3, Google Drive public links and so on) into the image fields, or change `src/app/api/admin/upload/route.ts` to save to cloud storage.

### Switching to PostgreSQL or MySQL

Change `provider` in `prisma/schema.prisma` to `postgresql` or `mysql`, set `DATABASE_URL`, then run `npx prisma db push` and `npm run db:seed`.

## Content that needs checking

The school's Instagram needed a sign-in and no Facebook page could be found, so the starting content came from a public school listing. These are marked **Please confirm** in the admin panel and listed on the dashboard until someone saves them:

- Year established (1993), CBSE affiliation number (empty), principal's name, address, phone numbers, WhatsApp, email, school and office timings
- Facebook and YouTube links, admission session (2027–28), the announcement strip, the principal's message, streams, houses, fees text and the mandatory disclosure table
- Gallery album names and captions, and the four sample events and their dates, were guessed from the photos
- Testimonials and Achievements start empty so the site never shows invented quotes or results. Those sections appear on the home page once you add entries.

Gallery photos are loaded from the links that were provided (jdomni.in). If those links ever stop working, upload the photos from **Admin › Gallery**. Any image that fails to load shows an orange D.A.V. tile instead of a broken picture.

## Project layout

```
prisma/schema.prisma        database tables
prisma/seed.ts              starter content (gallery, facilities, FAQs, notices, events)
src/lib/settings-schema.ts  every editable site text block and its default
src/lib/resources.ts        admin collections (notices, events, gallery…)
src/lib/knowledge.ts        what the AI assistant knows, and its instructions
src/app/(site)/             public pages
src/app/admin/              admin panel and its server actions
src/app/api/chat/           AI assistant endpoint
src/components/site/        public UI components
src/components/admin/       admin UI components
```
