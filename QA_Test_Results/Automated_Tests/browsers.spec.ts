import { test, expect, note, creds } from "./helpers";

test("public site and admin sign-in work in this browser", async ({ page }) => {
  for (const url of ["/", "/about", "/professional", "/academic", "/blog", "/contact"]) {
    expect((await page.goto(url))?.status()).toBe(200);
    await note(page, `${test.info().project.name}: ${url}`);
    await expect(page.locator("h1")).toBeVisible();
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(300);
  }
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(creds().email);
  await page.getByLabel("Password").fill(creds().password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await note(page, `${test.info().project.name}: admin sign-in over http://localhost`);
  await expect(page).toHaveURL(/\/admin$/);
});
