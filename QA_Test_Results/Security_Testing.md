# Security testing (non-destructive, local only)

| Check | Result |
|---|---|
| Admin pages redirect and admin APIs return 401 when signed out | PASS |
| Unsigned (`alg=none`) and tampered tokens | PASS |
| Cookie flags: HttpOnly, SameSite=Lax, Secure | PASS |
| Password stored as bcrypt cost 12 | PASS |
| Wrong password and unknown e-mail give the same message | PASS |
| Login rate limit per IP | PASS |
| Login limit with spoofed `X-Forwarded-For` | PASS after BUG-003 |
| Token reuse after sign-out | PASS after BUG-004 / BUG-005 |
| Open redirect via `?next=//…` | PASS |
| CSRF: cross-origin replay of a server action changes nothing | PASS |
| SQL-injection strings (login, contact, URLs) | PASS |
| Stored XSS: contact message in inbox, script tags in Markdown | PASS |
| `javascript:` / `data:` links in Markdown | PASS after BUG-002 |
| `javascript:` URL in admin URL fields | PASS (rejected) |
| Upload checks: content sniffing, SVG refused, 8 MB limit | PASS |
| `.env`, database, `.git`, source and test credentials not downloadable | PASS |
| X-Frame-Options, nosniff, Referrer-Policy, HSTS, Permissions-Policy | PASS |
| Content-Security-Policy | FAIL (OPEN-003) |

NOT TESTED: load / denial-of-service, dependency vulnerability audit, behaviour behind a real proxy or CDN, hosted deployment configuration.
The contact limit is still per IP only and relies on the hosting proxy setting `X-Forwarded-For`.
