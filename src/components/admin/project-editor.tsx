"use client";

import { saveProject } from "@/actions/projects";
import { EntityForm } from "@/components/admin/entity-form";
import { projectContentFields, projectDetailFields, projectDisplayFields, projectSeoFields } from "@/lib/cms/content-fields";
import type { Values } from "@/lib/cms/fields";

export function ProjectEditor({ id, slug, initial }: { id: string | null; slug?: string; initial: Values }) {
  return (
    <EntityForm
      id={id}
      noun="Project"
      listHref="/admin/projects"
      viewHref={slug ? `/projects/${slug}` : undefined}
      save={saveProject}
      initial={initial}
      sections={[
        { title: "Details", fields: projectDetailFields },
        { title: "Case study", hint: "Markdown with a formatting toolbar. Insert images from the media library.", fields: projectContentFields },
        { title: "Display", fields: projectDisplayFields },
        { title: "SEO", hint: "Optional — leave blank to use the title, summary and cover image.", fields: projectSeoFields },
      ]}
    />
  );
}
