import { test, expect, note, db, STATE, dialog, toast, expectPublic, publicHtml, saveList } from "./helpers";
import type { Page } from "@playwright/test";

test.use({ storageState: STATE });

const save = async (page: Page) => { await page.getByRole("button", { name: /^Save (changes|post|project|page)$/ }).click(); await toast(page, /(Settings|Post|Project|Section|Page settings) saved/); };
const lab = (page: Page, l: string) => page.getByLabel(new RegExp(`^${l.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}\\s*\\*?$`)).filter({ visible: true });

const settings: [group: string, label: string, value: string, url: string][] = [
  ["general", "Availability status text", "QAAvailability", "/"],
  ["header", "Button label", "QAHeaderCta", "/"],
  ["footer", "Footer description", "QAFooterText", "/professional"],
  ["contact", "Help text under the form", "QAContactHelp", "/contact"],
  ["blog", "Label of the “all” filter", "QAAllPosts", "/blog"],
  ["seo", "Title template", "%s | QASEO", "/professional"],
];
for (const [group, label, value, url] of settings) {
  test(`settings/${group}: change shows on the website and can be restored`, async ({ page }) => {
    await page.goto(`/admin/settings/${group}`);
    await note(page, `Settings → ${group}`);
    const original = await lab(page, label).inputValue();
    await lab(page, label).fill(value);
    await save(page);
    await expectPublic(page, url, value.replace("%s | ", ""));
    await page.reload();
    await expect(lab(page, label)).toHaveValue(value);
    await lab(page, label).fill(original);
    await save(page);
    await expectPublic(page, url, value.replace("%s | ", ""), false);
  });
}

test("settings/banner and theme: banner appears; colour and font apply; invalid colour refused", async ({ page }) => {
  await page.goto("/admin/settings/banner");
  await page.getByRole("switch", { name: "Show the announcement banner" }).click();
  await expect(page.getByRole("switch", { name: "Show the announcement banner" })).toHaveAttribute("aria-checked", "true");
  await lab(page, "Message").fill("QABanner");
  await save(page);
  await page.goto("/");
  await note(page, "Announcement banner is live");
  await expect(page.getByText("QABanner")).toBeVisible();
  await page.goto("/admin/settings/banner");
  await page.getByRole("switch", { name: "Show the announcement banner" }).click();
  await save(page);
  await expectPublic(page, "/", "QABanner", false);
  await page.goto("/admin/settings/theme");
  const hex = page.locator("input[maxlength='7']").first();
  const original = await hex.inputValue();
  await hex.fill("red;}x{");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText(/Use a hex colour/)).toBeVisible();
  await hex.fill("#d946ef");
  await lab(page, "Body & heading font").selectOption("inter");
  await save(page);
  await page.goto("/");
  await note(page, "New primary colour and font");
  expect(await page.content(), "theme CSS").toContain("#d946ef");
  expect(await page.content()).toMatch(/--font-body:\s*var\(--font-inter\)/);
  await page.goto("/admin/settings/theme");
  await hex.fill(original);
  await lab(page, "Body & heading font").selectOption("jakarta");
  await save(page);
});

test("pages and sections: create, publish, add, edit, duplicate, reorder, hide, delete", async ({ page }) => {
  await page.goto("/admin/pages");
  await note(page, "Reserved URL is refused");
  await page.getByRole("button", { name: "New page" }).click();
  await page.locator("#np-title").fill("Blog");
  await dialog(page).getByRole("button", { name: "Create page" }).click();
  await expect(page.getByText("This URL is reserved by the site")).toBeVisible();
  await page.locator("#np-title").fill("QA Page");
  await page.locator("#np-slug").fill("qa-page");
  await dialog(page).getByRole("button", { name: "Create page" }).click();
  await toast(page, /created/i);
  await page.waitForURL(/\/admin\/pages\/page-qa-page/);
  console.log("PAGEROWS", JSON.stringify(await db.page.findMany({ where: { kind: "custom" }, select: { key: true, slug: true } })));
  expect((await page.request.get("/qa-page")).status(), "draft is private").toBe(404);
  await page.goto("/admin/pages/page-qa-page?tab=seo");
  await lab(page, "SEO title").fill("QA Custom SEO");
  await page.getByRole("switch", { name: /Published/ }).click();
  await save(page);
  await expectPublic(page, "/qa-page", "<title>QA Custom SEO");

  await page.goto("/admin/pages/page-qa-page");
  await note(page, "Add a Rich text section and edit it");
  await page.getByRole("button", { name: "Add section" }).click();
  await dialog(page).getByRole("button", { name: /Rich text/ }).click();
  await page.waitForURL(/\/admin\/sections\//);
  await lab(page, "Title").first().fill("QA Section Title");
  await page.locator("textarea.font-mono").first().fill("QA **bold body** text");
  await save(page);
  await expectPublic(page, "/qa-page", "<strong>bold body</strong>");
  await page.goto("/admin/pages/page-qa-page");
  await note(page, "Duplicate, reorder, hide and delete sections");
  const rows = () => db.section.findMany({ where: { pageKey: "page-qa-page" }, orderBy: { sortOrder: "asc" } });
  await page.getByRole("button", { name: "Duplicate section" }).nth(1).click();
  await expect.poll(async () => (await rows()).length).toBe(3);
  const first = (await rows())[0]!.id;
  await page.getByRole("button", { name: "Move section down" }).first().click();
  await saveList(page);
  await expect.poll(async () => (await rows())[1]!.id).toBe(first);
  const hidden = async () => (await rows()).filter((s) => !s.visible).length;
  expect(await hidden(), "a duplicate starts hidden").toBe(1);
  await page.getByRole("switch", { name: /^Visible:/ }).last().click();
  await saveList(page);
  await expect.poll(hidden).toBe(0);
  await page.getByRole("switch", { name: /^Visible:/ }).last().click();
  await saveList(page);
  await expect.poll(hidden).toBe(1);
  await page.getByRole("button", { name: "Delete section" }).last().click();
  await dialog(page).getByRole("button", { name: "Delete" }).click();
  await expect.poll(async () => (await rows()).length).toBe(2);

  await page.goto("/admin/navigation");
  await note(page, "Add the page to the menu as a dropdown under Home");
  await page.getByRole("button", { name: "Add menu item" }).click();
  await lab(page, "Label").fill("QAMenu");
  await lab(page, "Link").fill("/qa-page");
  const home = await db.navItem.findFirstOrThrow({ where: { location: "header", label: "Home" } });
  await lab(page, "Place under (dropdown)").selectOption(home.id);
  await dialog(page).getByRole("button", { name: "Save" }).click();
  await toast(page, /added/i);
  await page.goto("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Home", exact: true }).hover();
  await note(page, "Dropdown opens and the link works");
  await page.getByRole("link", { name: "QAMenu" }).first().click();
  await expect(page).toHaveURL(/\/qa-page$/);
  await page.goto("/admin/navigation");
  await page.getByRole("button", { name: "Edit QAMenu" }).click();
  await lab(page, "Label").fill("QAMenuEdited");
  await lab(page, "Link").fill("javascript:alert(1)");
  await dialog(page).getByRole("button", { name: "Save" }).click();
  await expect(dialog(page).getByText(/Use a full URL/)).toBeVisible();
  await lab(page, "Link").fill("https://example.test/");
  await page.getByRole("switch", { name: /Open in a new tab/ }).click();
  await dialog(page).getByRole("button", { name: "Save" }).click();
  await expectPublic(page, "/", "QAMenuEdited");
  await page.goto("/admin/navigation");
  await page.getByRole("button", { name: "Delete QAMenuEdited" }).click();
  await dialog(page).getByRole("button", { name: "Delete" }).click();
  await expectPublic(page, "/", "QAMenuEdited", false);
  await page.getByRole("tab", { name: "footer menu" }).click();
  await expect(page.getByRole("button", { name: "Add menu item" })).toBeVisible();

  await page.goto("/admin/pages");
  await note(page, "Delete the custom page");
  await page.getByRole("button", { name: "Delete QA Page" }).click();
  await dialog(page).getByRole("button", { name: "Delete" }).click();
  await toast(page, /deleted/i);
  expect(await db.section.count({ where: { pageKey: "page-qa-page" } }), "sections removed with page").toBe(0);
  await expect.poll(async () => (await page.request.get("/qa-page")).status()).toBe(404);
});

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");

test("media library: upload, reject bad files, edit, replace, protect in-use, delete", async ({ page, allowErrors: _ }) => {
  await page.goto("/admin/media");
  const input = page.locator("input[type=file]").first();
  await note(page, "Upload a PNG");
  await input.setInputFiles({ name: "qa-pixel.png", mimeType: "image/png", buffer: PNG });
  await expect.poll(() => db.media.count({ where: { filename: "qa-pixel.png" } })).toBe(1);
  const id = (await db.media.findFirstOrThrow({ where: { filename: "qa-pixel.png" } })).id;
  await note(page, "Fake PNG, SVG and 9 MB file must be refused");
  const before = await db.media.count();
  const up = async (name: string, buffer: Buffer, mimeType: string) => (await page.request.post("/api/admin/media", { multipart: { file: { name, mimeType, buffer } } })).status();
  expect(await up("fake.png", Buffer.from("<script>alert(1)</script>"), "image/png")).toBe(422);
  expect(await up("x.svg", Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>"), "image/svg+xml")).toBe(422);
  expect(await up("big.png", Buffer.concat([PNG, Buffer.alloc(9 * 1024 * 1024)]), "image/png")).toBe(422);
  expect(await db.media.count()).toBe(before);
  await input.setInputFiles({ name: "fake.jpg", mimeType: "image/jpeg", buffer: Buffer.from("not an image") });
  await expect(page.getByRole("alert").first()).toContainText(/unsupported/i);
  expect((await page.request.post("/api/admin/media", { headers: { origin: "https://evil.example" }, multipart: { file: { name: "a.png", mimeType: "image/png", buffer: PNG } } })).status(), "cross-site upload").toBe(403);
  const served = await page.request.get(`/media/${id}`);
  expect(served.headers()["content-type"]).toBe("image/png");
  expect(served.headers()["x-content-type-options"]).toBe("nosniff");
  expect((await page.request.put(`/api/admin/media/${id}`, { multipart: { file: { name: "a.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4") } } })).status()).toBe(422);
  expect((await page.request.put("/api/admin/media/doesnotexist", { multipart: { file: { name: "a.png", mimeType: "image/png", buffer: PNG } } })).status()).toBe(404);

  await note(page, "Use it as the logo, then try to delete it");
  await page.goto("/admin/settings/general");
  await page.getByRole("button", { name: "Choose from library" }).first().click();
  await dialog(page).getByRole("button", { name: /qa-pixel/ }).click();
  await save(page);
  await page.goto("/admin/media");
  await page.getByRole("button", { name: /qa-pixel/ }).click();
  await lab(page, "Alt text (describes the image for screen readers & SEO)").fill("QA alt");
  await dialog(page).getByRole("button", { name: "Save details" }).click();
  await expect.poll(async () => (await db.media.findUniqueOrThrow({ where: { id } })).alt).toBe("QA alt");
  await page.goto("/admin/media");
  await page.getByRole("button", { name: /qa-pixel/ }).click();
  await dialog(page).getByRole("button", { name: "Delete" }).click();
  await dialog(page).getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("alert").first()).toContainText(/in use/);
  expect(await db.media.count({ where: { id } })).toBe(1);
  await page.goto("/admin/settings/general");
  await page.getByRole("button", { name: "Remove" }).first().click();
  await save(page);
  await page.goto("/admin/media");
  await page.getByRole("button", { name: /qa-pixel/ }).click();
  await dialog(page).getByRole("button", { name: "Delete" }).click();
  await dialog(page).getByRole("button", { name: "Delete" }).click();
  await toast(page, /deleted/i);
  expect(await db.media.count({ where: { id } })).toBe(0);
});

test("blog: validation, draft privacy, publish, edit, duplicate slug, delete", async ({ page }) => {
  await page.goto("/admin/posts/new");
  await page.getByRole("button", { name: "Save post" }).isDisabled();
  await lab(page, "Title").fill("QA Post: \"Quotes\" & <Tags> বাংলা");
  await lab(page, "URL slug").fill("qa-post");
  await note(page, "Missing excerpt is rejected");
  await page.getByRole("button", { name: "Save post" }).click();
  await expect(page.getByText(/excerpt/i).last()).toBeVisible();
  expect(await db.post.count({ where: { slug: "qa-post" } })).toBe(0);
  await lab(page, "Excerpt").fill("An excerpt written by the automated test.");
  await page.locator("textarea.font-mono").first().fill("## Heading\n\nBody long enough for the validator.\n\n<script>window.__xss=1</script>\n\n[click me](javascript:window.__xss=2)");
  await save(page);
  expect((await page.request.get("/blog/qa-post")).status(), "draft is private").toBe(404);
  const post = await db.post.findUniqueOrThrow({ where: { slug: "qa-post" } });

  await page.goto("/admin/posts");
  await note(page, "Publish from the list");
  await page.getByRole("switch", { name: /Published: QA Post/ }).click();
  await saveList(page);
  await expect.poll(async () => (await page.request.get("/blog/qa-post")).status()).toBe(200);
  await page.goto("/blog/qa-post");
  await note(page, "Script tags and javascript: links must be neutralised");
  await expect(page.getByText("Body long enough for the validator.")).toBeVisible();
  await expect(page.locator("article script")).toHaveCount(0);
  await expect.soft(page.locator('a[href^="javascript:"]'), "javascript: link rendered from Markdown").toHaveCount(0);
  await page.goto("/blog");
  await expect(page.locator('a[href="/blog/qa-post"]').first()).toBeVisible();

  await page.goto(`/admin/posts/${post.id}`);
  await note(page, "Edit the post");
  await lab(page, "Title").fill("QA Post Edited");
  await save(page);
  await expectPublic(page, "/blog/qa-post", "QA Post Edited");
  await page.goto("/admin/posts/new");
  await lab(page, "Title").fill("Another");
  await lab(page, "URL slug").fill("qa-post");
  await lab(page, "Excerpt").fill("An excerpt written by the automated test.");
  await page.locator("textarea.font-mono").first().fill("Body long enough for the validator to accept.");
  await page.getByRole("button", { name: "Save post" }).click();
  await note(page, "Duplicate slug is refused");
  await expect(page.getByText(/already in use|must be unique/i).first()).toBeVisible();

  await page.goto("/admin/posts");
  await page.getByRole("button", { name: "Delete QA Post Edited" }).click();
  await dialog(page).getByRole("button", { name: "Delete" }).click();
  await toast(page, /deleted/i);
  expect(await db.post.count({ where: { slug: "qa-post" } })).toBe(0);
  await expect.poll(async () => (await publicHtml(page, "/blog")).includes("qa-post")).toBe(false);
});

test("projects: create, duplicate slug, edit, hide, delete", async ({ page }) => {
  await page.goto("/admin/projects/new");
  await lab(page, "Title").fill("QA Project");
  await lab(page, "URL slug").fill("qa-project");
  await lab(page, "Summary").fill("A temporary project created by the automated test.");
  await lab(page, "Status").fill("QAStatus");
  await lab(page, "Tech stack (comma separated)").fill("Next.js, Prisma");
  await page.locator("textarea.font-mono").first().fill("## Problem\n\nLong enough case study content for the validator.");
  await note(page, "Create a project");
  await save(page);
  await expectPublic(page, "/professional", "QAStatus");
  const p = await db.project.findUniqueOrThrow({ where: { slug: "qa-project" } });
  await page.goto("/admin/projects/new");
  await lab(page, "Title").fill("Dup");
  await lab(page, "URL slug").fill("qa-project");
  await lab(page, "Summary").fill("A temporary project created by the automated test.");
  await page.locator("textarea.font-mono").first().fill("Long enough case study content for the validator.");
  await page.getByRole("button", { name: "Save project" }).click();
  await expect(page.getByText(/already in use|must be unique/i).first()).toBeVisible();
  await page.goto(`/admin/projects/${p.id}`);
  await lab(page, "Title").fill("QA Project Edited");
  await save(page);
  await expectPublic(page, "/projects/qa-project", "QA Project Edited");
  await page.goto("/admin/projects");
  await note(page, "Hide, then delete");
  await page.getByRole("switch", { name: "Visible: QA Project Edited" }).click();
  await saveList(page);
  await expect.poll(async () => (await page.request.get("/projects/qa-project")).status()).toBe(404);
  await page.getByRole("button", { name: "Delete QA Project Edited" }).click();
  await dialog(page).getByRole("button", { name: "Delete" }).click();
  await toast(page, /deleted/i);
  expect(await db.project.count({ where: { slug: "qa-project" } })).toBe(0);
});

test("inbox: read, change status, filter, delete", async ({ page }) => {
  await db.contactMessage.create({ data: { name: "QA Inbox", email: "inbox@example.test", inquiryType: "GENERAL", message: "Message <img src=x onerror=alert(1)> from the test." } });
  page.on("dialog", (d) => d.accept());
  await page.goto("/admin/inbox");
  await note(page, "Open a message (marks it read)");
  await page.getByRole("row", { name: /QA Inbox/ }).click();
  await expect.poll(async () => (await db.contactMessage.findFirst({ where: { name: "QA Inbox" } }))?.status).toBe("READ");
  await expect(page.locator("main img[src=x]")).toHaveCount(0);
  await page.getByRole("row", { name: /QA Inbox/ }).getByLabel("Message status").selectOption("REPLIED");
  await expect.poll(async () => (await db.contactMessage.findFirst({ where: { name: "QA Inbox" } }))?.status).toBe("REPLIED");
  const del = page.getByRole("button", { name: "Delete message" }).first();
  if (!(await del.isVisible())) await page.getByRole("row", { name: /QA Inbox/ }).click();
  await del.click(); // arms the button
  await del.click(); // confirms
  await expect.poll(() => db.contactMessage.count({ where: { name: "QA Inbox" } })).toBe(0);
});

test("incorrect ids in admin URLs give a 404, not a crash", async ({ page }) => {
  for (const url of ["/admin/posts/bad-id", "/admin/projects/bad-id", "/admin/sections/bad-id", "/admin/pages/bad-id", "/admin/content/bad", "/admin/settings/bad"]) {
    const r = await page.goto(url);
    await note(page, `Bad address ${url}`);
    await expect(page.getByText(/not found|404|doesn’t exist|does not exist/i).first(), `${url} (${r?.status()})`).toBeVisible();
  }
});
