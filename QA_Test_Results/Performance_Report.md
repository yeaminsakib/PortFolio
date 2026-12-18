# Performance, accessibility and SEO

Local production build on the development PC, no network throttling. These figures show relative weight and are **not** what visitors will see on a real connection.

| Page | TTFB ms | Load ms | LCP ms | CLS | Requests | Total KB |
|---|---|---|---|---|---|---|
| / | 4 | 134 | 220 | 0 | 28 | 323 |
| /about | 5 | 54 | 96 | 0 | 30 | 47 |
| /professional | 4 | 23 | 80 | 0 | 28 | 39 |
| /academic | 3 | 22 | 76 | 0 | 28 | 38 |
| /blog | 3 | 19 | 76 | 0 | 30 | 35 |
| /contact | 8 | 33 | 92 | 0 | 29 | 47 |
| /blog/wordpress-hardening-checklist | 28 | 61 | 92 | 0 | 31 | 54 |
| /projects/ielts-cbt-platform | 18 | 39 | 76 | 0 | 30 | 47 |
| /admin/login | 6 | 26 | 32 | 0 | 14 | 9 |

Later pages in a run show small totals because shared scripts are already cached; the home page row (about 320 KB, 200 KB of it JavaScript) is the cold load.

- LCP < 2.5 s and CLS < 0.1 on all pages: PASS.
- No broken images, console errors or 5xx responses on public pages: PASS.
- Titles, meta descriptions, Open Graph title, one `h1` per page, `sitemap.xml`, `robots.txt`: PASS.
- Accessibility (axe, WCAG 2 A/AA): dark theme PASS after BUG-010; light theme FAIL on the accent colour only (OPEN-001).

NOT TESTED: Lighthouse score, slow-network and low-end-device behaviour, screen reader, full keyboard-only walkthrough, image optimisation audit (the media library was empty).
