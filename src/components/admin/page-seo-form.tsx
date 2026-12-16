"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { savePage } from "@/actions/cms";
import { FieldForm, type Errors } from "@/components/admin/field-form";
import { SaveBar } from "@/components/admin/save-bar";
import { useToast } from "@/components/admin/ui";
import type { Field, Values } from "@/lib/cms/fields";

export function seoFields(opts: { custom: boolean }): Field[] {
  return [
    { name: "title", label: "Page name (admin & menus)", type: "text", required: true, span: 2 },
    { name: "seoTitle", label: "SEO title", type: "text", max: 120, hint: "Shown in search results and the browser tab. 50–60 characters is ideal." },
    { name: "seoKeywords", label: "Keywords", type: "text", max: 400, hint: "Comma separated (optional)." },
    { name: "seoDescription", label: "Meta description", type: "textarea", rows: 3, max: 320, span: 2, hint: "120–160 characters is ideal." },
    { name: "canonical", label: "Canonical URL", type: "url", span: 2, hint: "Only needed when this content also lives at another address." },
    { name: "ogTitle", label: "Social share title", type: "text", max: 120, hint: "Defaults to the SEO title." },
    { name: "ogImage", label: "Social share image", type: "image", hint: "1200×630 works best." },
    { name: "ogDescription", label: "Social share description", type: "textarea", rows: 2, max: 320, span: 2 },
    { name: "ogImageAlt", label: "Social image alt text", type: "text", span: 2 },
    {
      name: "robots",
      label: "Search engines",
      type: "select",
      required: true,
      options: [
        { value: "index,follow", label: "Index & follow (default)" },
        { value: "noindex,follow", label: "Hide from search results" },
        { value: "noindex,nofollow", label: "Hide and don't follow links" },
      ],
    },
    ...(opts.custom ? [{ name: "published", label: "Published (visible to visitors)", type: "boolean" } as Field] : []),
  ];
}

export function PageSeoForm({ pageKey, custom, path, siteUrl, initial }: { pageKey: string; custom: boolean; path: string; siteUrl: string; initial: Values }) {
  const router = useRouter();
  const toast = useToast();
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const dirty = JSON.stringify(values) !== saved;

  const title = String(values.seoTitle || values.title || "");
  const desc = String(values.seoDescription || "");

  function save() {
    start(async () => {
      const res = await savePage(pageKey, values);
      if (res.ok) {
        setErrors({});
        setError("");
        setSaved(JSON.stringify(values));
        toast.success("Page settings saved");
        router.refresh();
      } else {
        setErrors(res.fieldErrors ?? {});
        setError(res.error ?? "Could not save.");
        toast.error(res.error ?? "Could not save.");
      }
    });
  }

  return (
    <div>
      <div className="glass mb-5 rounded-3xl p-6">
        <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">Search preview</p>
        <p className="truncate text-xs text-muted">{siteUrl.replace(/^https?:\/\//, "")}{path === "/" ? "" : path}</p>
        <p className="truncate text-lg text-[#1a0dab] dark:text-[#8ab4f8]">{title || "Untitled page"}</p>
        <p className="line-clamp-2 text-sm text-muted">{desc || "No meta description yet — search engines will pick text from the page."}</p>
        <p className="mt-3 font-mono text-[11px] text-subtle">
          Title {title.length}/60 · Description {desc.length}/160
        </p>
      </div>
      <div className="glass rounded-3xl p-6">
        <FieldForm fields={seoFields({ custom })} values={values} onChange={setValues} errors={errors} />
      </div>
      <SaveBar dirty={dirty} pending={pending} error={error} onSave={save} />
    </div>
  );
}
