import "server-only";
import { cache } from "react";
import type { Metadata } from "next";
import type { Achievement, Certification, Education, Experience, NavItem, Project, Section, Service, Skill, SocialLink, Stat, Testimonial } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { mergeDefaults } from "@/lib/cms/fields";
import { DEFAULT_SECTIONS } from "@/lib/cms/default-content";
import { settingGroups, type GeneralSettings, type SettingGroup, type SettingsMap } from "@/lib/cms/settings";
import type { DataKey } from "@/lib/cms/sections";
import { postListSelect, type PostListRow } from "@/lib/types";
import { site } from "@/lib/site";

/** Reads every settings document once per request, filling gaps from the defaults. */
export const getAllSettings = cache(async (): Promise<SettingsMap> => {
  let rows: { key: string; value: unknown }[] = [];
  try {
    rows = await prisma.setting.findMany();
  } catch (err) {
    console.error("[cms] settings read failed:", err);
  }
  const stored = new Map(rows.map((r) => [r.key, r.value]));
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(settingGroups)) {
    out[key] = mergeDefaults(settingGroups[key as SettingGroup].defaults, stored.get(key));
  }
  return out as unknown as SettingsMap;
});

export async function getSettings<G extends SettingGroup>(group: G): Promise<SettingsMap[G]> {
  return (await getAllSettings())[group];
}

export function siteUrl() {
  return site.url.replace(/\/$/, "");
}

/** Replaces {cvAcademic} / {cvProfessional} tokens in a link. */
export function resolveUrl(url: string, general: Pick<GeneralSettings, "cvAcademic" | "cvProfessional">) {
  return url.replace("{cvAcademic}", general.cvAcademic).replace("{cvProfessional}", general.cvProfessional);
}

// ─── pages & sections ───────────────────────────────────────────────────────

export const getPage = cache(async (key: string) => {
  try {
    return await prisma.page.findUnique({ where: { key } });
  } catch (err) {
    console.error("[cms] page read failed:", err);
    return null;
  }
});

export type SectionRow = Pick<Section, "id" | "type" | "anchor" | "eyebrow" | "title" | "description" | "visible"> & { config: Record<string, any> };

/** Visible sections of a page, in order. Falls back to the built-in layout only if the database cannot be read. */
export const getPageSections = cache(async (pageKey: string): Promise<SectionRow[]> => {
  try {
    const rows = await prisma.section.findMany({ where: { pageKey, visible: true }, orderBy: { sortOrder: "asc" } });
    return rows.map((r) => ({ ...r, config: (r.config ?? {}) as Record<string, any> }));
  } catch (err) {
    console.error("[cms] sections read failed:", err);
    return (DEFAULT_SECTIONS[pageKey] ?? []).map((s, i) => ({ id: `default-${pageKey}-${i}`, ...s, visible: true }));
  }
});

export interface SectionData {
  stats: Stat[];
  skills: Skill[];
  services: Service[];
  experience: Experience[];
  education: Education[];
  certifications: Certification[];
  achievements: Achievement[];
  testimonials: Testimonial[];
  projects: Project[];
  posts: PostListRow[];
}

const byOrder = { orderBy: [{ sortOrder: "asc" as const }, { createdAt: "asc" as const }] };
const shown = { where: { visible: true }, ...byOrder };

export async function loadSectionData(needs: Set<DataKey>): Promise<SectionData> {
  const q = async <T,>(key: DataKey, fn: () => Promise<T>, fallback: T): Promise<T> => {
    if (!needs.has(key)) return fallback;
    try {
      return await fn();
    } catch (err) {
      console.error(`[cms] ${key} read failed:`, err);
      return fallback;
    }
  };
  const [stats, skills, services, experience, education, certifications, achievements, testimonials, projects, posts] = await Promise.all([
    q("stats", () => prisma.stat.findMany(shown), []),
    q("skills", () => prisma.skill.findMany(shown), []),
    q("services", () => prisma.service.findMany(shown), []),
    q("experience", () => prisma.experience.findMany(shown), []),
    q("education", () => prisma.education.findMany(shown), []),
    q("certifications", () => prisma.certification.findMany(shown), []),
    q("achievements", () => prisma.achievement.findMany(shown), []),
    q("testimonials", () => prisma.testimonial.findMany(shown), []),
    q("projects", () => prisma.project.findMany({ where: { visible: true }, orderBy: [{ track: "desc" }, { sortOrder: "asc" }] }), []),
    q("posts", () => prisma.post.findMany({ where: { published: true }, orderBy: { createdAt: "desc" }, select: postListSelect }), []),
  ]);
  return { stats, skills, services, experience, education, certifications, achievements, testimonials, projects, posts };
}

// ─── navigation & social ────────────────────────────────────────────────────

export type NavNode = NavItem & { children: NavItem[] };

export const getNav = cache(async (location: "header" | "footer"): Promise<NavNode[]> => {
  try {
    const rows = await prisma.navItem.findMany({ where: { location, visible: true }, orderBy: { sortOrder: "asc" } });
    const top = rows.filter((r) => !r.parentId);
    return top.map((t) => ({ ...t, children: rows.filter((r) => r.parentId === t.id) }));
  } catch (err) {
    console.error("[cms] nav read failed:", err);
    return [];
  }
});

export const getSocials = cache(async (): Promise<SocialLink[]> => {
  try {
    return await prisma.socialLink.findMany({ where: { visible: true }, ...byOrder });
  } catch (err) {
    console.error("[cms] socials read failed:", err);
    return [];
  }
});

// ─── SEO ────────────────────────────────────────────────────────────────────

function parseRobots(value: string | null | undefined) {
  if (!value) return undefined;
  return { index: !value.includes("noindex"), follow: !value.includes("nofollow") };
}

/** Next.js metadata for a page, combining its own SEO fields with the site-wide defaults. */
export async function pageMetadata(key: string, fallback: { title?: string; description?: string } = {}): Promise<Metadata> {
  const [page, seo] = await Promise.all([getPage(key), getSettings("seo")]);
  const title = page?.seoTitle || fallback.title || undefined;
  const description = page?.seoDescription || fallback.description || seo.description;
  const ogImage = page?.ogImage || seo.ogImage;
  const ogTitle = page?.ogTitle || title || seo.siteTitle;
  return {
    title: title ?? { absolute: seo.siteTitle },
    description,
    keywords: page?.seoKeywords || seo.keywords || undefined,
    alternates: page?.canonical ? { canonical: page.canonical } : undefined,
    robots: seo.allowIndexing ? parseRobots(page?.robots) : { index: false, follow: false },
    openGraph: {
      title: ogTitle,
      description: page?.ogDescription || description,
      images: ogImage ? [{ url: ogImage, alt: page?.ogImageAlt || seo.ogImageAlt || undefined }] : undefined,
    },
  };
}
