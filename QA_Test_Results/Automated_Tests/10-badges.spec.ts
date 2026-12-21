import { test, expect, note, db, STATE, dialog } from "./helpers";

test.use({ storageState: STATE });

test("a certification added in admin shows as a badge card on the home page", async ({ page }) => {
  const image = "https://example.test/badge.png";
  await page.route(image, (route) => route.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><circle cx="60" cy="60" r="50" fill="#059669"/></svg>' }));

  await page.goto("/admin/content/certifications");
  // The home section ships as a list; this test covers the optional card layout with pictures.
  const section = await db.section.findFirstOrThrow({ where: { pageKey: "home", type: "certifications" } });
  await db.section.update({ where: { id: section.id }, data: { config: { ...(section.config as object), layout: "cards", order: "newest" } } });
  await note(page, "add a TryHackMe style badge");
  await page.getByRole("button", { name: "Add certification" }).first().click();
  const d = dialog(page);
  await d.getByLabel(/^Certification name/).fill("QABadge");
  await d.getByLabel(/^Issue date/).fill("2030-01-01");
  await d.getByLabel(/^Credential URL/).fill("https://example.test/proof");
  await d.getByLabel(/^Badge or certificate image/).fill(image);
  await d.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await note(page, "the badge is the first card on the home page");
  await page.goto("/");
  const card = page.locator("#credentials article").first();
  await card.scrollIntoViewIfNeeded();
  await expect(card.getByRole("heading", { name: "QABadge" })).toBeVisible();
  await expect(card.getByRole("img", { name: "QABadge badge" })).toHaveJSProperty("naturalWidth", 120);
  await expect(card.getByRole("link", { name: /View credential/ })).toHaveAttribute("href", "https://example.test/proof");

  await db.section.update({ where: { id: section.id }, data: { config: section.config as object } });
  await db.certification.deleteMany({ where: { title: "QABadge" } }); // test copy of the database only
});
