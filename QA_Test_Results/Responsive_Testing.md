# Responsive and browser testing

## Widths: 1920, 1440, 1366, 1280, 768, 430, 390, 360
| Check | Result |
|---|---|
| No sideways scrolling: 8 public pages × 8 widths | PASS |
| No sideways scrolling: 12 admin screens × 8 widths | PASS |
| Public mobile menu opens and navigates (430, 390, 360; full menu from 768) | PASS |
| Admin navigation on small screens | PASS |
| Sign out and View site on a phone | PASS after BUG-009 |

Screenshots at 1440, 768 and 390 are in `Screenshots/`. The automated check finds overflow; it does not judge alignment or image cropping at every width, so look through the screenshots and video for visual polish.

## Browsers (public pages load + admin sign-in)
Chromium, Google Chrome, Microsoft Edge, Firefox and WebKit (Playwright builds except Chrome and Edge): PASS.

NOT TESTED: real phones and tablets, Safari on Apple hardware, touch gestures.
