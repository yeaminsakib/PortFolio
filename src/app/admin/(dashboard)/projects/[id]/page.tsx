import { notFound } from "next/navigation";
import { AdminPageTitle } from "@/components/admin/page-title";
import { ProjectEditor } from "@/components/admin/project-editor";
import { prisma } from "@/lib/prisma";
import { toLines } from "@/lib/utils";
import { requireAdmin } from "@/lib/auth";

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin(); // the layout alone does not stop a page from being rendered
  const { id } = await params;
  const p = await prisma.project.findUnique({ where: { id } });
  if (!p) notFound();

  return (
    <>
      <AdminPageTitle title="Edit project" />
      <ProjectEditor
        key={`${p.id}-${p.updatedAt.getTime()}`}
        id={p.id}
        slug={p.visible ? p.slug : undefined}
        initial={{
          title: p.title,
          slug: p.slug,
          track: p.track,
          summary: p.summary,
          status: p.status,
          category: p.category,
          techStack: p.techStack,
          liveUrl: p.liveUrl ?? "",
          repoUrl: p.repoUrl ?? "",
          paperUrl: p.paperUrl ?? "",
          coverImage: p.coverImage ?? "",
          coverAlt: p.coverAlt ?? "",
          gallery: toLines(p.gallery).map((src) => ({ src })),
          content: p.content,
          featured: p.featured,
          visible: p.visible,
          seoTitle: p.seoTitle ?? "",
          seoDescription: p.seoDescription ?? "",
          ogImage: p.ogImage ?? "",
          canonical: p.canonical ?? "",
          noindex: p.noindex,
        }}
      />
    </>
  );
}
