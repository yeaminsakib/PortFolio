"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, ExternalLink, GripVertical, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { deleteProject, reorderProjects, toggleProjectFlag } from "@/actions/projects";
import { inputCls } from "@/components/admin/form-bits";
import { Badge, ConfirmDialog, EmptyState, Pagination, Switch, btnGhost, btnPrimary, iconBtn, useSortable, useToast } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

export type ProjectRow = { id: string; title: string; slug: string; track: "PROFESSIONAL" | "ACADEMIC"; status: string; category: string; techStack: string; featured: boolean; visible: boolean; sortOrder: number; coverImage: string | null };
const PAGE_SIZE = 10;

export function ProjectsManager({ initial }: { initial: ProjectRow[] }) {
  const router = useRouter();
  const toast = useToast();
  const [rows, setRows] = useState(initial);
  const [q, setQ] = useState("");
  const [track, setTrack] = useState("");
  const [vis, setVis] = useState("all");
  const [sort, setSort] = useState("manual");
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<ProjectRow | null>(null);
  const [pending, start] = useTransition();
  useEffect(() => setRows(initial), [initial]);

  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    const out = rows.filter((r) => (!n || r.title.toLowerCase().includes(n) || r.techStack.toLowerCase().includes(n) || r.category.toLowerCase().includes(n)) && (!track || r.track === track) && (vis === "all" || (vis === "visible") === r.visible));
    if (sort === "az") return out.sort((a, b) => a.title.localeCompare(b.title));
    return out.sort((a, b) => (a.track === b.track ? a.sortOrder - b.sortOrder : a.track.localeCompare(b.track)));
  }, [rows, q, track, vis, sort]);

  const pageCount = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const visible = list.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  // Reordering only makes sense inside one track.
  const canDrag = sort === "manual" && visible.length > 1 && new Set(visible.map((v) => v.track)).size === 1;

  const reorder = (ids: string[]) => {
    const slots = ids.map((id) => rows.find((r) => r.id === id)!.sortOrder).sort((a, b) => a - b);
    const distinct = new Set(slots).size === slots.length;
    setRows((rs) => rs.map((r) => (ids.includes(r.id) ? { ...r, sortOrder: distinct ? slots[ids.indexOf(r.id)] : slots[0] + ids.indexOf(r.id) } : r)));
    start(async () => {
      const res = await reorderProjects(ids);
      if (!res.ok) {
        toast.error(res.error ?? "Could not reorder.");
        setRows(initial);
      } else {
        toast.success("Project order saved");
        router.refresh();
      }
    });
  };
  const sortable = useSortable(visible, reorder);

  function flag(r: ProjectRow, f: "featured" | "visible") {
    setRows((rs) => rs.map((x) => (x.id === r.id ? { ...x, [f]: !x[f] } : x)));
    start(async () => {
      const res = await toggleProjectFlag(r.id, f);
      if (!res.ok) {
        toast.error(res.error ?? "Could not update.");
        setRows(initial);
      } else router.refresh();
    });
  }

  function remove() {
    if (!deleting) return;
    const r = deleting;
    start(async () => {
      const res = await deleteProject(r.id);
      setDeleting(null);
      if (res.ok) {
        toast.success("Project deleted");
        router.refresh();
      } else toast.error(res.error ?? "Could not delete.");
    });
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search projects…" className={cn(inputCls, "pl-9")} aria-label="Search projects" />
        </div>
        <select value={track} onChange={(e) => { setTrack(e.target.value); setPage(1); }} className={cn(inputCls, "w-auto")} aria-label="Track">
          <option value="">All tracks</option>
          <option value="PROFESSIONAL">Professional</option>
          <option value="ACADEMIC">Academic</option>
        </select>
        <select value={vis} onChange={(e) => { setVis(e.target.value); setPage(1); }} className={cn(inputCls, "w-auto")} aria-label="Visibility">
          <option value="all">All</option>
          <option value="visible">Visible</option>
          <option value="hidden">Hidden</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className={cn(inputCls, "w-auto")} aria-label="Sort">
          <option value="manual">Manual order</option>
          <option value="az">Title A–Z</option>
        </select>
        <Link href="/admin/projects/new" className={btnPrimary}><Plus className="size-4" /> New project</Link>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No projects yet" action={<Link href="/admin/projects/new" className={btnPrimary}><Plus className="size-4" /> New project</Link>} />
      ) : list.length === 0 ? (
        <EmptyState title="No projects match" action={<button type="button" className={btnGhost} onClick={() => { setQ(""); setTrack(""); setVis("all"); }}>Clear filters</button>} />
      ) : (
        <>
          <ul className="space-y-2">
            {visible.map((p, i) => (
              <li key={p.id} {...(canDrag ? sortable.rowProps(p.id) : {})} className={cn("glass flex flex-wrap items-center gap-3 rounded-2xl px-3 py-3 transition-[opacity,box-shadow] data-[dragging]:opacity-40 data-[over=true]:ring-2 data-[over=true]:ring-accent", !p.visible && "opacity-60")}>
                {canDrag && (
                  <span className="flex items-center gap-0.5">
                    <GripVertical className="size-4 cursor-grab text-subtle active:cursor-grabbing" aria-hidden />
                    <span className="flex flex-col">
                      <button type="button" className="text-subtle hover:text-fg disabled:opacity-30" disabled={i === 0} onClick={() => sortable.move(p.id, -1)} aria-label="Move up"><ChevronUp className="size-3.5" /></button>
                      <button type="button" className="text-subtle hover:text-fg disabled:opacity-30" disabled={i === visible.length - 1} onClick={() => sortable.move(p.id, 1)} aria-label="Move down"><ChevronDown className="size-3.5" /></button>
                    </span>
                  </span>
                )}
                <div className="min-w-0 flex-1 basis-60">
                  <Link href={`/admin/projects/${p.id}`} className="block truncate font-medium hover:text-accent">{p.title}</Link>
                  <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted">
                    <Badge tone={p.track === "ACADEMIC" ? "accent" : "neutral"}>{p.track === "ACADEMIC" ? "Academic" : "Professional"}</Badge>
                    {p.status && <Badge>{p.status}</Badge>}
                    {p.category && <span>{p.category}</span>}
                    <span className="truncate font-mono text-subtle">{p.techStack}</span>
                  </p>
                </div>
                <button type="button" onClick={() => flag(p, "featured")} className={cn("inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs", p.featured ? "border-accent/40 text-accent" : "border-line text-muted hover:text-fg")} aria-pressed={p.featured} title="Featured on the home page">
                  <Star className={cn("size-3.5", p.featured && "fill-current")} /> {p.featured ? "Featured" : "Feature"}
                </button>
                <label className="flex items-center gap-1.5 text-[11px] text-subtle">
                  {p.visible ? "Visible" : "Hidden"}
                  <Switch checked={p.visible} onChange={() => flag(p, "visible")} label={`Visible: ${p.title}`} />
                </label>
                <div className="flex gap-2">
                  {p.visible && <Link href={`/projects/${p.slug}`} target="_blank" className={iconBtn} aria-label={`View ${p.title}`}><ExternalLink className="size-3.5" /></Link>}
                  <Link href={`/admin/projects/${p.id}`} className={iconBtn} aria-label={`Edit ${p.title}`}><Pencil className="size-3.5" /></Link>
                  <button type="button" className={cn(iconBtn, "hover:border-red-500/40 hover:text-red-500")} onClick={() => setDeleting(p)} aria-label={`Delete ${p.title}`}><Trash2 className="size-3.5" /></button>
                </div>
              </li>
            ))}
          </ul>
          <Pagination page={current} pageCount={pageCount} total={list.length} onPage={setPage} />
          <p className="mt-4 text-xs text-subtle">{canDrag ? "Drag rows (or use the arrows) to change the order." : "To reorder, choose one track and “Manual order”."}</p>
        </>
      )}

      <ConfirmDialog open={!!deleting} title="Delete project?" message={<p>“{deleting?.title}” will be permanently deleted. To keep it, hide it instead.</p>} busy={pending} onConfirm={remove} onCancel={() => setDeleting(null)} />
    </>
  );
}
