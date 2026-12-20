/**
 * Content collections managed through the generic admin list/editor.
 * Each resource maps a Prisma model to a field list (form + validation) and list columns.
 */
import type { Field, Values } from "@/lib/cms/fields";
import { platformOptions } from "@/lib/cms/icons";

export type ColumnKind = "text" | "bool" | "image" | "period" | "icon";

export interface Column {
  key: string;
  label: string;
  kind?: ColumnKind;
}

export interface ResourceDef {
  key: string;
  model: "skill" | "service" | "experience" | "education" | "certification" | "achievement" | "testimonial" | "stat" | "socialLink";
  label: string;
  singular: string;
  description: string;
  icon: string;
  titleKey: string;
  subtitleKey?: string;
  fields: Field[];
  columns: Column[];
  searchFields: string[];
  /** Column offered as a dropdown filter (values are read from the database). */
  filterField?: string;
  /** Boolean columns that can be toggled straight from the list. */
  toggles: { key: string; label: string }[];
  nullable: string[];
  dateFields: Record<string, "date" | "month">;
  /** Public page where this content appears, for the "view" link. */
  appearsOn: string;
}

const visible: Field = { name: "visible", label: "Visible on the website", type: "boolean", span: 2 };
const employmentTypes = ["", "Full-time", "Part-time", "Contract", "Freelance", "Internship", "Volunteer"].map((v) => ({ value: v, label: v || "—" }));

export const resources: Record<string, ResourceDef> = {
  skills: {
    key: "skills",
    model: "skill",
    label: "Skills",
    singular: "skill",
    description: "Skills and tools, grouped by category on the website.",
    icon: "Wrench",
    titleKey: "name",
    subtitleKey: "category",
    fields: [
      { name: "category", label: "Category", type: "text", required: true, hint: "Skills with the same category are grouped together." },
      { name: "name", label: "Skill name", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea", rows: 2, span: 2 },
      { name: "icon", label: "Icon", type: "icon" },
      { name: "level", label: "Proficiency (0–100, optional)", type: "number", min: 0, max: 100 },
      { name: "featured", label: "Show in the homepage toolbox marquee", type: "boolean", span: 2 },
      visible,
    ],
    columns: [
      { key: "name", label: "Skill" },
      { key: "category", label: "Category" },
      { key: "level", label: "Level" },
      { key: "featured", label: "Toolbox", kind: "bool" },
    ],
    searchFields: ["name", "category", "description"],
    filterField: "category",
    toggles: [{ key: "featured", label: "Toolbox" }],
    nullable: ["level"],
    dateFields: {},
    appearsOn: "/professional#skills",
  },
  services: {
    key: "services",
    model: "service",
    label: "Services",
    singular: "service",
    description: "Services shown as cards on your professional page.",
    icon: "ShieldCheck",
    titleKey: "title",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, span: 2 },
      { name: "description", label: "Description", type: "textarea", rows: 3, required: true, span: 2 },
      { name: "icon", label: "Icon", type: "icon" },
      { name: "image", label: "Image (optional)", type: "image" },
      { name: "deliverables", label: "Deliverables (one per line)", type: "lines", rows: 4, span: 2 },
      { name: "featured", label: "Featured service", type: "boolean", span: 2 },
      visible,
    ],
    columns: [
      { key: "title", label: "Service" },
      { key: "icon", label: "Icon", kind: "icon" },
      { key: "featured", label: "Featured", kind: "bool" },
    ],
    searchFields: ["title", "description"],
    toggles: [{ key: "featured", label: "Featured" }],
    nullable: ["image"],
    dateFields: {},
    appearsOn: "/professional#services",
  },
  experience: {
    key: "experience",
    model: "experience",
    label: "Experience",
    singular: "experience",
    description: "Jobs and roles shown on the timeline.",
    icon: "Briefcase",
    titleKey: "role",
    subtitleKey: "company",
    fields: [
      { name: "role", label: "Job title", type: "text", required: true },
      { name: "company", label: "Company", type: "text", required: true },
      { name: "location", label: "Location", type: "text" },
      { name: "employmentType", label: "Employment type", type: "select", options: employmentTypes },
      { name: "startDate", label: "Start date", type: "month" },
      { name: "endDate", label: "End date", type: "month" },
      { name: "current", label: "I currently work here", type: "boolean", span: 2 },
      { name: "periodLabel", label: "Custom date text (optional)", type: "text", span: 2, hint: "Replaces the automatic date range, e.g. “Ongoing”." },
      { name: "responsibilities", label: "Responsibilities (one per line)", type: "lines", rows: 5, span: 2 },
      { name: "achievements", label: "Achievements (one per line)", type: "lines", rows: 3, span: 2 },
      { name: "tags", label: "Tags (comma separated)", type: "tags", span: 2 },
      { name: "logo", label: "Company logo", type: "image" },
      visible,
    ],
    columns: [
      { key: "role", label: "Role" },
      { key: "company", label: "Company" },
      { key: "period", label: "Period", kind: "period" },
    ],
    searchFields: ["role", "company", "location", "responsibilities"],
    toggles: [],
    nullable: ["logo"],
    dateFields: { startDate: "month", endDate: "month" },
    appearsOn: "/professional#experience",
  },
  education: {
    key: "education",
    model: "education",
    label: "Education",
    singular: "qualification",
    description: "Degrees and academic qualifications.",
    icon: "GraduationCap",
    titleKey: "degree",
    subtitleKey: "institution",
    fields: [
      { name: "degree", label: "Degree / program", type: "text", required: true, span: 2 },
      { name: "institution", label: "Institution", type: "text", required: true },
      { name: "department", label: "Department", type: "text" },
      { name: "startDate", label: "Start", type: "month" },
      { name: "endDate", label: "Completion", type: "month" },
      { name: "current", label: "Currently studying", type: "boolean", span: 2 },
      { name: "result", label: "Result / GPA (optional)", type: "text", span: 2 },
      { name: "description", label: "Description", type: "textarea", rows: 3, span: 2 },
      { name: "logo", label: "Institution logo", type: "image" },
      visible,
    ],
    columns: [
      { key: "degree", label: "Degree" },
      { key: "institution", label: "Institution" },
      { key: "period", label: "Period", kind: "period" },
    ],
    searchFields: ["degree", "institution", "department"],
    toggles: [],
    nullable: ["logo"],
    dateFields: { startDate: "month", endDate: "month" },
    appearsOn: "/academic#education",
  },
  certifications: {
    key: "certifications",
    model: "certification",
    label: "Certifications",
    singular: "certification",
    description: "Certifications, training and activities.",
    icon: "Award",
    titleKey: "title",
    subtitleKey: "issuer",
    fields: [
      { name: "title", label: "Certification name", type: "text", required: true, span: 2 },
      { name: "issuer", label: "Issuing organization", type: "text" },
      { name: "credentialId", label: "Credential ID", type: "text" },
      { name: "issueDate", label: "Issue date", type: "date" },
      { name: "expiryDate", label: "Expiration date", type: "date" },
      { name: "dateLabel", label: "Custom date text (optional)", type: "text", span: 2, hint: "Shown instead of the issue year, e.g. “Ongoing”." },
      { name: "credentialUrl", label: "Credential URL", type: "url", span: 2, hint: "Proof link: a TryHackMe page, Credly badge or LinkedIn post." },
      { name: "file", label: "Badge or certificate image", type: "file", span: 2, hint: "Upload a picture or paste an image link. It appears on the badge card; a PDF gets a file icon." },
      { name: "description", label: "Description", type: "textarea", rows: 2, span: 2 },
      visible,
    ],
    columns: [
      { key: "title", label: "Certification" },
      { key: "issuer", label: "Issuer" },
      { key: "period", label: "Date", kind: "period" },
    ],
    searchFields: ["title", "issuer", "credentialId"],
    toggles: [],
    nullable: ["credentialUrl", "file"],
    dateFields: { issueDate: "date", expiryDate: "date" },
    appearsOn: "/academic#credentials",
  },
  achievements: {
    key: "achievements",
    model: "achievement",
    label: "Achievements",
    singular: "achievement",
    description: "Awards, milestones and recognition.",
    icon: "Trophy",
    titleKey: "title",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, span: 2 },
      { name: "description", label: "Description", type: "textarea", rows: 3, span: 2 },
      { name: "dateLabel", label: "Date / year", type: "text" },
      { name: "icon", label: "Icon", type: "icon" },
      { name: "url", label: "Link (optional)", type: "url", span: 2 },
      visible,
    ],
    columns: [
      { key: "title", label: "Achievement" },
      { key: "dateLabel", label: "Date" },
    ],
    searchFields: ["title", "description"],
    toggles: [],
    nullable: ["url"],
    dateFields: {},
    appearsOn: "/#achievements",
  },
  testimonials: {
    key: "testimonials",
    model: "testimonial",
    label: "Testimonials",
    singular: "testimonial",
    description: "Quotes from clients and colleagues.",
    icon: "Users",
    titleKey: "name",
    subtitleKey: "company",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "role", label: "Role", type: "text" },
      { name: "company", label: "Company", type: "text" },
      { name: "avatar", label: "Photo", type: "image" },
      { name: "quote", label: "Quote", type: "textarea", rows: 4, required: true, span: 2 },
      visible,
    ],
    columns: [
      { key: "name", label: "Name" },
      { key: "company", label: "Company" },
      { key: "quote", label: "Quote" },
    ],
    searchFields: ["name", "company", "quote"],
    toggles: [],
    nullable: ["avatar"],
    dateFields: {},
    appearsOn: "/#testimonials",
  },
  stats: {
    key: "stats",
    model: "stat",
    label: "Statistics",
    singular: "statistic",
    description: "Counters shown on the homepage highlights.",
    icon: "Gauge",
    titleKey: "value",
    subtitleKey: "label",
    fields: [
      { name: "value", label: "Value", type: "text", required: true, max: 20, hint: "e.g. 3.4, 24/7, 15+" },
      { name: "label", label: "Label", type: "text", required: true },
      visible,
    ],
    columns: [
      { key: "value", label: "Value" },
      { key: "label", label: "Label" },
    ],
    searchFields: ["value", "label"],
    toggles: [],
    nullable: [],
    dateFields: {},
    appearsOn: "/",
  },
  socials: {
    key: "socials",
    model: "socialLink",
    label: "Social links",
    singular: "social link",
    description: "Profiles shown in the footer and on the contact page.",
    icon: "Link2",
    titleKey: "label",
    subtitleKey: "url",
    fields: [
      { name: "platform", label: "Platform", type: "select", required: true, options: platformOptions },
      { name: "label", label: "Label", type: "text", required: true },
      { name: "url", label: "URL", type: "url", required: true, span: 2 },
      { name: "handle", label: "Handle shown on the contact page", type: "text", span: 2 },
      { name: "showInFooter", label: "Show in footer", type: "boolean" },
      { name: "showInContact", label: "Show on contact page", type: "boolean" },
      visible,
    ],
    columns: [
      { key: "label", label: "Label" },
      { key: "url", label: "URL" },
      { key: "showInFooter", label: "Footer", kind: "bool" },
      { key: "showInContact", label: "Contact", kind: "bool" },
    ],
    searchFields: ["label", "url", "handle"],
    toggles: [
      { key: "showInFooter", label: "Footer" },
      { key: "showInContact", label: "Contact" },
    ],
    nullable: [],
    dateFields: {},
    appearsOn: "/contact",
  },
};

export const resourceList = Object.values(resources);

// ─── value conversion between database rows and form values ─────────────────

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function formatPeriod(start: Date | null, end: Date | null, current: boolean, label = "", style: "month" | "year" = "month") {
  if (label) return label;
  const fmt = (d: Date) =>
    style === "year" ? String(d.getUTCFullYear()) : new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).format(d);
  const from = start ? fmt(start) : "";
  const to = current ? "Present" : end ? fmt(end) : "";
  if (from && to) return `${from} — ${to}`;
  return from || to || "";
}

export function toFormValues(def: ResourceDef, row: Record<string, unknown> | null): Values {
  const out: Values = {};
  for (const f of def.fields) {
    const raw = row?.[f.name];
    const kind = def.dateFields[f.name];
    if (kind) out[f.name] = raw instanceof Date ? raw.toISOString().slice(0, kind === "month" ? 7 : 10) : "";
    else if (f.type === "boolean") out[f.name] = row ? Boolean(raw) : f.name === "visible" || f.name === "showInFooter" || f.name === "showInContact";
    else if (f.type === "number") out[f.name] = typeof raw === "number" ? raw : null;
    else out[f.name] = raw == null ? (f.type === "select" ? (f.options[0]?.value ?? "") : "") : raw;
  }
  return out;
}

export function toDbData(def: ResourceDef, values: Values): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of def.fields) {
    const v = values[f.name];
    const kind = def.dateFields[f.name];
    if (kind) {
      const s = String(v ?? "");
      if (!s) out[f.name] = null;
      else {
        const [y, m, d] = s.split("-").map(Number);
        out[f.name] = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
      }
    } else if (v === "" && def.nullable.includes(f.name)) out[f.name] = null;
    else out[f.name] = v;
  }
  return out;
}

/** Strings for the "Period" column / public display. */
export function rowPeriod(def: ResourceDef, row: Record<string, unknown>): string {
  if (def.key === "experience") return formatPeriod(row.startDate as Date | null, row.endDate as Date | null, Boolean(row.current), String(row.periodLabel ?? ""));
  if (def.key === "education") return formatPeriod(row.startDate as Date | null, row.endDate as Date | null, Boolean(row.current), "", "year");
  if (def.key === "certifications") {
    const d = row.issueDate as Date | null;
    return String(row.dateLabel || "") || (d ? String(d.getUTCFullYear()) : "—");
  }
  return "";
}
