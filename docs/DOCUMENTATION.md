# Portfolio Website Documentation

A personal portfolio with a built-in content management system (CMS). Visitors see a portfolio, blog and contact form. The owner manages all of it from `/admin`.

**Contents**

1. [Overview](#1-overview)
2. [Getting started](#2-getting-started)
3. [Environment variables](#3-environment-variables)
4. [Using the admin panel](#4-using-the-admin-panel)
5. [Page sections reference](#5-page-sections-reference)
6. [Settings reference](#6-settings-reference)
7. [Architecture](#7-architecture)
8. [Project structure](#8-project-structure)
9. [Database](#9-database)
10. [HTTP routes and server actions](#10-http-routes-and-server-actions)
11. [Security](#11-security)
12. [Extending the site](#12-extending-the-site)
13. [Deployment](#13-deployment)
14. [Backup and maintenance](#14-backup-and-maintenance)
15. [Troubleshooting](#15-troubleshooting)
16. [Testing status and known limitations](#16-testing-status-and-known-limitations)

---

## 1. Overview

### Public pages

| URL | Purpose |
| --- | --- |
| `/` | Home: headline, path cards, highlights |
| `/about` | Redirects to the About part of the home page (`/#about`) |
| `/professional` | For clients and recruiters: services, experience, projects, skills |
| `/academic` | For scholarship committees and professors: education, research, projects |
| `/blog`, `/blog/<slug>` | Articles |
| `/projects/<slug>` | Project case study |
| `/contact` | Inquiry form and contact details. `?type=freelance` or `?type=academic` opens that tab |
| `/<slug>` | Custom pages created in the admin |
| `/sitemap.xml`, `/robots.txt` | Generated from your content and SEO settings |

### Technology

| Part | Used |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4, Framer Motion, next-themes (light/dark) |
| Database | Prisma 6 with SQLite |
| Validation | Zod |
| Authentication | Signed JWT cookie (`jose`), `bcryptjs` password hashes |
| Markdown | unified / remark / rehype, Shiki code highlighting |
| Email | Resend, or SMTP through Nodemailer |

---

## 2. Getting started

**Requirement:** Node.js 20.12 or newer. No database server is needed.

```bash
npm install                  # install packages
cp .env.example .env         # create your settings file
npx prisma migrate dev       # create the database tables
npm run db:seed              # load the starting content (run once)
npm run admin:password       # create the admin login
npm run dev                  # http://localhost:3000
```

Before the seed step, edit `.env`:

- Set `AUTH_SECRET` to a random string of at least 32 characters (`openssl rand -base64 48`).
- **Empty the `ADMIN_PASSWORD` value.** The example file holds a placeholder that is long enough to be accepted, so the seed would create an account with it. Set your real password with `npm run admin:password`.

Sign in at `http://localhost:3000/admin`.

### Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Generate the Prisma client and build for production |
| `npm start` | Run the production build |
| `npm run typecheck` | TypeScript check |
| `npm run db:migrate` | Create and apply a migration (development) |
| `npm run db:deploy` | Apply existing migrations (production) |
| `npm run db:seed` | Seed projects, posts and CMS content. **Overwrites edits to seeded projects and posts** |
| `npm run db:seed-cms` | Seed CMS content only. Does nothing if already run; `-- --force` adds what is missing |
| `npm run db:studio` | Browse the database in Prisma Studio |
| `npm run admin:password` | Create the admin account or change its password |

---

## 3. Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Database connection. Local default: `file:./dev.db` |
| `AUTH_SECRET` | Yes | Signs admin sessions; 32+ characters. Changing it signs everyone out |
| `NEXT_PUBLIC_SITE_URL` | In production | Public address, used in the sitemap, `robots.txt` and metadata |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | No | Used by the seed; the email is also the default offered by `admin:password` |
| `CONTACT_TO_EMAIL` | No | Where inquiry alerts go. If unset, the address in `src/lib/site.ts` is used, **not** the one in admin settings |
| `RESEND_API_KEY`, `EMAIL_FROM` | No | Email through Resend |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | No | Email through SMTP, used only when `RESEND_API_KEY` is empty |

Keep `.env` private. It is listed in `.gitignore`.

---

## 4. Using the admin panel

| Menu | What you do there |
| --- | --- |
| **Overview** | Counts and shortcuts |
| **Pages & sections** | Build pages, order blocks, set SEO |
| **Navigation** | Header and footer menus |
| **Content** | Skills, services, experience and other lists |
| **Media library** | Images and documents |
| **Settings** | Site-wide identity and behaviour |
| **Blog**, **Projects** | Write and manage posts and case studies |
| **Inbox** | Messages from the contact form |

Saved changes appear on the public site straight away.

### 4.1 Pages and sections

A page is a stack of **sections** shown top to bottom.

1. Open **Pages & sections** and pick a page.
2. Drag sections, or use the arrows, to reorder them.
3. Use the **Visible** switch to hide a section without deleting it.
4. **Add section** inserts a new block; **Duplicate** copies one; **Delete** removes it.
5. Click a section to edit its label, title, description and content.

In text fields, `**text**` makes bold and `==text==` uses the accent colour. In button links, `{cvAcademic}` and `{cvProfessional}` point to the CV files set in General settings.

**Hidden by default:** on the home page, *Milestones & recognition* (achievements) and *Kind words* (testimonials) are switched off. Turn them on after adding entries.

**Home page:** *Home page* in the admin menu lists every block of the home page, including the About, skills, experience, education and certification blocks. The pencil edits a block; the *Edit …* button on list blocks opens the items shown inside it.

**Certifications & badges:** add each one under *Content → Certifications* (name, issuer, date, *Credential URL* for the proof link, and a badge picture). The home page lists them the same way as the Academic page. In that section of the home page, *Layout* can switch to badge cards with pictures and *Order* to newest first.

**“On this page” menu:** the small menu under the header lists the sections of the page being read, in the page’s order. In each section’s editor, *Page menu* sets the label (empty = the small label above the title, then the title) and can leave the section out. Turn the whole menu off under *Settings → Header*.

**Contact map:** *Settings → Contact page* has *Show a Google map* and *Place shown on the map* (an address, or the iframe code from Google Maps → Share → Embed a map). The map sits under the contact form; empty place = the location from General settings.

### 4.2 Creating a page

1. **Pages & sections → New page**, enter a name and URL. The page starts as a draft.
2. Add sections.
3. Open the **SEO & settings** tab, switch on **Published** and save.
4. Add it to a menu under **Navigation**.

These URLs are reserved: `admin`, `api`, `blog`, `contact`, `academic`, `professional`, `about`, `projects`, `media`, `cv`, `sitemap`, `robots`, `login`, `_next`, `home`, `favicon`. Built-in pages cannot be unpublished or deleted. Deleting a custom page also removes its menu links.

### 4.3 Navigation

Choose the **header** or **footer** menu, then **Add menu item**. A link can be a page path, a full `https://` address, `mailto:` or `#anchor`. Use **Place under** to make a dropdown, and **Open in a new tab** for external links.

### 4.4 Content lists

Each list supports search, filter, sort, show/hide, drag ordering and add/edit/delete.

Show/hide switches, feature flags, publish switches and ordering on the content, navigation, page section, blog and project lists are held until you press **Save changes** at the bottom of the screen (**Discard** undoes them). Editor forms have their own Save button. Adding, deleting and duplicating still take effect as soon as you confirm.

| List | Required fields | Appears on |
| --- | --- | --- |
| Skills | Category, name | `/professional#skills`, `/`; featured skills feed the home toolbox |
| Services | Title, description | `/professional#services` |
| Experience | Job title, company | `/professional#experience`, `/` |
| Education | Degree, institution | `/academic#education`, `/` |
| Certifications | Name | `/academic#credentials`, `/` |
| Achievements | Title | `/` (section hidden by default) |
| Testimonials | Name, quote | `/` (section hidden by default) |
| Statistics | Value, label | Home page |
| Social links | Platform, label, URL | Footer and `/contact` |

For Experience, **Custom date text** replaces the automatic date range.

### 4.5 Blog

**Blog → New post.** Fill in title, excerpt (10+ characters) and content (20+ characters) in Markdown. The URL slug is generated from the title and must be unique.

- Switch on **Published** to make it public; otherwise it stays a draft.
- **Publication date** controls the shown date and the ordering.
- Categories come from **Settings → Blog**. Changing a category *key* leaves existing posts on the old key.
- SEO fields are optional and fall back to the title, excerpt and cover image.
- Reading time and view count are automatic.

The editor has a formatting toolbar, an image picker and Write / Split / Preview modes. Raw HTML in Markdown is not rendered.

### 4.6 Projects

**Projects → New project.** Choose whether it belongs to **Professional** or **Academic**. You can set a summary, case study, status badge, category, tech stack (also used for filter tabs), live, repository and paper links, cover image and gallery, and SEO fields. **Visible** hides a project from the site; **Featured** puts it on the home page.

### 4.7 Media library

- Allowed: PNG, JPG, WebP, GIF, AVIF, ICO, PDF, DOCX, XLSX, PPTX, up to **8 MB** each and 20 per upload. SVG is not accepted because it can carry scripts.
- The file type is checked from the file's contents, not its name.
- **Replace file** keeps the same URL, so every place using it updates. Images replace images; documents replace the same type.
- A file in use cannot be deleted. Its dialog lists where it is used.
- **Every uploaded file is public** to anyone who has its `/media/<id>` link. Do not upload private documents.

### 4.8 Inbox

Contact form messages are stored here and can be marked unread, read or replied, or deleted.

---

## 5. Page sections reference

| Section | Shows |
| --- | --- |
| Hero | Large headline, intro, buttons, optional images |
| Page header | Title, description and buttons |
| Path cards | Large cards linking to other pages |
| Highlights (bento) | Intro card, stats, toolbox, featured projects, latest posts |
| Statistics | Counters |
| Services | Service cards |
| Work experience | Job timeline |
| Education | Academic record |
| Projects | Filterable project grid |
| Skills | Skills grouped by category |
| Certifications | Certifications and training |
| Achievements | Awards and milestones |
| Testimonials | Quotes |
| Research & thesis | Research interests and a thesis card |
| About me | Photo, biography, quick facts |
| Rich text | Markdown block with optional image |
| Content cards | Grid of custom cards |
| Call to action | Highlighted banner with buttons |
| Tag list | Heading with short tags |
| Latest posts | Recent blog posts |
| Blog list | All posts with category filter and search |
| Contact form & details | Inquiry form and contact information |

---

## 6. Settings reference

| Group | Controls |
| --- | --- |
| **General** | Site name, short name, initials, headline, tagline, availability text, email, phone, location, time zone, logo, favicon, profile image, CV files |
| **Theme & typography** | Primary and secondary colours for light and dark, body and code fonts, default mode |
| **Header** | Call-to-action button and light/dark toggle |
| **Footer** | Description, copyright (`{year}` becomes the current year), columns and links |
| **Announcement banner** | On/off, message, link, style, dismissible |
| **Contact page** | Form on/off, tabs and labels, project types, budgets, timelines, messages, which details to show, map link, availability |
| **Blog** | Category list and filter label |
| **SEO defaults** | Default title and template (`%s` is the page title), description, keywords, share image, X handle, indexing on/off, extra `robots.txt` paths |

Switching indexing off blocks all crawlers and empties the sitemap. The sitemap and `robots.txt` are cached for up to an hour between changes.

---

## 7. Architecture

```
Visitor ─► Next.js pages ─► lib/cms/data.ts ─► Prisma ─► SQLite
Owner   ─► /admin ─► Server Actions / API ─► validation ─► Prisma ─► SQLite
                                               └─► revalidatePath() refreshes public pages
```

- **Rendering:** public pages are cached and refresh every 60 seconds; an admin save refreshes them immediately.
- **Sections:** `lib/cms/sections.ts` defines each section type (form fields, defaults, data it needs). `components/sections/page-sections.tsx` renders them.
- **One field system:** `lib/cms/fields.ts` drives admin form controls, validation and defaults for settings, sections and collections.
- **Settings:** stored as one JSON document per group and merged over typed defaults, so a new field works without a data migration.
- **Fallback:** if sections cannot be read from the database, built-in layouts from `lib/cms/default-content.ts` are used.
- **`lib/site.ts`:** the original site copy. It now serves as seed and default data. Editing it does **not** change content already in the database. The site URL and the fallback alert email are still read from it.

---

## 8. Project structure

```
prisma/
  schema.prisma          Database models
  migrations/            Schema history
  seed.ts, seed-cms.ts   Starting content
scripts/set-admin.mjs    Create the admin or change the password
public/cv/               Default CV files
src/
  middleware.ts          Protects /admin and /api/admin
  actions/               Server Actions: auth, cms, posts, projects, messages
  app/(site)/            Public pages
  app/admin/             Login and dashboard
  app/api/               Contact, view counter, admin media and preview
  app/media/[id]/        Serves uploaded files
  components/            UI (admin/, sections/, home/, blog/, contact/, motion/ ...)
  lib/cms/               CMS definitions and data access
  lib/                   Auth, email, Markdown, rate limit, validation
```

---

## 9. Database

| Model | Holds |
| --- | --- |
| `User` | Admin account (email, password hash) |
| `Setting` | Settings groups as JSON |
| `Page` | Built-in and custom pages with SEO |
| `Section` | Blocks on a page: type, content, order, visibility |
| `NavItem` | Header and footer menu entries |
| `Media` | Uploaded files, **including the file bytes** |
| `Post`, `Project` | Blog posts and case studies |
| `ContactMessage` | Inquiries |
| `Skill`, `Service`, `Experience`, `Education`, `Certification`, `Achievement`, `Testimonial`, `Stat`, `SocialLink` | Content lists |

List-like values such as tags and tech stack are stored as text so the schema can move to another database.

---

## 10. HTTP routes and server actions

| Method and route | Access | Purpose |
| --- | --- | --- |
| `POST /api/contact` | Public | Submit an inquiry. Errors: `422` invalid, `429` too many, `503` form switched off |
| `POST /api/posts/<slug>/view` | Public | Count a view (once per visitor per post per hour) |
| `GET /media/<id>` | Public | Serve an uploaded file |
| `GET /api/admin/media` | Admin | List files: `q`, `folder`, `type`, `sort`, `page` |
| `POST /api/admin/media` | Admin | Upload (`multipart/form-data`: `file`, `folder`, `alt`) |
| `PUT /api/admin/media/<id>` | Admin | Replace a file |
| `POST /api/admin/preview` | Admin | Render Markdown preview |

All other admin changes are Next.js Server Actions in `src/actions/`:

- `cms.ts`: settings, content lists, sections, pages, navigation, media details and deletion
- `posts.ts`, `projects.ts`: posts and projects
- `messages.ts`: inbox
- `auth.ts`: sign in and out

---

## 11. Security

- **Sessions:** signed JWT in an `httpOnly`, `sameSite=lax` cookie (`secure` in production), valid for 7 days. Middleware checks the signature; every admin page, API route and Server Action also checks the session version in the database, so signing out ends all sessions on all devices.
- **Passwords:** bcrypt, cost 12.
- **Rate limits:** login 5 attempts per 15 minutes per IP, plus 10 failed attempts per 15 minutes per account; contact form 5 messages per 10 minutes per IP.
- **Spam:** hidden honeypot field on the contact form.
- **Uploads:** type whitelist checked from file contents, size limit, safe headers when served. Upload routes also check the request origin.
- **Content:** raw HTML in Markdown is not rendered.
- **Headers:** HSTS, `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy, Permissions-Policy and COOP (see `next.config.ts`).

The rate limiter is kept in memory: it resets on restart and is not shared between server instances. It identifies visitors by the forwarded IP header, so run the site behind a proxy or host that sets it.

---

## 12. Extending the site

**Add a settings field:** in `lib/cms/settings.ts`, add it to the group's type, defaults and field list, then use it in a component.

**Add a section type:**

1. Define it in `lib/cms/sections.ts` (type, label, fields, defaults, `needs`).
2. Add a matching `case` in `components/sections/page-sections.tsx`.

**Add a content list:**

1. Add the model to `prisma/schema.prisma` and run `npm run db:migrate`.
2. Define it in `lib/cms/resources.ts` (this creates its admin screen and tab).
3. To show it publicly, load it in `loadSectionData` (`lib/cms/data.ts`) and add a section type.

**Add a font or icon:** `lib/fonts.ts` and `lib/cms/icons.tsx`.

Run `npm run typecheck` and `npm run build` before deploying.

---

## 13. Deployment

### Your own server (keeps SQLite)

Use a host with a persistent disk.

```bash
npm ci
npx prisma migrate deploy
npm run build
npm start
```

Set the environment variables on the server, serve over HTTPS and back up the database file.

### Vercel or another serverless host

**SQLite does not work there.** Move to PostgreSQL first:

1. In `prisma/schema.prisma`, set `provider = "postgresql"`.
2. Replace the SQLite migrations with new ones for the empty PostgreSQL database (`npx prisma migrate dev --name init`). Keep a copy of the old folder.
3. Seed it, or transfer your existing data. Seeding loads only the starting content, **not** what you have edited since.
4. Set the environment variables and deploy.

Notes for this move:

- Search in the media library becomes case-sensitive on PostgreSQL.
- Serverless hosts limit request size (Vercel: about 4.5 MB), so larger uploads will fail there despite the 8 MB setting.
- Files stored in the database count towards your database quota.

This move has not been tested with this project.

---

## 14. Backup and maintenance

- **Backup:** stop the server and copy `prisma/dev.db`. It holds all content, uploads and messages. It is not in Git, so Git alone is not a backup.
- **Restore:** put the copy back and start the server.
- **Schema change:** `npm run db:migrate`, commit the migration, then `npm run db:deploy` in production.
- **Dependencies:** review `npm audit` from time to time. Some fixes need major version upgrades; test before applying them.

---

## 15. Troubleshooting

| Problem | Likely cause and fix |
| --- | --- |
| "AUTH_SECRET must be set..." | Set a value of 32+ characters in `.env` and restart |
| Cannot sign in | Run `npm run admin:password` |
| "Too many attempts" | Wait 15 minutes, or restart the local server |
| Sent back to the sign-in page | The session expired (7 days) or the secret changed |
| Seed fails about the password | `ADMIN_PASSWORD` is set but shorter than 10 characters; empty it |
| New content not visible | Check **Visible** / **Published** on the item *and* on the section that shows it |
| No inquiry emails | Set Resend or SMTP variables. Resend's default sender only delivers to your Resend account address |
| Cannot delete a file | It is in use; the file's dialog shows where |
| Prisma client errors after a schema change | Stop the server, run `npx prisma generate`, start again |

---

## 16. Testing status and known limitations

### Tested by hand in a browser

Content lists (add, edit, delete), blog and project creation and deletion, custom page creation and publishing, section reordering and editing, adding a menu item, media upload, replace and in-use protection, the General, Theme, Banner, Footer, Contact and SEO settings, sign-in protection, and a brief phone-width check. The type check and production build passed.

There are **no automated tests**.

### Not tested

Header and Blog settings forms, menu dropdowns, editing an existing post or project, email delivery, and deployment to a hosted environment.

### Known limitations

- The editor is Markdown with preview, not WYSIWYG.
- Drag-and-drop does not work on touch screens; use the arrow buttons.
- Renaming a blog category key does not update existing posts.
- Media is stored in the database.
- One admin role; there are no user management screens or password reset by email.
