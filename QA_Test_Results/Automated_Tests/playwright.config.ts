import { defineConfig, devices } from "@playwright/test";
import path from "node:path";

const root = process.cwd();
const dir = path.join(root, "QA_Test_Results/Automated_Tests");

export default defineConfig({
  testDir: dir,
  outputDir: path.join(dir, "output/artifacts"),
  globalSetup: path.join(dir, "global-setup.ts"),
  workers: 1, // one shared database
  fullyParallel: false,
  timeout: 120_000,
  expect: { timeout: 15_000 },
  reporter: [["list"], ["json", { outputFile: path.join(dir, "output/results.json") }]],
  use: {
    baseURL: "http://localhost:3100",
    viewport: { width: 1280, height: 720 },
    video: process.env.QA_VIDEO === "off" ? "off" : { mode: "on", size: { width: 1280, height: 720 } },
    screenshot: "only-on-failure",
    launchOptions: { slowMo: Number(process.env.QA_SLOWMO ?? 0) },
    actionTimeout: 20_000,
  },
  projects: [
    { name: "main", testIgnore: /browsers\.spec\.ts/ },
    { name: "chromium", testMatch: /browsers\.spec\.ts/, use: { browserName: "chromium" } },
    { name: "chrome", testMatch: /browsers\.spec\.ts/, use: { channel: "chrome" } },
    { name: "edge", testMatch: /browsers\.spec\.ts/, use: { channel: "msedge" } },
    { name: "firefox", testMatch: /browsers\.spec\.ts/, use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", testMatch: /browsers\.spec\.ts/, use: { ...devices["Desktop Safari"] } },
  ],
  webServer: {
    command: "node QA_Test_Results/Automated_Tests/server.mjs",
    cwd: root,
    url: "http://localhost:3100/robots.txt",
    reuseExistingServer: true,
    timeout: 600_000,
  },
});
