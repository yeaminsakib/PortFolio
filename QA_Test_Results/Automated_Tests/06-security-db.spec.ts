import { test, expect, note, db, creds, STATE, ROOT } from "./helpers";
import { spawn } from "node:child_process";

test("secrets, database and source files are not downloadable", async ({ page }) => {
  for (const url of ["/.env", "/.env.local", "/prisma/dev.db", "/prisma/qa.db", "/.git/config", "/package.json", "/src/middleware.ts", "/QA_Test_Results/Automated_Tests/.auth/creds.json"])
    expect((await page.request.get(url)).status(), url).toBe(404);
  const html = await (await page.request.get("/")).text();
  expect(html).not.toMatch(/passwordHash|AUTH_SECRET|DATABASE_URL|\$2[aby]\$12\$/);
});

test("security response headers", async ({ page }) => {
  const h = (await page.request.get("/")).headers();
  console.log("HEADERS", JSON.stringify(h));
  expect.soft(h["x-content-type-options"]).toBe("nosniff");
  expect.soft(h["x-frame-options"] ?? h["content-security-policy"], "clickjacking protection").toBeTruthy();
  expect.soft(h["referrer-policy"]).toBeTruthy();
  expect.soft(h["content-security-policy"], "Content-Security-Policy").toBeTruthy();
  expect.soft(h["x-powered-by"], "framework disclosure").toBeUndefined();
});

test("SQL-injection and script strings are stored and shown as plain text", async ({ page }) => {
  const evil = `'; DROP TABLE "User";-- <img src=x onerror="window.__xss=1">`;
  const users = await db.user.count();
  await page.request.post("/api/contact", { headers: { "x-forwarded-for": "10.6.0.1" }, data: { inquiryType: "GENERAL", name: evil, email: "sqli@example.test", message: evil + " padding padding padding" } });
  expect((await db.contactMessage.findFirstOrThrow({ where: { email: "sqli@example.test" } })).name).toBe(evil);
  expect(await db.user.count()).toBe(users);
  for (const url of [`/projects/${encodeURIComponent("' OR 1=1--")}`, `/blog/${encodeURIComponent("' OR 1=1--")}`, `/media/${encodeURIComponent("' OR 1=1--")}`])
    expect((await page.request.get(url)).status(), url).toBe(404);
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin'--@example.test");
  await page.getByLabel("Password").fill("' OR '1'='1");
  await page.getByRole("button", { name: "Sign in" }).click();
  await note(page, "SQL injection login attempt is rejected");
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.context().addCookies([]);
});

test("database integrity and foreign keys", async () => {
  expect(await db.$queryRawUnsafe<{ integrity_check: string }[]>("PRAGMA integrity_check")).toEqual([{ integrity_check: "ok" }]);
  expect(await db.$queryRawUnsafe<unknown[]>("PRAGMA foreign_key_check")).toEqual([]);
});

test("if the database is unavailable, errors do not leak internals", async ({ page }) => {
  const child = spawn("npx next start -p 3101", { cwd: ROOT, shell: true, env: { ...process.env, NEXT_DIST_DIR: ".next-qa", DATABASE_URL: "file:./no-such-dir/x.db", AUTH_SECRET: "x".repeat(48) } });
  try {
    await expect.poll(async () => page.request.get("http://localhost:3101/robots.txt").then(() => true, () => false), { timeout: 60_000 }).toBe(true);
    const api = await page.request.post("http://localhost:3101/api/contact", { headers: { "x-forwarded-for": "10.6.0.9" }, data: { inquiryType: "GENERAL", name: "DB Down", email: "down@example.test", message: "database is not reachable right now" } });
    const media = await page.request.get("http://localhost:3101/media/abcdefghijkl");
    const missing = await page.request.get("http://localhost:3101/blog/not-prerendered");
    for (const [n, r] of [["contact", api], ["media", media], ["blog", missing]] as const) {
      const body = await r.text();
      console.log("DBDOWN", n, r.status(), body.slice(0, 160).replace(/\s+/g, " "));
      expect.soft(body, n).not.toMatch(/PrismaClient|no-such-dir|SQLITE|node_modules/);
    }
    expect.soft(api.status()).toBeGreaterThanOrEqual(500);
  } finally {
    spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"]); // only the process started above
  }
});

test.describe("sessions", () => {
  test.use({ storageState: STATE });

  test("tampered token and open redirect are rejected", async ({ page, browser }) => {
    const cookie = (await page.context().cookies()).find((c) => c.name === "admin_session")!;
    const other = await browser.newContext({ storageState: { cookies: [], origins: [] }, extraHTTPHeaders: { "x-forwarded-for": `10.66.0.${Math.floor(Math.random() * 250)}` }, recordVideo: { dir: test.info().outputDir } });
    await other.addCookies([{ ...cookie, value: cookie.value.slice(0, -3) + (cookie.value.endsWith("aaa") ? "bbb" : "aaa") }]);
    expect((await other.request.get("http://localhost:3100/api/admin/media")).status()).toBe(401);
    await other.clearCookies();
    const p = await other.newPage();
    await p.goto("http://localhost:3100/admin/login?next=//example.org");
    await p.getByLabel("Email").fill(creds().email);
    await p.getByLabel("Password").fill(creds().password);
    await p.getByRole("button", { name: "Sign in" }).click();
    await expect(p).toHaveURL("http://localhost:3100/admin");
    await other.close();
  });

  test("a copied session cookie stops working after sign-out", async ({ page, browser }) => {
    const other = await browser.newContext({ storageState: { cookies: [], origins: [] }, extraHTTPHeaders: { "x-forwarded-for": `10.66.0.${Math.floor(Math.random() * 250)}` }, recordVideo: { dir: test.info().outputDir } });
    const p = await other.newPage();
    await p.goto("http://localhost:3100/admin/login");
    await p.getByLabel("Email").fill("qa-signout@example.test");
    await p.getByLabel("Password").fill(creds().password);
    await p.getByRole("button", { name: "Sign in" }).click();
    await p.waitForURL(/\/admin$/);
    const stolen = await other.cookies();
    await p.getByRole("button", { name: "Sign out" }).click();
    await p.waitForURL(/login/);
    await other.addCookies(stolen);
    expect((await other.request.get("http://localhost:3100/api/admin/media")).status(), "old token after sign-out").toBe(401);
    await db.contactMessage.create({ data: { name: "QASecretSender", email: "secret@example.test", inquiryType: "GENERAL", message: "private message that must not leak" } });
    const inbox = await other.request.get("http://localhost:3100/admin/inbox", { maxRedirects: 0 });
    expect(await inbox.text(), "revoked token must not receive inbox data").not.toContain("QASecretSender");
    await other.close();
  });

  test("cross-site requests cannot change admin data (CSRF)", async ({ page }) => {
    await page.goto("/admin/content/skills");
    const [req] = await Promise.all([
      page.waitForRequest((r) => r.method() === "POST" && !!r.headers()["next-action"]),
      page.getByRole("switch", { name: /^Visible:/ }).first().click().then(() => page.getByRole("button", { name: "Save changes" }).click()),
    ]);
    const state = async () => (await db.skill.findMany({ orderBy: { id: "asc" } })).map((s) => +s.visible).join("");
    await expect.poll(async () => (await state()).includes("0")).toBe(true);
    const before = await state();
    const replay = await page.request.post(req.url(), { headers: { ...req.headers(), origin: "https://evil.example" }, data: req.postData()!.replace("false", "true") });
    console.log("CSRF replay status", replay.status());
    expect(await state()).toBe(before);
    await page.getByRole("switch", { name: /^Visible:/ }).first().click();
    await page.getByRole("button", { name: "Save changes" }).click();
  });

  test("very long page name is rejected", async ({ page }) => {
    await page.goto("/admin/pages");
    await page.getByRole("button", { name: "New page" }).click();
    await page.locator("#np-title").fill("QA long " + "x".repeat(2000));
    await page.locator("#np-slug").fill("qa-long");
    await page.getByRole("dialog").getByRole("button", { name: "Create page" }).click();
    await note(page, "2,000-character page name");
    await page.waitForTimeout(2000);
    const row = await db.page.findUnique({ where: { key: "page-qa-long" } });
    if (row) await db.$transaction([db.section.deleteMany({ where: { pageKey: row.key } }), db.page.delete({ where: { key: row.key } })]);
    expect(row, "a 2,000-character page name was accepted").toBeNull();
  });

  test("deleting something already deleted reports an error, not success", async ({ page }) => {
    const s = await db.skill.create({ data: { category: "QA", name: "QAStale", sortOrder: -1 } });
    await page.goto("/admin/content/skills");
    await page.getByPlaceholder("Search skills…").or(page.getByRole("searchbox", { name: "Search Skills" })).first().fill("QAStale");
    await page.getByRole("button", { name: "Delete QAStale" }).click();
    await db.skill.delete({ where: { id: s.id } });
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
    await page.waitForTimeout(1500);
    expect(await page.getByRole("status").filter({ hasText: /deleted/i }).count(), "success shown for a missing record").toBe(0);
  });
});
