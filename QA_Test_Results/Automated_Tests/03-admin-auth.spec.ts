import { test, expect, note, creds, db } from "./helpers";

test.use({ extraHTTPHeaders: { "x-forwarded-for": "10.0.0.3" } });
const adminUrls = ["/admin", "/admin/inbox", "/admin/media", "/admin/settings/general", "/admin/content/skills", "/admin/pages/home", "/admin/posts", "/admin/projects/new", "/admin/navigation"];

test("signed-out visitors cannot reach any admin page or admin API", async ({ page }) => {
  for (const url of adminUrls) {
    const r = await page.request.get(url, { maxRedirects: 0 });
    expect(r.status(), url).toBe(307);
    expect(r.headers()["location"]).toContain("/admin/login");
  }
  for (const [method, url] of [["GET", "/api/admin/media"], ["POST", "/api/admin/media"], ["PUT", "/api/admin/media/abcdefghijkl"], ["POST", "/api/admin/preview"]] as const)
    expect((await page.request.fetch(url, { method })).status(), `${method} ${url}`).toBe(401);
  await page.context().addCookies([{ name: "admin_session", value: "eyJhbGciOiJub25lIn0.eyJzdWIiOiJ4IiwiZW1haWwiOiJ4QHkueiJ9.", domain: "localhost", path: "/" }]);
  expect((await page.request.get("/api/admin/media")).status(), "unsigned (alg=none) token").toBe(401);
});

test("login validation, wrong password, login, persistence and logout", async ({ page }) => {
  const c = { ...creds(), email: "qa-signout@example.test" };
  await page.goto("/admin/settings/general");
  await expect(page).toHaveURL(/\/admin\/login\?next=/);
  await note(page, "Empty form and wrong password are rejected");
  await page.getByLabel("Email").fill("nobody@example.test");
  await page.getByLabel("Password").fill("wrong-password-123");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Invalid email or password.")).toBeVisible();
  await expect(page.getByLabel("Password")).toHaveValue(""); // the form resets after each attempt
  await expect(page.getByRole("button", { name: "Sign in" })).toBeEnabled();
  await page.getByLabel("Email").fill(c.email);
  await page.getByLabel("Password").fill("definitely-wrong");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Invalid email or password.")).toBeVisible();
  await expect(page.getByLabel("Password")).toHaveValue(""); // the form resets after each attempt
  await expect(page.getByRole("button", { name: "Sign in" })).toBeEnabled();
  await note(page, "Correct password; returns to the page originally requested");
  await page.getByLabel("Password").fill(c.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin\/settings\/general$/);
  const cookie = (await page.context().cookies()).find((k) => k.name === "admin_session")!;
  expect(cookie.httpOnly).toBe(true);
  expect(cookie.sameSite).toBe("Lax");
  expect(cookie.secure).toBe(true);
  expect((await db.user.findFirstOrThrow()).passwordHash).toMatch(/^\$2[aby]\$12\$/);

  await note(page, "Edit a value, sign out, sign in again: it persisted");
  const field = page.getByLabel(/^Headline/).filter({ visible: true });
  const original = await field.inputValue();
  await field.fill("QA persisted headline");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Settings saved")).toBeVisible();
  await page.goto("/admin");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.getByLabel("Email").fill(c.email);
  await page.getByLabel("Password").fill(c.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/settings/general");
  await expect(page.getByLabel(/^Headline/).filter({ visible: true })).toHaveValue("QA persisted headline");
  await page.getByLabel(/^Headline/).filter({ visible: true }).fill(original);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Settings saved")).toBeVisible();
});

test("login is rate limited", async ({ page }) => {
  await page.setExtraHTTPHeaders({ "x-forwarded-for": "10.8.8.8" });
  await page.goto("/admin/login");
  await note(page, "Repeated wrong passwords get blocked");
  for (let i = 0; i < 6; i++) {
    await page.getByLabel("Email").fill("brute@example.test");
    await page.getByLabel("Password").fill(`guess-number-${i}`);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("button", { name: "Sign in" })).toBeEnabled();
    await page.waitForTimeout(600);
  }
  await expect(page.getByText(/Too many attempts/)).toBeVisible();
});

test("login rate limit cannot be bypassed by faking the client address", async ({ page }) => {
  await note(page, "Same account, different spoofed X-Forwarded-For on every try");
  let blocked = false;
  for (let i = 0; i < 14 && !blocked; i++) {
    await page.setExtraHTTPHeaders({ "x-forwarded-for": `172.16.${i}.1` });
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill("spoofed@example.test");
    await page.getByLabel("Password").fill(`guess-number-${i}`);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText(/Invalid email or password|Too many attempts/)).toBeVisible();
    blocked = await page.getByText(/Too many attempts/).isVisible();
  }
  expect(blocked, "14 guesses for one account were all accepted").toBe(true);
});
