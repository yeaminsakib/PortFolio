"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { FileText, FolderKanban, House, Image as ImageIcon, Inbox, LayoutDashboard, LayoutTemplate, ListTree, Settings, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

const groups = [
  { title: "", items: [{ href: "/admin", label: "Overview", icon: LayoutDashboard }] },
  {
    title: "Website",
    items: [
      { href: "/admin/pages/home", label: "Home page", icon: House },
      { href: "/admin/pages", label: "Pages & sections", icon: LayoutTemplate },
      { href: "/admin/navigation", label: "Navigation", icon: ListTree },
      { href: "/admin/content", label: "Content", icon: Wrench },
      { href: "/admin/media", label: "Media library", icon: ImageIcon },
      { href: "/admin/settings", label: "Settings", icon: Settings },
    ],
  },
  {
    title: "Publishing",
    items: [
      { href: "/admin/posts", label: "Blog", icon: FileText },
      { href: "/admin/projects", label: "Projects", icon: FolderKanban },
      { href: "/admin/inbox", label: "Inbox", icon: Inbox },
    ],
  },
];

export function AdminNav({ unread }: { unread: number }) {
  const pathname = usePathname();
  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    // Section editors belong to "Pages & sections".
    if (href === "/admin/pages") return (pathname.startsWith("/admin/pages") && pathname !== "/admin/pages/home") || pathname.startsWith("/admin/sections");
    return pathname.startsWith(href);
  };
  return (
    <nav aria-label="Admin" className="flex gap-4 overflow-x-auto md:flex-col md:overflow-visible">
      {groups.map((g, gi) => (
        <div key={gi} className="flex gap-1 md:flex-col">
          {g.title && <p className="hidden px-3 pb-1 pt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-subtle md:block">{g.title}</p>}
          {g.items.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cn("relative flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2 text-sm transition-colors", active ? "text-fg" : "text-muted hover:text-fg")}>
                {active && <motion.span layoutId="admin-nav" className="absolute inset-0 -z-10 rounded-xl border border-line bg-card-hover" />}
                <Icon className="size-4" />
                <span>{label}</span>
                {label === "Inbox" && unread > 0 && <span className="ml-auto rounded-full bg-accent px-1.5 font-mono text-[10px] text-accent-fg">{unread}</span>}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
