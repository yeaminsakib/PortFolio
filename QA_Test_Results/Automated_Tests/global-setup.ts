import { chromium, type FullConfig } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

// Signs in once with the temporary QA admin and saves the session for the admin specs.
export default async function setup(_config: FullConfig) {
  const auth = path.join(process.cwd(), "QA_Test_Results/Automated_Tests/.auth");
  const creds = JSON.parse(fs.readFileSync(path.join(auth, "creds.json"), "utf8"));
  const browser = await chromium.launch();
  const page = await browser.newPage({ baseURL: "http://localhost:3100", extraHTTPHeaders: { "x-forwarded-for": `10.200.${Date.now() % 250}.${Math.floor(Math.random() * 250)}` } });
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(creds.email);
  await page.getByLabel("Password").fill(creds.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(/\/admin$/);
  await page.context().storageState({ path: path.join(auth, "state.json") });
  await browser.close();
}
