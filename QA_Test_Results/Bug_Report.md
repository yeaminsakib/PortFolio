# Bug report

Severity reflects impact on this single-admin portfolio. "Recorded" means the failure is in `QA_Test_Recordings/01_bugs_before_fix.mp4`.

## Fixed

| ID | Severity | Where | Problem and steps | Expected → actual | Fix | Evidence |
|---|---|---|---|---|---|---|
| BUG-001 | High | Admin → Settings → Blog | Change any field, press Save changes. | Saved → "Please fix the highlighted fields"; nothing could ever be saved, because stored category keys (`ENGINEERING`, `ACADEMIC_RESEARCH`) failed the lowercase-only rule. | Category keys may contain capitals and underscores (`fields.ts`, `settings.ts`). | Recorded |
| BUG-002 | Medium | Blog, project and rich-text Markdown | Publish `[x](javascript:alert(1))` or a `data:` link. | Link neutralised → unsafe address rendered and clickable. | Unsafe protocols are stripped from `href`/`src` (`markdown.ts`). | Recorded |
| BUG-003 | High | Admin login | Guess passwords while sending a different `X-Forwarded-For` each time. | Blocked → 14 of 14 guesses accepted. | Added a per-account limit of 10 failed attempts per 15 minutes (`auth.ts`, `rate-limit.ts`). | Recorded |
| BUG-004 | Medium | Sign out | Copy the session cookie, sign out, reuse the cookie. | Refused → admin API still returned 200 (valid for up to 7 days). | Session version stored in the existing `Setting` table and checked on every request. No schema change. | Recorded |
| BUG-005 | Medium | Every admin page | Request `/admin/inbox` with a revoked token (or one for a deleted account). | No data → redirected, but the response still contained inbox text, since only the shared layout checked the session. | `requireAdmin()` added to all 17 admin pages. | Found during regression testing |
| BUG-006 | Low | Experience / Education | End date 2020-01, start date 2025-06, Save. | Rejected → saved. | Server-side date order check. | Recorded |
| BUG-007 | Low | Pages → New page | 2,000-character page name. | Rejected → saved. | 120-character limit. | Recorded |
| BUG-008 | Low | Delete / edit of collections, menu items, media | Act on a record that no longer exists. | Error → success reported (errors were swallowed). | An error is now returned. | Found by code review. **Not reproduced before the fix** (the first version of the test was too weak); the corrected behaviour is tested. |
| BUG-009 | Medium | Admin on screens under 768px | Look for Sign out or View site. | Available → both hidden. | Shown in the mobile admin header card. | Recorded |
| BUG-010 | Medium | All pages, both themes | axe contrast scan. | ≥ 4.5:1 → small grey text at about 2.5:1. | `--subtle` colour changed (light `#6b6b74`, dark `#84848e`). This is a visible, small colour change. | axe results |

A defect introduced by the first version of the BUG-004 fix (endless redirect between `/admin` and `/admin/login` after sign-out) was caught by the regression run and fixed before delivery (`middleware.ts`, login page).

### Behaviour changes to be aware of
- Signing out now ends your sessions on **all** devices.
- Ten wrong passwords lock sign-in for that e-mail for 15 minutes, so someone who knows your admin e-mail could lock you out temporarily. Restarting the server clears it.

## Not fixed

| ID | Severity | Problem | Why left open / recommendation |
|---|---|---|---|
| OPEN-001 | Medium | Light theme: the green accent `#059669` on white is 3.3–3.7:1 for small text. | It is your brand colour and an admin setting. Set Settings → Theme → light primary colour to `#047857`. |
| OPEN-002 | Medium | GitHub links for `ielts-cbt-platform` and `Bangla-Digit-Recognition` return 404. | Content, not code. The repositories are probably private or renamed. Publish them or remove the links in Admin → Projects. |
| OPEN-003 | Low | No `Content-Security-Policy` header. | A policy needs care with Next.js inline scripts; add it with a nonce and test separately. |
| OPEN-004 | Low | Contact notification e-mail goes to `CONTACT_TO_EMAIL` or the address in `src/lib/site.ts`, not the e-mail set in Admin → Settings. | Found by code review; delivery could not be tested. Set `CONTACT_TO_EMAIL`. |
| OPEN-005 | Info | Content lists accept exact duplicates. | Probably acceptable; add a uniqueness rule if unwanted. |
