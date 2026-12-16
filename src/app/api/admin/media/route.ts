import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { cleanFilename, cleanFolder, MEDIA_MAX_BYTES, MEDIA_TYPES, mediaUrl, sameOrigin, sniffMime } from "@/lib/cms/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PAGE_SIZE = 24;

export async function GET(req: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sp = new URL(req.url).searchParams;
  const q = (sp.get("q") ?? "").trim();
  const folder = sp.get("folder");
  const type = sp.get("type") ?? "all";
  const sort = sp.get("sort") ?? "newest";
  const page = Math.max(1, Number(sp.get("page")) || 1);

  const where: Prisma.MediaWhereInput = {
    ...(q ? { OR: [{ filename: { contains: q } }, { alt: { contains: q } }] } : {}),
    ...(folder !== null && folder !== "__all" ? { folder } : {}),
    ...(type === "image" ? { mime: { startsWith: "image/" } } : type === "pdf" ? { mime: "application/pdf" } : type === "other" ? { NOT: [{ mime: { startsWith: "image/" } }, { mime: "application/pdf" }] } : {}),
  };
  const orderBy: Prisma.MediaOrderByWithRelationInput = sort === "oldest" ? { createdAt: "asc" } : sort === "name" ? { filename: "asc" } : sort === "size" ? { size: "desc" } : { createdAt: "desc" };

  const [items, total, folders] = await Promise.all([
    prisma.media.findMany({ where, orderBy, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE, select: { id: true, filename: true, mime: true, size: true, folder: true, alt: true, createdAt: true } }),
    prisma.media.count({ where }),
    prisma.media.groupBy({ by: ["folder"], _count: { _all: true } }),
  ]);
  return NextResponse.json({
    items: items.map((m) => ({ ...m, url: mediaUrl(m.id) })),
    total,
    page,
    pageSize: PAGE_SIZE,
    folders: folders.map((f) => ({ name: f.folder, count: f._count._all })),
  });
}

export async function POST(req: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!sameOrigin(req)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload." }, { status: 400 });
  }
  const files = form.getAll("file").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return NextResponse.json({ error: "Choose a file to upload." }, { status: 400 });
  if (files.length > 20) return NextResponse.json({ error: "Upload at most 20 files at a time." }, { status: 400 });
  const folder = cleanFolder(form.get("folder"));
  const alt = String(form.get("alt") ?? "").slice(0, 300);

  const saved: { id: string; url: string; filename: string; mime: string; size: number }[] = [];
  const errors: { filename: string; error: string }[] = [];

  for (const file of files) {
    const filename = cleanFilename(file.name);
    if (file.size > MEDIA_MAX_BYTES) {
      errors.push({ filename, error: `Larger than ${MEDIA_MAX_BYTES / 1024 / 1024} MB.` });
      continue;
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    const mime = sniffMime(bytes, filename);
    if (!mime || !MEDIA_TYPES[mime]) {
      errors.push({ filename, error: "Unsupported file type. Allowed: PNG, JPG, WebP, GIF, AVIF, ICO, PDF, DOCX, XLSX, PPTX." });
      continue;
    }
    const row = await prisma.media.create({ data: { filename, mime, size: bytes.length, folder, alt, data: bytes }, select: { id: true } });
    saved.push({ id: row.id, url: mediaUrl(row.id), filename, mime, size: bytes.length });
  }

  const status = saved.length ? 200 : 422;
  return NextResponse.json({ saved, errors, error: saved.length ? undefined : errors[0]?.error }, { status });
}
