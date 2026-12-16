import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { renderMarkdown } from "@/lib/markdown";

export const runtime = "nodejs";

/** Live markdown preview for the admin editor (middleware + session check both guard it). */
export async function POST(req: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { markdown } = (await req.json().catch(() => ({}))) as { markdown?: unknown };
  if (typeof markdown !== "string" || markdown.length > 200_000) {
    return NextResponse.json({ error: "Invalid markdown" }, { status: 400 });
  }
  const html = await renderMarkdown(markdown);
  return NextResponse.json({ html });
}
