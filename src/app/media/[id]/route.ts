import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { MEDIA_TYPES } from "@/lib/cms/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public file server for the media library (`/media/<id>`). Only whitelisted types are ever stored. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-z0-9]{10,40}$/i.test(id)) return new NextResponse("Not found", { status: 404 });

  const meta = await prisma.media.findUnique({ where: { id }, select: { updatedAt: true, mime: true, filename: true, size: true } }).catch(() => null);
  if (!meta) return new NextResponse("Not found", { status: 404 });

  const etag = `"${id}-${meta.updatedAt.getTime()}"`;
  const headers: Record<string, string> = {
    ETag: etag,
    "Cache-Control": "public, max-age=60, stale-while-revalidate=600",
    "X-Content-Type-Options": "nosniff",
    "Cross-Origin-Resource-Policy": "cross-origin",
  };
  if (req.headers.get("if-none-match") === etag) return new NextResponse(null, { status: 304, headers });

  const row = await prisma.media.findUnique({ where: { id }, select: { data: true } });
  if (!row) return new NextResponse("Not found", { status: 404 });

  const inline = MEDIA_TYPES[meta.mime]?.inline ?? false;
  headers["Content-Type"] = meta.mime;
  headers["Content-Length"] = String(meta.size);
  headers["Content-Disposition"] = `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(meta.filename)}`;
  if (meta.mime.startsWith("image/")) headers["Content-Security-Policy"] = "default-src 'none'; style-src 'unsafe-inline'";
  return new NextResponse(new Uint8Array(row.data), { status: 200, headers });
}
