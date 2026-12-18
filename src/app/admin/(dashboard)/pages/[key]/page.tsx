import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPageTitle } from "@/components/admin/page-title";
import { PageSeoForm } from "@/components/admin/page-seo-form";
import { SectionBuilder } from "@/components/admin/section-builder";
import { siteUrl } from "@/lib/cms/data";
import { pagePath } from "@/lib/cms/default-content";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { requireAdmin } from "@/lib/auth";

export default async function PageEditor({ params, searchParams }: { params: Promise<{ key: string }>; searchParams: Promise<{ tab?: string }> }) {
  await requireAdmin(); // the layout alone does not stop a page from being rendered
  const { key } = await params;
  const { tab } = await searchParams;
  const page = await prisma.page.findUnique({ where: { key } });
  if (!page) notFound();
  const sections = await prisma.section.findMany({ where: { pageKey: key }, orderBy: { sortOrder: "asc" } });
  const path = pagePath(page);
  const seo = tab === "seo";

  return (
    <>
      <AdminPageTitle title={page.title} description={`${path} · ${page.kind === "custom" ? "Custom page" : "Built-in page"}`} />
      <div className="mb-6 flex gap-1.5">
        {[
          { id: "sections", label: "Sections", href: `/admin/pages/${key}` },
          { id: "seo", label: "SEO & settings", href: `/admin/pages/${key}?tab=seo` },
        ].map((t) => (
          <Link key={t.id} href={t.href} className={cn("rounded-full border px-3.5 py-1.5 text-sm transition-colors", (t.id === "seo") === seo ? "border-fg bg-fg text-bg" : "border-line text-muted hover:text-fg")}>
            {t.label}
          </Link>
        ))}
        <Link href="/admin/pages" className="ml-auto self-center text-sm text-muted hover:text-fg">← All pages</Link>
      </div>
      {seo ? (
        <PageSeoForm
          key={`${key}-${page.updatedAt.getTime()}`}
          pageKey={key}
          custom={page.kind === "custom"}
          path={path}
          siteUrl={siteUrl()}
          initial={{
            title: page.title,
            seoTitle: page.seoTitle ?? "",
            seoDescription: page.seoDescription ?? "",
            seoKeywords: page.seoKeywords ?? "",
            ogTitle: page.ogTitle ?? "",
            ogDescription: page.ogDescription ?? "",
            ogImage: page.ogImage ?? "",
            ogImageAlt: page.ogImageAlt ?? "",
            canonical: page.canonical ?? "",
            robots: page.robots || "index,follow",
            published: page.published,
          }}
        />
      ) : (
        <SectionBuilder pageKey={key} pagePath={path} initial={sections.map((s) => ({ id: s.id, type: s.type, title: s.title, eyebrow: s.eyebrow, anchor: s.anchor, visible: s.visible }))} />
      )}
    </>
  );
}
