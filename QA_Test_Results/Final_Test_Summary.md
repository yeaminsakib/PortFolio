# Final test summary

## Latest full run
92 Playwright tests against a copy of the database: **89 passed, 3 failed**.

| Failure | Status |
|---|---|
| `Content-Security-Policy` header missing | FAIL, open (OPEN-003) |
| Light-theme accent colour contrast | FAIL, open (OPEN-001) |
| Settings → General change not seen on the home page within 15 s | Intermittent. Passed 5 of 5 when repeated; cause not found. |

## Results by area
| Area | Result |
|---|---|
| Public pages, links, navigation, metadata, 404s | PASS |
| Contact form and API | PASS |
| Admin sign-in, sessions, access control | PASS |
| Add / edit / delete for all content modules | PASS |
| Settings groups | PASS, but only selected fields were tested (see NOT TESTED) |
| Responsive 360–1920 px | PASS |
| Chromium, Chrome, Edge, Firefox, WebKit | PASS |
| Security | PASS except CSP (see Security_Testing.md) |
| FAQ and Donation pages | Do not exist in this project |

## BLOCKED
- E-mail delivery: no mail provider is configured for tests.
- LinkedIn and TryHackMe links: the sites refuse automated checks.

## NOT TESTED
- Every individual field of every settings group.
- Drag-and-drop reordering, real phones, Safari on Apple hardware, hosted deployment, load testing.

## Bugs
Ten fixed and five open: see `Bug_Report.md`.

## Changes after the detailed reports were written
- List screens (content, navigation, page sections, blog, projects) now hold switch and order changes until **Save changes** is pressed.
- The About page was merged into the home page; `/about` redirects to `/#about`. Page counts and `/about` references in the other reports describe the site before this change.

## Recordings
Videos are kept locally in `QA_Test_Recordings/` (not in Git). They were recorded **before** the two changes above.
