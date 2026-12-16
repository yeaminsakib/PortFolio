"use client";

import { useId, useState } from "react";
import { ChevronDown, ChevronUp, Copy, FileText, ImageIcon, Plus, Trash2, X } from "lucide-react";
import { inputCls } from "@/components/admin/form-bits";
import { MarkdownEditor } from "@/components/admin/markdown-editor";
import { MediaPicker } from "@/components/admin/media-picker";
import { Switch, iconBtn, btnGhost } from "@/components/admin/ui";
import { defaultsOf, type Field, type Values } from "@/lib/cms/fields";
import { Icon, iconOptions } from "@/lib/cms/icons";
import { cn, slugify } from "@/lib/utils";

export type Errors = Record<string, string[] | undefined>;

type Props = {
  fields: Field[];
  values: Values;
  onChange: (next: Values) => void;
  errors?: Errors;
  /** Dotted path of this form inside the whole value tree (used to find errors). */
  path?: string;
  idPrefix?: string;
};


function Msg({ error, hint }: { error?: string; hint?: string }) {
  if (error) return <p className="text-xs text-red-500">{error}</p>;
  if (hint) return <p className="text-xs text-subtle">{hint}</p>;
  return null;
}

/** Image / file field: library picker, pasted URL, preview and clear. */
export function MediaField({ id, value, onChange, kind, invalid }: { id: string; value: string; onChange: (v: string) => void; kind: "image" | "file"; invalid?: boolean }) {
  const [open, setOpen] = useState(false);
  const looksLikeImage = kind === "image" || /\.(png|jpe?g|webp|gif|avif|ico)$/i.test(value);
  return (
    <div className="space-y-2">
      <div className="flex items-stretch gap-3">
        <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-card">
          {value && looksLikeImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="size-full object-cover" />
          ) : value ? (
            <FileText className="size-6 text-muted" />
          ) : (
            <ImageIcon className="size-5 text-subtle" />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
          <input id={id} value={value} onChange={(e) => onChange(e.target.value)} className={cn(inputCls, "font-mono text-xs")} placeholder="Choose from the library or paste a URL" aria-invalid={invalid} />
          <div className="flex flex-wrap gap-2">
            <button type="button" className={cn(btnGhost, "px-3 py-1 text-xs")} onClick={() => setOpen(true)}>
              {value ? "Change" : "Choose from library"}
            </button>
            {value && (
              <button type="button" className={cn(btnGhost, "px-3 py-1 text-xs")} onClick={() => onChange("")}>
                <X className="size-3" /> Remove
              </button>
            )}
          </div>
        </div>
      </div>
      <MediaPicker
        open={open}
        kind={kind}
        onClose={() => setOpen(false)}
        onSelect={(m) => {
          onChange(m.url);
          setOpen(false);
        }}
      />
    </div>
  );
}

function IconField({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-card">
        <Icon name={value} className="size-5 text-accent" />
      </span>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls}>
        <option value="">None</option>
        {iconOptions.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function ListEditor({ field, value, onChange, errors, path, id }: { field: Extract<Field, { type: "list" }>; value: Values[]; onChange: (v: Values[]) => void; errors?: Errors; path: string; id: string }) {
  const [open, setOpen] = useState<number | null>(value.length === 1 ? 0 : null);
  const max = field.max ?? 100;
  const label = field.itemLabel ?? "item";

  const set = (i: number, item: Values) => onChange(value.map((v, j) => (j === i ? item : v)));
  const move = (i: number, d: number) => {
    const to = i + d;
    if (to < 0 || to >= value.length) return;
    const next = [...value];
    next.splice(to, 0, next.splice(i, 1)[0]);
    onChange(next);
    setOpen(to);
  };

  return (
    <div className="space-y-2">
      {value.length === 0 && <p className="rounded-xl border border-dashed border-line px-4 py-3 text-xs text-subtle">No {label}s yet.</p>}
      {value.map((item, i) => {
        const title = field.titleField ? String(item[field.titleField] ?? "") : "";
        const hasError = Object.keys(errors ?? {}).some((k) => k.startsWith(`${path}.${i}.`));
        const isOpen = open === i || hasError;
        return (
          <div key={i} className={cn("rounded-2xl border bg-card", hasError ? "border-red-500/50" : "border-line")}>
            <div className="flex items-center gap-2 px-3 py-2">
              <button type="button" onClick={() => setOpen(isOpen && open === i ? null : i)} className="flex min-w-0 flex-1 items-center gap-2 text-left text-sm" aria-expanded={isOpen}>
                <ChevronDown className={cn("size-4 shrink-0 text-subtle transition-transform", isOpen && "rotate-180")} />
                <span className="truncate font-medium">{title || `New ${label}`}</span>
                <span className="font-mono text-[10px] text-subtle">#{i + 1}</span>
              </button>
              <button type="button" className={iconBtn} onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${label} up`}>
                <ChevronUp className="size-4" />
              </button>
              <button type="button" className={iconBtn} onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label={`Move ${label} down`}>
                <ChevronDown className="size-4" />
              </button>
              <button type="button" className={iconBtn} disabled={value.length >= max} onClick={() => { onChange([...value.slice(0, i + 1), structuredClone(item), ...value.slice(i + 1)]); setOpen(i + 1); }} aria-label={`Duplicate ${label}`}>
                <Copy className="size-3.5" />
              </button>
              <button type="button" className={cn(iconBtn, "hover:border-red-500/40 hover:text-red-500")} onClick={() => { onChange(value.filter((_, j) => j !== i)); setOpen(null); }} aria-label={`Remove ${label}`}>
                <Trash2 className="size-3.5" />
              </button>
            </div>
            {isOpen && (
              <div className="border-t border-line p-4">
                <FieldForm fields={field.fields} values={item} onChange={(v) => set(i, v)} errors={errors} path={`${path}.${i}`} idPrefix={`${id}-${i}`} />
              </div>
            )}
          </div>
        );
      })}
      <button
        type="button"
        className={cn(btnGhost, "px-3 py-1.5 text-xs")}
        disabled={value.length >= max}
        onClick={() => {
          onChange([...value, defaultsOf(field.fields)]);
          setOpen(value.length);
        }}
      >
        <Plus className="size-3.5" /> Add {label}
      </button>
      {errors?.[path]?.[0] && <p className="text-xs text-red-500">{errors[path]![0]}</p>}
    </div>
  );
}

/** Renders the controls for a list of field definitions. Used by settings, sections and content editors. */
export function FieldForm({ fields, values, onChange, errors, path = "", idPrefix }: Props) {
  const reactId = useId();
  const base = idPrefix ?? `f${reactId.replace(/:/g, "")}`;
  const set = (name: string, v: unknown) => onChange({ ...values, [name]: v });

  return (
    <div className="grid gap-x-5 gap-y-4 md:grid-cols-2">
      {fields.map((f) => {
        const key = path ? `${path}.${f.name}` : f.name;
        const id = `${base}-${f.name}`;
        const error = errors?.[key]?.[0];
        const v = values[f.name];
        const span = f.span === 2 || f.type === "list" || f.type === "object" || f.type === "markdown" || f.type === "stringlist" || f.type === "lines" || f.type === "textarea" ? "md:col-span-2" : "";

        let control: React.ReactNode;
        switch (f.type) {
          case "boolean":
            return (
              <div key={f.name} className={cn("flex items-start justify-between gap-4 rounded-xl border border-line bg-card px-4 py-3", span || "md:col-span-1")}>
                <div>
                  <label htmlFor={id} className="text-sm">
                    {f.label}
                  </label>
                  <Msg error={error} hint={f.hint} />
                </div>
                <Switch checked={Boolean(v)} onChange={(b) => set(f.name, b)} label={f.label} />
              </div>
            );
          case "textarea":
          case "lines":
            control = <textarea id={id} value={String(v ?? "")} onChange={(e) => set(f.name, e.target.value)} rows={f.rows ?? 4} className={cn(inputCls, "resize-y")} placeholder={f.placeholder} aria-invalid={!!error} />;
            break;
          case "markdown":
            control = <MarkdownEditor defaultValue={String(v ?? "")} onValueChange={(s) => set(f.name, s)} rows={12} minHeight={260} name={id} />;
            break;
          case "image":
          case "file":
            control = <MediaField id={id} value={String(v ?? "")} onChange={(s) => set(f.name, s)} kind={f.type} invalid={!!error} />;
            break;
          case "icon":
            control = <IconField id={id} value={String(v ?? "")} onChange={(s) => set(f.name, s)} />;
            break;
          case "number":
            control = (
              <input id={id} type="number" inputMode="numeric" min={f.min} max={f.max} value={v === null || v === undefined ? "" : String(v)} onChange={(e) => set(f.name, e.target.value === "" ? null : Number(e.target.value))} className={inputCls} placeholder={f.placeholder} aria-invalid={!!error} />
            );
            break;
          case "select":
            control = (
              <select id={id} value={String(v ?? "")} onChange={(e) => set(f.name, e.target.value)} className={inputCls} aria-invalid={!!error}>
                {!f.required && !f.options.some((o) => o.value === "") && <option value="">—</option>}
                {f.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            );
            break;
          case "stringlist":
            control = (
              <textarea
                id={id}
                value={Array.isArray(v) ? (v as string[]).join("\n") : ""}
                onChange={(e) => set(f.name, e.target.value.split("\n"))}
                rows={f.rows ?? 4}
                className={cn(inputCls, "resize-y")}
                aria-invalid={!!error}
                placeholder="One per line"
              />
            );
            break;
          case "list":
            control = <ListEditor field={f} value={Array.isArray(v) ? (v as Values[]) : []} onChange={(l) => set(f.name, l)} errors={errors} path={key} id={id} />;
            break;
          case "object":
            control = (
              <div className="rounded-2xl border border-line bg-card p-4">
                <FieldForm fields={f.fields} values={(v as Values) ?? {}} onChange={(o) => set(f.name, o)} errors={errors} path={key} idPrefix={id} />
              </div>
            );
            break;
          case "color":
            control = (
              <div className="flex items-center gap-2">
                <input type="color" aria-label={`${f.label} picker`} value={/^#[0-9a-f]{6}$/i.test(String(v)) ? String(v) : "#000000"} onChange={(e) => set(f.name, e.target.value)} className="size-10 shrink-0 cursor-pointer rounded-lg border border-line bg-card p-1" />
                <input id={id} value={String(v ?? "")} onChange={(e) => set(f.name, e.target.value)} className={cn(inputCls, "font-mono")} placeholder={f.placeholder ?? "#059669"} maxLength={7} aria-invalid={!!error} />
              </div>
            );
            break;
          default: {
            const type = f.type === "date" ? "date" : f.type === "month" ? "month" : f.type === "email" ? "email" : "text";
            const listId = f.suggestions ? `${id}-list` : undefined;
            control = (
              <>
                <input
                  id={id}
                  type={type}
                  value={String(v ?? "")}
                  onChange={(e) => set(f.name, f.type === "slug" ? slugify(e.target.value) : e.target.value)}
                  className={cn(inputCls, f.type === "slug" && "font-mono")}
                  placeholder={f.placeholder}
                  list={listId}
                  aria-invalid={!!error}
                  autoComplete="off"
                />
                {listId && (
                  <datalist id={listId}>
                    {f.suggestions!.map((s) => (
                      <option key={s} value={s} />
                    ))}
                  </datalist>
                )}
              </>
            );
          }
        }

        return (
          <div key={f.name} className={cn("space-y-1.5", span)}>
            <label htmlFor={id} className="text-xs font-medium text-muted">
              {f.label}
              {f.required && <span className="text-red-500"> *</span>}
            </label>
            {control}
            {f.type !== "list" && <Msg error={error} hint={f.hint} />}
            {f.type === "list" && f.hint && <p className="text-xs text-subtle">{f.hint}</p>}
          </div>
        );
      })}
    </div>
  );
}
