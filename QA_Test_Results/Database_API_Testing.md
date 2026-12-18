# Database and API testing

SQLite via Prisma. Test copy only; SHA-256 of the real `prisma/dev.db` was identical before and after testing. No schema changes.

| Check | Result |
|---|---|
| Connectivity, create/read/update/delete from the UI, verified by direct queries | PASS |
| Data persists across reload and sign-out / sign-in | PASS |
| `PRAGMA integrity_check`, `PRAGMA foreign_key_check` | PASS |
| Deleting a custom page removes its sections and menu links | PASS |
| `POST /api/contact`: success, 422 invalid, 400 bad JSON, 429 limit, honeypot discards | PASS |
| `GET/POST /api/admin/media`, `PUT /api/admin/media/[id]`, `POST /api/admin/preview`: 401 signed out; 403 cross-site upload; 404 unknown id; 422 bad file | PASS |
| `/media/[id]` content type and `nosniff`; 404 for bad ids | PASS |
| Database unavailable: contact API returns 500 with a generic message; no paths or Prisma details leaked | PASS |
| `POST /api/posts/[slug]/view` (view counter) | see Final_Test_Summary.md |

## Hardcoded content (not editable in the admin)
- 404 page text.
- "Want something like this for your team?" on project pages.
- Empty-state messages ("No projects yet.", "Posts coming soon…") and the "On this page" heading.
- Contact e-mail recipient fallback in `src/lib/site.ts` (OPEN-004).
- There is no FAQ page and no Donation page in this project, so nothing was tested for them.
