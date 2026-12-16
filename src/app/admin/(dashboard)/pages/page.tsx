import { AdminPageTitle } from "@/components/admin/page-title";
import { PagesManager } from "@/components/admin/pages-manager";
import { pagePath } from "@/lib/cms/default-content";
import { prisma } from "@/lib/prisma";

export default async function PagesAdmin() {
  const [pages, sections] = await Promise.all([
    prisma.page.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.section.groupBy({ by: ["pageKey", "visible"], _count: { _all: true } }),
  ]);
  const count = (key: string, visibleOnly = false) => sections.filter((s) => s.pageKey === key && (!visibleOnly || s.visible)).reduce((n, s) => n + s._count._all, 0);

  return (
    <>
      <AdminPageTitle title="Pages & sections" description="Choose a page to edit its sections, ordering and SEO. Create extra pages built from reusable blocks." />
      <PagesManager
        pages={pages.map((p) => ({ key: p.key, title: p.title, path: pagePath(p), custom: p.kind === "custom", published: p.published, sections: count(p.key), visibleSections: count(p.key, true) }))}
      />
    </>
  );
}
