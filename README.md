# D.A.V. Senior Secondary School — Website

A dynamic, multi-page school website with an admin panel and an AI assistant ("DAV Sahayak").

## What's inside

**Public pages:** Home, About (history, vision, mission, values, principal's message), Academics, Admissions (process, age criteria, documents, fees and an enquiry form), Facilities, Gallery (albums with a lightbox), News & Events, Faculty, FAQs, Parent Feedback (star rating and review form), Contact (details, form and Google map) and Mandatory Public Disclosure.

**Admin panel** at `/admin`:

- **Site content:** every heading, paragraph, list, image, contact detail and setting on the site, grouped as School details, Contact & social, Home page, About & principal, Academics, Admissions, Mandatory disclosure and AI assistant.
- **Collections:** add, edit, hide or delete Notices, Events, Gallery photos, Faculty, Facilities, Achievements, Testimonials and FAQs.
- **Enquiries:** every Admissions and Contact form submission, with New, Contacted and Closed status.
- **Parent feedback:** reviews with 1 to 5 stars, and an optional photo of the parent, from the Parent Feedback page wait here. Approve one and it appears in the testimonials on the home page and the Parent Feedback page; reject or delete the rest.
- **Visitor counter:** the website shows a visitor count in the numbers strip and the footer. It starts from the number set in **Home page › Visitor counter starts from** (100000 by default) and adds every new visitor; the admin analytics keep showing the real figures.
- **Bulk staff update:** **Faculty › Bulk add or update staff** takes a spreadsheet (CSV, or rows pasted from Excel or Google Sheets) with columns Order, Name, Designation, Qualification, Section and Photo, plus the staff photos. Staff with a name that's already saved are updated, others are added, and the Our Team page follows the sheet's order, grouping people under their Section heading (for example D.A.V. Leaders, Management Team, Office Staff). Download the current staff as a sheet to edit, or a blank template.
- **Visitor analytics:** visitors today, visitors and page views for the last 7, 30 or 90 days, a daily chart, most viewed pages, where visitors came from (Google, Instagram…) and devices. Bots are skipped and no IP addresses are stored; a visitor is one browser, told apart by a random cookie.
- **AI & uploads setup:** choose the AI company (OpenAI, Google Gemini or Anthropic), paste its API key and model name, and add Cloudinary details for image uploads. Each has a Test connection button. Keys are kept in the database, never shown on the website, and can be changed any time.
- **Uploads:** upload images and PDFs from any image field (8 MB max). They go to Cloudinary once it's set up, or to the server's `uploads/` folder otherwise.
- **Accounts:** change your password and add or remove other admins.
- **Dashboard:** counts, the latest enquiries, and a "Please check these details" list of school facts that came from public listings and still need confirming.

**AI assistant:** a chat button on every page. It works with OpenAI, Google Gemini or Anthropic, whichever the admin picks. It answers only from what's in the admin panel (site content, FAQs, notices, events, facilities, faculty and an extra notes box), in English or Hindi, and points people to the office or the enquiry form when it doesn't know. Without an API key it runs in basic mode and uses published school records and exact FAQ matches.

## Tech stack

| Part | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4; colours taken from the school logo (DAV orange `#e2582a`, charcoal and cream) |
| Database | Prisma ORM with SQLite by default (one file, no database server needed). PostgreSQL and MySQL work by changing one line. |
| Admin login | Email and password (bcrypt hashed) with a signed, http-only session cookie (jose) |
| AI | OpenAI (`openai`), Google Gemini (`@google/genai`) or Anthropic Claude (`@anthropic-ai/sdk`), chosen in the admin panel, streamed replies |
| Image uploads | Cloudinary (signed uploads, set up in the admin panel), or the server's disk |
| Analytics | Built in: page views stored in the database, no third-party tracker |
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
| `GEMINI_API_KEY`, `GEMINI_MODEL` | no | Only for older installs. They're used for Gemini until a key is saved in the admin panel, which always takes priority. |
| `SITE_URL` | recommended | Public address, for example `https://www.davbrahampuri.in`. Used for the sitemap and link previews. |
| `UPLOAD_DIR` | no | Where uploads are saved when Cloudinary isn't set up. Defaults to `./uploads` |
| `ANALYTICS_TIMEZONE` | no | Time zone for daily visitor counts. Defaults to `Asia/Kolkata` |
| `CRON_SECRET` | no | If set, `/api/keep-alive` only answers requests that send it. Use the same value as the GitHub secret of that name. |
| `INSECURE_COOKIES` | no | Set to `true` only if the live site runs on plain http without SSL |

AI keys and Cloudinary details are **not** environment variables. Add them in the admin panel under **AI & uploads setup**.

## Setting up the AI assistant

1. Buy or create an API key from one of these:
   - OpenAI: https://platform.openai.com/api-keys
   - Google Gemini: https://aistudio.google.com/apikey
   - Anthropic: https://console.anthropic.com/settings/keys
2. In the admin panel open **AI & uploads setup**, pick that company as the active provider, paste the key, and check the model name. The suggested defaults are `gpt-6-luna`, `gemini-3.5-flash-lite` and `claude-opus-5-5`; any model name from your account works.
3. Press **Save integrations**, then **Test connection**.

You can save keys for all three and switch the active provider whenever you like. If the provider fails (wrong key, no credit, model name not accepted), visitors still get an answer from the published school records and FAQs, and the error is written to the server log.

- **Where answers come from:** `src/lib/knowledge.ts` builds the assistant's knowledge from the admin content, `src/lib/ai.ts` talks to the three providers, and `src/lib/school-answer.ts` gives the built-in answers when no AI is available.
- **Claude settings:** for current Claude models it uses low effort for quick replies, and server-side fallbacks are on, so if Claude declines a request the API retries it on a fallback model.
- **Cost control:** each visitor can send 20 messages a minute, and replies are kept short.

## Setting up Cloudinary (image uploads)

1. Create a free account at https://cloudinary.com.
2. On the Cloudinary dashboard, copy the **Cloud name**, **API key** and **API secret**.
3. Paste them in **Admin › AI & uploads setup › Cloudinary image uploads**, save, and press **Test connection**.

From then on every upload from the admin panel goes to Cloudinary, in the folder you set (default `dav-school`).

As soon as you save the details, the site also moves every image that's already on it to Cloudinary by itself: gallery photos, the logo, the principal's photo, slider images, events, faculty, facilities, achievements and testimonials. It updates each link as it goes. This runs in the background and carries on whenever an admin opens the panel, so there's nothing to press. **AI & uploads setup** shows how many images are still waiting and lists any that couldn't be moved; saving the page again retries those.

## Keeping the Supabase database awake

Free Supabase projects pause after 7 days without database activity. The GitHub Action in `.github/workflows/keep-database-alive.yml` prevents that: every day at 09:00 India time it calls `/api/keep-alive` on your site, which runs one tiny database query.

To switch it on, in GitHub open the repository's **Settings › Secrets and variables › Actions › New repository secret** and add:

- `SITE_URL`: your live site address, for example `https://www.davbrahampuri.in`.
- `CRON_SECRET` (optional, recommended): any long random text. Add the same `CRON_SECRET` to your hosting's environment variables and redeploy, so only the Action can call the endpoint.
- `DATABASE_URL` (optional): your Supabase connection string. The Action then also queries the database directly, so it stays awake even if the website is down.

Then open the **Actions** tab, pick **Keep database alive** and press **Run workflow** once to check it turns green. GitHub normally switches off scheduled workflows in public repositories after 60 days without commits; this workflow switches itself back on every time it runs.

## Updating an existing installation

This version adds new database tables (visitor analytics, private settings) and new review fields. After pulling the new code, run:

```bash
npm install
npx prisma db push      # adds the new tables and columns; existing content is kept
npm run build
```

then restart the site. A `GEMINI_API_KEY` already in `.env` keeps working until you save a key in **AI & uploads setup**.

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
2. Set up Cloudinary in the admin panel, because files saved to the server's disk don't last on serverless hosts.
3. Visitor analytics are stored in the database, so they work on serverless hosts too.

### Switching to PostgreSQL or MySQL

Change `provider` in `prisma/schema.prisma` to `postgresql` or `mysql`, set `DATABASE_URL`, then run `npx prisma db push` and `npm run db:seed`.

## Content that needs checking

The school's Instagram needed a sign-in and no Facebook page could be found, so the starting content came from a public school listing. These are marked **Please confirm** in the admin panel and listed on the dashboard until someone saves them:

- Year established (1993), CBSE affiliation number (empty), principal's name, address, phone numbers, WhatsApp, email, school and office timings
- Facebook and YouTube links, admission session (2027–28), the announcement strip, the principal's message, streams, houses, fees text and the mandatory disclosure table
- Gallery album names and captions, and the four sample events and their dates, were guessed from the photos
- Achievements start empty so the site never shows invented results; the section appears once you add entries. Testimonials fill up from approved parent reviews.

Gallery photos are loaded from the links that were provided (jdomni.in). If those links ever stop working, upload the photos from **Admin › Gallery**. Any image that fails to load shows an orange D.A.V. tile instead of a broken picture.

## Project layout

```
prisma/schema.prisma        database tables
prisma/seed.ts              starter content (gallery, facilities, FAQs, notices, events)
src/lib/settings-schema.ts  every editable site text block and its default
src/lib/resources.ts        admin collections (notices, events, gallery…)
src/lib/knowledge.ts        what the AI assistant knows, and its instructions
src/lib/ai.ts               OpenAI, Gemini and Anthropic chat
src/lib/config.ts           private settings: AI provider keys, Cloudinary
src/lib/analytics.ts        visitor statistics
src/app/api/track/          records page views
src/app/(site)/             public pages
src/app/admin/              admin panel and its server actions
src/app/api/chat/           AI assistant endpoint
src/components/site/        public UI components
src/components/admin/       admin UI components
```
