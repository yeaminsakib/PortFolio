# Yeamin Sakib — Portfolio

Full-stack personal portfolio for **Md. Yeamin Islam Sakib** — Cyber Security researcher (M.Sc., BUP) and web security engineer.
One site, two audiences:

| URL | Audience |
| --- | --- |
| `/academic` | Scholarship committees, professors, admissions |
| `/professional` | Freelance clients and recruiters |
| `/blog`, `/blog/[slug]` | Everyone |
| `/contact?type=freelance` / `?type=academic` | Opens the matching inquiry tab |
| `/admin` | You (the whole site) |

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · Framer Motion · Prisma + SQLite · Zod · jose (JWT cookie sessions) · Resend / Nodemailer · unified + Shiki for Markdown.

---

## Documentation

Full documentation (setup, admin guide, architecture, routes, deployment, troubleshooting) is in [docs/DOCUMENTATION.md](docs/DOCUMENTATION.md).

---

## Local setup

**Requirements:** Node.js 20.12+. The database is a local SQLite file (`prisma/dev.db`), so no database server is needed.

```bash
# 1. Install
npm install

# 2. Configure
cp .env.example .env
#   → DATABASE_URL is already set to the SQLite file
#   → set AUTH_SECRET  (openssl rand -base64 48)
#   → leave ADMIN_PASSWORD empty; set it in step 4

# 3. Create tables and seed your data
npx prisma migrate dev
npm run db:seed      # run once: running it again overwrites edits to the seeded items

# 4. Create the admin login (also used to change the password)
npm run admin:password

# 5. Run
npm run dev
```

Open http://localhost:3000 — and http://localhost:3000/admin to sign in.

To change the admin password later, run `npm run admin:password`.

## Admin CMS

Everything on the site is editable from `/admin` — nothing visible is hard-coded.

| Area | What you control |
| --- | --- |
| **Pages & sections** | Per-page section list: add, reorder (drag or arrows), show/hide, duplicate, delete, edit content. Create extra pages and publish them; per-page SEO (title, description, canonical, Open Graph, robots). |
| **Navigation** | Header and footer menus, dropdowns, external links, ordering, visibility. |
| **Content** | Skills, services, experience, education, certifications, achievements, testimonials, stats, social links. |
| **Blog / Projects** | Full editors with SEO fields, cover and alt text, gallery, status, visibility, featured. |
| **Media library** | Upload (PNG, JPG, WebP, GIF, AVIF, ICO, PDF, Office; 8 MB max, content-sniffed, no SVG), replace, copy URL, folders, alt text. Files in use cannot be deleted. |
| **Settings** | Identity, logo/favicon/profile image, colours, fonts, light/dark default, header, footer, announcement banner, contact page, blog and SEO defaults. |

Notes:

- `npm run db:seed-cms` loads the initial CMS content from the original site copy. It is idempotent (use `-- --force` to re-run); `db:seed` already calls it.
- Uploaded media is stored **in the database** and served from `/media/<id>`. That is fine for SQLite/local use; on a serverless host use PostgreSQL (see below).
- Admin changes revalidate the public site immediately; pages also refresh every 60 s.
- The Markdown editor is a toolbar + live preview, not a WYSIWYG editor.
- Renaming a blog category key in Settings does not migrate existing posts.

### Email notifications

Contact submissions are always saved to the database. To also get an email:

- **Resend (recommended):** create a key at resend.com, set `RESEND_API_KEY`. With the default `onboarding@resend.dev` sender, Resend only delivers to the email you signed up with — verify your own domain to use a custom `EMAIL_FROM`.
- **SMTP fallback:** leave `RESEND_API_KEY` empty and fill `SMTP_HOST/PORT/USER/PASS` (for Gmail use an App Password).

If neither is configured the site still works; it just skips the email.

---

## Deploy to Vercel + Neon (or Supabase)

> **Switch to PostgreSQL first.** SQLite does not work on Vercel. In `prisma/schema.prisma` set `provider = "postgresql"`, add `directUrl = env("DIRECT_URL")`, delete `prisma/migrations` and run `npx prisma migrate dev --name init` against the new database.

1. **Create the database**
   - *Neon:* new project → copy the **pooled** connection string into `DATABASE_URL` and the **direct** (non-pooled) one into `DIRECT_URL`. Both should end with `?sslmode=require`.
   - *Supabase:* Project Settings → Database → Connection string. Use the **Transaction pooler** (port 6543, add `?pgbouncer=true`) for `DATABASE_URL` and the **Session/direct** string (port 5432) for `DIRECT_URL`.
2. **Create tables and seed from your machine** (with those URLs in your local `.env`):
   ```bash
   npx prisma migrate deploy   # or: npx prisma migrate dev --name init  (first time)
   npm run db:seed
   ```
3. **Push to GitHub** and import the repo on vercel.com.
4. **Environment variables** in Vercel → Settings → Environment Variables:
   `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL` (e.g. `https://yeaminsakib.vercel.app`), `CONTACT_TO_EMAIL`, and either `RESEND_API_KEY` + `EMAIL_FROM` or the `SMTP_*` set. (`ADMIN_*` are only needed where you run the seed.)
5. **Deploy.** The build runs `prisma generate && next build`. Public pages use ISR (`revalidate = 60`) and admin edits revalidate them instantly.
6. Optional: add a custom domain in Vercel and update `NEXT_PUBLIC_SITE_URL`.

After schema changes later: `npx prisma migrate dev --name <change>` locally, commit the migration, then run `npx prisma migrate deploy` against production.

---

## Switching databases

The schema avoids Postgres-only types (lists are comma-separated strings), so switching is mostly a provider change in `prisma/schema.prisma`:

- **MySQL:** `provider = "mysql"`, and add `@db.Text` to `content`, `summary`, `excerpt` and `message`.
- **SQLite:** `provider = "sqlite"`, `url = "file:./dev.db"`, remove `directUrl` (enums need Prisma ≥ 6.2, which this project uses).

Then delete `prisma/migrations` and run `npx prisma migrate dev --name init`.

---

## Security notes

- Admin sessions are HS256-signed JWTs in an `httpOnly`, `sameSite=lax`, `secure` (in production) cookie, checked in middleware **and** again in every Server Action and admin page.
- Passwords are hashed with bcrypt (cost 12). Login is rate-limited (5 attempts / 15 min per IP) and uses constant-ish timing for unknown emails.
- The contact endpoint validates with Zod, uses a hidden honeypot field and is rate-limited (5 / 10 min per IP). The in-memory limiter is per server instance; swap in Upstash Redis for a global limit.
- Markdown is rendered **without** raw HTML, so post content cannot inject scripts.
- Security headers (HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, COOP) are set in `next.config.ts`.

## Customising

Colours, fonts, CV files and all copy are changed from `/admin` (Settings, Media library, Pages & sections).
