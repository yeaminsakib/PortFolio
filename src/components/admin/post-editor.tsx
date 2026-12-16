"use client";

import { savePost } from "@/actions/posts";
import { EntityForm } from "@/components/admin/entity-form";
import { postContentFields, postDetailFields, postSeoFields } from "@/lib/cms/content-fields";
import type { Values } from "@/lib/cms/fields";

export function PostEditor({ id, slug, categories, initial }: { id: string | null; slug?: string; categories: { value: string; label: string }[]; initial: Values }) {
  return (
    <EntityForm
      id={id}
      noun="Post"
      listHref="/admin/posts"
      viewHref={slug ? `/blog/${slug}` : undefined}
      save={savePost}
      initial={initial}
      sections={[
        { title: "Details", fields: postDetailFields(categories) },
        { title: "Content", hint: "Markdown with a formatting toolbar. Insert images from the media library.", fields: postContentFields },
        { title: "Publishing", fields: [{ name: "published", label: "Published (visible on /blog)", type: "boolean", span: 2 }] },
        { title: "SEO", hint: "Optional — leave blank to use the title, excerpt and cover image.", fields: postSeoFields },
      ]}
    />
  );
}
