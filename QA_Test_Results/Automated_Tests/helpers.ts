import { test as base, expect, type Page, type Locator } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";

export const ROOT = process.cwd().replace(/\\/g, "/");
export const AUTH = `${ROOT}/QA_Test_Results/Automated_Tests/.auth`;
export const STATE = `${AUTH}/state.json`;
export const db = new PrismaClient({ datasourceUrl: `file:${ROOT}/prisma/qa.db` });
export const creds = () => JSON.parse(fs.readFileSync(`${AUTH}/creds.json`, "utf8")) as { email: string; password: string };

/** `page` that records uncaught errors, console errors and 5xx responses; any of them fails the test. */
export const test = base.extend<{ allowErrors: RegExp[] }>({
  allowErrors: [[/Failed to load resource/, /maps\.googleapis\.com/], { option: true }], // the second is noise from inside Google's own map frame
  page: async ({ page, allowErrors }, use, info) => {
    const problems: string[] = [];
    page.on("pageerror", (e) => problems.push(`pageerror ${page.url()} :: ${e.message}`));
    page.on("console", (m) => m.type() === "error" && problems.push(`console ${page.url()} :: ${m.text().slice(0, 300)}`));
    page.on("response", (r) => r.status() >= 500 && problems.push(`http ${r.status()} ${r.url()}`));
    await use(page);
    const bad = problems.filter((p) => !allowErrors.some((r) => r.test(p)));
    if (bad.length) {
      fs.mkdirSync(path.join(ROOT, "QA_Test_Results/Automated_Tests/output"), { recursive: true });
      fs.appendFileSync(path.join(ROOT, "QA_Test_Results/Automated_Tests/output/browser-errors.log"), `## ${info.title}\n${bad.join("\n")}\n`);
    }
    expect.soft(bad, "browser console / server errors").toEqual([]);
  },
});
export { expect };

/** On-screen caption so the recordings explain themselves. */
export async function note(page: Page, text: string) {
  await page.evaluate((t) => {
    let el = document.getElementById("qa-note");
    if (!el) {
      el = document.createElement("div");
      el.id = "qa-note";
      el.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:99999;max-width:70%;background:#111c;color:#fff;font:600 14px system-ui;padding:8px 12px;border-radius:8px;pointer-events:none";
      document.body.appendChild(el);
    }
    el.textContent = "QA ▸ " + t;
  }, text);
  if (process.env.QA_SLOWMO) await page.waitForTimeout(700);
}

export const dialog = (page: Page): Locator => page.getByRole("dialog").last();
export const toast = (page: Page, text: string | RegExp) => expect(page.getByRole("status").filter({ hasText: text }).first()).toBeVisible();
/** List screens hold switch and order changes until Save is pressed. */
export async function saveList(page: Page) {
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Changes saved" }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Save changes" })).toBeDisabled();
}
export async function publicHtml(page: Page, url: string) {
  return (await page.request.get(`${url}${url.includes("?") ? "&" : "?"}qa=${Date.now()}`)).text();
}
export const expectPublic = (page: Page, url: string, text: string, present = true) =>
  expect.poll(async () => (await publicHtml(page, url)).includes(text), { message: `${text} on ${url}` }).toBe(present);
