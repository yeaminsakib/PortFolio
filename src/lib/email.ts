import "server-only";
import { Resend } from "resend";
import nodemailer from "nodemailer";
import { site } from "@/lib/site";

type Notification = {
  name: string;
  email: string;
  inquiryType: string;
  subject?: string | null;
  organization?: string | null;
  budget?: string | null;
  timeline?: string | null;
  message: string;
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function render(n: Notification) {
  const rows: [string, string | null | undefined][] = [
    ["Type", n.inquiryType],
    ["Name", n.name],
    ["Email", n.email],
    ["Organization", n.organization],
    ["Subject", n.subject],
    ["Budget", n.budget],
    ["Timeline", n.timeline],
  ];
  const filled = rows.filter(([, v]) => v);
  const text = `${filled.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${n.message}`;
  const html = `
  <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:auto;color:#18181b">
    <h2 style="margin:0 0 16px;font-size:18px">New ${escapeHtml(n.inquiryType.toLowerCase())} inquiry</h2>
    <table style="border-collapse:collapse;width:100%;font-size:14px">
      ${filled
        .map(
          ([k, v]) =>
            `<tr><td style="padding:6px 12px 6px 0;color:#71717a;white-space:nowrap">${k}</td><td style="padding:6px 0">${escapeHtml(String(v))}</td></tr>`,
        )
        .join("")}
    </table>
    <div style="margin-top:16px;padding:16px;border:1px solid #e4e4e7;border-radius:12px;white-space:pre-wrap;font-size:14px;line-height:1.6">${escapeHtml(n.message)}</div>
  </div>`;
  return { text, html };
}

/** Sends an inquiry alert. Never throws — failures are logged so the submission still succeeds. */
export async function sendContactNotification(n: Notification): Promise<{ sent: boolean; via?: string }> {
  const to = process.env.CONTACT_TO_EMAIL || site.email;
  const subject = `[Portfolio] ${n.inquiryType === "FREELANCE" ? "💼 Freelance" : n.inquiryType === "ACADEMIC" ? "🎓 Academic" : "✉️"} — ${n.subject ?? n.name}`;
  const { text, html } = render(n);

  try {
    if (process.env.RESEND_API_KEY) {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const { error } = await resend.emails.send({
        from: process.env.EMAIL_FROM || "Portfolio <onboarding@resend.dev>",
        to,
        replyTo: n.email,
        subject,
        text,
        html,
      });
      if (error) throw new Error(error.message);
      return { sent: true, via: "resend" };
    }

    if (process.env.SMTP_HOST) {
      const port = Number(process.env.SMTP_PORT || 465);
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
      await transporter.sendMail({
        from: process.env.EMAIL_FROM || process.env.SMTP_USER,
        to,
        replyTo: n.email,
        subject,
        text,
        html,
      });
      return { sent: true, via: "smtp" };
    }

    console.info("[email] No RESEND_API_KEY or SMTP_HOST configured — notification skipped.");
    return { sent: false };
  } catch (err) {
    console.error("[email] Failed to send notification:", err);
    return { sent: false };
  }
}
