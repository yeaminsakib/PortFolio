"use client";

import { Fragment, useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, Mail, Trash2 } from "lucide-react";
import { deleteMessage, setMessageStatus } from "@/actions/messages";
import { ActionButton } from "@/components/admin/form-bits";
import { cn, formatDate } from "@/lib/utils";

export type InboxRow = {
  id: string;
  name: string;
  email: string;
  inquiryType: "FREELANCE" | "ACADEMIC" | "GENERAL";
  organization: string | null;
  budget: string | null;
  timeline: string | null;
  subject: string | null;
  message: string;
  status: "UNREAD" | "READ" | "REPLIED";
  createdAt: string;
};

const statusStyles: Record<InboxRow["status"], string> = {
  UNREAD: "border-accent/40 bg-accent/10 text-accent",
  READ: "border-line text-muted",
  REPLIED: "border-sky-500/30 bg-sky-500/10 text-sky-500",
};

function StatusSelect({ id, status }: { id: string; status: InboxRow["status"] }) {
  const [pending, start] = useTransition();
  return (
    <select
      aria-label="Message status"
      value={status}
      disabled={pending}
      onClick={(e) => e.stopPropagation()}
      onChange={(e) => {
        const next = e.target.value;
        start(() => setMessageStatus(id, next));
      }}
      className={cn("rounded-full border px-2.5 py-1 font-mono text-[11px] outline-none disabled:opacity-50", statusStyles[status], "bg-transparent")}
    >
      <option value="UNREAD">Unread</option>
      <option value="READ">Read</option>
      <option value="REPLIED">Replied</option>
    </select>
  );
}

export function InboxTable({ rows }: { rows: InboxRow[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const [, start] = useTransition();

  function toggle(row: InboxRow) {
    const next = open === row.id ? null : row.id;
    setOpen(next);
    if (next && row.status === "UNREAD") start(() => setMessageStatus(row.id, "READ"));
  }

  if (rows.length === 0) {
    return <p className="glass rounded-2xl px-4 py-12 text-center text-sm text-muted">No messages match this filter.</p>;
  }

  return (
    <div className="glass overflow-x-auto rounded-2xl">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
            <th className="w-8 border-b border-line px-4 py-3 font-normal" />
            <th className="border-b border-line px-4 py-3 font-normal">From</th>
            <th className="border-b border-line px-4 py-3 font-normal">Type</th>
            <th className="border-b border-line px-4 py-3 font-normal">Subject</th>
            <th className="border-b border-line px-4 py-3 font-normal">Received</th>
            <th className="border-b border-line px-4 py-3 font-normal">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((m) => (
            <Fragment key={m.id}>
              <tr
                onClick={() => toggle(m)}
                className={cn("cursor-pointer transition-colors hover:bg-card-hover", m.status === "UNREAD" && "font-medium")}
              >
                <td className="border-b border-line px-4 py-3">
                  <ChevronRight className={cn("size-4 text-subtle transition-transform", open === m.id && "rotate-90")} />
                </td>
                <td className="border-b border-line px-4 py-3">
                  <p>{m.name}</p>
                  <p className="font-mono text-[11px] font-normal text-subtle">{m.email}</p>
                </td>
                <td className="border-b border-line px-4 py-3 font-mono text-[11px] text-muted">{m.inquiryType}</td>
                <td className="max-w-xs truncate border-b border-line px-4 py-3 text-muted">{m.subject ?? m.message.slice(0, 60)}</td>
                <td className="whitespace-nowrap border-b border-line px-4 py-3 font-mono text-[11px] text-subtle">
                  {formatDate(m.createdAt, { dateStyle: "medium", timeStyle: "short" })}
                </td>
                <td className="border-b border-line px-4 py-3">
                  <StatusSelect id={m.id} status={m.status} />
                </td>
              </tr>
              <AnimatePresence initial={false}>
                {open === m.id && (
                  <tr>
                    <td colSpan={6} className="border-b border-line p-0">
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="space-y-4 bg-card px-6 py-5">
                          <dl className="flex flex-wrap gap-x-8 gap-y-2 font-mono text-[11px]">
                            {[
                              ["Organization", m.organization],
                              ["Budget", m.budget],
                              ["Timeline", m.timeline],
                            ]
                              .filter(([, v]) => v)
                              .map(([k, v]) => (
                                <div key={k}>
                                  <dt className="text-subtle">{k}</dt>
                                  <dd>{v}</dd>
                                </div>
                              ))}
                          </dl>
                          <p className="whitespace-pre-wrap leading-relaxed">{m.message}</p>
                          <div className="flex gap-2">
                            <a
                              href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject ?? "your message"}`)}`}
                              onClick={() => m.status !== "REPLIED" && start(() => setMessageStatus(m.id, "REPLIED"))}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-fg px-3 py-1.5 text-xs font-medium text-bg hover:opacity-90"
                            >
                              <Mail className="size-3.5" /> Reply by email
                            </a>
                            <ActionButton action={deleteMessage.bind(null, m.id)} confirm="Delete?" title="Delete message">
                              <Trash2 className="size-3.5" /> Delete
                            </ActionButton>
                          </div>
                        </div>
                      </motion.div>
                    </td>
                  </tr>
                )}
              </AnimatePresence>
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
