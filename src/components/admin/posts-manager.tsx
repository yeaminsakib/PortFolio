"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { deletePost, togglePostPublished } from "@/actions/posts";
import { inputCls } from "@/components/admin/form-bits";
import { Badge, ConfirmDialog, EmptyState, Pagination, Switch, btnGhost, btnPrimary, iconBtn, useToast } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

export type PostRow = { id: string; title: string; slug: string; category: string; published: boolean; views: number; createdAt: string; updatedAt: string; noindex: boolean };
const PAGE_SIZE = 10;
const fmt = (iso: string) => new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(iso));

export function PostsManager({ initial, categories }: { initial: PostRow[]; categories: { value: string; label: string }[] }) {
  const router = useRouter();
  const toast = useToast();
  const [rows, setRows] = useState(initial);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<PostRow | null>(null);
  const [pending, start] = useTransition();
  useEffect(() => setRows(initial), [initial]);

  const labelOf = (v: string) => categories.find((c) => c.value === v)?.label ?? v;
  const used = useMemo(() => [...new Set(rows.map((r) => r.category))], [rows]);

  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    const out = rows.filter((r) => (!n || r.title.toLowerCase().includes(n) || r.slug.includes(n)) && (status === "all" || (status === "published") === r.published) && (!category || r.category === category));
    const by: Record<string, (a: PostRow, b: PostRow) => number> = {
      newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
      oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
      title: (a, b) => a.title.localeCompare(b.title),
      views: (a, b) => b.views - a.views,
    };
    return out.sort(by[sort]);
  }, [rows, q, status, category, sort]);

  const pageCount = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const visible = list.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  function toggle(r: PostRow) {
    setRows((rs) => rs.map((x) => (x.id === r.id ? { ...x, published: !x.published } : x)));
    start(async () => {
      const res = await togglePostPublished(r.id);
      if (!res.ok) {
        toast.error(res.error ?? "Could not update.");
        setRows(initial);
      } else {
        toast.success(r.published ? "Post unpublished" : "Post published");
        router.refresh();
      }
    });
  }

  function remove() {
    if (!deleting) return;
    const r = deleting;
    start(async () => {
      const res = await deletePost(r.id);
      setDeleting(null);
      if (res.ok) {
        toast.success("Post deleted");
        router.refresh();
      } else toast.error(res.error ?? "Could not delete.");
    });
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search posts…" className={cn(inputCls, "pl-9")} aria-label="Search posts" />
        </div>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={cn(inputCls, "w-auto")} aria-label="Status">
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
        </select>
        <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className={cn(inputCls, "w-auto")} aria-label="Category">
          <option value="">All categories</option>
          {used.map((c) => <option key={c} value={c}>{labelOf(c)}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className={cn(inputCls, "w-auto")} aria-label="Sort">
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="title">Title A–Z</option>
          <option value="views">Most viewed</option>
        </select>
        <Link href="/admin/posts/new" className={btnPrimary}><Plus className="size-4" /> New post</Link>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No posts yet" message="Write your first article — drafts stay private until you publish them." action={<Link href="/admin/posts/new" className={btnPrimary}><Plus className="size-4" /> New post</Link>} />
      ) : list.length === 0 ? (
        <EmptyState title="No posts match" action={<button type="button" className={btnGhost} onClick={() => { setQ(""); setStatus("all"); setCategory(""); }}>Clear filters</button>} />
      ) : (
        <>
          <ul className="space-y-2">
            {visible.map((p) => (
              <li key={p.id} className="glass flex flex-wrap items-center gap-3 rounded-2xl px-4 py-3">
                <div className="min-w-0 flex-1 basis-64">
                  <Link href={`/admin/posts/${p.id}`} className="block truncate font-medium hover:text-accent">{p.title}</Link>
                  <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted">
                    <span className="font-mono text-subtle">/{p.slug}</span>
                    <Badge>{labelOf(p.category)}</Badge>
                    {p.noindex && <Badge tone="warn">noindex</Badge>}
                  </p>
                </div>
                <span className="font-mono text-xs text-muted">{fmt(p.createdAt)}</span>
                <span className="w-16 text-right font-mono text-xs text-muted">{p.views} views</span>
                <label className="flex items-center gap-1.5 text-[11px] text-subtle">
                  {p.published ? "Published" : "Draft"}
                  <Switch checked={p.published} onChange={() => toggle(p)} label={`Published: ${p.title}`} />
                </label>
                <div className="flex gap-2">
                  {p.published && <Link href={`/blog/${p.slug}`} target="_blank" className={iconBtn} aria-label={`View ${p.title}`}><ExternalLink className="size-3.5" /></Link>}
                  <Link href={`/admin/posts/${p.id}`} className={iconBtn} aria-label={`Edit ${p.title}`}><Pencil className="size-3.5" /></Link>
                  <button type="button" className={cn(iconBtn, "hover:border-red-500/40 hover:text-red-500")} onClick={() => setDeleting(p)} aria-label={`Delete ${p.title}`}><Trash2 className="size-3.5" /></button>
                </div>
              </li>
            ))}
          </ul>
          <Pagination page={current} pageCount={pageCount} total={list.length} onPage={setPage} />
        </>
      )}

      <ConfirmDialog open={!!deleting} title="Delete post?" message={<p>“{deleting?.title}” will be permanently deleted. This can’t be undone.</p>} busy={pending} onConfirm={remove} onCancel={() => setDeleting(null)} />
    </>
  );
}
