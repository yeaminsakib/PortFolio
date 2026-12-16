"use client";

import { useState, useTransition } from "react";
import { saveSettings } from "@/actions/cms";
import { FieldForm, type Errors } from "@/components/admin/field-form";
import { SaveBar } from "@/components/admin/save-bar";
import { useToast } from "@/components/admin/ui";
import type { Field, Values } from "@/lib/cms/fields";

export function SettingsForm({ group, fields, initial }: { group: string; fields: Field[]; initial: Values }) {
  const toast = useToast();
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const dirty = JSON.stringify(values) !== saved;

  function save() {
    start(async () => {
      const res = await saveSettings(group, values);
      if (res.ok) {
        setErrors({});
        setError("");
        setSaved(JSON.stringify(values));
        toast.success("Settings saved — the website is updated.");
      } else {
        setErrors(res.fieldErrors ?? {});
        setError(res.error ?? "Could not save.");
        toast.error(res.error ?? "Could not save.");
      }
    });
  }

  return (
    <div>
      <div className="glass rounded-3xl p-6">
        <FieldForm fields={fields} values={values} onChange={setValues} errors={errors} />
      </div>
      <SaveBar dirty={dirty} pending={pending} error={error} onSave={save} />
    </div>
  );
}
