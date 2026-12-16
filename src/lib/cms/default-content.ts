/**
 * The pages and sections the site shipped with, expressed as CMS data.
 * Used by the seed script, and as a render fallback if the database cannot be read.
 */
import { sectionDefs } from "@/lib/cms/sections";
import type { Values } from "@/lib/cms/fields";
import { site } from "@/lib/site";

export const SYSTEM_PAGES = [
  { key: "home", path: "/", title: "Home", seoTitle: "", seoDescription: "" },
  { key: "about", path: "/about", title: "About", seoTitle: "About", seoDescription: site.tagline },
  {
    key: "professional",
    path: "/professional",
    title: "Professional",
    seoTitle: "Professional & Freelance",
    seoDescription: "WordPress security hardening, vulnerability assessment, WordPress websites, full-stack apps and Python automation.",
  },
  {
    key: "academic",
    path: "/academic",
    title: "Academic",
    seoTitle: "Academic & Scholarship Profile",
    seoDescription:
      "Education, thesis, research interests and certifications of Md. Yeamin Islam Sakib — M.Sc. Cyber Security candidate at Bangladesh University of Professionals.",
  },
  { key: "blog", path: "/blog", title: "Blog", seoTitle: "Blog", seoDescription: "Notes on web security, threat intelligence research and freelance engineering." },
  { key: "contact", path: "/contact", title: "Contact", seoTitle: "Contact", seoDescription: "Hire me for a freelance project or get in touch about research and scholarships." },
] as const;

export const RESERVED_SLUGS = [
  "admin", "api", "blog", "contact", "academic", "professional", "about", "projects", "media", "cv", "sitemap", "robots", "login", "_next", "home", "favicon",
];

export function pagePath(page: { key: string; kind?: string; slug?: string }) {
  const system = SYSTEM_PAGES.find((p) => p.key === page.key);
  if (system) return system.path;
  return `/${page.slug || page.key}`;
}

export type SectionSeed = {
  type: string;
  anchor?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  config?: Values;
  visible?: boolean;
};

/** Builds a section from the registry defaults, overridden by `over`. */
export function sec(type: string, over: Partial<SectionSeed> = {}): Required<Omit<SectionSeed, "visible">> & { visible: boolean } {
  const def = sectionDefs[type];
  const d = def.defaults;
  return {
    type,
    anchor: over.anchor ?? d.anchor ?? "",
    eyebrow: over.eyebrow ?? d.eyebrow ?? "",
    title: over.title ?? d.title ?? "",
    description: over.description ?? d.description ?? "",
    config: { ...d.config, ...(over.config ?? {}) },
    visible: over.visible ?? true,
  };
}

export const DEFAULT_SECTIONS: Record<string, ReturnType<typeof sec>[]> = {
  home: [
    sec("hero"),
    sec("path-cards"),
    sec("highlights"),
    sec("cta", {
      title: "Have a site to secure, an app to build or a research idea to discuss?",
      description: "",
      config: {
        variant: "glass",
        showEmail: false,
        buttons: [
          { label: "Hire me", url: "/contact?type=freelance", style: "primary", icon: "", download: false },
          { label: "Research inquiry", url: "/contact?type=academic", style: "secondary", icon: "", download: false },
        ],
      },
    }),
  ],
  about: [
    sec("page-header", {
      eyebrow: "About",
      title: "About me",
      description: site.tagline,
      config: {
        buttons: [
          { label: "Get in touch", url: "/contact", style: "primary", icon: "ArrowRight", download: false },
          { label: "Resume PDF", url: "{cvProfessional}", style: "secondary", icon: "Download", download: true },
        ],
      },
    }),
    sec("about"),
    sec("skills"),
    sec("experience"),
    sec("education"),
    sec("achievements", { visible: false }),
    sec("certifications"),
    sec("testimonials", { visible: false }),
  ],
  professional: [
    sec("page-header", {
      eyebrow: "Professional · Freelance",
      title: "Secure websites and practical software, delivered properly.",
      description:
        "I help small businesses and teams lock down WordPress sites, find vulnerabilities before attackers do, and build the web apps and automations they need.",
      config: {
        buttons: [
          { label: "Start a project", url: "/contact?type=freelance", style: "primary", icon: "ArrowRight", download: false },
          { label: "Resume PDF", url: "{cvProfessional}", style: "secondary", icon: "Download", download: true },
        ],
      },
    }),
    sec("services"),
    sec("experience"),
    sec("projects", {
      eyebrow: "Case studies",
      title: "Selected projects",
      description: "Each case study walks through the problem, the solution and the stack.",
      config: { source: "PROFESSIONAL", limit: null, filterId: "professional", tagsLabel: "", tags: [] },
    }),
    sec("skills"),
    sec("cta", {
      title: "Let's secure and ship your next project.",
      description: "Tell me what you need — I usually reply within 24 hours (GMT+6).",
      config: {
        variant: "solid",
        showEmail: true,
        buttons: [
          { label: "Hire me", url: "/contact?type=freelance", style: "primary", icon: "ArrowRight", download: false },
          { label: "Resume", url: "{cvProfessional}", style: "secondary", icon: "Download", download: true },
        ],
      },
    }),
  ],
  academic: [
    sec("page-header", {
      eyebrow: "Academic · Scholarship",
      title: "Research in cyber security, grounded in hands-on practice.",
      description: `M.Sc. candidate in Cyber Security at Bangladesh University of Professionals with a B.Sc. in Computer Science & Engineering. Seeking: **${site.researchTarget}.**`,
      config: {
        buttons: [
          { label: "Download Academic CV", url: "{cvAcademic}", style: "primary", icon: "Download", download: true },
          { label: "Academic inquiry", url: "/contact?type=academic", style: "secondary", icon: "Mail", download: false },
        ],
      },
    }),
    sec("education"),
    sec("research"),
    sec("projects", {
      eyebrow: "Academic projects",
      title: "Research & coursework projects",
      description: "",
      config: {
        source: "ACADEMIC",
        limit: null,
        filterId: "academic",
        tagsLabel: "Areas of study",
        tags: [
          "Information Security Management (ISO 27001 / ISMS)",
          "Network Security",
          "Digital Forensics",
          "Malware Analysis",
          "Threat Intelligence & OSINT",
          "Web Application Security",
          "Deep Learning",
          "Computer Vision",
          "Computer Networks",
        ],
      },
    }),
    sec("certifications"),
  ],
  blog: [
    sec("page-header", {
      eyebrow: "Blog",
      title: "Field notes on security, research & building.",
      description: "Write-ups from client work, lab practice and my M.Sc. research.",
      config: { buttons: [] },
    }),
    sec("blog-index"),
  ],
  contact: [
    sec("page-header", {
      eyebrow: "Contact",
      title: "Let's build, secure or research something together.",
      description: "Pick the kind of conversation you want to have — the form adapts to it.",
      config: { buttons: [] },
    }),
    sec("contact-form"),
  ],
};
