/**
 * Site-wide settings groups. Each group has typed defaults (seeded from the original hardcoded
 * content) and a field list that drives the admin form and server-side validation.
 */
import type { Field, Option } from "@/lib/cms/fields";
import { budgetRanges, projectTypes, timelines } from "@/lib/validations";
import { postCategories, site } from "@/lib/site";

const fontSans: Option[] = [
  { value: "jakarta", label: "Plus Jakarta Sans (current)" },
  { value: "inter", label: "Inter" },
  { value: "manrope", label: "Manrope" },
  { value: "dmsans", label: "DM Sans" },
  { value: "spacegrotesk", label: "Space Grotesk" },
];
const fontMono: Option[] = [
  { value: "jetbrains", label: "JetBrains Mono (current)" },
  { value: "firacode", label: "Fira Code" },
  { value: "ibmplex", label: "IBM Plex Mono" },
];

// ─── General ────────────────────────────────────────────────────────────────
export interface GeneralSettings {
  siteName: string;
  shortName: string;
  initials: string;
  headline: string;
  tagline: string;
  researchTarget: string;
  location: string;
  timezone: string;
  email: string;
  phone: string;
  availability: string;
  logo: string;
  logoAlt: string;
  favicon: string;
  profileImage: string;
  profileImageAlt: string;
  cvAcademic: string;
  cvProfessional: string;
  showLogoText: boolean;
}

export const generalDefaults: GeneralSettings = {
  siteName: site.name,
  shortName: site.shortName,
  initials: site.initials,
  headline: site.headline,
  tagline: site.tagline,
  researchTarget: site.researchTarget,
  location: site.location,
  timezone: site.timezone,
  email: site.email,
  phone: "",
  availability: site.availability,
  logo: "",
  logoAlt: "",
  favicon: "",
  profileImage: "",
  profileImageAlt: "",
  cvAcademic: site.cv.academic,
  cvProfessional: site.cv.professional,
  showLogoText: true,
};

const generalFields: Field[] = [
  { name: "siteName", label: "Website name (full)", type: "text", required: true },
  { name: "shortName", label: "Short name (header & page titles)", type: "text", required: true },
  { name: "initials", label: "Initials (shown when no logo)", type: "text", max: 4 },
  { name: "headline", label: "Headline / job title", type: "text", span: 2 },
  { name: "tagline", label: "Tagline / short bio", type: "textarea", span: 2, rows: 3 },
  { name: "researchTarget", label: "What I'm looking for (academic)", type: "textarea", span: 2, rows: 2 },
  { name: "availability", label: "Availability status text", type: "text", span: 2, hint: "Shown as the badge on the home page." },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "phone", label: "Phone number", type: "text", max: 40 },
  { name: "location", label: "Location", type: "text" },
  { name: "timezone", label: "Time zone (IANA)", type: "text", hint: "e.g. Asia/Dhaka — used for the local-time display." },
  { name: "logo", label: "Logo", type: "image", hint: "Replaces the initials badge in the header." },
  { name: "logoAlt", label: "Logo alt text", type: "text" },
  { name: "favicon", label: "Favicon", type: "image", hint: "Square PNG, 64×64 or larger." },
  { name: "profileImage", label: "Profile image", type: "image" },
  { name: "profileImageAlt", label: "Profile image alt text", type: "text" },
  { name: "cvAcademic", label: "Academic CV (PDF)", type: "file" },
  { name: "cvProfessional", label: "Professional résumé (PDF)", type: "file" },
  { name: "showLogoText", label: "Show the name next to the logo in the header", type: "boolean", span: 2 },
];

// ─── Theme ──────────────────────────────────────────────────────────────────
export interface ThemeSettings {
  accentLight: string;
  accentDark: string;
  secondaryLight: string;
  secondaryDark: string;
  fontSans: string;
  fontMono: string;
  defaultMode: "dark" | "light" | "system";
}

export const themeDefaults: ThemeSettings = {
  accentLight: "#059669",
  accentDark: "#34d399",
  secondaryLight: "#0891b2",
  secondaryDark: "#22d3ee",
  fontSans: "jakarta",
  fontMono: "jetbrains",
  defaultMode: "dark",
};

const themeFields: Field[] = [
  { name: "accentLight", placeholder: "#059669", label: "Primary colour — light mode", type: "color", required: true },
  { name: "accentDark", placeholder: "#34d399", label: "Primary colour — dark mode", type: "color", required: true },
  { name: "secondaryLight", placeholder: "#0891b2", label: "Secondary colour — light mode", type: "color", required: true, hint: "Second stop of the headline hover gradient." },
  { name: "secondaryDark", placeholder: "#22d3ee", label: "Secondary colour — dark mode", type: "color", required: true },
  { name: "fontSans", label: "Body & heading font", type: "select", required: true, options: fontSans },
  { name: "fontMono", label: "Monospace font (labels, tags)", type: "select", required: true, options: fontMono },
  {
    name: "defaultMode",
    label: "Default theme",
    type: "select",
    required: true,
    span: 2,
    options: [
      { value: "dark", label: "Dark" },
      { value: "light", label: "Light" },
      { value: "system", label: "Follow the visitor's system" },
    ],
  },
];

// ─── Header ─────────────────────────────────────────────────────────────────
export interface HeaderSettings {
  showCta: boolean;
  ctaLabel: string;
  ctaUrl: string;
  showThemeToggle: boolean;
  showSectionMenu: boolean;
}
export const headerDefaults: HeaderSettings = { showCta: true, ctaLabel: "Let's talk", ctaUrl: "/contact", showThemeToggle: true, showSectionMenu: true };
const headerFields: Field[] = [
  { name: "showCta", label: "Show the call-to-action button", type: "boolean", span: 2 },
  { name: "ctaLabel", label: "Button label", type: "text" },
  { name: "ctaUrl", label: "Button link", type: "url" },
  { name: "showThemeToggle", label: "Show the light/dark toggle", type: "boolean", span: 2 },
  { name: "showSectionMenu", label: "Show the “on this page” menu under the header", type: "boolean", span: 2, hint: "A second menu listing the sections of the page being read. It appears only on pages with at least two sections." },
];

// ─── Footer ─────────────────────────────────────────────────────────────────
export interface FooterColumn {
  type: "about" | "nav" | "social" | "contact" | "links";
  title: string;
  visible: boolean;
  links: { label: string; url: string }[];
}
export interface FooterSettings {
  description: string;
  copyright: string;
  columns: FooterColumn[];
}
export const footerDefaults: FooterSettings = {
  description: site.headline,
  copyright: "© {year} · Built with Next.js, Prisma & Framer Motion",
  columns: [
    { type: "about", title: "", visible: true, links: [] },
    { type: "nav", title: "Navigate", visible: true, links: [] },
    { type: "social", title: "Elsewhere", visible: true, links: [] },
  ],
};
const footerFields: Field[] = [
  { name: "description", label: "Footer description", type: "textarea", span: 2, rows: 2 },
  { name: "copyright", label: "Copyright text", type: "text", span: 2, hint: "{year} is replaced by the current year." },
  {
    name: "columns",
    label: "Footer columns (drag order with the arrows)",
    type: "list",
    itemLabel: "column",
    titleField: "title",
    max: 6,
    span: 2,
    fields: [
      {
        name: "type",
        label: "Content",
        type: "select",
        required: true,
        options: [
          { value: "about", label: "About (name, description, copyright)" },
          { value: "nav", label: "Navigation links (from Navigation → Footer)" },
          { value: "social", label: "Social links" },
          { value: "contact", label: "Contact information" },
          { value: "links", label: "Custom links" },
        ],
      },
      { name: "title", label: "Column title", type: "text" },
      { name: "visible", label: "Visible", type: "boolean" },
      {
        name: "links",
        label: "Custom links (used when content is “Custom links”)",
        type: "list",
        itemLabel: "link",
        titleField: "label",
        span: 2,
        fields: [
          { name: "label", label: "Label", type: "text", required: true },
          { name: "url", label: "URL", type: "url", required: true },
        ],
      },
    ],
  },
];

// ─── Banner ─────────────────────────────────────────────────────────────────
export interface BannerSettings {
  enabled: boolean;
  text: string;
  linkLabel: string;
  linkUrl: string;
  tone: "accent" | "neutral" | "warning";
  dismissible: boolean;
}
export const bannerDefaults: BannerSettings = { enabled: false, text: "", linkLabel: "", linkUrl: "", tone: "accent", dismissible: true };
const bannerFields: Field[] = [
  { name: "enabled", label: "Show the announcement banner", type: "boolean", span: 2 },
  { name: "text", label: "Message", type: "text", span: 2, max: 240 },
  { name: "linkLabel", label: "Link label", type: "text" },
  { name: "linkUrl", label: "Link URL", type: "url" },
  {
    name: "tone",
    label: "Style",
    type: "select",
    required: true,
    options: [
      { value: "accent", label: "Accent colour" },
      { value: "neutral", label: "Neutral" },
      { value: "warning", label: "Warning" },
    ],
  },
  { name: "dismissible", label: "Visitors can dismiss it", type: "boolean" },
];

// ─── Contact ────────────────────────────────────────────────────────────────
export interface ContactSettings {
  formEnabled: boolean;
  disabledMessage: string;
  showFreelanceTab: boolean;
  showAcademicTab: boolean;
  freelanceLabel: string;
  academicLabel: string;
  projectTypes: string[];
  budgets: string[];
  timelines: string[];
  successTitle: string;
  successMessage: string;
  helpText: string;
  showEmail: boolean;
  showPhone: boolean;
  showLocation: boolean;
  showLocalTime: boolean;
  showMap: boolean;
  mapAddress: string;
  mapUrl: string;
  mapLabel: string;
  availabilityStatus: "available" | "busy" | "unavailable" | "none";
  availabilityNote: string;
  showSocials: boolean;
  details: { label: string; value: string; url: string; visible: boolean }[];
}
export const contactDefaults: ContactSettings = {
  formEnabled: true,
  disabledMessage: "The contact form is temporarily unavailable. Please email me directly.",
  showFreelanceTab: true,
  showAcademicTab: true,
  freelanceLabel: "Hire me",
  academicLabel: "Academic / Scholarship",
  projectTypes: [...projectTypes],
  budgets: [...budgetRanges],
  timelines: [...timelines],
  successTitle: "Message received.",
  successMessage: "Thanks for reaching out — I'll reply to your email within 24–48 hours.",
  helpText: "Usually replies within 24–48 hours.",
  showEmail: true,
  showPhone: true,
  showLocation: true,
  showLocalTime: true,
  showMap: true,
  mapAddress: "",
  mapUrl: "",
  mapLabel: "Open in Google Maps",
  availabilityStatus: "none",
  availabilityNote: "",
  showSocials: true,
  details: [],
};
const contactFields: Field[] = [
  { name: "formEnabled", label: "Contact form is enabled", type: "boolean", span: 2 },
  { name: "disabledMessage", label: "Message shown when the form is off", type: "text", span: 2 },
  { name: "showFreelanceTab", label: "Show the “Hire me” tab", type: "boolean" },
  { name: "showAcademicTab", label: "Show the “Academic” tab", type: "boolean" },
  { name: "freelanceLabel", label: "Hire-me tab label", type: "text" },
  { name: "academicLabel", label: "Academic tab label", type: "text" },
  { name: "projectTypes", label: "Project types (one per line)", type: "stringlist", span: 2, rows: 6 },
  { name: "budgets", label: "Budget ranges (one per line)", type: "stringlist", rows: 6 },
  { name: "timelines", label: "Timelines (one per line)", type: "stringlist", rows: 6 },
  { name: "helpText", label: "Help text under the form", type: "text", span: 2 },
  { name: "successTitle", label: "Success title", type: "text" },
  { name: "successMessage", label: "Success message", type: "text" },
  { name: "showEmail", label: "Show email card", type: "boolean" },
  { name: "showPhone", label: "Show phone number", type: "boolean" },
  { name: "showLocation", label: "Show location", type: "boolean" },
  { name: "showLocalTime", label: "Show local time", type: "boolean" },
  { name: "showSocials", label: "Show social links", type: "boolean" },
  { name: "showMap", label: "Show a Google map on the contact page", type: "boolean", span: 2 },
  { name: "mapAddress", label: "Place shown on the map", type: "text", span: 2, hint: "An address or place name, e.g. “Dhaka, Bangladesh”. Empty = the location from General settings. You can also paste Google Maps → Share → Embed a map (the iframe code or its link) for an exact pin." },
  { name: "mapUrl", label: "“Open in Google Maps” link", type: "url", span: 2, hint: "Optional. A Google Maps share link. Empty = a search for the place above." },
  { name: "mapLabel", label: "Link label under the map", type: "text", span: 2 },
  {
    name: "availabilityStatus",
    label: "Availability indicator",
    type: "select",
    required: true,
    options: [
      { value: "none", label: "Hidden" },
      { value: "available", label: "Available for work" },
      { value: "busy", label: "Limited availability" },
      { value: "unavailable", label: "Not available" },
    ],
  },
  { name: "availabilityNote", label: "Availability note", type: "text" },
  {
    name: "details",
    label: "Additional contact details",
    type: "list",
    itemLabel: "detail",
    titleField: "label",
    span: 2,
    fields: [
      { name: "label", label: "Label", type: "text", required: true },
      { name: "value", label: "Value", type: "text", required: true },
      { name: "url", label: "Link (optional)", type: "url" },
      { name: "visible", label: "Visible", type: "boolean" },
    ],
  },
];

// ─── Blog ───────────────────────────────────────────────────────────────────
export interface BlogSettings {
  allLabel: string;
  categories: { value: string; label: string }[];
}
export const blogDefaults: BlogSettings = {
  allLabel: "All",
  categories: postCategories.filter((c) => c.value !== "ALL").map((c) => ({ value: c.value, label: c.label })),
};
const blogFields: Field[] = [
  { name: "allLabel", label: "Label of the “all” filter", type: "text", required: true },
  {
    name: "categories",
    label: "Post categories",
    type: "list",
    itemLabel: "category",
    titleField: "label",
    span: 2,
    max: 20,
    fields: [
      { name: "value", label: "Key (used in the database)", type: "slug", anyCase: true, required: true, hint: "e.g. security-notes. Changing it later orphans existing posts." },
      { name: "label", label: "Label", type: "text", required: true },
    ],
  },
];

// ─── SEO defaults ───────────────────────────────────────────────────────────
export interface SeoSettings {
  siteTitle: string;
  titleTemplate: string;
  description: string;
  keywords: string;
  ogImage: string;
  ogImageAlt: string;
  twitterHandle: string;
  allowIndexing: boolean;
  extraDisallow: string[];
}
export const seoDefaults: SeoSettings = {
  siteTitle: `${site.name} — ${site.headline}`,
  titleTemplate: `%s · ${site.shortName}`,
  description: site.tagline,
  keywords: "cyber security, threat intelligence, vulnerability assessment, WordPress security, portfolio, Bangladesh",
  ogImage: "",
  ogImageAlt: "",
  twitterHandle: "",
  allowIndexing: true,
  extraDisallow: [],
};
const seoFields: Field[] = [
  { name: "siteTitle", label: "Default page title", type: "text", required: true, span: 2 },
  { name: "titleTemplate", label: "Title template", type: "text", span: 2, hint: "%s is replaced by each page's title." },
  { name: "description", label: "Default meta description", type: "textarea", span: 2, rows: 3 },
  { name: "keywords", label: "Default keywords (comma separated)", type: "text", span: 2 },
  { name: "ogImage", label: "Default social sharing image", type: "image", hint: "1200×630 recommended." },
  { name: "ogImageAlt", label: "Sharing image alt text", type: "text" },
  { name: "twitterHandle", label: "X / Twitter handle", type: "text", hint: "e.g. @yeaminsakib" },
  { name: "allowIndexing", label: "Allow search engines to index the site", type: "boolean", span: 2 },
  { name: "extraDisallow", label: "Extra paths hidden from crawlers in robots.txt (one per line)", type: "stringlist", span: 2, rows: 3 },
];

export const settingGroups = {
  general: { label: "General", description: "Name, contact basics, logo, favicon, profile image and CV files.", fields: generalFields, defaults: generalDefaults },
  theme: { label: "Theme & typography", description: "Colours, fonts and the default light/dark mode.", fields: themeFields, defaults: themeDefaults },
  header: { label: "Header", description: "The call-to-action button and theme toggle. Menu items live under Navigation.", fields: headerFields, defaults: headerDefaults },
  footer: { label: "Footer", description: "Footer text and columns.", fields: footerFields, defaults: footerDefaults },
  banner: { label: "Announcement banner", description: "A message shown across the top of every page.", fields: bannerFields, defaults: bannerDefaults },
  contact: { label: "Contact page", description: "Contact form options, details, map and availability.", fields: contactFields, defaults: contactDefaults },
  blog: { label: "Blog", description: "Post categories and filter labels.", fields: blogFields, defaults: blogDefaults },
  seo: { label: "SEO defaults", description: "Default title, description, keywords and sharing image.", fields: seoFields, defaults: seoDefaults },
} as const;

export type SettingGroup = keyof typeof settingGroups;
export const settingGroupKeys = Object.keys(settingGroups) as SettingGroup[];

export type SettingsMap = {
  general: GeneralSettings;
  theme: ThemeSettings;
  header: HeaderSettings;
  footer: FooterSettings;
  banner: BannerSettings;
  contact: ContactSettings;
  blog: BlogSettings;
  seo: SeoSettings;
};

export function isSettingGroup(v: string): v is SettingGroup {
  return v in settingGroups;
}
