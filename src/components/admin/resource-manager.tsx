"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, GripVertical, Loader2, Pencil, Plus, Search, Trash2, ChevronUp, ChevronDown } from "lucide-react";
import Link from "next/link";
import { deleteResource, reorderResource, saveResource, toggleResource } from "@/actions/cms";
import { FieldForm, type Errors } from "@/components/admin/field-form";
import { inputCls } from "@/components/admin/form-bits";
import { Badge, ConfirmDialog, EmptyState, Modal, Pagination, Switch, btnGhost, btnPrimary, iconBtn, useSortable, useToast } from "@/components/admin/ui";
import { Icon } from "@/lib/cms/icons";
import { resources, rowPeriod, toFormValues } from "@/lib/cms/resources";
import type { Values } from "@/lib/cms/fields";
import { cn } from "@/lib/utils";

type Row = Record<string, unknown> & { id: string; sortOrder: number; visible: boolean };
const PAGE_SIZE = 10;

export function ResourceManager({ resourceKey, initialRows }: { resourceKey: string; initialRows: Row[] }) {
  const def = resources[resourceKey];
  const router = useRouter();
  const toast = useToast();
  const [rows, setRows] = useState(initialRows);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("");
  const [vis, setVis] = useState<"all" | "visible" | "hidden">("all");
  const [sort, setSort] = useState<"manual" | "az" | "newest">("manual");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<{ id: string | null; values: Values } | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [deleting, setDeleting] = useState<Row | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => setRows(initialRows), [initialRows]);

  const filterValues = useMemo(() => (def.filterField ? [...new Set(rows.map((r) => String(r[def.filterField!] ?? "")).filter(Boolean))].sort() : []), [rows, def.filterField]);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let out = rows.filter((r) => {
      if (needle && !def.searchFields.some((f) => String(r[f] ?? "").toLowerCase().includes(needle))) return false;
      if (filter && def.filterField && String(r[def.filterField]) !== filter) return false;
      if (vis === "visible" && !r.visible) return false;
      if (vis === "hidden" && r.visible) return false;
      return true;
    });
    if (sort === "az") out = [...out].sort((a, b) => String(a[def.titleKey]).localeCompare(String(b[def.titleKey])));
    else if (sort === "newest") out = [...out].sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime());
    else out = [...out].sort((a, b) => a.sortOrder - b.sortOrder);
    return out;
  }, [rows, q, filter, vis, sort, def]);

  const pageCount = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const visibleRows = list.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const reorder = (ids: string[]) => {
    // Optimistic: swap the sort slots of the moved rows locally, then persist.
    const slots = ids.map((id) => rows.find((r) => r.id === id)!.sortOrder).sort((a, b) => a - b);
    const distinct = new Set(slots).size === slots.length;
    setRows((rs) => rs.map((r) => (ids.includes(r.id) ? { ...r, sortOrder: distinct ? slots[ids.indexOf(r.id)] : (slots[0] ?? 0) + ids.indexOf(r.id) } : r)));
    start(async () => {
      const res = await reorderResource(resourceKey, ids);
      if (!res.ok) {
        toast.error(res.error ?? "Could not reorder.");
        setRows(initialRows);
      } else {
        router.refresh();
      }
    });
  };
  const sortable = useSortable(visibleRows, reorder);
  const canDrag = sort === "manual";

  function openEditor(row: Row | null) {
    setErrors({});
    setFormError("");
    setEditing({ id: row?.id ?? null, values: toFormValues(def, row) });
  }

  function save() {
    if (!editing) return;
    start(async () => {
      const res = await saveResource(resourceKey, editing.id, editing.values);
      if (res.ok) {
        toast.success(editing.id ? `${cap(def.singular)} updated` : `${cap(def.singular)} added`);
        setEditing(null);
        router.refresh();
      } else {
        setErrors(res.fieldErrors ?? {});
        setFormError(res.error ?? "Could not save.");
      }
    });
  }

  function toggle(row: Row, key: string) {
    setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, [key]: !r[key] } : r)));
    start(async () => {
      const res = await toggleResource(resourceKey, row.id, key);
      if (!res.ok) {
        toast.error(res.error ?? "Could not update.");
        setRows(initialRows);
      } else router.refresh();
    });
  }

  function remove() {
    if (!deleting) return;
    const row = deleting;
    start(async () => {
      const res = await deleteResource(resourceKey, row.id);
      setDeleting(null);
      if (res.ok) {
        toast.success(`${cap(def.singular)} deleted`);
        router.refresh();
      } else toast.error(res.error ?? "Could not delete.");
    });
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder={`Search ${def.label.toLowerCase()}…`} className={cn(inputCls, "pl-9")} aria-label={`Search ${def.label}`} />
        </div>
        {def.filterField && filterValues.length > 1 && (
          <select value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }} className={cn(inputCls, "w-auto")} aria-label="Filter">
            <option value="">All (filter by {def.filterField})</option>
            {filterValues.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        )}
        <select value={vis} onChange={(e) => { setVis(e.target.value as typeof vis); setPage(1); }} className={cn(inputCls, "w-auto")} aria-label="Visibility">
          <option value="all">All</option>
          <option value="visible">Visible</option>
          <option value="hidden">Hidden</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className={cn(inputCls, "w-auto")} aria-label="Sort">
          <option value="manual">Manual order</option>
          <option value="az">Name A–Z</option>
          <option value="newest">Newest first</option>
        </select>
        <button type="button" className={btnPrimary} onClick={() => openEditor(null)}>
          <Plus className="size-4" /> Add {def.singular}
        </button>
      </div>

      {rows.length === 0 ? (
        <EmptyState title={`No ${def.label.toLowerCase()} yet`} message={def.description} action={<button type="button" className={btnPrimary} onClick={() => openEditor(null)}><Plus className="size-4" /> Add {def.singular}</button>} />
      ) : list.length === 0 ? (
        <EmptyState title="Nothing matches" message="Try a different search or clear the filters." action={<button type="button" className={btnGhost} onClick={() => { setQ(""); setFilter(""); setVis("all"); }}>Clear filters</button>} />
      ) : (
        <>
          <ul className="space-y-2">
            {visibleRows.map((row, i) => {
              const dnd = canDrag ? sortable.rowProps(row.id) : {};
              return (
                <li
                  key={row.id}
                  {...dnd}
                  className={cn("glass flex flex-wrap items-center gap-3 rounded-2xl px-3 py-2.5 transition-[opacity,box-shadow] data-[dragging]:opacity-40 data-[over=true]:ring-2 data-[over=true]:ring-accent", !row.visible && "opacity-60")}
                >
                  {canDrag && (
                    <span className="flex items-center gap-0.5">
                      <GripVertical className="size-4 shrink-0 cursor-grab text-subtle active:cursor-grabbing" aria-hidden />
                      <span className="flex flex-col">
                        <button type="button" className="text-subtle hover:text-fg disabled:opacity-30" disabled={i === 0} onClick={() => sortable.move(row.id, -1)} aria-label="Move up"><ChevronUp className="size-3.5" /></button>
                        <button type="button" className="text-subtle hover:text-fg disabled:opacity-30" disabled={i === visibleRows.length - 1} onClick={() => sortable.move(row.id, 1)} aria-label="Move down"><ChevronDown className="size-3.5" /></button>
                      </span>
                    </span>
                  )}
                  <button type="button" onClick={() => openEditor(row)} className="min-w-0 flex-1 basis-56 text-left">
                    <span className="block truncate font-medium hover:text-accent">{String(row[def.titleKey] ?? "")}</span>
                    {def.subtitleKey && <span className="block truncate text-xs text-muted">{String(row[def.subtitleKey] ?? "")}</span>}
                  </button>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                    {def.columns.filter((c) => c.key !== def.titleKey && c.key !== def.subtitleKey).map((c) => (
                      <span key={c.key} className="inline-flex items-center gap-1.5">
                        {c.kind === "bool" ? (
                          <>
                            <span className="text-subtle">{c.label}</span>
                            <Switch checked={Boolean(row[c.key])} onChange={() => toggle(row, c.key)} label={`${c.label}: ${String(row[def.titleKey])}`} />
                          </>
                        ) : c.kind === "period" ? (
                          <span className="font-mono">{rowPeriod(def, row)}</span>
                        ) : c.kind === "icon" ? (
                          <Icon name={String(row[c.key] ?? "")} className="size-4 text-accent" />
                        ) : c.kind === "image" ? (
                          row[c.key] ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={String(row[c.key])} alt="" className="size-7 rounded-md border border-line object-cover" />
                          ) : null
                        ) : (
                          <span className="max-w-48 truncate">{row[c.key] == null || row[c.key] === "" ? "—" : String(row[c.key])}</span>
                        )}
                      </span>
                    ))}
                  </div>
                  <div className="ml-auto flex items-center gap-2">
                    <label className="flex items-center gap-1.5 text-[11px] text-subtle">
                      {row.visible ? "Visible" : <Badge tone="warn">Hidden</Badge>}
                      <Switch checked={row.visible} onChange={() => toggle(row, "visible")} label={`Visible: ${String(row[def.titleKey])}`} />
                    </label>
                    <button type="button" className={iconBtn} onClick={() => openEditor(row)} aria-label={`Edit ${String(row[def.titleKey])}`}><Pencil className="size-3.5" /></button>
                    <button type="button" className={cn(iconBtn, "hover:border-red-500/40 hover:text-red-500")} onClick={() => setDeleting(row)} aria-label={`Delete ${String(row[def.titleKey])}`}><Trash2 className="size-3.5" /></button>
                  </div>
                </li>
              );
            })}
          </ul>
          <Pagination page={current} pageCount={pageCount} total={list.length} onPage={setPage} />
        </>
      )}

      <p className="mt-6 text-xs text-subtle">
        Shown on{" "}
        <Link href={def.appearsOn} target="_blank" className="inline-flex items-center gap-1 text-accent hover:underline">
          {def.appearsOn} <ExternalLink className="size-3" />
        </Link>
        {canDrag ? " · Drag rows (or use the arrows) to change the order." : " · Switch to “Manual order” to reorder."}
      </p>

      <Modal
        open={!!editing}
        onClose={() => !pending && setEditing(null)}
        title={editing?.id ? `Edit ${def.singular}` : `Add ${def.singular}`}
        wide
        footer={
          <>
            {formError && <p className="mr-auto text-xs text-red-500">{formError}</p>}
            <button type="button" className={btnGhost} onClick={() => setEditing(null)} disabled={pending}>Cancel</button>
            <button type="button" className={btnPrimary} onClick={save} disabled={pending}>
              {pending && <Loader2 className="size-4 animate-spin" />} Save
            </button>
          </>
        }
      >
        {editing && <FieldForm fields={def.fields} values={editing.values} onChange={(values) => setEditing({ ...editing, values })} errors={errors} />}
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title={`Delete ${def.singular}?`}
        message={<p>“{String(deleting?.[def.titleKey] ?? "")}” will be permanently removed from the website. This can’t be undone.</p>}
        busy={pending}
        onConfirm={remove}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
