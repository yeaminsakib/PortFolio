import { notFound } from "next/navigation";
import { AdminPageTitle } from "@/components/admin/page-title";
import { ResourceManager } from "@/components/admin/resource-manager";
import { ContentTabs } from "@/components/admin/content-tabs";
import { prisma } from "@/lib/prisma";
import { resources } from "@/lib/cms/resources";
import { requireAdmin } from "@/lib/auth";

export default async function ContentPage({ params }: { params: Promise<{ resource: string }> }) {
  await requireAdmin(); // the layout alone does not stop a page from being rendered
  const { resource } = await params;
  const def = resources[resource];
  if (!def) notFound();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rows = await (prisma as any)[def.model].findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });

  return (
    <>
      <AdminPageTitle title={def.label} description={def.description} />
      <ContentTabs active={resource} />
      <ResourceManager key={resource} resourceKey={resource} initialRows={rows} />
    </>
  );
}
