import { AdminPageTitle } from "@/components/admin/page-title";
import { NavManager, type NavRow } from "@/components/admin/nav-manager";
import { pagePath } from "@/lib/cms/default-content";
import { prisma } from "@/lib/prisma";

export default async function NavigationPage() {
  const [items, pages] = await Promise.all([prisma.navItem.findMany({ orderBy: { sortOrder: "asc" } }), prisma.page.findMany({ orderBy: { createdAt: "asc" } })]);
  return (
    <>
      <AdminPageTitle title="Navigation" description="Edit the header and footer menus: add, reorder, hide, nest into dropdowns or link to external sites." />
      <NavManager
        initial={items.map((n) => ({ id: n.id, location: n.location as NavRow["location"], label: n.label, url: n.url, external: n.external, parentId: n.parentId, sortOrder: n.sortOrder, visible: n.visible }))}
        pages={[...pages.map((p) => ({ label: p.title, path: pagePath(p) })), { label: "Projects (Professional)", path: "/professional#projects" }]}
      />
    </>
  );
}
