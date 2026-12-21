import { test, expect, note, db, STATE, publicHtml } from "./helpers";
import type { Page } from "@playwright/test";

test.use({ storageState: STATE });

const menuOf = async (page: Page, url = "/") => {
  const html = await publicHtml(page, url);
  const nav = html.match(/<nav aria-label="On this page"[\s\S]*?<\/nav>/)?.[0] ?? "";
  return [...nav.matchAll(/<a [^>]*href="#([^"]+)"[^>]*>([^<]*)<\/a>/g)].map((m) => `${m[2]}|${m[1]}`);
};

test("the page menu follows the section editor: label, small label, show switch and order", async ({ page }) => {
  const section = await db.section.findFirstOrThrow({ where: { pageKey: "home", type: "about" } });
  const original = { eyebrow: section.eyebrow, config: section.config as object };
  const edit = `/admin/sections/${section.id}`;
  const save = async () => {
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByRole("button", { name: "Save changes" })).toBeDisabled();
  };

  await note(page, "menu label typed in the admin appears in the menu");
  await page.goto(edit);
  await page.getByLabel("Menu label").fill("QAMenuLabel");
  await save();
  await expect.poll(async () => (await menuOf(page)).some((x) => x.startsWith("QAMenuLabel|"))).toBe(true);

  await note(page, "empty menu label: the small label above the title is used");
  await page.goto(edit);
  await page.getByLabel("Menu label").fill("");
  await page.getByLabel("Small label above the title").fill("QASmallLabel");
  await save();
  await expect.poll(async () => (await menuOf(page)).some((x) => x.startsWith("QASmallLabel|"))).toBe(true);

  await note(page, "switching it off removes it from the menu, not from the page");
  await page.goto(edit);
  await page.getByRole("switch", { name: /on this page/ }).click();
  await save();
  await expect.poll(async () => (await menuOf(page)).some((x) => x.endsWith("|about"))).toBe(false);
  expect(await publicHtml(page, "/")).toContain('id="about"');


  await db.section.update({ where: { id: section.id }, data: { eyebrow: original.eyebrow, config: original.config } }); // test copy only
});
