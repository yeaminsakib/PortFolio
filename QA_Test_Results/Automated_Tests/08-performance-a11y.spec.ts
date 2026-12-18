import { test, expect, note, ROOT } from "./helpers";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";

const pages = ["/", "/about", "/professional", "/academic", "/blog", "/contact", "/blog/wordpress-hardening-checklist", "/projects/ielts-cbt-platform", "/admin/login"];
const out = `${ROOT}/QA_Test_Results/Automated_Tests/output`;

test("load performance (local production build)", async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).__m = { lcp: 0, cls: 0 };
    new PerformanceObserver((l) => l.getEntries().forEach((e) => ((window as any).__m.lcp = e.startTime))).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e: any) => !e.hadRecentInput && ((window as any).__m.cls += e.value))).observe({ type: "layout-shift", buffered: true });
  });
  const rows: object[] = [];
  for (const url of pages) {
    await page.goto(url, { waitUntil: "networkidle" });
    rows.push({ url, ...(await page.evaluate(() => {
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
      const res = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
      const kb = (f: (r: PerformanceResourceTiming) => boolean) => Math.round(res.filter(f).reduce((a, r) => a + r.transferSize, 0) / 1024);
      return { ttfb: Math.round(nav.responseStart), load: Math.round(nav.loadEventEnd), lcp: Math.round((window as any).__m.lcp), cls: +(window as any).__m.cls.toFixed(3), requests: res.length + 1, htmlKB: Math.round(nav.transferSize / 1024), jsKB: kb((r) => r.name.endsWith(".js") || r.initiatorType === "script"), totalKB: kb(() => true) + Math.round(nav.transferSize / 1024) };
    })) });
  }
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(`${out}/performance.json`, JSON.stringify(rows, null, 1));
  console.log("PERF", JSON.stringify(rows));
  for (const r of rows as any[]) { expect.soft(r.lcp, `${r.url} LCP`).toBeLessThan(2500); expect.soft(r.cls, `${r.url} CLS`).toBeLessThan(0.1); }
});

for (const scheme of ["dark", "light"] as const) {
  test(`accessibility scan (axe, ${scheme})`, async ({ page }) => {
    await page.addInitScript((s) => localStorage.setItem("theme", s), scheme);
    const found: Record<string, { impact: string; help: string; pages: string[]; sample: string }> = {};
    for (const url of pages) {
      await page.goto(url);
      await note(page, `Accessibility scan (${scheme}) ${url}`);
      for (let y = 0; y < 10; y++) { await page.mouse.wheel(0, 800); await page.waitForTimeout(120); }
      await page.waitForTimeout(800);
      const r = await new AxeBuilder({ page }).exclude("#qa-note").withTags(["wcag2a", "wcag2aa"]).analyze();
      for (const v of r.violations) {
        const f = (found[v.id] ??= { impact: String(v.impact), help: v.help, pages: [], sample: v.nodes[0]!.html.slice(0, 140) });
        f.pages.push(`${url} (${v.nodes.length})`);
      }
    }
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(`${out}/axe-${scheme}.json`, JSON.stringify(found, null, 1));
    console.log("AXE", scheme, JSON.stringify(found));
    expect(Object.entries(found).filter(([, v]) => v.impact === "critical" || v.impact === "serious").map(([k]) => k)).toEqual([]);
  });
}
