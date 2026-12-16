"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/cms/data";
import { postContentFields, postDetailFields, postSeoFields } from "@/lib/cms/content-fields";
import { buildZod, zodErrors, type Values } from "@/lib/cms/fields";
import { readingTime } from "@/lib/reading-time";
import { toList } from "@/lib/utils";
import type { CmsResult } from "@/actions/cms";

function refresh() {
  revalidatePath("/", "layout");
}

const fail = (error: string, fieldErrors?: Record<string, string[]>): CmsResult<{ id: string }> => ({ ok: false, error, fieldErrors });

export async function savePost(id: string | null, values: Values): Promise<CmsResult<{ id: string }>> {
  await requireAdmin();
  const blog = await getSettings("blog");
  const fields = [
    ...postDetailFields(blog.categories),
    ...postContentFields,
    ...postSeoFields,
    { name: "published", label: "Published", type: "boolean" as const },
  ];
  const parsed = buildZod(fields).safeParse(values);
  if (!parsed.success) return fail("Please fix the highlighted fields.", zodErrors(parsed.error));
  const d = parsed.data as Record<string, string | boolean>;
  const str = (k: string) => String(d[k] ?? "");

  const errors: Record<string, string[]> = {};
  if (str("title").length < 3) errors.title = ["Title is required"];
  if (str("slug").length < 2) errors.slug = ["Slug is required"];
  if (str("excerpt").length < 10) errors.excerpt = ["Add a short excerpt (at least 10 characters)"];
  if (str("content").length < 20) errors.content = ["Content is too short"];
  if (Object.keys(errors).length) return fail("Please fix the highlighted fields.", errors);

  const data: Prisma.PostUncheckedCreateInput = {
    title: str("title"),
    slug: str("slug"),
    excerpt: str("excerpt"),
    content: str("content"),
    category: str("category"),
    tags: toList(str("tags")).join(", "),
    coverImage: str("coverImage") || null,
    coverAlt: str("coverAlt") || null,
    seoTitle: str("seoTitle") || null,
    seoDescription: str("seoDescription") || null,
    ogImage: str("ogImage") || null,
    canonical: str("canonical") || null,
    noindex: Boolean(d.noindex),
    published: Boolean(d.published),
    readingTime: readingTime(str("content")),
  };

  try {
    const existing = id ? await prisma.post.findUnique({ where: { id }, select: { createdAt: true } }) : null;
    // Only touch the stored timestamp when the chosen date actually changed.
    const wanted = str("publishedAt");
    if (wanted && (!existing || existing.createdAt.toISOString().slice(0, 10) !== wanted)) data.createdAt = new Date(`${wanted}T12:00:00.000Z`);
    const row = id ? await prisma.post.update({ where: { id }, data }) : await prisma.post.create({ data });
    refresh();
    return { ok: true, data: { id: row.id } };
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") return fail("That slug is already in use.", { slug: ["Slug must be unique"] });
    console.error(err);
    return fail("Could not save the post.");
  }
}

export async function togglePostPublished(id: string): Promise<CmsResult> {
  await requireAdmin();
  const post = await prisma.post.findUnique({ where: { id }, select: { published: true } });
  if (!post) return { ok: false, error: "Post not found." };
  await prisma.post.update({ where: { id }, data: { published: !post.published } });
  refresh();
  return { ok: true };
}

export async function deletePost(id: string): Promise<CmsResult> {
  await requireAdmin();
  await prisma.post.delete({ where: { id } }).catch(() => null);
  refresh();
  return { ok: true };
}
