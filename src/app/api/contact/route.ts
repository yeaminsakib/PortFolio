import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { contactSchema, HONEYPOT_FIELD } from "@/lib/validations";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { sendContactNotification } from "@/lib/email";
import { getSettings } from "@/lib/cms/data";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const ip = getClientIp(req.headers);
  const limit = rateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many messages. Please try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  // Honeypot: bots fill every field. Pretend success, store nothing.
  if (typeof body[HONEYPOT_FIELD] === "string" && (body[HONEYPOT_FIELD] as string).trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }

  const input = parsed.data;

  // The form can be switched off or limited to one inquiry type, and choices are managed by the admin.
  const settings = await getSettings("contact");
  if (!settings.formEnabled) {
    return NextResponse.json({ error: settings.disabledMessage }, { status: 503 });
  }
  if ((input.inquiryType === "FREELANCE" && !settings.showFreelanceTab) || (input.inquiryType === "ACADEMIC" && !settings.showAcademicTab)) {
    return NextResponse.json({ error: "This inquiry type is not available." }, { status: 422 });
  }
  if (input.inquiryType === "FREELANCE") {
    const fieldErrors: Record<string, string[]> = {};
    if (!settings.projectTypes.includes(input.projectType)) fieldErrors.projectType = ["Choose a project type"];
    if (!settings.budgets.includes(input.budget)) fieldErrors.budget = ["Choose a budget range"];
    if (!settings.timelines.includes(input.timeline)) fieldErrors.timeline = ["Choose a timeline"];
    if (Object.keys(fieldErrors).length) {
      return NextResponse.json({ error: "Please fix the highlighted fields.", fieldErrors }, { status: 422 });
    }
  }
  const record = {
    name: input.name,
    email: input.email,
    inquiryType: input.inquiryType,
    message: input.message,
    organization: input.inquiryType === "ACADEMIC" ? input.organization : null,
    subject:
      input.inquiryType === "FREELANCE"
        ? `Freelance: ${input.projectType}`
        : input.inquiryType === "ACADEMIC"
          ? input.subject
          : (input.subject ?? null),
    budget: input.inquiryType === "FREELANCE" ? input.budget : null,
    timeline: input.inquiryType === "FREELANCE" ? input.timeline : null,
  };

  try {
    await prisma.contactMessage.create({ data: record });
  } catch (err) {
    console.error("[contact] DB write failed:", err);
    return NextResponse.json({ error: "Something went wrong. Please email me directly." }, { status: 500 });
  }

  await sendContactNotification(record);
  return NextResponse.json({ ok: true });
}
