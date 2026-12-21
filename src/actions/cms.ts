"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { buildZod, zodErrors, type Values } from "@/lib/cms/fields";
import { NO_MENU_TYPES, menuFields } from "@/lib/cms/sections";
import { resources, toDbData } from "@/lib/cms/resources";
import { getSectionDef } from "@/lib/cms/sections";
import { isSettingGroup, settingGroups } from "@/lib/cms/settings";
import { RESERVED_SLUGS, SYSTEM_PAGES } from "@/lib/cms/default-content";
import { findMediaUsage, type MediaUsage } from "@/lib/cms/media";
import { slugify } from "@/lib/utils";

export type CmsResult<T = unknown> = {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
  data?: T;
};

const fail = (error: string, fieldErrors?: Record<string, string[]>): CmsResult => ({ ok: false, error, fieldErrors });
const done = <T,>(data?: T): CmsResult<T> => ({ ok: true, data });

/** The public site is cached for 60s; admin changes should show up immediately. */
function refreshSite() {
  revalidatePath("/", "layout");
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Delegate = any;
const delegate = (model: string): Delegate => (prisma as unknown as Record<string, Delegate>)[model];

/** Puts `ids` in the given order by reassigning the sortOrder values they already hold. Works across filtered/paged lists. */
async function applyOrder(model: string, ids: string[], where: Record<string, unknown> = {}) {
  const unique = [...new Set(ids)];
  const rows: { id: string; sortOrder: number }[] = await delegate(model).findMany({ where: { ...where, id: { in: unique } }, select: { id: true, sortOrder: true } });
  if (rows.length !== unique.length) return false;
  const slots = rows.map((r) => r.sortOrder).sort((a, b) => a - b);
  const distinct = new Set(slots).size === slots.length;
  const base = slots[0] ?? 0;
  await prisma.$transaction(unique.map((id, i) => delegate(model).update({ where: { id }, data: { sortOrder: distinct ? slots[i] : base + i } })));
  return true;
}

async function nextOrder(model: string, where: Record<string, unknown> = {}) {
  const agg = await delegate(model).aggregate({ where, _max: { sortOrder: true } });
  return (agg._max.sortOrder ?? -1) + 1;
}

// ─── Settings ───────────────────────────────────────────────────────────────

export async function saveSettings(group: string, values: Values): Promise<CmsResult> {
  await requireAdmin();
  if (!isSettingGroup(group)) return fail("Unknown settings group.");
  const parsed = buildZod(settingGroups[group].fields as never).safeParse(values);
  if (!parsed.success) return fail("Please fix the highlighted fields.", zodErrors(parsed.error));
  await prisma.setting.upsert({ where: { key: group }, update: { value: parsed.data as Prisma.InputJsonValue }, create: { key: group, value: parsed.data as Prisma.InputJsonValue } });
  refreshSite();
  revalidatePath(`/admin/settings/${group}`);
  return done();
}

// ─── Generic collections ────────────────────────────────────────────────────

export async function saveResource(key: string, id: string | null, values: Values): Promise<CmsResult<{ id: string }>> {
  await requireAdmin();
  const def = resources[key];
  if (!def) return fail("Unknown content type.") as CmsResult<{ id: string }>;
  const parsed = buildZod(def.fields).safeParse(values);
  if (!parsed.success) return fail("Please fix the highlighted fields.", zodErrors(parsed.error)) as CmsResult<{ id: string }>;
  const { startDate, endDate, current } = parsed.data as { startDate?: string; endDate?: string; current?: boolean };
  if (!current && startDate && endDate && endDate < startDate)
    return fail("Please fix the highlighted fields.", { endDate: ["The end date is before the start date"] }) as CmsResult<{ id: string }>;
  const data = toDbData(def, parsed.data);
  try {
    let row: { id: string };
    if (id) row = await delegate(def.model).update({ where: { id }, data });
    else row = await delegate(def.model).create({ data: { ...data, sortOrder: await nextOrder(def.model) } });
    refreshSite();
    return done({ id: row.id });
  } catch (err) {
    console.error("[cms] saveResource", err);
    return fail("Could not save. The item may have been deleted.") as CmsResult<{ id: string }>;
  }
}

export async function deleteResource(key: string, id: string): Promise<CmsResult> {
  await requireAdmin();
  const def = resources[key];
  if (!def) return fail("Unknown content type.");
  const deleted = await delegate(def.model).delete({ where: { id } }).then(() => true, () => false);
  refreshSite();
  return deleted ? done() : fail("It no longer exists — refresh the list.");
}

export async function toggleResource(key: string, id: string, field: string): Promise<CmsResult> {
  await requireAdmin();
  const def = resources[key];
  // Every collection has a `visible` flag; other flags must be declared by the resource.
  if (!def || (field !== "visible" && !def.toggles.some((t) => t.key === field))) return fail("That field cannot be toggled.");
  const row = await delegate(def.model).findUnique({ where: { id }, select: { [field]: true } });
  if (!row) return fail("Item not found.");
  await delegate(def.model).update({ where: { id }, data: { [field]: !row[field] } });
  refreshSite();
  return done();
}

export async function reorderResource(key: string, ids: string[]): Promise<CmsResult> {
  await requireAdmin();
  const def = resources[key];
  if (!def) return fail("Unknown content type.");
  if (!(await applyOrder(def.model, ids))) return fail("The list changed — refresh and try again.");
  refreshSite();
  return done();
}

// ─── Pages & sections ───────────────────────────────────────────────────────

const sectionMetaSchema = buildZod([
  { name: "eyebrow", label: "Small label", type: "text" },
  { name: "title", label: "Title", type: "text", max: 300 },
  { name: "description", label: "Description", type: "textarea", max: 1000 },
  { name: "anchor", label: "Anchor id", type: "slug", hint: "Used for #links to this section." },
  { name: "visible", label: "Visible", type: "boolean" },
]);

export async function createSection(pageKey: string, type: string): Promise<CmsResult<{ id: string }>> {
  await requireAdmin();
  const def = getSectionDef(type);
  const page = await prisma.page.findUnique({ where: { key: pageKey } });
  if (!def || !page) return fail("Unknown page or section type.") as CmsResult<{ id: string }>;
  const row = await prisma.section.create({
    data: {
      pageKey,
      type,
      anchor: def.defaults.anchor ?? "",
      eyebrow: def.defaults.eyebrow ?? "",
      title: def.defaults.title ?? "",
      description: def.defaults.description ?? "",
      config: def.defaults.config as Prisma.InputJsonValue,
      sortOrder: await nextOrder("section", { pageKey }),
      visible: true,
    },
  });
  refreshSite();
  return done({ id: row.id });
}

export async function saveSection(id: string, meta: Values, config: Values): Promise<CmsResult> {
  await requireAdmin();
  const section = await prisma.section.findUnique({ where: { id } });
  const def = section && getSectionDef(section.type);
  if (!section || !def) return fail("Section not found.");

  const m = sectionMetaSchema.safeParse(meta);
  const c = buildZod(NO_MENU_TYPES.has(section.type) ? def.fields : [...def.fields, ...menuFields]).safeParse(config);
  if (!m.success || !c.success) {
    const errors = { ...(m.success ? {} : zodErrors(m.error)), ...(c.success ? {} : Object.fromEntries(Object.entries(zodErrors(c.error)).map(([k, v]) => [`config.${k}`, v]))) };
    return fail("Please fix the highlighted fields.", errors);
  }
  // Anchors must be unique within a page so #links stay unambiguous.
  if (m.data.anchor) {
    const clash = await prisma.section.findFirst({ where: { pageKey: section.pageKey, anchor: m.data.anchor, id: { not: id } } });
    if (clash) return fail("Please fix the highlighted fields.", { anchor: ["Another section on this page already uses this anchor"] });
  }
  await prisma.section.update({
    where: { id },
    data: {
      eyebrow: m.data.eyebrow,
      title: m.data.title,
      description: m.data.description,
      anchor: m.data.anchor,
      visible: m.data.visible,
      config: c.data as Prisma.InputJsonValue,
    },
  });
  refreshSite();
  return done();
}

export async function toggleSection(id: string): Promise<CmsResult> {
  await requireAdmin();
  const s = await prisma.section.findUnique({ where: { id }, select: { visible: true } });
  if (!s) return fail("Section not found.");
  await prisma.section.update({ where: { id }, data: { visible: !s.visible } });
  refreshSite();
  return done();
}

export async function deleteSection(id: string): Promise<CmsResult> {
  await requireAdmin();
  await prisma.section.delete({ where: { id } }).catch(() => null);
  refreshSite();
  return done();
}

export async function duplicateSection(id: string): Promise<CmsResult<{ id: string }>> {
  await requireAdmin();
  const s = await prisma.section.findUnique({ where: { id } });
  if (!s) return fail("Section not found.") as CmsResult<{ id: string }>;
  const copy = await prisma.section.create({
    data: {
      pageKey: s.pageKey,
      type: s.type,
      anchor: "",
      eyebrow: s.eyebrow,
      title: s.title ? `${s.title} (copy)` : s.title,
      description: s.description,
      config: (s.config ?? {}) as Prisma.InputJsonValue,
      sortOrder: await nextOrder("section", { pageKey: s.pageKey }),
      visible: false,
    },
  });
  refreshSite();
  return done({ id: copy.id });
}

export async function reorderSections(pageKey: string, ids: string[]): Promise<CmsResult> {
  await requireAdmin();
  if (!(await applyOrder("section", ids, { pageKey }))) return fail("The list changed — refresh and try again.");
  refreshSite();
  return done();
}

const pageSeoSchema = buildZod([
  { name: "title", label: "Page name", type: "text", required: true },
  { name: "seoTitle", label: "SEO title", type: "text", max: 120 },
  { name: "seoDescription", label: "Meta description", type: "textarea", max: 320 },
  { name: "seoKeywords", label: "Keywords", type: "text", max: 400 },
  { name: "ogTitle", label: "Social title", type: "text", max: 120 },
  { name: "ogDescription", label: "Social description", type: "textarea", max: 320 },
  { name: "ogImage", label: "Social image", type: "image" },
  { name: "ogImageAlt", label: "Social image alt text", type: "text" },
  { name: "canonical", label: "Canonical URL", type: "url" },
  { name: "robots", label: "Search engines", type: "select", options: [{ value: "index,follow", label: "Index & follow" }, { value: "noindex,follow", label: "Hide from search results" }, { value: "noindex,nofollow", label: "Hide and don't follow links" }] },
  { name: "published", label: "Published", type: "boolean" },
]);

export async function savePage(key: string, values: Values): Promise<CmsResult> {
  await requireAdmin();
  const page = await prisma.page.findUnique({ where: { key } });
  if (!page) return fail("Page not found.");
  const parsed = pageSeoSchema.safeParse(values);
  if (!parsed.success) return fail("Please fix the highlighted fields.", zodErrors(parsed.error));
  const d = parsed.data;
  // Built-in pages can't be unpublished: their routes and the menu depend on them.
  const system = SYSTEM_PAGES.some((p) => p.key === key);
  await prisma.page.update({
    where: { key },
    data: {
      title: d.title,
      seoTitle: d.seoTitle || null,
      seoDescription: d.seoDescription || null,
      seoKeywords: d.seoKeywords || null,
      ogTitle: d.ogTitle || null,
      ogDescription: d.ogDescription || null,
      ogImage: d.ogImage || null,
      ogImageAlt: d.ogImageAlt || null,
      canonical: d.canonical || null,
      robots: d.robots === "index,follow" ? null : d.robots,
      published: system ? true : d.published,
    },
  });
  refreshSite();
  return done();
}

export async function createPage(values: { title: string; slug: string }): Promise<CmsResult<{ key: string }>> {
  await requireAdmin();
  const title = String(values.title ?? "").trim();
  const slug = slugify(String(values.slug || values.title || ""));
  if (title.length < 2) return fail("Please fix the highlighted fields.", { title: ["Enter a page name"] }) as CmsResult<{ key: string }>;
  if (title.length > 120) return fail("Please fix the highlighted fields.", { title: ["Page name is too long (120 characters at most)"] }) as CmsResult<{ key: string }>;
  if (!slug || slug.length < 2) return fail("Please fix the highlighted fields.", { slug: ["Enter a URL slug"] }) as CmsResult<{ key: string }>;
  if (RESERVED_SLUGS.includes(slug)) return fail("Please fix the highlighted fields.", { slug: ["This URL is reserved by the site"] }) as CmsResult<{ key: string }>;
  const exists = await prisma.page.findFirst({ where: { OR: [{ slug }, { key: `page-${slug}` }] } });
  if (exists) return fail("Please fix the highlighted fields.", { slug: ["A page with this URL already exists"] }) as CmsResult<{ key: string }>;
  const key = `page-${slug}`;
  await prisma.page.create({ data: { key, kind: "custom", slug, title, published: false } });
  const def = getSectionDef("page-header")!;
  await prisma.section.create({
    data: { pageKey: key, type: "page-header", eyebrow: "", title, description: "", anchor: "", config: def.defaults.config as Prisma.InputJsonValue, sortOrder: 0, visible: true },
  });
  refreshSite();
  return done({ key });
}

export async function deletePage(key: string): Promise<CmsResult> {
  await requireAdmin();
  const page = await prisma.page.findUnique({ where: { key } });
  if (!page || page.kind !== "custom") return fail("Built-in pages can't be deleted. Hide their sections instead.");
  await prisma.$transaction([prisma.section.deleteMany({ where: { pageKey: key } }), prisma.page.delete({ where: { key } })]);
  // Remove menu items pointing at the deleted page.
  await prisma.navItem.deleteMany({ where: { url: `/${page.slug}` } });
  refreshSite();
  return done();
}

// ─── Navigation ─────────────────────────────────────────────────────────────

const navSchema = buildZod([
  { name: "label", label: "Label", type: "text", required: true, max: 60 },
  { name: "url", label: "Link", type: "url", required: true },
  { name: "external", label: "Open in a new tab", type: "boolean" },
  { name: "visible", label: "Visible", type: "boolean" },
  { name: "parentId", label: "Dropdown parent", type: "text", max: 40 },
]);

export async function saveNavItem(location: "header" | "footer", id: string | null, values: Values): Promise<CmsResult> {
  await requireAdmin();
  if (location !== "header" && location !== "footer") return fail("Unknown menu.");
  const parsed = navSchema.safeParse(values);
  if (!parsed.success) return fail("Please fix the highlighted fields.", zodErrors(parsed.error));
  const { parentId, ...rest } = parsed.data as { label: string; url: string; external: boolean; visible: boolean; parentId: string };
  if (parentId) {
    const parent = await prisma.navItem.findUnique({ where: { id: parentId } });
    if (!parent || parent.location !== location || parent.parentId || parentId === id) return fail("Please fix the highlighted fields.", { parentId: ["Choose a top-level item of the same menu"] });
    if (id && (await prisma.navItem.count({ where: { parentId: id } })) > 0) return fail("Please fix the highlighted fields.", { parentId: ["This item has its own dropdown items, so it can't be nested"] });
  }
  if (id) await prisma.navItem.update({ where: { id }, data: { ...rest, parentId: parentId || null } });
  else await prisma.navItem.create({ data: { ...rest, location, parentId: parentId || null, sortOrder: await nextOrder("navItem", { location }) } });
  refreshSite();
  return done();
}

export async function toggleNavItem(id: string): Promise<CmsResult> {
  await requireAdmin();
  const n = await prisma.navItem.findUnique({ where: { id }, select: { visible: true } });
  if (!n) return fail("Item not found.");
  await prisma.navItem.update({ where: { id }, data: { visible: !n.visible } });
  refreshSite();
  return done();
}

export async function deleteNavItem(id: string): Promise<CmsResult> {
  await requireAdmin();
  // Children are removed with their parent (cascade); otherwise they would become orphans.
  await prisma.navItem.deleteMany({ where: { parentId: id } });
  const deleted = await prisma.navItem.delete({ where: { id } }).then(() => true, () => false);
  refreshSite();
  return deleted ? done() : fail("It no longer exists — refresh the list.");
}

export async function reorderNav(location: "header" | "footer", ids: string[]): Promise<CmsResult> {
  await requireAdmin();
  if (!(await applyOrder("navItem", ids, { location }))) return fail("The list changed — refresh and try again.");
  refreshSite();
  return done();
}

// ─── Media ──────────────────────────────────────────────────────────────────

export async function getMediaUsage(id: string): Promise<CmsResult<MediaUsage[]>> {
  await requireAdmin();
  return done(await findMediaUsage(id));
}

export async function deleteMedia(id: string): Promise<CmsResult<MediaUsage[]>> {
  await requireAdmin();
  const usage = await findMediaUsage(id);
  if (usage.length > 0) {
    return { ok: false, error: `This file is in use in ${usage.length} place${usage.length === 1 ? "" : "s"} and can't be deleted.`, data: usage };
  }
  const deleted = await prisma.media.delete({ where: { id } }).then(() => true, () => false);
  revalidatePath("/admin/media");
  return deleted ? done() : (fail("It no longer exists — refresh the list.") as CmsResult<MediaUsage[]>);
}

const mediaMetaSchema = buildZod([
  { name: "filename", label: "File name", type: "text", required: true, max: 150 },
  { name: "alt", label: "Alt text", type: "text", max: 300 },
  { name: "folder", label: "Folder", type: "text", max: 60 },
]);

export async function updateMedia(id: string, values: Values): Promise<CmsResult> {
  await requireAdmin();
  const parsed = mediaMetaSchema.safeParse(values);
  if (!parsed.success) return fail("Please fix the highlighted fields.", zodErrors(parsed.error));
  const folder = parsed.data.folder.replace(/[^\w\- ]/g, "").trim();
  const updated = await prisma.media.update({ where: { id }, data: { filename: parsed.data.filename.replace(/[\\/]/g, "-"), alt: parsed.data.alt, folder } }).then(() => true, () => false);
  revalidatePath("/admin/media");
  return updated ? done() : fail("It no longer exists — refresh the list.");
}
