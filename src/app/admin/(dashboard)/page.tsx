import Link from "next/link";
import { Eye, FileText, FolderKanban, Image as ImageIcon, Inbox, LayoutTemplate, ListTree, Settings, Wrench } from "lucide-react";
import { AdminPageTitle } from "@/components/admin/page-title";
import { resourceList } from "@/lib/cms/resources";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { requireAdmin } from "@/lib/auth";

export default async function AdminHome() {
  await requireAdmin(); // the layout alone does not stop a page from being rendered
  const [posts, published, projects, hiddenProjects, unread, views, recent, pages, sections, media, nav, ...counts] = await Promise.all([
    prisma.post.count(),
    prisma.post.count({ where: { published: true } }),
    prisma.project.count(),
    prisma.project.count({ where: { visible: false } }),
    prisma.contactMessage.count({ where: { status: "UNREAD" } }),
    prisma.post.aggregate({ _sum: { views: true } }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.page.count(),
    prisma.section.count(),
    prisma.media.count(),
    prisma.navItem.count({ where: { location: "header" } }),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ...resourceList.map((r) => (prisma as any)[r.model].count() as Promise<number>),
  ]);

  const cards = [
    { label: "Posts", value: `${published}/${posts}`, sub: "published / total", icon: FileText, href: "/admin/posts" },
    { label: "Projects", value: projects, sub: hiddenProjects ? `${hiddenProjects} hidden` : "professional + academic", icon: FolderKanban, href: "/admin/projects" },
    { label: "Unread", value: unread, sub: "messages in inbox", icon: Inbox, href: "/admin/inbox?status=UNREAD" },
    { label: "Views", value: (views._sum.views ?? 0).toLocaleString(), sub: "total blog views", icon: Eye, href: "/admin/posts" },
  ];

  const shortcuts = [
    { label: "Pages & sections", sub: `${pages} pages · ${sections} sections`, icon: LayoutTemplate, href: "/admin/pages" },
    { label: "Navigation", sub: `${nav} header links`, icon: ListTree, href: "/admin/navigation" },
    { label: "Media library", sub: `${media} files`, icon: ImageIcon, href: "/admin/media" },
    { label: "Settings", sub: "Name, theme, footer, SEO…", icon: Settings, href: "/admin/settings" },
  ];

  return (
    <>
      <AdminPageTitle title="Overview" description="Everything on the site at a glance." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, sub, icon: Icon, href }) => (
          <Link key={label} href={href} className="glass rounded-2xl p-5 transition-colors hover:border-line-strong">
            <div className="flex items-center justify-between text-muted">
              <span className="text-sm">{label}</span>
              <Icon className="size-4" />
            </div>
            <p className="mt-4 font-mono text-3xl font-semibold tracking-tight">{value}</p>
            <p className="mt-1 text-xs text-subtle">{sub}</p>
          </Link>
        ))}
      </div>

      <h2 className="mb-3 mt-10 text-sm font-semibold">Manage the website</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {shortcuts.map(({ label, sub, icon: Icon, href }) => (
          <Link key={label} href={href} className="glass flex items-center gap-3 rounded-2xl p-4 transition-colors hover:border-line-strong">
            <span className="grid size-10 place-items-center rounded-xl border border-line bg-card-hover">
              <Icon className="size-4 text-accent" />
            </span>
            <span>
              <span className="block text-sm font-medium">{label}</span>
              <span className="block text-xs text-muted">{sub}</span>
            </span>
          </Link>
        ))}
      </div>

      <h2 className="mb-3 mt-8 flex items-center gap-2 text-sm font-semibold">
        <Wrench className="size-4 text-accent" /> Content collections
      </h2>
      <ul className="flex flex-wrap gap-2">
        {resourceList.map((r, i) => (
          <li key={r.key}>
            <Link href={`/admin/content/${r.key}`} className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-1.5 text-sm text-muted transition-colors hover:border-line-strong hover:text-fg">
              {r.label} <span className="font-mono text-xs text-subtle">{counts[i]}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="glass mt-8 overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-sm font-semibold">Latest messages</h2>
          <Link href="/admin/inbox" className="text-xs text-muted hover:text-fg">
            Open inbox →
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-muted">No messages yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {recent.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate">
                    {m.status === "UNREAD" && <span className="mr-2 inline-block size-1.5 rounded-full bg-accent align-middle" />}
                    <span className="font-medium">{m.name}</span> <span className="text-muted">— {m.subject ?? m.message.slice(0, 60)}</span>
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-subtle">
                  {m.inquiryType} · {formatDate(m.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
