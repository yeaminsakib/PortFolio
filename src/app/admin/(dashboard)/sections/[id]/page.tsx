import { notFound } from "next/navigation";
import { AdminPageTitle } from "@/components/admin/page-title";
import { SectionEditor } from "@/components/admin/section-editor";
import { pagePath } from "@/lib/cms/default-content";
import { defaultsOf, mergeDefaults, type Values } from "@/lib/cms/fields";
import { getSectionDef } from "@/lib/cms/sections";
import { prisma } from "@/lib/prisma";

export default async function SectionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const section = await prisma.section.findUnique({ where: { id } });
  const def = section && getSectionDef(section.type);
  if (!section || !def) notFound();
  const page = await prisma.page.findUnique({ where: { key: section.pageKey } });

  // Fill any config keys added after this section was created.
  const config = mergeDefaults({ ...defaultsOf(def.fields), ...def.defaults.config } as Values, section.config);

  return (
    <>
      <AdminPageTitle title={`${def.label}${section.title ? ` — ${section.title}` : ""}`} description={def.description} />
      <SectionEditor
        key={`${id}-${section.updatedAt?.getTime?.() ?? 0}`}
        id={id}
        type={section.type}
        pageKey={section.pageKey}
        pageTitle={page?.title ?? section.pageKey}
        pagePath={page ? pagePath(page) : "/"}
        initialMeta={{ eyebrow: section.eyebrow, title: section.title, description: section.description, anchor: section.anchor, visible: section.visible }}
        initialConfig={config}
      />
    </>
  );
}
