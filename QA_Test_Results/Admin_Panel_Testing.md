# Admin panel testing

All tests used a copy of the database (`prisma/qa.db`) and temporary admin accounts. Specs: `03`, `04`, `05`, `09`.

## Collections (Admin → Content)
For each: empty-form validation, create, database check, website check, reload, edit, hide from website, cancel delete, confirm delete.

| Module | Result |
|---|---|
| Skills, Services, Experience, Education, Certifications, Achievements, Testimonials, Statistics, Social links | PASS (all nine) |

Achievements and testimonials sections are hidden by default on `/about`; the tests switched them on in the copy to check the public output.

## Other modules
| Module | Tested | Result |
|---|---|---|
| Sign in / out, persistence across sign-out | yes | PASS |
| Settings: general, header, footer, contact, SEO | one field each: save, website check, restore | PASS |
| Settings: blog | save and restore | PASS after BUG-001 |
| Settings: banner, theme (colour, font, invalid colour) | yes | PASS |
| Pages: create, reserved URL, draft privacy, SEO title, publish, delete | yes | PASS (name length: BUG-007 fixed) |
| Sections: add rich text, edit, duplicate, move, hide, delete | yes | PASS |
| Navigation: add dropdown item, edit, unsafe URL refused, delete, reorder | yes | PASS |
| Media: upload, fake/SVG/oversize refused, alt text, replace, in-use protection, delete | yes | PASS |
| Blog posts: validation, draft, publish, edit, duplicate slug, delete, editor toolbar and preview | yes | PASS |
| Projects: create, duplicate slug, edit, hide, delete | yes | PASS |
| Inbox: open, mark read, change status, delete | yes | PASS |
| List search, category filter, sort, pagination | skills list | PASS |
| Incorrect IDs in admin URLs | yes | PASS (404) |
| User roles | — | Not applicable (single admin role) |

## NOT TESTED
- Drag-and-drop reordering (only the Move up / Move down buttons).
- List switches other than "Visible" (toolbox, featured, footer, contact).
- Every individual field of every settings group.
- Editors for section types other than page header and rich text (their rendering is covered by the public page tests).
- Inbox filters by type and status.
