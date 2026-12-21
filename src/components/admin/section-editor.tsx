"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { sectionContent } from "@/lib/cms/section-content";
import { useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { saveSection } from "@/actions/cms";
import { FieldForm, type Errors } from "@/components/admin/field-form";
import { SaveBar } from "@/components/admin/save-bar";
import { btnGhost, useToast } from "@/components/admin/ui";
import type { Field, Values } from "@/lib/cms/fields";
import { NO_MENU_TYPES, menuFields, sectionDefs } from "@/lib/cms/sections";

export function SectionEditor({
  id,
  type,
  pageKey,
  pageTitle,
  pagePath,
  initialMeta,
  initialConfig,
}: {
  id: string;
  type: string;
  pageKey: string;
  pageTitle: string;
  pagePath: string;
  initialMeta: Values;
  initialConfig: Values;
}) {
  const def = sectionDefs[type];
  const router = useRouter();
  const toast = useToast();
  const [saved, setSaved] = useState(JSON.stringify([initialMeta, initialConfig]));
  const [meta, setMeta] = useState(initialMeta);
  const [config, setConfig] = useState(initialConfig);
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const dirty = JSON.stringify([meta, config]) !== saved;

  const metaFields: Field[] = [
    ...(def.uses.eyebrow ? [{ name: "eyebrow", label: def.labels?.eyebrow ?? "Small label above the title", type: "text" } as Field] : []),
    ...(def.uses.title ? [{ name: "title", label: def.labels?.title ?? "Title", type: "text", span: 2 } as Field] : []),
    ...(def.uses.description ? [{ name: "description", label: def.labels?.description ?? "Description", type: "textarea", rows: 3, span: 2, hint: "Use **bold** or ==accent== for emphasis." } as Field] : []),
  ];
  const settingsFields: Field[] = [
    { name: "anchor", label: "Anchor id", type: "slug", hint: "Lets links jump here, e.g. /professional#services." },
    { name: "visible", label: "Show this section on the website", type: "boolean" },
  ];

  function save() {
    start(async () => {
      const res = await saveSection(id, meta, config);
      if (res.ok) {
        setErrors({});
        setError("");
        setSaved(JSON.stringify([meta, config]));
        toast.success("Section saved — the page is updated.");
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
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link href={`/admin/pages/${pageKey}`} className="inline-flex items-center gap-2 text-sm text-muted hover:text-fg">
          <ArrowLeft className="size-4" /> {pageTitle} sections
        </Link>
        <Link href={pagePath} target="_blank" className={btnGhost}>
          <ExternalLink className="size-4" /> View page
        </Link>
      </div>

      {sectionContent[type] && (
        <p className="mb-5 rounded-2xl border border-line bg-card px-5 py-3 text-sm text-muted">
          This screen changes the section’s heading. The items shown inside it are managed separately:{" "}
          <Link href={sectionContent[type]!.href} className="text-accent hover:underline">{sectionContent[type]!.label}</Link>
        </p>
      )}

      <div className="space-y-5">
        {metaFields.length > 0 && (
          <section className="glass rounded-3xl p-6">
            <h2 className="mb-4 text-sm font-semibold">Heading</h2>
            <FieldForm fields={metaFields} values={meta} onChange={setMeta} errors={errors} idPrefix="meta" />
          </section>
        )}
        {def.fields.length > 0 && (
          <section className="glass rounded-3xl p-6">
            <h2 className="mb-4 text-sm font-semibold">{def.label} content</h2>
            <FieldForm fields={def.fields} values={config} onChange={setConfig} errors={errors} path="config" idPrefix="cfg" />
          </section>
        )}
        {!NO_MENU_TYPES.has(type) && (
          <section className="glass rounded-3xl p-6">
            <h2 className="mb-1 text-sm font-semibold">Page menu</h2>
            <p className="mb-4 text-xs text-muted">The small menu under the header lists this page’s sections. Changing a label here changes it on the website.</p>
            <FieldForm fields={menuFields} values={config} onChange={setConfig} errors={errors} path="config" idPrefix="menu" />
          </section>
        )}
        <section className="glass rounded-3xl p-6">
          <h2 className="mb-4 text-sm font-semibold">Display</h2>
          <FieldForm fields={settingsFields} values={meta} onChange={setMeta} errors={errors} idPrefix="disp" />
        </section>
      </div>
      <SaveBar dirty={dirty} pending={pending} error={error} onSave={save} />
    </div>
  );
}
