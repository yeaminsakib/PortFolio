import Link from "next/link";
import type { InquiryType, MessageStatus, Prisma } from "@prisma/client";
import { AdminPageTitle } from "@/components/admin/page-title";
import { InboxTable } from "@/components/admin/inbox-table";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { requireAdmin } from "@/lib/auth";

const typeFilters = [
  { value: "", label: "All" },
  { value: "FREELANCE", label: "Freelance" },
  { value: "ACADEMIC", label: "Academic" },
  { value: "GENERAL", label: "General" },
];
const statusFilters = [
  { value: "", label: "Any status" },
  { value: "UNREAD", label: "Unread" },
  { value: "READ", label: "Read" },
  { value: "REPLIED", label: "Replied" },
];

function href(type: string, status: string) {
  const sp = new URLSearchParams();
  if (type) sp.set("type", type);
  if (status) sp.set("status", status);
  const q = sp.toString();
  return q ? `/admin/inbox?${q}` : "/admin/inbox";
}

export default async function InboxPage({ searchParams }: { searchParams: Promise<{ type?: string; status?: string }> }) {
  await requireAdmin(); // the layout alone does not stop a page from being rendered
  const sp = await searchParams;
  const type = typeFilters.some((f) => f.value === sp.type) ? (sp.type ?? "") : "";
  const status = statusFilters.some((f) => f.value === sp.status) ? (sp.status ?? "") : "";

  const where: Prisma.ContactMessageWhereInput = {
    ...(type ? { inquiryType: type as InquiryType } : {}),
    ...(status ? { status: status as MessageStatus } : {}),
  };
  const messages = await prisma.contactMessage.findMany({ where, orderBy: { createdAt: "desc" }, take: 200 });

  const pill = (active: boolean) =>
    cn(
      "rounded-full border px-3 py-1 text-xs transition-colors",
      active ? "border-fg bg-fg text-bg" : "border-line text-muted hover:text-fg",
    );

  return (
    <>
      <AdminPageTitle title="Inbox" description="Click a row to read it. Opening an unread message marks it as read." />
      <div className="mb-5 flex flex-wrap items-center gap-6">
        <div className="flex flex-wrap gap-1.5">
          {typeFilters.map((f) => (
            <Link key={f.label} href={href(f.value, status)} className={pill(type === f.value)}>
              {f.label}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {statusFilters.map((f) => (
            <Link key={f.label} href={href(type, f.value)} className={pill(status === f.value)}>
              {f.label}
            </Link>
          ))}
        </div>
      </div>
      <InboxTable rows={messages.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() }))} />
    </>
  );
}
