"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { FieldForm, type Errors } from "@/components/admin/field-form";
import { SaveBar } from "@/components/admin/save-bar";
import { btnGhost, useToast } from "@/components/admin/ui";
import type { CmsResult } from "@/actions/cms";
import type { Field, Values } from "@/lib/cms/fields";
import { slugify } from "@/lib/utils";

export type FormSection = { title: string; hint?: string; fields: Field[] };

/** Shared editor for blog posts and projects: sectioned fields, auto-slug, unsaved-change guard. */
export function EntityForm({
  id,
  sections,
  initial,
  save,
  listHref,
  viewHref,
  noun,
}: {
  id: string | null;
  sections: FormSection[];
  initial: Values;
  save: (id: string | null, values: Values) => Promise<CmsResult<{ id: string }>>;
  listHref: string;
  viewHref?: string;
  noun: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [values, setValues] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.slug));
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const dirty = JSON.stringify(values) !== saved;

  function change(next: Values) {
    const slugChanged = next.slug !== values.slug;
    if (slugChanged) setSlugTouched(true);
    // Keep the slug in step with the title until the user edits the slug themselves.
    if (!slugTouched && !slugChanged && next.title !== values.title) next = { ...next, slug: slugify(String(next.title ?? "")) };
    setValues(next);
  }

  function submit() {
    start(async () => {
      const res = await save(id, values);
      if (res.ok && res.data) {
        setErrors({});
        setError("");
        setSaved(JSON.stringify(values));
        toast.success(`${noun} saved`);
        if (!id) router.replace(`${listHref}/${res.data.id}`);
        else router.refresh();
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
        <Link href={listHref} className="text-sm text-muted hover:text-fg">← All {noun.toLowerCase()}s</Link>
        {viewHref && (
          <Link href={viewHref} target="_blank" className={btnGhost}>
            <ExternalLink className="size-4" /> View on site
          </Link>
        )}
      </div>
      <div className="space-y-5">
        {sections.map((s) => (
          <section key={s.title} className="glass rounded-3xl p-6">
            <h2 className="text-sm font-semibold">{s.title}</h2>
            {s.hint && <p className="mb-4 mt-1 text-xs text-muted">{s.hint}</p>}
            {!s.hint && <div className="mb-4" />}
            <FieldForm fields={s.fields} values={values} onChange={change} errors={errors} idPrefix={`e-${s.title.replace(/\W/g, "")}`} />
          </section>
        ))}
      </div>
      <SaveBar dirty={dirty} pending={pending} error={error} onSave={submit} label={`Save ${noun.toLowerCase()}`} />
    </div>
  );
}
