/**
 * Section registry: every kind of block that can be placed on a page.
 * Each entry names its component (see components/sections), the admin form fields for its
 * content and the defaults used when a new section is added.
 */
import type { Field, Values } from "@/lib/cms/fields";
import { researchInterests, site, thesis } from "@/lib/site";

export type DataKey =
  | "stats"
  | "skills"
  | "services"
  | "experience"
  | "education"
  | "certifications"
  | "achievements"
  | "testimonials"
  | "projects"
  | "posts";

export interface SectionDef {
  type: string;
  label: string;
  description: string;
  icon: string;
  uses: { eyebrow?: boolean; title?: boolean; description?: boolean };
  labels?: { eyebrow?: string; title?: string; description?: string };
  fields: Field[];
  defaults: { eyebrow?: string; title?: string; description?: string; anchor?: string; config: Values };
  needs: DataKey[];
}

const cvHint = "Tip: use {cvAcademic} or {cvProfessional} to link the CV files from General settings.";

const buttonFields: Field[] = [
  { name: "label", label: "Label", type: "text", required: true },
  { name: "url", label: "Link", type: "url", required: true, hint: cvHint },
  {
    name: "style",
    label: "Style",
    type: "select",
    required: true,
    options: [
      { value: "primary", label: "Filled" },
      { value: "secondary", label: "Outlined" },
    ],
  },
  {
    name: "icon",
    label: "Icon",
    type: "select",
    options: [
      { value: "ArrowRight", label: "Arrow" },
      { value: "Download", label: "Download" },
      { value: "Mail", label: "Mail" },
      { value: "GraduationCap", label: "Graduation cap" },
    ],
  },
  { name: "download", label: "Downloads a file", type: "boolean" },
];

const buttons = (label = "Buttons"): Field => ({ name: "buttons", label, type: "list", itemLabel: "button", titleField: "label", max: 4, span: 2, fields: buttonFields });

const show = (name: string, label: string): Field => ({ name, label, type: "boolean" });

export const sectionDefs: Record<string, SectionDef> = {
  hero: {
    type: "hero",
    label: "Hero",
    description: "Large headline with intro text, buttons and an optional profile or background image.",
    icon: "Rocket",
    uses: {},
    fields: [
      {
        name: "lines",
        label: "Headline lines",
        type: "list",
        itemLabel: "line",
        titleField: "text",
        max: 4,
        span: 2,
        fields: [
          { name: "text", label: "Text", type: "text", required: true },
          {
            name: "style",
            label: "Style",
            type: "select",
            required: true,
            options: [
              { value: "default", label: "Normal" },
              { value: "muted", label: "Muted" },
              { value: "accent", label: "Accent colour" },
            ],
          },
        ],
      },
      { name: "description", label: "Intro text", type: "textarea", rows: 4, span: 2, hint: "Use **bold** for emphasis." },
      { name: "tags", label: "Role lines (one per line)", type: "stringlist", span: 2, rows: 3, hint: "The small list on the right, e.g. “Scholar · M.Sc. Cyber Security”." },
      { name: "primaryLabel", label: "Primary button label", type: "text" },
      { name: "primaryUrl", label: "Primary button link", type: "url" },
      { name: "secondaryLabel", label: "Secondary button label", type: "text" },
      { name: "secondaryUrl", label: "Secondary button link", type: "url" },
      { name: "secondaryIcon", label: "Secondary button icon", type: "icon" },
      show("showAvailability", "Show the availability badge"),
      show("showEmail", "Show the copy-email button"),
      { name: "profileImage", label: "Profile image", type: "image", hint: "Shown beside the headline on large screens." },
      { name: "profileImageAlt", label: "Profile image alt text", type: "text" },
      { name: "backgroundImage", label: "Background image", type: "image", hint: "Shown faintly behind the hero." },
    ],
    defaults: {
      anchor: "",
      config: {
        lines: [
          { text: "Research-driven", style: "default" },
          { text: "cyber security &", style: "muted" },
          { text: "web engineering.", style: "accent" },
        ],
        description: `I'm **${site.name}** — ${site.tagline}`,
        tags: ["Scholar · M.Sc. Cyber Security", "Engineer · IT & Web Security", "Freelancer · WordPress & Full-Stack"],
        primaryLabel: "Start a project",
        primaryUrl: "/contact?type=freelance",
        secondaryLabel: "Academic profile",
        secondaryUrl: "/academic",
        secondaryIcon: "GraduationCap",
        showAvailability: true,
        showEmail: true,
        profileImage: "",
        profileImageAlt: "",
        backgroundImage: "",
      },
    },
    needs: [],
  },

  "page-header": {
    type: "page-header",
    label: "Page header",
    description: "Page title with eyebrow, description and buttons.",
    icon: "LayoutTemplate",
    uses: { eyebrow: true, title: true, description: true },
    fields: [buttons()],
    defaults: { eyebrow: "Eyebrow", title: "Page title", description: "", config: { buttons: [] } },
    needs: [],
  },

  "path-cards": {
    type: "path-cards",
    label: "Path cards",
    description: "Large clickable cards that send visitors to other pages.",
    icon: "Layers",
    uses: {},
    fields: [
      {
        name: "cards",
        label: "Cards",
        type: "list",
        itemLabel: "card",
        titleField: "title",
        max: 4,
        span: 2,
        fields: [
          { name: "href", label: "Link", type: "url", required: true },
          { name: "icon", label: "Icon", type: "icon" },
          { name: "eyebrow", label: "Small label", type: "text" },
          { name: "title", label: "Title", type: "text", required: true },
          { name: "body", label: "Text", type: "textarea", rows: 3, span: 2 },
          { name: "points", label: "Tags (one per line)", type: "stringlist", span: 2, rows: 3 },
        ],
      },
    ],
    defaults: {
      anchor: "paths",
      config: {
        cards: [
          {
            href: "/academic",
            icon: "GraduationCap",
            eyebrow: "For committees & professors",
            title: "Academic & Scholarship Profile",
            body: "Education, thesis, ongoing M.Sc. research in threat intelligence, certifications and a downloadable academic CV.",
            points: ["B.Sc. CSE · CGPA 3.4", "Deep learning thesis", "M.Sc. Cyber Security"],
          },
          {
            href: "/professional",
            icon: "Briefcase",
            eyebrow: "For clients & recruiters",
            title: "Freelance & Professional Work",
            body: "Services, case studies with problem → solution breakdowns, work experience and a fast way to start a project.",
            points: ["WordPress security", "Vulnerability assessment", "Full-stack apps"],
          },
        ],
      },
    },
    needs: [],
  },

  highlights: {
    type: "highlights",
    label: "Highlights (bento)",
    description: "Intro card, stats, toolbox marquee, featured projects and latest posts in one grid.",
    icon: "Star",
    uses: { eyebrow: true, title: true, description: true },
    fields: [
      show("showIntro", "Show the intro card"),
      { name: "introLabel", label: "Intro card label", type: "text" },
      { name: "introText", label: "Intro text", type: "textarea", rows: 3, span: 2, hint: "Use ==text== to colour words with the accent." },
      show("showLocation", "Show location line"),
      { name: "locationNote", label: "Text after the location", type: "text", hint: "e.g. GMT+6" },
      show("showStats", "Show statistics (Content → Statistics)"),
      show("showToolbox", "Show the toolbox marquee (skills marked “featured”)"),
      { name: "toolboxLabel", label: "Toolbox label", type: "text" },
      show("showProjects", "Show featured projects"),
      { name: "projectsLabel", label: "Projects label", type: "text" },
      { name: "projectsLimit", label: "Projects shown", type: "number", min: 1, max: 12 },
      show("showPosts", "Show latest posts"),
      { name: "postsLabel", label: "Posts label", type: "text" },
      { name: "postsLimit", label: "Posts shown", type: "number", min: 1, max: 12 },
    ],
    defaults: {
      eyebrow: "Highlights",
      title: "Security mindset, engineering hands.",
      description: "A snapshot of where I study, what I work with and what I've shipped recently.",
      config: {
        showIntro: true,
        introLabel: "Now",
        introText: "Studying for an ==M.Sc. in Cyber Security== at BUP while keeping a 24/7 broadcast network running at Independent Television.",
        showLocation: true,
        locationNote: "GMT+6",
        showStats: true,
        showToolbox: true,
        toolboxLabel: "Toolbox",
        showProjects: true,
        projectsLabel: "Featured work",
        projectsLimit: 4,
        showPosts: true,
        postsLabel: "Writing",
        postsLimit: 3,
      },
    },
    needs: ["stats", "skills", "projects", "posts"],
  },

  stats: {
    type: "stats",
    label: "Statistics",
    description: "Counters such as years of experience or projects delivered (Content → Statistics).",
    icon: "Gauge",
    uses: { eyebrow: true, title: true, description: true },
    fields: [],
    defaults: { eyebrow: "Numbers", title: "At a glance", config: {} },
    needs: ["stats"],
  },

  services: {
    type: "services",
    label: "Services",
    description: "Cards for the services you offer (Content → Services).",
    icon: "ShieldCheck",
    uses: { eyebrow: true, title: true, description: true },
    fields: [show("onlyFeatured", "Show only featured services")],
    defaults: { anchor: "services", eyebrow: "Services", title: "What you can hire me for", config: { onlyFeatured: false } },
    needs: ["services"],
  },

  experience: {
    type: "experience",
    label: "Work experience",
    description: "Timeline of jobs (Content → Experience).",
    icon: "Briefcase",
    uses: { eyebrow: true, title: true, description: true },
    fields: [{ name: "limit", label: "Show at most (empty = all)", type: "number", min: 1, max: 50 }],
    defaults: {
      anchor: "experience",
      eyebrow: "Experience",
      title: "Where I've been working",
      description: "Hands-on infrastructure work in a live broadcast environment, plus independent client projects.",
      config: { limit: null },
    },
    needs: ["experience"],
  },

  education: {
    type: "education",
    label: "Education",
    description: "Academic record (Content → Education).",
    icon: "GraduationCap",
    uses: { eyebrow: true, title: true, description: true },
    fields: [],
    defaults: { anchor: "education", eyebrow: "Education", title: "Academic record", config: {} },
    needs: ["education"],
  },

  projects: {
    type: "projects",
    label: "Projects",
    description: "Filterable project grid (Projects).",
    icon: "FolderGit2",
    uses: { eyebrow: true, title: true, description: true },
    fields: [
      {
        name: "source",
        label: "Which projects",
        type: "select",
        required: true,
        options: [
          { value: "ALL", label: "All projects" },
          { value: "PROFESSIONAL", label: "Professional only" },
          { value: "ACADEMIC", label: "Academic only" },
          { value: "FEATURED", label: "Featured only" },
        ],
      },
      { name: "limit", label: "Show at most (empty = all)", type: "number", min: 1, max: 100 },
      { name: "filterId", label: "Filter id (unique per page)", type: "slug" },
      { name: "tagsLabel", label: "Tag list heading (optional)", type: "text" },
      { name: "tags", label: "Tag list (one per line, optional)", type: "stringlist", span: 2, rows: 4 },
    ],
    defaults: {
      anchor: "projects",
      eyebrow: "Projects",
      title: "Selected projects",
      config: { source: "ALL", limit: null, filterId: "projects", tagsLabel: "", tags: [] },
    },
    needs: ["projects"],
  },

  skills: {
    type: "skills",
    label: "Skills",
    description: "Skills grouped by category (Content → Skills).",
    icon: "Wrench",
    uses: { eyebrow: true, title: true, description: true },
    fields: [show("showLevels", "Show proficiency bars when a level is set")],
    defaults: { anchor: "skills", eyebrow: "Stack", title: "Tools I work with", config: { showLevels: true } },
    needs: ["skills"],
  },

  certifications: {
    type: "certifications",
    label: "Certifications",
    description: "Certifications, badges and training. Add them under Content → Certifications.",
    icon: "Award",
    uses: { eyebrow: true, title: true },
    fields: [
      {
        name: "layout",
        label: "Layout",
        type: "select",
        required: true,
        options: [
          { value: "list", label: "Simple list" },
          { value: "cards", label: "Badge cards with pictures" },
        ],
      },
      {
        name: "order",
        label: "Order",
        type: "select",
        required: true,
        options: [
          { value: "manual", label: "Same order as in Content → Certifications" },
          { value: "newest", label: "Newest first" },
        ],
      },
      show("showLanguages", "Show the languages card"),
      { name: "languagesTitle", label: "Languages card title", type: "text" },
      {
        name: "languages",
        label: "Languages",
        type: "list",
        itemLabel: "language",
        titleField: "name",
        span: 2,
        fields: [
          { name: "name", label: "Language", type: "text", required: true },
          { name: "level", label: "Level", type: "text" },
        ],
      },
      { name: "note", label: "Note under the card", type: "text", span: 2 },
    ],
    defaults: {
      anchor: "credentials",
      eyebrow: "Recognition",
      title: "Certifications, training & activities",
      config: {
        layout: "list",
        order: "manual",
        showLanguages: true,
        languagesTitle: "Languages",
        languages: [
          { name: "Bangla", level: "Native" },
          { name: "English", level: "Fluent" },
        ],
        note: "Academic references available on request.",
      },
    },
    needs: ["certifications"],
  },

  achievements: {
    type: "achievements",
    label: "Achievements",
    description: "Awards and milestones (Content → Achievements).",
    icon: "Trophy",
    uses: { eyebrow: true, title: true, description: true },
    fields: [],
    defaults: { anchor: "achievements", eyebrow: "Achievements", title: "Milestones & recognition", config: {} },
    needs: ["achievements"],
  },

  testimonials: {
    type: "testimonials",
    label: "Testimonials",
    description: "Quotes from clients and colleagues (Content → Testimonials).",
    icon: "Users",
    uses: { eyebrow: true, title: true, description: true },
    fields: [],
    defaults: { anchor: "testimonials", eyebrow: "Testimonials", title: "Kind words", config: {} },
    needs: ["testimonials"],
  },

  research: {
    type: "research",
    label: "Research & thesis",
    description: "Research interests and a thesis card with citation buttons.",
    icon: "BookOpen",
    uses: { eyebrow: true, title: true, description: true },
    fields: [
      { name: "interests", label: "Research interests (one per line)", type: "stringlist", span: 2, rows: 6 },
      {
        name: "thesis",
        label: "Thesis",
        type: "object",
        fields: [
          { name: "title", label: "Title", type: "text", span: 2 },
          { name: "type", label: "Type", type: "text" },
          { name: "year", label: "Year", type: "text", max: 10 },
          { name: "institution", label: "Institution", type: "text", span: 2 },
          { name: "abstract", label: "Abstract", type: "textarea", rows: 6, span: 2, max: 5000 },
          { name: "keywords", label: "Keywords (one per line)", type: "stringlist", span: 2, rows: 4 },
          { name: "repoUrl", label: "Source code URL", type: "url", span: 2 },
          { name: "bibtex", label: "BibTeX citation", type: "textarea", rows: 6, span: 2 },
          { name: "apa", label: "APA citation", type: "textarea", rows: 3, span: 2 },
        ],
      },
      { name: "note", label: "Note under the thesis", type: "text", span: 2 },
    ],
    defaults: {
      anchor: "research",
      eyebrow: "Research",
      title: "Interests & thesis",
      description: "My work sits where offensive security practice meets data-driven defence.",
      config: {
        interests: researchInterests,
        thesis: {
          title: thesis.title,
          type: thesis.type,
          year: String(thesis.year),
          institution: thesis.institution,
          abstract: thesis.abstract,
          keywords: thesis.keywords,
          repoUrl: thesis.repoUrl,
          bibtex: thesis.bibtex,
          apa: thesis.apa,
        },
        note: "No peer-reviewed publications yet — the M.Sc. project below is being prepared for write-up.",
      },
    },
    needs: [],
  },

  about: {
    type: "about",
    label: "About me",
    description: "Photo, biography, professional summary and career goals.",
    icon: "Users",
    uses: { eyebrow: true, title: true },
    fields: [
      { name: "image", label: "Photo", type: "image", hint: "Leave empty to use the profile image from General settings." },
      { name: "imageAlt", label: "Photo alt text", type: "text" },
      { name: "summary", label: "Professional summary", type: "textarea", rows: 3, span: 2 },
      { name: "bio", label: "Biography", type: "markdown", span: 2 },
      { name: "careerGoals", label: "Career goals", type: "markdown", span: 2 },
      { name: "facts", label: "Quick facts (one per line)", type: "stringlist", span: 2, rows: 4 },
      show("showCv", "Show CV download buttons"),
    ],
    defaults: {
      anchor: "about",
      eyebrow: "About",
      title: "A little about me",
      config: {
        image: "",
        imageAlt: "",
        summary: site.tagline,
        bio: "Write your biography here.",
        careerGoals: site.researchTarget,
        facts: [`Based in ${site.location}`, "M.Sc. Cyber Security candidate, BUP", "IT engineer, Independent Television"],
        showCv: true,
      },
    },
    needs: [],
  },

  "rich-text": {
    type: "rich-text",
    label: "Rich text",
    description: "A free-form block of formatted text with an optional image.",
    icon: "BookOpen",
    uses: { eyebrow: true, title: true, description: true },
    fields: [
      { name: "content", label: "Content", type: "markdown", span: 2 },
      { name: "image", label: "Image", type: "image" },
      { name: "imageAlt", label: "Image alt text", type: "text" },
      {
        name: "imagePosition",
        label: "Image position",
        type: "select",
        required: true,
        options: [
          { value: "right", label: "Right of the text" },
          { value: "left", label: "Left of the text" },
          { value: "top", label: "Above the text" },
        ],
      },
    ],
    defaults: { eyebrow: "Section", title: "New section", config: { content: "Write something here.", image: "", imageAlt: "", imagePosition: "right" } },
    needs: [],
  },

  cards: {
    type: "cards",
    label: "Content cards",
    description: "A grid of custom cards — add as many blocks as you need.",
    icon: "Layers",
    uses: { eyebrow: true, title: true, description: true },
    fields: [
      {
        name: "columns",
        label: "Columns",
        type: "select",
        required: true,
        options: [
          { value: "2", label: "2" },
          { value: "3", label: "3" },
          { value: "4", label: "4" },
        ],
      },
      {
        name: "cards",
        label: "Cards",
        type: "list",
        itemLabel: "card",
        titleField: "title",
        span: 2,
        max: 24,
        fields: [
          { name: "icon", label: "Icon", type: "icon" },
          { name: "image", label: "Image (optional)", type: "image" },
          { name: "title", label: "Title", type: "text", required: true },
          { name: "body", label: "Text", type: "textarea", rows: 3, span: 2 },
          { name: "linkLabel", label: "Link label", type: "text" },
          { name: "linkUrl", label: "Link URL", type: "url" },
        ],
      },
    ],
    defaults: { eyebrow: "Section", title: "New cards", config: { columns: "3", cards: [{ icon: "Star", image: "", title: "First card", body: "Describe it here.", linkLabel: "", linkUrl: "" }] } },
    needs: [],
  },

  cta: {
    type: "cta",
    label: "Call to action",
    description: "A highlighted banner with a headline and buttons.",
    icon: "Zap",
    uses: { title: true, description: true },
    labels: { title: "Headline" },
    fields: [
      {
        name: "variant",
        label: "Style",
        type: "select",
        required: true,
        options: [
          { value: "glass", label: "Centered glass card" },
          { value: "solid", label: "Solid banner with side buttons" },
        ],
      },
      show("showEmail", "Show the copy-email button"),
      buttons(),
    ],
    defaults: {
      title: "Have a project in mind?",
      description: "",
      config: {
        variant: "glass",
        showEmail: false,
        buttons: [{ label: "Get in touch", url: "/contact", style: "primary", icon: "", download: false }],
      },
    },
    needs: [],
  },

  "tag-list": {
    type: "tag-list",
    label: "Tag list",
    description: "A heading with a list of short tags, e.g. areas of study.",
    icon: "Search",
    uses: { eyebrow: true, title: true, description: true },
    fields: [{ name: "tags", label: "Tags (one per line)", type: "stringlist", span: 2, rows: 6 }],
    defaults: { eyebrow: "Topics", title: "Areas of interest", config: { tags: ["First tag", "Second tag"] } },
    needs: [],
  },

  "blog-latest": {
    type: "blog-latest",
    label: "Latest posts",
    description: "The most recent published blog posts.",
    icon: "BookOpen",
    uses: { eyebrow: true, title: true, description: true },
    fields: [{ name: "limit", label: "Posts shown", type: "number", min: 1, max: 12 }],
    defaults: { eyebrow: "Blog", title: "Latest writing", config: { limit: 3 } },
    needs: ["posts"],
  },

  "blog-index": {
    type: "blog-index",
    label: "Blog list",
    description: "All published posts with category filter and search.",
    icon: "BookOpen",
    uses: {},
    fields: [],
    defaults: { config: {} },
    needs: ["posts"],
  },

  "contact-form": {
    type: "contact-form",
    label: "Contact form & details",
    description: "The inquiry form with contact details. Configure it under Settings → Contact page.",
    icon: "Mail",
    uses: {},
    fields: [],
    defaults: { config: {} },
    needs: [],
  },
};

export const sectionTypeList = Object.values(sectionDefs);

/** Blocks that never get a link in the "on this page" menu. */
export const NO_MENU_TYPES = new Set(["hero", "page-header", "cta"]);

/** Stored in every section's config; edited in the section editor under "Page menu". */
export const menuFields: Field[] = [
  { name: "inMenu", label: "Show this section in the “on this page” menu", type: "boolean", span: 2 },
  { name: "menuLabel", label: "Menu label", type: "text", span: 2, hint: "Leave empty to use the small label above the title, or the title." },
];
export const menuDefaults: Values = { inMenu: true, menuLabel: "" };

export function getSectionDef(type: string): SectionDef | undefined {
  return sectionDefs[type];
}
