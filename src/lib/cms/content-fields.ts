/** Field lists for blog posts and projects (edited with the same generic form as everything else). */
import type { Field, Option } from "@/lib/cms/fields";

const seo: Field[] = [
  { name: "seoTitle", label: "SEO title", type: "text", max: 120, span: 2, hint: "Defaults to the title. 50–60 characters is ideal." },
  { name: "seoDescription", label: "Meta description", type: "textarea", rows: 3, max: 320, span: 2, hint: "Defaults to the excerpt/summary. 120–160 characters is ideal." },
  { name: "ogImage", label: "Social share image", type: "image", hint: "Defaults to the cover image." },
  { name: "canonical", label: "Canonical URL", type: "url" },
  { name: "noindex", label: "Hide from search engines and the sitemap", type: "boolean" },
];

export const postDetailFields = (categories: Option[]): Field[] => [
  { name: "title", label: "Title", type: "text", required: true, max: 200, span: 2 },
  { name: "slug", label: "URL slug", type: "slug", required: true, hint: "Appears as /blog/your-slug" },
  { name: "category", label: "Category", type: "select", required: true, options: categories, hint: "Categories are managed in Settings → Blog." },
  { name: "excerpt", label: "Excerpt", type: "textarea", rows: 2, required: true, max: 400, span: 2 },
  { name: "tags", label: "Tags (comma separated)", type: "tags", max: 300 },
  { name: "publishedAt", label: "Publication date", type: "date", hint: "Shown on the post and used for ordering." },
  { name: "coverImage", label: "Cover image", type: "image" },
  { name: "coverAlt", label: "Cover image alt text", type: "text", max: 300 },
];

export const postContentFields: Field[] = [{ name: "content", label: "Content", type: "markdown", required: true, span: 2 }];
export const postSeoFields: Field[] = seo;

export const projectStatusOptions = ["Completed", "In progress", "Ongoing", "Planned", "Archived"];

export const projectDetailFields: Field[] = [
  { name: "title", label: "Title", type: "text", required: true, max: 200, span: 2 },
  { name: "slug", label: "URL slug", type: "slug", required: true, hint: "Appears as /projects/your-slug" },
  {
    name: "track",
    label: "Where it appears",
    type: "select",
    required: true,
    options: [
      { value: "PROFESSIONAL", label: "Professional (freelance / work)" },
      { value: "ACADEMIC", label: "Academic (research / coursework)" },
    ],
  },
  { name: "summary", label: "Summary", type: "textarea", rows: 2, required: true, max: 500, span: 2 },
  { name: "status", label: "Status", type: "text", max: 40, suggestions: projectStatusOptions, hint: "Shown as a badge on the project card." },
  { name: "category", label: "Category", type: "text", max: 60, hint: "e.g. Security, Web app, Research." },
  { name: "techStack", label: "Tech stack (comma separated)", type: "tags", max: 400, span: 2, hint: "Also used for the filter tabs." },
  { name: "liveUrl", label: "Live URL", type: "url" },
  { name: "repoUrl", label: "Repository URL", type: "url" },
  { name: "paperUrl", label: "Paper / PDF / DOI URL", type: "url", span: 2 },
  { name: "coverImage", label: "Cover image", type: "image" },
  { name: "coverAlt", label: "Cover image alt text", type: "text", max: 300 },
  {
    name: "gallery",
    label: "Gallery",
    type: "list",
    itemLabel: "image",
    max: 24,
    span: 2,
    fields: [
      { name: "src", label: "Image", type: "image", required: true },
    ],
  },
];

export const projectContentFields: Field[] = [{ name: "content", label: "Case study (Problem → Solution → Outcome)", type: "markdown", required: true, span: 2 }];

export const projectDisplayFields: Field[] = [
  { name: "featured", label: "Featured on the home page", type: "boolean" },
  { name: "visible", label: "Visible on the website", type: "boolean" },
];
export const projectSeoFields: Field[] = seo;
