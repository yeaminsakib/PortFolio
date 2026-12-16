import type { MetadataRoute } from "next";
import { getSettings, siteUrl } from "@/lib/cms/data";
import { pagePath } from "@/lib/cms/default-content";
import { prisma } from "@/lib/prisma";
import { safe } from "@/lib/utils";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const seo = await getSettings("seo");
  if (!seo.allowIndexing) return [];

  const [pages, posts, projects] = await Promise.all([
    safe(() => prisma.page.findMany({ where: { published: true } }), []),
    safe(() => prisma.post.findMany({ where: { published: true, noindex: false }, select: { slug: true, updatedAt: true } }), []),
    safe(() => prisma.project.findMany({ where: { visible: true, noindex: false }, select: { slug: true, updatedAt: true } }), []),
  ]);

  return [
    ...pages
      .filter((p) => !(p.robots ?? "").includes("noindex"))
      .map((p) => {
        const path = pagePath(p);
        return {
          url: `${base}${path === "/" ? "" : path}`,
          lastModified: p.updatedAt,
          changeFrequency: "monthly" as const,
          priority: path === "/" ? 1 : 0.8,
        };
      }),
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.updatedAt, priority: 0.6 })),
    ...projects.map((p) => ({ url: `${base}/projects/${p.slug}`, lastModified: p.updatedAt, priority: 0.6 })),
  ];
}
