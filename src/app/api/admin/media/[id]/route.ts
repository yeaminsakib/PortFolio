import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { MEDIA_MAX_BYTES, MEDIA_TYPES, sameOrigin, sniffMime } from "@/lib/cms/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Replaces the bytes of an existing file; its URL stays the same so every place that uses it updates. */
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!sameOrigin(req)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;

  const current = await prisma.media.findUnique({ where: { id }, select: { mime: true } });
  if (!current) return NextResponse.json({ error: "File not found." }, { status: 404 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size === 0) return NextResponse.json({ error: "Choose a file." }, { status: 400 });
  if (file.size > MEDIA_MAX_BYTES) return NextResponse.json({ error: `Larger than ${MEDIA_MAX_BYTES / 1024 / 1024} MB.` }, { status: 422 });

  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = sniffMime(bytes, file.name);
  if (!mime || !MEDIA_TYPES[mime]) return NextResponse.json({ error: "Unsupported file type." }, { status: 422 });
  const family = (m: string) => (m.startsWith("image/") ? "image" : m);
  if (family(mime) !== family(current.mime)) {
    return NextResponse.json({ error: "The replacement must be the same kind of file (image for image, PDF for PDF)." }, { status: 422 });
  }

  await prisma.media.update({ where: { id }, data: { data: bytes, mime, size: bytes.length } });
  return NextResponse.json({ ok: true });
}
