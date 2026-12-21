import { test, expect, note, STATE, publicHtml, toast } from "./helpers";
import type { Page } from "@playwright/test";

test.use({ storageState: STATE });

const lab = (page: Page, l: string) => page.getByLabel(new RegExp(`^${l}\\s*\\*?$`)).filter({ visible: true });
const save = async (page: Page) => { await page.getByRole("button", { name: "Save changes" }).click(); await toast(page, /Settings saved/); };
const mapSrc = async (page: Page) => (await publicHtml(page, "/contact")).match(/<iframe[^>]*title="Map showing my location"[^>]*>/)?.[0].match(/src="([^"]+)"/)?.[1]?.replace(/&amp;/g, "&") ?? null;

test("contact map: address, embed link, unsafe link and off switch", async ({ page }) => {
  await page.goto("/admin/settings/contact");
  const original = await lab(page, "Place shown on the map").inputValue();

  await note(page, "a typed address is shown on the map");
  await lab(page, "Place shown on the map").fill("QA Place, Dhaka");
  await save(page);
  await expect.poll(() => mapSrc(page)).toBe("https://www.google.com/maps?q=QA%20Place%2C%20Dhaka&output=embed");

  await note(page, "a pasted Google embed iframe is used as it is");
  await lab(page, "Place shown on the map").fill('<iframe src="https://www.google.com/maps/embed?pb=!1m18!qa" width="600"></iframe>');
  await save(page);
  await expect.poll(() => mapSrc(page)).toBe("https://www.google.com/maps/embed?pb=!1m18!qa");

  await note(page, "any other web address is never embedded");
  await lab(page, "Place shown on the map").fill("https://evil.example.test/page");
  await save(page);
  await expect.poll(async () => (await mapSrc(page))?.startsWith("https://www.google.com/maps?q=")).toBe(true);
  expect(await mapSrc(page)).not.toContain("evil.example.test"); // the typed text may sit in page data, but never in the iframe

  await note(page, "switch off removes the map");
  await page.getByRole("switch", { name: "Show a Google map on the contact page" }).click();
  await save(page);
  await expect.poll(() => mapSrc(page)).toBeNull();

  await page.getByRole("switch", { name: "Show a Google map on the contact page" }).click();
  await lab(page, "Place shown on the map").fill(original);
  await save(page);
  await expect.poll(() => mapSrc(page)).not.toBeNull();
});
