/**
 * Field definitions shared by the admin forms (client) and the server actions (validation).
 * One definition drives: the form control, the zod schema and the default value.
 */
import { z } from "zod";

export type Option = { value: string; label: string };

type Base = {
  name: string;
  label: string;
  hint?: string;
  required?: boolean;
  /** 2 = full width in the form grid. */
  span?: 1 | 2;
  placeholder?: string;
};

export type Field = Base &
  (
    | {
        type: "text" | "textarea" | "url" | "email" | "markdown" | "image" | "file" | "color" | "icon" | "tags" | "lines" | "date" | "month" | "slug";
        max?: number;
        rows?: number;
        /** Autocomplete values for plain text inputs. */
        suggestions?: string[];
        /** "slug" fields only: also accept capitals and underscores (stored keys such as ACADEMIC_RESEARCH). */
        anyCase?: boolean;
      }
    | { type: "number"; min?: number; max?: number }
    | { type: "boolean" }
    | { type: "select"; options: Option[] }
    /** string[] edited as one item per line. */
    | { type: "stringlist"; max?: number; rows?: number }
    /** Array of objects. `titleField` names the field shown as the item heading. */
    | { type: "list"; itemLabel?: string; titleField?: string; max?: number; fields: Field[] }
    | { type: "object"; fields: Field[] }
  );

export type Values = Record<string, unknown>;

const URL_RE = /^(https?:\/\/|mailto:|tel:|\/|#)/i;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const KEY_RE = /^[A-Za-z0-9]+(?:[_-][A-Za-z0-9]+)*$/;
const COLOR_RE = /^#[0-9a-fA-F]{6}$/;

const defaultMax: Record<string, number> = {
  text: 300,
  textarea: 3000,
  markdown: 60000,
  url: 600,
  email: 200,
  image: 600,
  file: 600,
  color: 7,
  icon: 60,
  tags: 500,
  lines: 4000,
  date: 10,
  month: 7,
  slug: 100,
};

function fieldSchema(f: Field): z.ZodTypeAny {
  switch (f.type) {
    case "boolean":
      return z.preprocess((v) => v === true || v === "on" || v === "true", z.boolean());
    case "number": {
      const num = z.number({ invalid_type_error: `${f.label} must be a number`, required_error: `${f.label} is required` });
      const bounded = num.min(f.min ?? -1_000_000, `${f.label} must be at least ${f.min}`).max(f.max ?? 1_000_000, `${f.label} must be at most ${f.max}`);
      return z.preprocess((v) => (v === "" || v == null ? null : Number(v)), f.required ? bounded : bounded.nullable());
    }
    case "select": {
      const values = f.options.map((o) => o.value);
      const allowed = f.required ? values : ["", ...values];
      return z.preprocess((v) => (v == null ? "" : v), z.string().refine((v) => allowed.includes(v), `Choose a valid ${f.label.toLowerCase()}`));
    }
    case "stringlist":
      return z
        .array(z.string().trim().max(400))
        .max(f.max ?? 100, `At most ${f.max ?? 100} items`)
        .transform((a) => a.map((s) => s.trim()).filter(Boolean));
    case "list": {
      const inner = z.object(shapeOf(f.fields));
      return z.array(inner).max(f.max ?? 100, `At most ${f.max ?? 100} items`);
    }
    case "object":
      return z.object(shapeOf(f.fields));
    default: {
      let s = z.string().trim().max(f.max ?? defaultMax[f.type] ?? 500, `${f.label} is too long`);
      if (f.required) s = s.min(1, `${f.label} is required`);
      let out: z.ZodTypeAny = s;
      if (f.type === "url" || f.type === "image" || f.type === "file") out = s.refine((v) => v === "" || URL_RE.test(v), "Use a full URL, a /path, mailto: or tel:");
      if (f.type === "email") out = s.refine((v) => v === "" || z.string().email().safeParse(v).success, "Enter a valid email");
      if (f.type === "color") out = s.refine((v) => v === "" || COLOR_RE.test(v), "Use a hex colour like #059669");
      if (f.type === "date") out = s.refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Use a valid date");
      if (f.type === "month") out = s.refine((v) => v === "" || /^\d{4}-\d{2}$/.test(v), "Use a valid month");
      if (f.type === "slug")
        out = f.anyCase
          ? s.refine((v) => v === "" || KEY_RE.test(v), "Use letters, numbers, hyphens or underscores")
          : s.refine((v) => v === "" || SLUG_RE.test(v), "Use lowercase letters, numbers and hyphens");
      return z.preprocess((v) => (v == null ? "" : v), out);
    }
  }
}

function shapeOf(fields: Field[]) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const f of fields) shape[f.name] = fieldSchema(f);
  return shape;
}

export function buildZod(fields: Field[]) {
  return z.object(shapeOf(fields));
}

export function defaultValue(f: Field): unknown {
  switch (f.type) {
    case "boolean":
      return false;
    case "number":
      return null;
    case "select":
      return f.required ? (f.options[0]?.value ?? "") : "";
    case "stringlist":
    case "list":
      return [];
    case "object":
      return defaultsOf(f.fields);
    default:
      return "";
  }
}

export function defaultsOf(fields: Field[]): Values {
  return Object.fromEntries(fields.map((f) => [f.name, defaultValue(f)]));
}

/** Recursively fills missing keys of `value` from `defaults` (arrays are replaced, never merged). */
export function mergeDefaults<T>(defaults: T, value: unknown): T {
  if (Array.isArray(defaults) || typeof defaults !== "object" || defaults === null) {
    return (value === undefined || value === null ? defaults : value) as T;
  }
  const out: Record<string, unknown> = { ...(defaults as Record<string, unknown>) };
  if (value && typeof value === "object" && !Array.isArray(value)) {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = k in out ? mergeDefaults((defaults as Record<string, unknown>)[k], v) : v;
    }
  }
  return out as T;
}

export function zodErrors(error: z.ZodError): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    (out[key] ??= []).push(issue.message);
  }
  return out;
}

/** Collects every image/file URL found in a values tree (used for media usage tracking). */
export function mediaUrlsIn(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") {
    for (const m of value.matchAll(/\/media\/[a-z0-9]+/gi)) out.push(m[0]);
  } else if (Array.isArray(value)) {
    value.forEach((v) => mediaUrlsIn(v, out));
  } else if (value && typeof value === "object") {
    Object.values(value).forEach((v) => mediaUrlsIn(v, out));
  }
  return out;
}
