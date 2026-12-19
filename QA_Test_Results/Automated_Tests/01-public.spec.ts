import { test, expect, note, db, ROOT } from "./helpers";

const pages = ["/", "/professional", "/academic", "/blog", "/contact"];

for (const url of pages) {
  test(`page ${url} loads, survives refresh, one h1, no broken images`, async ({ page }) => {
    const res = await page.goto(url);
    expect(res?.status()).toBe(200);
    await note(page, `Public page ${url}`);
    await expect(page.locator("h1")).toHaveCount(1);
    for (let y = 0; y < 8; y++) { await page.mouse.wheel(0, 700); await page.waitForTimeout(150); }
    const broken = await page.locator("img").evaluateAll((imgs) => (imgs as HTMLImageElement[]).filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
    expect(broken).toEqual([]);
    expect((await page.reload())?.status()).toBe(200);
    await expect(page.locator("h1")).toBeVisible();
  });
}

test("every internal link on every page resolves; external links are well formed", async ({ page }) => {
  const internal = new Set<string>(pages), external = new Set<string>();
  for (const url of pages) {
    await page.goto(url);
    for (const href of await page.locator("a[href]").evaluateAll((a) => a.map((x) => x.getAttribute("href")!))) {
      if (href.startsWith("/") && !href.startsWith("//")) internal.add(href.split("#")[0] || "/");
      else external.add(href);
    }
  }
  const dead: string[] = [];
  for (const href of internal) { const r = await page.request.get(href); if (r.status() >= 400) dead.push(`${r.status()} ${href}`); }
  console.log("INTERNAL", [...internal].join(" "));
  console.log("EXTERNAL", [...external].join(" "));
  expect(dead).toEqual([]);
  for (const e of external) expect(e).toMatch(/^(https?:\/\/\S+|mailto:\S+@\S+|tel:\S+|#.*)$/);
});

test("header navigation goes to the right pages", async ({ page }) => {
  await page.goto("/");
  await note(page, "Clicking through the header menu");
  const items = await db.navItem.findMany({ where: { location: "header", visible: true, parentId: null }, orderBy: { sortOrder: "asc" } });
  for (const item of items) {
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: item.label, exact: true }).first().click();
    await expect(page).toHaveURL(new RegExp(`${item.url.replace(/[?#]/g, "\\$&")}$`));
    await expect(page.locator("h1")).toBeVisible();
  }
});

test("theme toggle switches and persists after reload", async ({ page }) => {
  await page.goto("/");
  await note(page, "Light / dark toggle");
  const html = page.locator("html");
  const before = await html.getAttribute("class");
  await page.getByRole("button", { name: /Switch to (dark|light) mode/ }).first().click();
  await expect.poll(() => html.getAttribute("class")).not.toBe(before);
  const after = await html.getAttribute("class");
  await page.reload();
  await expect.poll(() => html.getAttribute("class")).toBe(after);
});

test("copy e-mail button and CV downloads", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const general = (await db.setting.findUnique({ where: { key: "general" } }))!.value as { email: string; cvAcademic: string; cvProfessional: string };
  await note(page, "Copy e-mail button");
  await page.getByRole("button", { name: new RegExp(general.email) }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(general.email);
  for (const cv of [general.cvAcademic, general.cvProfessional]) {
    const r = await page.request.get(cv);
    expect(r.status(), cv).toBe(200);
    expect((await r.body()).subarray(0, 4).toString()).toBe("%PDF");
  }
  await page.goto("/professional");
  await note(page, "Download CV link");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.locator(`a[href="${general.cvProfessional}"]`).first().click()]);
  expect(dl.suggestedFilename()).toMatch(/\.pdf$/);
});

test("blog: search, category tabs and opening an article", async ({ page }) => {
  await page.goto("/blog");
  const posts = await db.post.findMany({ where: { published: true } });
  await note(page, "Blog search and filters");
  const search = page.getByPlaceholder("Search articles…");
  await search.fill(posts[0]!.title.slice(0, 10));
  await expect(page.getByRole("link", { name: new RegExp(posts[0]!.title.slice(0, 20)) }).first()).toBeVisible();
  await search.fill("zzzz-no-such-article");
  await expect(page.locator(`a[href="/blog/${posts[0]!.slug}"]`)).toHaveCount(0);
  await page.getByRole("button", { name: "Clear search" }).click();
  for (const tab of await page.getByRole("tab").all()) { await tab.click(); await expect(tab).toHaveAttribute("aria-selected", "true"); }
  await page.getByRole("tab").first().click();
  await note(page, "Open an article");
  await page.locator(`a[href="/blog/${posts[0]!.slug}"]`).first().click();
  await expect(page.locator("h1")).toContainText(posts[0]!.title);
});

test("blog article: table of contents jumps to headings and a view is counted", async ({ page }) => {
  const post = (await db.post.findFirstOrThrow({ where: { published: true } }));
  // the site counts one view per visitor per post per hour, so use an address no other test used
  await page.setExtraHTTPHeaders({ "x-forwarded-for": "10.77.0.1" });
  const counted = page.waitForResponse((r) => r.url().endsWith(`/api/posts/${post.slug}/view`));
  await page.goto(`/blog/${post.slug}`);
  expect((await counted).status()).toBeLessThan(300);
  await expect.poll(async () => (await db.post.findUniqueOrThrow({ where: { id: post.id } })).views).toBeGreaterThan(post.views);
  await note(page, "Table of contents link");
  const link = page.getByRole("navigation", { name: "Table of contents" }).getByRole("link").first();
  const target = (await link.getAttribute("href"))!;
  await link.click();
  await expect(page).toHaveURL(new RegExp(`${target}$`));
  await expect(page.locator(`[id="${target.slice(1)}"]`)).toBeInViewport();
});

test("projects: filter tabs and every project detail page", async ({ page }) => {
  await page.goto("/professional#projects");
  await note(page, "Project filter tabs");
  for (const tab of await page.getByRole("tablist", { name: "Filter projects" }).first().getByRole("tab").all()) { await tab.click(); await expect(tab).toHaveAttribute("aria-selected", "true"); }
  for (const p of await db.project.findMany({ where: { visible: true } })) {
    const r = await page.goto(`/projects/${p.slug}`);
    expect(r?.status(), p.slug).toBe(200);
    await expect(page.locator("h1")).toContainText(p.title);
  }
});

test("missing pages, bad ids and reserved routes return 404 without server errors", async ({ page }) => {
  for (const url of ["/nope", "/blog/nope", "/projects/nope", "/media/aaaaaaaaaaaa", "/media/..%2F..%2F.env", "/faq", "/donate", "/blog/%3Cscript%3E"]) {
    const r = await page.request.get(url);
    expect(r.status(), url).toBe(404);
  }
  await page.goto("/this-page-does-not-exist");
  await note(page, "Custom 404 page");
});

test("sitemap, robots and per-page metadata", async ({ page }) => {
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("<urlset");
  expect(await (await page.request.get("/robots.txt")).text()).toContain("Disallow: /admin");
  const titles = new Set<string>();
  for (const url of pages) {
    await page.goto(url);
    const title = await page.title();
    titles.add(title);
    expect(title.length, url).toBeGreaterThan(5);
    await expect(page.locator('meta[name="description"]'), url).toHaveAttribute("content", /.{20,}/);
    await expect(page.locator('meta[property="og:title"]'), url).toHaveCount(1);
    await expect(page.locator("html")).toHaveAttribute("lang", /.+/);
  }
  expect(titles.size).toBe(pages.length);
});
