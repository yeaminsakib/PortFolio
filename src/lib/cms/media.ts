import "server-only";
import { prisma } from "@/lib/prisma";
import { resourceList } from "@/lib/cms/resources";

export const MEDIA_MAX_BYTES = 8 * 1024 * 1024;

type Kind = { ext: string[]; inline: boolean };

/** Whitelist of accepted file types. SVG is deliberately excluded (scriptable). */
export const MEDIA_TYPES: Record<string, Kind> = {
  "image/png": { ext: ["png"], inline: true },
  "image/jpeg": { ext: ["jpg", "jpeg"], inline: true },
  "image/webp": { ext: ["webp"], inline: true },
  "image/gif": { ext: ["gif"], inline: true },
  "image/avif": { ext: ["avif"], inline: true },
  "image/x-icon": { ext: ["ico"], inline: true },
  "application/pdf": { ext: ["pdf"], inline: true },
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": { ext: ["docx"], inline: false },
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": { ext: ["xlsx"], inline: false },
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": { ext: ["pptx"], inline: false },
};

const ascii = (b: Uint8Array, from: number, to: number) => String.fromCharCode(...b.slice(from, to));

/** Detects the real type from the file's first bytes — never trusts the browser-supplied MIME type. */
export function sniffMime(b: Uint8Array, filename: string): string | null {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  if (b[0] === 0x89 && ascii(b, 1, 4) === "PNG") return "image/png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (ascii(b, 0, 4) === "GIF8") return "image/gif";
  if (ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 12) === "WEBP") return "image/webp";
  if (ascii(b, 4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(b, 8, 12))) return "image/avif";
  if (ascii(b, 0, 4) === "%PDF") return "application/pdf";
  if (b[0] === 0 && b[1] === 0 && b[2] === 1 && b[3] === 0) return "image/x-icon";
  if (b[0] === 0x50 && b[1] === 0x4b) {
    return Object.entries(MEDIA_TYPES).find(([m, k]) => m.includes("openxml") && k.ext.includes(ext))?.[0] ?? null;
  }
  return null;
}

export const mediaUrl = (id: string) => `/media/${id}`;

export type MediaUsage = { where: string; href?: string };

/** Everywhere a media file's URL appears: settings, sections, collections, posts, projects and pages. */
export async function findMediaUsage(id: string): Promise<MediaUsage[]> {
  const needle = mediaUrl(id);
  const uses: MediaUsage[] = [];
  const has = (v: unknown) => JSON.stringify(v ?? "").includes(needle);

  const [settings, sections, pages, posts, projects] = await Promise.all([
    prisma.setting.findMany(),
    prisma.section.findMany({ select: { id: true, pageKey: true, type: true, title: true, config: true } }),
    prisma.page.findMany({ where: { ogImage: { contains: needle } }, select: { title: true, key: true } }),
    prisma.post.findMany({
      where: { OR: [{ coverImage: { contains: needle } }, { ogImage: { contains: needle } }, { content: { contains: needle } }] },
      select: { id: true, title: true },
    }),
    prisma.project.findMany({
      where: { OR: [{ coverImage: { contains: needle } }, { ogImage: { contains: needle } }, { gallery: { contains: needle } }, { content: { contains: needle } }] },
      select: { id: true, title: true },
    }),
  ]);

  for (const s of settings) if (has(s.value)) uses.push({ where: `Settings → ${s.key}`, href: `/admin/settings/${s.key}` });
  for (const s of sections) if (has(s.config)) uses.push({ where: `Section “${s.title || s.type}” on ${s.pageKey}`, href: `/admin/sections/${s.id}` });
  for (const p of pages) uses.push({ where: `SEO image of page ${p.title}`, href: `/admin/pages/${p.key}?tab=seo` });
  for (const p of posts) uses.push({ where: `Blog post “${p.title}”`, href: `/admin/posts/${p.id}` });
  for (const p of projects) uses.push({ where: `Project “${p.title}”`, href: `/admin/projects/${p.id}` });

  for (const def of resourceList) {
    const cols = def.fields.filter((f) => f.type === "image" || f.type === "file").map((f) => f.name);
    if (!cols.length) continue;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const model = prisma[def.model] as any;
    const rows: Record<string, unknown>[] = await model.findMany({
      where: { OR: cols.map((c) => ({ [c]: { contains: needle } })) },
    });
    for (const r of rows) uses.push({ where: `${def.label}: ${String(r[def.titleKey] ?? "")}`, href: `/admin/content/${def.key}` });
  }

  return uses;
}

/** Same-origin check for state-changing requests (cookies are SameSite=Lax; this is defence in depth). */
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

export function cleanFilename(name: string) {
  const base = name.split(/[\\/]/).pop() ?? "file";
  return base.replace(/[^\w.\- ()]/g, "_").slice(0, 120) || "file";
}

export function cleanFolder(v: unknown) {
  return String(v ?? "").replace(/[^\w\- ]/g, "").trim().slice(0, 60);
}

