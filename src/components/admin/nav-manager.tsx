"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, CornerDownRight, ExternalLink, GripVertical, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { deleteNavItem, reorderNav, saveNavItem, toggleNavItem } from "@/actions/cms";
import { FieldForm, type Errors } from "@/components/admin/field-form";
import { inputCls } from "@/components/admin/form-bits";
import { Badge, ConfirmDialog, EmptyState, Modal, Switch, btnGhost, btnPrimary, iconBtn, useSortable, useToast } from "@/components/admin/ui";
import type { Field, Values } from "@/lib/cms/fields";
import { cn } from "@/lib/utils";

export type NavRow = { id: string; location: "header" | "footer"; label: string; url: string; external: boolean; parentId: string | null; sortOrder: number; visible: boolean };

function Group({ items, onReorder, render }: { items: NavRow[]; onReorder: (ids: string[]) => void; render: (item: NavRow, i: number, sortable: ReturnType<typeof useSortable<NavRow>>) => React.ReactNode }) {
  const sortable = useSortable(items, onReorder);
  return <>{items.map((it, i) => render(it, i, sortable))}</>;
}

export function NavManager({ initial, pages }: { initial: NavRow[]; pages: { label: string; path: string }[] }) {
  const router = useRouter();
  const toast = useToast();
  const [rows, setRows] = useState(initial);
  const [location, setLocation] = useState<"header" | "footer">("header");
  const [editing, setEditing] = useState<{ id: string | null; values: Values } | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [deleting, setDeleting] = useState<NavRow | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => setRows(initial), [initial]);

  const inLocation = useMemo(() => rows.filter((r) => r.location === location).sort((a, b) => a.sortOrder - b.sortOrder), [rows, location]);
  const top = inLocation.filter((r) => !r.parentId);
  const childrenOf = (id: string) => inLocation.filter((r) => r.parentId === id);

  const fields = (selfId: string | null): Field[] => {
    const hasKids = selfId ? childrenOf(selfId).length > 0 : false;
    return [
      { name: "label", label: "Label", type: "text", required: true, max: 60 },
      { name: "url", label: "Link", type: "url", required: true, hint: "A /page path, a full https:// link, mailto: or #anchor." },
      {
        name: "parentId",
        label: "Place under (dropdown)",
        type: "select",
        options: [{ value: "", label: hasKids ? "Top level (it has dropdown items)" : "Top level" }, ...(hasKids ? [] : top.filter((t) => t.id !== selfId).map((t) => ({ value: t.id, label: `Under “${t.label}”` })))],
      },
      { name: "external", label: "Open in a new tab (external link)", type: "boolean" },
      { name: "visible", label: "Visible", type: "boolean" },
    ];
  };

  function reorder(ids: string[]) {
    const slots = ids.map((id) => rows.find((r) => r.id === id)!.sortOrder).sort((a, b) => a - b);
    const distinct = new Set(slots).size === slots.length;
    setRows((rs) => rs.map((r) => (ids.includes(r.id) ? { ...r, sortOrder: distinct ? slots[ids.indexOf(r.id)] : (slots[0] ?? 0) + ids.indexOf(r.id) } : r)));
    start(async () => {
      const res = await reorderNav(location, ids);
      if (!res.ok) {
        toast.error(res.error ?? "Could not reorder.");
        setRows(initial);
      } else {
        toast.success("Menu order saved");
        router.refresh();
      }
    });
  }

  function openEditor(row: NavRow | null, parentId = "") {
    setErrors({});
    setFormError("");
    setEditing({ id: row?.id ?? null, values: row ? { label: row.label, url: row.url, parentId: row.parentId ?? "", external: row.external, visible: row.visible } : { label: "", url: "", parentId, external: false, visible: true } });
  }

  function save() {
    if (!editing) return;
    start(async () => {
      const res = await saveNavItem(location, editing.id, editing.values);
      if (res.ok) {
        toast.success(editing.id ? "Menu item updated" : "Menu item added");
        setEditing(null);
        router.refresh();
      } else {
        setErrors(res.fieldErrors ?? {});
        setFormError(res.error ?? "Could not save.");
      }
    });
  }

  function toggle(row: NavRow) {
    setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, visible: !r.visible } : r)));
    start(async () => {
      const res = await toggleNavItem(row.id);
      if (!res.ok) {
        toast.error(res.error ?? "Could not update.");
        setRows(initial);
      } else router.refresh();
    });
  }

  function remove() {
    if (!deleting) return;
    const row = deleting;
    start(async () => {
      const res = await deleteNavItem(row.id);
      setDeleting(null);
      if (res.ok) {
        toast.success("Menu item deleted");
        router.refresh();
      } else toast.error(res.error ?? "Could not delete.");
    });
  }

  const renderRow = (row: NavRow, i: number, list: NavRow[], sortable: ReturnType<typeof useSortable<NavRow>>, child = false) => (
    <li key={row.id} {...sortable.rowProps(row.id)} className={cn("glass flex flex-wrap items-center gap-3 rounded-2xl px-3 py-2.5 transition-[opacity,box-shadow] data-[dragging]:opacity-40 data-[over=true]:ring-2 data-[over=true]:ring-accent", !row.visible && "opacity-60", child && "ml-8")}>
      <span className="flex items-center gap-0.5">
        {child ? <CornerDownRight className="size-4 text-subtle" aria-hidden /> : <GripVertical className="size-4 cursor-grab text-subtle active:cursor-grabbing" aria-hidden />}
        <span className="flex flex-col">
          <button type="button" className="text-subtle hover:text-fg disabled:opacity-30" disabled={i === 0} onClick={() => sortable.move(row.id, -1)} aria-label="Move up"><ChevronUp className="size-3.5" /></button>
          <button type="button" className="text-subtle hover:text-fg disabled:opacity-30" disabled={i === list.length - 1} onClick={() => sortable.move(row.id, 1)} aria-label="Move down"><ChevronDown className="size-3.5" /></button>
        </span>
      </span>
      <button type="button" onClick={() => openEditor(row)} className="min-w-0 flex-1 basis-40 text-left">
        <span className="block truncate font-medium hover:text-accent">{row.label}</span>
        <span className="flex items-center gap-2 text-xs text-muted">
          <span className="truncate font-mono">{row.url}</span>
          {row.external && <Badge>New tab</Badge>}
        </span>
      </button>
      <div className="ml-auto flex items-center gap-2">
        {!child && location === "header" && (
          <button type="button" className={cn(btnGhost, "px-2.5 py-1 text-xs")} onClick={() => openEditor(null, row.id)}>
            <Plus className="size-3" /> Dropdown item
          </button>
        )}
        <label className="flex items-center gap-1.5 text-[11px] text-subtle">
          {row.visible ? "Visible" : "Hidden"}
          <Switch checked={row.visible} onChange={() => toggle(row)} label={`Visible: ${row.label}`} />
        </label>
        <button type="button" className={iconBtn} onClick={() => openEditor(row)} aria-label={`Edit ${row.label}`}><Pencil className="size-3.5" /></button>
        <button type="button" className={cn(iconBtn, "hover:border-red-500/40 hover:text-red-500")} onClick={() => setDeleting(row)} aria-label={`Delete ${row.label}`}><Trash2 className="size-3.5" /></button>
      </div>
    </li>
  );

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-full border border-line p-0.5" role="tablist" aria-label="Menu">
          {(["header", "footer"] as const).map((l) => (
            <button key={l} type="button" role="tab" aria-selected={location === l} onClick={() => setLocation(l)} className={cn("rounded-full px-4 py-1.5 text-sm capitalize", location === l ? "bg-fg text-bg" : "text-muted hover:text-fg")}>
              {l} menu
            </button>
          ))}
        </div>
        <button type="button" className={btnPrimary} onClick={() => openEditor(null)}>
          <Plus className="size-4" /> Add menu item
        </button>
      </div>

      {top.length === 0 ? (
        <EmptyState title="This menu is empty" message="Add links to your pages, external sites or sections." action={<button type="button" className={btnPrimary} onClick={() => openEditor(null)}><Plus className="size-4" /> Add menu item</button>} />
      ) : (
        <ul className="space-y-2">
          <Group items={top} onReorder={reorder} render={(row, i, s) => (
            <li key={row.id} className="list-none space-y-2">
              <ul>{renderRow(row, i, top, s)}</ul>
              {childrenOf(row.id).length > 0 && (
                <ul className="space-y-2">
                  <Group items={childrenOf(row.id)} onReorder={reorder} render={(c, j, cs) => renderRow(c, j, childrenOf(row.id), cs, true)} />
                </ul>
              )}
            </li>
          )} />
        </ul>
      )}
      <p className="mt-6 text-xs text-subtle">{location === "header" ? "Dropdown items appear when visitors hover a top-level item, and are listed under it on mobile." : "The footer menu is shown in the “Quick links” column. Change columns under Settings → Footer."}</p>

      <Modal
        open={!!editing}
        onClose={() => !pending && setEditing(null)}
        title={editing?.id ? "Edit menu item" : "Add menu item"}
        footer={
          <>
            {formError && <p className="mr-auto text-xs text-red-500">{formError}</p>}
            <button type="button" className={btnGhost} onClick={() => setEditing(null)} disabled={pending}>Cancel</button>
            <button type="button" className={btnPrimary} onClick={save} disabled={pending}>{pending && <Loader2 className="size-4 animate-spin" />} Save</button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="nav-page" className="text-xs font-medium text-muted">Quick link to a page</label>
              <select id="nav-page" className={inputCls} value="" onChange={(e) => { const p = pages.find((x) => x.path === e.target.value); if (p) setEditing({ ...editing, values: { ...editing.values, url: p.path, label: editing.values.label || p.label, external: false } }); }}>
                <option value="">Choose a page to fill in the link…</option>
                {pages.map((p) => <option key={p.path} value={p.path}>{p.label} ({p.path})</option>)}
              </select>
            </div>
            <FieldForm fields={fields(editing.id)} values={editing.values} onChange={(values) => setEditing({ ...editing, values })} errors={errors} />
            <p className="flex items-center gap-1.5 text-xs text-subtle"><ExternalLink className="size-3" /> Links starting with http:// or https:// open as external links automatically when “new tab” is on.</p>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete menu item?"
        message={<p>“{deleting?.label}” will be removed from the {location} menu{deleting && childrenOf(deleting.id).length > 0 ? `, together with its ${childrenOf(deleting.id).length} dropdown item(s)` : ""}. The page itself is not deleted.</p>}
        busy={pending}
        onConfirm={remove}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}
