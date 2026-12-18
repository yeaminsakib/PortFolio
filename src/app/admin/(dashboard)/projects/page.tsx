import { AdminPageTitle } from "@/components/admin/page-title";
import { ProjectsManager } from "@/components/admin/projects-manager";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export default async function AdminProjectsPage() {
  await requireAdmin(); // the layout alone does not stop a page from being rendered
  const projects = await prisma.project.findMany({
    orderBy: [{ track: "asc" }, { sortOrder: "asc" }],
    select: { id: true, title: true, slug: true, track: true, status: true, category: true, techStack: true, featured: true, visible: true, sortOrder: true, coverImage: true },
  });
  return (
    <>
      <AdminPageTitle title="Projects" description="Order controls how projects appear on /professional and /academic. Hidden projects stay in the admin but are removed from the website." />
      <ProjectsManager initial={projects} />
    </>
  );
}
