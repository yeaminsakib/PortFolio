import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { AdminNav } from "@/components/admin/admin-nav";
import { ToastProvider } from "@/components/admin/ui";
import { ThemeToggle } from "@/components/theme-toggle";
import { logoutAction } from "@/actions/auth";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  const unread = await prisma.contactMessage.count({ where: { status: "UNREAD" } });

  return (
    <ToastProvider>
    <div className="mx-auto grid min-h-screen max-w-7xl gap-6 px-4 py-6 md:grid-cols-[220px_1fr] md:px-6">
      <aside className="min-w-0 md:sticky md:top-6 md:h-[calc(100vh-3rem)]">
        <div className="glass flex h-full flex-col gap-4 overflow-y-auto rounded-3xl p-4">
          <div className="flex items-center justify-between">
            <Link href="/admin" className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
              Admin
            </Link>
            <ThemeToggle />
          </div>
          <AdminNav unread={unread} />
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 md:block md:space-y-2">
            <Link href="/" target="_blank" className="flex items-center gap-2 px-3 text-xs text-muted hover:text-fg">
              <ExternalLink className="size-3.5" /> View site
            </Link>
            <p className="hidden truncate px-3 font-mono text-[11px] text-subtle md:block">{session.email}</p>
            <form action={logoutAction}>
              <button className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted transition-colors hover:bg-card-hover hover:text-fg">
                <LogOut className="size-4" /> Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>
      <main className="min-w-0 pb-16">{children}</main>
    </div>
    </ToastProvider>
  );
}
