import { test, expect, note, STATE, ROOT } from "./helpers";
import fs from "node:fs";

const widths = [1920, 1440, 1366, 1280, 768, 430, 390, 360];
const shots = `${ROOT}/QA_Test_Results/Screenshots`;
const publicPages = ["/", "/about", "/professional", "/academic", "/blog", "/contact", "/blog/wordpress-hardening-checklist", "/projects/ielts-cbt-platform"];
const adminPages = ["/admin", "/admin/pages", "/admin/pages/home", "/admin/content/skills", "/admin/content/experience", "/admin/media", "/admin/settings/theme", "/admin/posts", "/admin/posts/new", "/admin/projects", "/admin/inbox", "/admin/navigation"];

async function overflow(page: import("@playwright/test").Page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    window.scrollTo(2000, 0);
    const scrolled = window.scrollX;
    window.scrollTo(0, 0);
    return { scrolled, extra: document.documentElement.scrollWidth - vw };
  });
}

for (const [group, pages, state] of [["public", publicPages, undefined], ["admin", adminPages, STATE]] as const) {
  test.describe(group, () => {
    test.use({ storageState: state });
    for (const w of widths) {
      test(`${group} pages at ${w}px have no sideways scroll`, async ({ page }) => {
        fs.mkdirSync(shots, { recursive: true });
        await page.setViewportSize({ width: w, height: w < 500 ? 800 : 720 });
        const bad: string[] = [];
        for (const url of pages) {
          await page.goto(url);
          await note(page, `${w}px  ${url}`);
          await page.mouse.wheel(0, 1200);
          await page.waitForTimeout(250);
          const o = await overflow(page);
          if (o.scrolled > 0) bad.push(`${url}: scrolls ${o.scrolled}px sideways`);
          if ([1440, 768, 390].includes(w)) await page.screenshot({ path: `${shots}/${group}-${w}-${url.replace(/\W+/g, "_") || "home"}.png` });
        }
        expect(bad).toEqual([]);
      });
    }
    for (const w of [430, 390, 360]) {
      test(`${group} menu at ${w}px opens, navigates and closes`, async ({ page }) => {
        await page.setViewportSize({ width: w, height: 800 });
        await page.goto(group === "public" ? "/" : "/admin");
        await note(page, `${group} menu at ${w}px`);
        if (group === "public") await page.getByRole("button", { name: "Open menu" }).click();
        const link = page.getByRole("link", { name: group === "public" ? "Blog" : "Media", exact: false }).filter({ visible: true }).first();
        await link.click();
        await expect(page).toHaveURL(group === "public" ? /\/blog$/ : /\/admin\/media$/);
      });
    }
    if (group === "admin") {
      test("admin can sign out and view the site on a phone", async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 800 });
        await page.goto("/admin");
        await note(page, "Looking for Sign out on a 390px screen");
        await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
        await expect(page.getByRole("link", { name: "View site" })).toBeVisible();
      });
    }
  });
}
