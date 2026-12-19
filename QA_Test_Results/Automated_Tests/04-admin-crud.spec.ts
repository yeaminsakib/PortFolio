import { test, expect, note, db, STATE, dialog, toast, expectPublic, saveList } from "./helpers";
import type { Locator } from "@playwright/test";

test.use({ storageState: STATE });

type Case = {
  key: string; singular: string; model: "skill" | "service" | "experience" | "education" | "certification" | "achievement" | "testimonial" | "stat" | "socialLink";
  page: string; title: string; titleKey: string; fill: Record<string, string>; edit: [label: string, column: string, value: string]; showSection?: string;
};
const T = "QA টেস্ট & \"quotes\" <b>x</b>";
const cases: Case[] = [
  { key: "skills", singular: "skill", model: "skill", page: "/professional", title: "QASkill", titleKey: "name", fill: { Category: "QA Category", "Skill name": "QASkill" }, edit: ["Category", "category", "QA Category Edited"] },
  { key: "services", singular: "service", model: "service", page: "/professional", title: "QAService", titleKey: "title", fill: { Title: "QAService", Description: T, "Deliverables (one per line)": "one\ntwo" }, edit: ["Description", "description", "QAEditedDescription"] },
  { key: "experience", singular: "experience", model: "experience", page: "/professional", title: "QARole", titleKey: "role", fill: { "Job title": "QARole", Company: "QACompany", "Start date": "2024-01", "End date": "2024-06" }, edit: ["Company", "company", "QACompanyEdited"] },
  { key: "education", singular: "qualification", model: "education", page: "/academic", title: "QADegree", titleKey: "degree", fill: { "Degree / program": "QADegree", Institution: "QAInstitute", Start: "2020-01", Completion: "2021-01" }, edit: ["Institution", "institution", "QAInstituteEdited"] },
  { key: "certifications", singular: "certification", model: "certification", page: "/academic", title: "QACert", titleKey: "title", fill: { "Certification name": "QACert", "Issuing organization": "QAIssuer", "Issue date": "2025-05-05", "Credential URL": "https://example.test/c" }, edit: ["Issuing organization", "issuer", "QAIssuerEdited"] },
  { key: "achievements", singular: "achievement", model: "achievement", page: "/", title: "QAAward", titleKey: "title", fill: { Title: "QAAward", Description: "QAAwardText" }, edit: ["Description", "description", "QAAwardEdited"], showSection: "achievements" },
  { key: "testimonials", singular: "testimonial", model: "testimonial", page: "/", title: "QAPerson", titleKey: "name", fill: { Name: "QAPerson", Quote: "QAQuote" }, edit: ["Quote", "quote", "QAQuoteEdited"], showSection: "testimonials" },
  { key: "stats", singular: "statistic", model: "stat", page: "/", title: "QA99", titleKey: "value", fill: { Value: "QA99", Label: "QAStat" }, edit: ["Label", "label", "QAStatEdited"] },
  { key: "socials", singular: "social link", model: "socialLink", page: "/contact", title: "QASocial", titleKey: "label", fill: { Label: "QASocial", URL: "https://example.test/qa" }, edit: ["Label", "label", "QASocialEdited"] },
];

const field = (root: Locator, label: string) => root.getByLabel(new RegExp(`^${label.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}\\s*\\*?$`));

for (const c of cases) {
  test(`${c.key}: create, read, update, hide, delete (UI, database and website)`, async ({ page }) => {
    const model = db[c.model] as any;
    if (c.showSection) await db.section.updateMany({ where: { pageKey: "home", type: c.showSection }, data: { visible: true } });
    const count = await model.count();
    await page.goto(`/admin/content/${c.key}`);
    await note(page, `${c.key}: empty form is rejected`);
    await page.getByRole("button", { name: `Add ${c.singular}` }).first().click();
    await dialog(page).getByRole("button", { name: "Save" }).click();
    await expect(dialog(page).getByText("Please fix the highlighted fields.")).toBeVisible();
    expect(await model.count()).toBe(count);

    await note(page, `${c.key}: CREATE`);
    for (const [label, value] of Object.entries(c.fill)) await field(dialog(page), label).fill(value);
    await dialog(page).getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.getByPlaceholder(/Search/).fill(c.title); // long lists are paginated
    await expect(page.getByRole("button", { name: `Edit ${c.title}`, exact: true })).toBeVisible();
    expect(await model.count()).toBe(count + 1);
    await expectPublic(page, c.page, c.title);
    await note(page, `${c.key}: still there after a reload`);
    await page.reload();
    await page.getByPlaceholder(/Search/).fill(c.title);
    await expect(page.getByRole("button", { name: `Edit ${c.title}`, exact: true })).toBeVisible();

    await note(page, `${c.key}: UPDATE`);
    await page.getByPlaceholder(/Search/).fill(c.title);
    await page.getByRole("button", { name: `Edit ${c.title}`, exact: true }).click();
    const [label, column, value] = c.edit;
    await field(dialog(page), label).fill(value);
    await dialog(page).getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    const title = column === c.titleKey ? value : c.title;
    if (column === c.titleKey) await page.getByPlaceholder(/Search/).fill(title);
    const row = await model.findFirstOrThrow({ where: { [c.titleKey]: title } });
    expect(row[column]).toBe(value);
    await expectPublic(page, c.page, value);

    await note(page, `${c.key}: hide from website`);
    await page.getByRole("switch", { name: `Visible: ${title}` }).click();
    await saveList(page);
    await expect.poll(async () => (await model.findUnique({ where: { id: row.id } })).visible).toBe(false);
    await expectPublic(page, c.page, title, false);

    await note(page, `${c.key}: DELETE (cancel first, then confirm)`);
    await page.getByRole("button", { name: `Delete ${title}`, exact: true }).click();
    await dialog(page).getByRole("button", { name: "Cancel" }).click();
    expect(await model.count()).toBe(count + 1);
    await page.getByRole("button", { name: `Delete ${title}`, exact: true }).click();
    await dialog(page).getByRole("button", { name: "Delete" }).click();
    await toast(page, /deleted/i);
    expect(await model.count()).toBe(count);
    if (c.showSection) await db.section.updateMany({ where: { pageKey: "home", type: c.showSection }, data: { visible: false } });
  });
}

test("invalid input: script URL, over-long text, bad number, end date before start", async ({ page }) => {
  await page.goto("/admin/content/socials");
  await page.getByRole("button", { name: "Add social link" }).click();
  await note(page, "javascript: URL must be refused");
  await field(dialog(page), "Label").fill("QABad");
  await field(dialog(page), "URL").fill("javascript:alert(1)");
  await dialog(page).getByRole("button", { name: "Save" }).click();
  await expect(dialog(page).getByText(/Use a full URL/)).toBeVisible();
  await note(page, "Over-long text must be refused");
  await field(dialog(page), "URL").fill("https://example.test/x");
  await field(dialog(page), "Label").fill("L".repeat(400));
  await dialog(page).getByRole("button", { name: "Save" }).click();
  await expect(dialog(page).getByText(/too long/i)).toBeVisible();

  await page.goto("/admin/content/skills");
  await page.getByRole("button", { name: "Add skill" }).click();
  await field(dialog(page), "Category").fill("QA");
  await field(dialog(page), "Skill name").fill("QALevel");
  await dialog(page).getByLabel(/^Proficiency/).fill("500");
  await dialog(page).getByRole("button", { name: "Save" }).click();
  await expect(dialog(page).getByText(/at most 100/)).toBeVisible();

  await page.goto("/admin/content/experience");
  await page.getByRole("button", { name: "Add experience" }).click();
  await note(page, "End date before start date must be refused");
  await field(dialog(page), "Job title").fill("QABackwards");
  await field(dialog(page), "Company").fill("QA");
  await field(dialog(page), "Start date").fill("2025-06");
  await field(dialog(page), "End date").fill("2020-01");
  await dialog(page).getByRole("button", { name: "Save" }).click();
  await page.waitForTimeout(1500);
  expect(await db.experience.count({ where: { role: "QABackwards" } }), "a job that ends before it starts was saved").toBe(0);
});

test("list reordering persists and reaches the website", async ({ page }) => {
  await page.goto("/admin/content/services");
  const before = (await db.service.findMany({ orderBy: { sortOrder: "asc" } })).map((s) => s.title);
  await note(page, "Move the first service down, then back");
  await page.getByRole("button", { name: "Move down" }).first().click();
  await saveList(page);
  await expect.poll(async () => (await db.service.findMany({ orderBy: { sortOrder: "asc" } })).map((s) => s.title)[0]).toBe(before[1]);
  await page.reload();
  await page.getByRole("button", { name: "Move up" }).nth(1).click();
  await saveList(page);
  await expect.poll(async () => (await db.service.findMany({ orderBy: { sortOrder: "asc" } })).map((s) => s.title)).toEqual(before);
});
