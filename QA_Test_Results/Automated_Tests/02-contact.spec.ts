import { test, expect, note, db } from "./helpers";

test.use({ extraHTTPHeaders: { "x-forwarded-for": "10.0.0.2" } });
const long = "This is an automated QA message long enough to pass validation.";

test("contact form: validation, all tabs, success and database record", async ({ page }) => {
  await page.goto("/contact");
  await note(page, "Submitting the empty form");
  const send = page.locator('form button[type="submit"]');
  await send.click();
  await expect(page.getByText(/enter your name/i)).toBeVisible();
  await expect(page.getByText(/valid email/i)).toBeVisible();
  expect(await db.contactMessage.count()).toBe(0);
  await note(page, "Hire-me inquiry");
  await page.locator("#name").fill("QA Ｔester <b>&\"'বাংলা");
  await page.locator("#email").fill("qa@example.test");
  for (const s of ["projectType", "budget", "timeline"]) await page.locator(`select[name="${s}"]`).selectOption({ index: 1 });
  await page.locator("textarea").fill(long + " <script>alert(1)</script>");
  await send.click();
  await expect(page.getByText(/message received/i)).toBeVisible();
  const row = await db.contactMessage.findFirstOrThrow({ orderBy: { createdAt: "desc" } });
  expect(row.inquiryType).toBe("FREELANCE");
  expect(row.name).toContain("বাংলা");
});

test("contact form: academic tab, deep link and server-side rejection of bad input", async ({ page }) => {
  await page.goto("/contact?type=academic");
  await note(page, "?type=academic opens the academic tab");
  await expect(page.getByRole("tab", { name: /academic/i })).toHaveAttribute("aria-selected", "true");
  await page.locator("#name").fill("QA Academic");
  await page.locator("#email").fill("qa2@example.test");
  await page.locator("#organization").fill("QA University");
  await page.locator("#subject").fill("Research question");
  await page.locator("textarea").fill(long);
  await page.locator('form button[type="submit"]').click();
  await expect(page.getByText(/message received/i)).toBeVisible();
  let n = 20; // a fresh client address per call so the rate limit does not mask validation
  const post = (data: unknown) => page.request.post("/api/contact", { headers: { "x-forwarded-for": `10.1.0.${n++}` }, data: data as object });
  expect((await post({ inquiryType: "FREELANCE", name: "A B", email: "a@b.co", projectType: "Hacked", budget: "x", timeline: "y", message: long })).status()).toBe(422);
  expect((await post({ inquiryType: "GENERAL", name: "x".repeat(101), email: "bad", message: "short" })).status()).toBe(422);
  expect((await page.request.post("/api/contact", { headers: { "content-type": "application/json", "x-forwarded-for": "10.1.1.1" }, data: Buffer.from("{not json") })).status()).toBe(400);
  const before = await db.contactMessage.count();
  expect((await post({ inquiryType: "GENERAL", name: "Bot", email: "bot@example.test", message: long, company_website: "spam" })).status()).toBe(200);
  expect(await db.contactMessage.count()).toBe(before);
});

test("contact rate limit returns 429", async ({ page }) => {
  const codes: number[] = [];
  for (let i = 0; i < 7; i++) codes.push((await page.request.post("/api/contact", { headers: { "x-forwarded-for": "10.9.9.9" }, data: {} })).status());
  expect(codes.slice(-1)[0]).toBe(429);
});
