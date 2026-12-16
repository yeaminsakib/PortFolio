import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ip = getClientIp(req.headers);
  // One counted view per IP per post per hour.
  if (!rateLimit(`view:${slug}:${ip}`, 1, 60 * 60 * 1000).ok) {
    return NextResponse.json({ ok: true, counted: false });
  }
  try {
    const post = await prisma.post.update({
      where: { slug, published: true },
      data: { views: { increment: 1 } },
      select: { views: true },
    });
    return NextResponse.json({ ok: true, counted: true, views: post.views });
  } catch {
    return NextResponse.json({ ok: false }, { status: 404 });
  }
}
