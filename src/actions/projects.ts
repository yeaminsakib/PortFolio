"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { projectContentFields, projectDetailFields, projectDisplayFields, projectSeoFields } from "@/lib/cms/content-fields";
import { buildZod, zodErrors, type Values } from "@/lib/cms/fields";
import { toList } from "@/lib/utils";
import type { CmsResult } from "@/actions/cms";

function refresh() {
  revalidatePath("/", "layout");
}

const fail = (error: string, fieldErrors?: Record<string, string[]>): CmsResult<{ id: string }> => ({ ok: false, error, fieldErrors });

export async function saveProject(id: string | null, values: Values): Promise<CmsResult<{ id: string }>> {
  await requireAdmin();
  const parsed = buildZod([...projectDetailFields, ...projectContentFields, ...projectDisplayFields, ...projectSeoFields]).safeParse(values);
  if (!parsed.success) return fail("Please fix the highlighted fields.", zodErrors(parsed.error));
  const d = parsed.data as Record<string, unknown>;
  const str = (k: string) => String(d[k] ?? "");

  const errors: Record<string, string[]> = {};
  if (str("title").length < 3) errors.title = ["Title is required"];
  if (str("slug").length < 2) errors.slug = ["Slug is required"];
  if (str("summary").length < 10) errors.summary = ["Add a summary (at least 10 characters)"];
  if (str("content").length < 10) errors.content = ["Add the case study content"];
  if (Object.keys(errors).length) return fail("Please fix the highlighted fields.", errors);

  const gallery = ((d.gallery as { src: string }[]) ?? []).map((g) => g.src).filter(Boolean);
  const data = {
    title: str("title"),
    slug: str("slug"),
    summary: str("summary"),
    content: str("content"),
    track: str("track") as "PROFESSIONAL" | "ACADEMIC",
    status: str("status"),
    category: str("category"),
    techStack: toList(str("techStack")).join(", "),
    liveUrl: str("liveUrl") || null,
    repoUrl: str("repoUrl") || null,
    paperUrl: str("paperUrl") || null,
    coverImage: str("coverImage") || null,
    coverAlt: str("coverAlt") || null,
    gallery: gallery.join("\n"),
    featured: Boolean(d.featured),
    visible: Boolean(d.visible),
    seoTitle: str("seoTitle") || null,
    seoDescription: str("seoDescription") || null,
    ogImage: str("ogImage") || null,
    canonical: str("canonical") || null,
    noindex: Boolean(d.noindex),
  };

  try {
    let row: { id: string };
    if (id) row = await prisma.project.update({ where: { id }, data });
    else {
      const last = await prisma.project.findFirst({ where: { track: data.track }, orderBy: { sortOrder: "desc" }, select: { sortOrder: true } });
      row = await prisma.project.create({ data: { ...data, sortOrder: (last?.sortOrder ?? -1) + 1 } });
    }
    refresh();
    return { ok: true, data: { id: row.id } };
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") return fail("That slug is already in use.", { slug: ["Slug must be unique"] });
    console.error(err);
    return fail("Could not save the project.");
  }
}

/** Puts the given projects (all in one track) in the new order, reusing the sort slots they already hold. */
export async function reorderProjects(ids: string[]): Promise<CmsResult> {
  await requireAdmin();
  const rows = await prisma.project.findMany({ where: { id: { in: ids } }, select: { id: true, sortOrder: true, track: true } });
  if (rows.length !== new Set(ids).size || new Set(rows.map((r) => r.track)).size > 1) return { ok: false, error: "The list changed — refresh and try again." };
  const slots = rows.map((r) => r.sortOrder).sort((a, b) => a - b);
  const distinct = new Set(slots).size === slots.length;
  await prisma.$transaction(ids.map((id, i) => prisma.project.update({ where: { id }, data: { sortOrder: distinct ? slots[i] : slots[0] + i } })));
  refresh();
  return { ok: true };
}

export async function toggleProjectFlag(id: string, flag: "featured" | "visible"): Promise<CmsResult> {
  await requireAdmin();
  if (flag !== "featured" && flag !== "visible") return { ok: false, error: "Unknown flag." };
  const p = await prisma.project.findUnique({ where: { id }, select: { featured: true, visible: true } });
  if (!p) return { ok: false, error: "Project not found." };
  await prisma.project.update({ where: { id }, data: { [flag]: !p[flag] } });
  refresh();
  return { ok: true };
}

export async function deleteProject(id: string): Promise<CmsResult> {
  await requireAdmin();
  await prisma.project.delete({ where: { id } }).catch(() => null);
  refresh();
  return { ok: true };
}
