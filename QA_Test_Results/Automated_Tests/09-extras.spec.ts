import { test, expect, note, db, STATE, dialog, toast, saveList, expectPublic } from "./helpers";

test.use({ storageState: STATE });

test("Markdown editor: toolbar buttons and write / split / preview", async ({ page }) => {
  await page.goto("/admin/posts/new");
  const area = page.locator("textarea.font-mono").first();
  await area.fill("word");
  await note(page, "Toolbar: each button inserts Markdown");
  for (const [name, expected] of [["Bold", "**"], ["Italic", "*"], ["Heading", "#"], ["Link", "]("], ["Bulleted list", "- "], ["Numbered list", "1. "]] as const) {
    await area.fill("word");
    await area.selectText();
    await page.getByRole("button", { name, exact: true }).first().click();
    expect(await area.inputValue(), name).toContain(expected);
  }
  await area.fill("## Preview **works**");
  await page.getByRole("button", { name: /preview/i }).first().click();
  await note(page, "Preview mode");
  await expect(page.locator(".prose-article strong").first()).toHaveText("works");
});

test("content lists: search, filter, sort and pagination", async ({ page }) => {
  await db.skill.createMany({ data: Array.from({ length: 12 }, (_, i) => ({ category: "QABulk", name: `QABulk ${String(i).padStart(2, "0")}`, sortOrder: 900 + i })) });
  try {
    await page.goto("/admin/content/skills");
    await note(page, "Filter by category, sort, then page through");
    await page.getByLabel("Filter", { exact: true }).filter({ visible: true }).selectOption("QABulk");
    await expect(page.getByRole("button", { name: /^Edit QABulk/ })).toHaveCount(10);
    await page.getByRole("button", { name: "Next page" }).click();
    await expect(page.getByRole("button", { name: /^Edit QABulk/ })).toHaveCount(2);
    await page.getByRole("button", { name: "Previous page" }).click();
    const sort = page.getByLabel("Sort", { exact: true }).filter({ visible: true });
    const options = await sort.locator("option").evaluateAll((o) => o.map((x) => (x as HTMLOptionElement).value));
    for (const value of options) await sort.selectOption(value);
    await page.getByPlaceholder(/Search/).or(page.getByRole("searchbox")).first().fill("QABulk 07");
    await expect(page.getByRole("button", { name: /^Edit QABulk/ })).toHaveCount(1);
  } finally {
    await db.skill.deleteMany({ where: { category: "QABulk" } });
  }
});

test("duplicate records are accepted by content lists (informational)", async ({ page }) => {
  await page.goto("/admin/content/skills");
  for (let i = 0; i < 2; i++) {
    await page.getByRole("button", { name: "Add skill" }).first().click();
    await dialog(page).getByLabel(/^Category/).fill("QADup");
    await dialog(page).getByLabel(/^Skill name/).fill("QADup");
    await dialog(page).getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  console.log("DUPLICATES saved:", await db.skill.count({ where: { name: "QADup" } }));
  await db.skill.deleteMany({ where: { name: "QADup" } });
});

test("menu reordering persists", async ({ page }) => {
  const order = async () => (await db.navItem.findMany({ where: { location: "header", parentId: null }, orderBy: { sortOrder: "asc" } })).map((n) => n.label);
  const before = await order();
  await page.goto("/admin/navigation");
  await note(page, "Move a menu item down and back up");
  await page.getByRole("button", { name: "Move down" }).first().click();
  await saveList(page);
  await expect.poll(async () => (await order())[1]).toBe(before[0]);
  await page.reload();
  await page.getByRole("button", { name: "Move up" }).nth(1).click();
  await saveList(page);
  await expect.poll(order).toEqual(before);
});

test("replacing a media file keeps its address and serves the new bytes", async ({ page }) => {
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  await page.goto("/admin/media");
  await page.locator("input[type=file]").first().setInputFiles({ name: "qa-replace.png", mimeType: "image/png", buffer: png });
  await expect.poll(() => db.media.count({ where: { filename: "qa-replace.png" } })).toBe(1);
  const { id } = await db.media.findFirstOrThrow({ where: { filename: "qa-replace.png" } });
  const bigger = Buffer.concat([png, Buffer.from("extra")]);
  const r = await page.request.put(`/api/admin/media/${id}`, { multipart: { file: { name: "b.png", mimeType: "image/png", buffer: bigger } } });
  expect(r.status()).toBe(200);
  expect((await (await page.request.get(`/media/${id}`)).body()).length).toBe(bigger.length);
  await page.reload();
  await page.getByRole("button", { name: /qa-replace/ }).click();
  await note(page, "Delete the temporary file");
  await dialog(page).getByRole("button", { name: "Delete" }).click();
  await dialog(page).getByRole("button", { name: "Delete" }).click();
  await toast(page, /deleted/i);
});

test("nothing changes on the website until Save changes is pressed; Discard undoes", async ({ page }) => {
  const s = await db.stat.create({ data: { value: "QA77", label: "QAPending", sortOrder: 999 } });
  try {
    await page.goto("/admin/content/stats");
    const sw = page.getByRole("switch", { name: "Visible: QA77" });
    const button = page.getByRole("button", { name: "Save changes" });
    await expect(button).toBeDisabled();
    await note(page, "Switch off: not saved yet");
    await sw.click();
    await expect(page.getByText("You have unsaved changes.")).toBeVisible();
    await page.waitForTimeout(1500);
    expect((await db.stat.findUniqueOrThrow({ where: { id: s.id } })).visible).toBe(true);
    await page.getByRole("button", { name: "Discard" }).click();
    await expect(sw).toHaveAttribute("aria-checked", "true");
    await expect(button).toBeDisabled();
    await sw.click();
    await note(page, "Save: now the website updates");
    await saveList(page);
    expect((await db.stat.findUniqueOrThrow({ where: { id: s.id } })).visible).toBe(false);
    await expectPublic(page, "/", "QAPending", false);
    await sw.click();
    await saveList(page);
    await expectPublic(page, "/", "QAPending");
  } finally {
    await db.stat.delete({ where: { id: s.id } });
  }
});
