"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, Copy, ExternalLink, GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { createSection, deleteSection, duplicateSection, reorderSections, toggleSection } from "@/actions/cms";
import { Badge, ConfirmDialog, EmptyState, Modal, Switch, btnGhost, btnPrimary, iconBtn, useSortable, useToast } from "@/components/admin/ui";
import { Icon } from "@/lib/cms/icons";
import { sectionTypeList } from "@/lib/cms/sections";
import { cn } from "@/lib/utils";

export type SectionItem = { id: string; type: string; title: string; eyebrow: string; anchor: string; visible: boolean };

const labelOf = (type: string) => sectionTypeList.find((s) => s.type === type)?.label ?? type;

export function SectionBuilder({ pageKey, pagePath, initial }: { pageKey: string; pagePath: string; initial: SectionItem[] }) {
  const router = useRouter();
  const toast = useToast();
  const [items, setItems] = useState(initial);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<SectionItem | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => setItems(initial), [initial]);

  const reorder = (ids: string[]) => {
    setItems((cur) => ids.map((id) => cur.find((s) => s.id === id)!));
    start(async () => {
      const res = await reorderSections(pageKey, ids);
      if (!res.ok) {
        toast.error(res.error ?? "Could not reorder.");
        setItems(initial);
      } else {
        toast.success("Section order saved");
        router.refresh();
      }
    });
  };
  const sortable = useSortable(items, reorder);

  function toggle(s: SectionItem) {
    setItems((cur) => cur.map((x) => (x.id === s.id ? { ...x, visible: !x.visible } : x)));
    start(async () => {
      const res = await toggleSection(s.id);
      if (!res.ok) {
        toast.error(res.error ?? "Could not update.");
        setItems(initial);
      } else router.refresh();
    });
  }

  function add(type: string) {
    start(async () => {
      const res = await createSection(pageKey, type);
      if (res.ok && res.data) {
        toast.success("Section added — fill in its content");
        router.push(`/admin/sections/${res.data.id}`);
      } else toast.error(res.error ?? "Could not add the section.");
    });
  }

  function duplicate(s: SectionItem) {
    start(async () => {
      const res = await duplicateSection(s.id);
      if (res.ok) {
        toast.success("Section duplicated (hidden until you enable it)");
        router.refresh();
      } else toast.error(res.error ?? "Could not duplicate.");
    });
  }

  function remove() {
    if (!deleting) return;
    const s = deleting;
    start(async () => {
      const res = await deleteSection(s.id);
      setDeleting(null);
      if (res.ok) {
        toast.success("Section deleted");
        router.refresh();
      } else toast.error(res.error ?? "Could not delete.");
    });
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">Sections appear on the page from top to bottom. Drag to reorder, switch off to hide.</p>
        <div className="flex gap-2">
          <Link href={pagePath} target="_blank" className={btnGhost}>
            <ExternalLink className="size-4" /> View page
          </Link>
          <button type="button" className={btnPrimary} onClick={() => setAdding(true)}>
            <Plus className="size-4" /> Add section
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState title="This page has no sections" message="Add a section to start building the page." action={<button type="button" className={btnPrimary} onClick={() => setAdding(true)}><Plus className="size-4" /> Add section</button>} />
      ) : (
        <ul className="space-y-2">
          {items.map((s, i) => (
            <li key={s.id} {...sortable.rowProps(s.id)} className={cn("glass flex flex-wrap items-center gap-3 rounded-2xl px-3 py-3 transition-[opacity,box-shadow] data-[dragging]:opacity-40 data-[over=true]:ring-2 data-[over=true]:ring-accent", !s.visible && "opacity-60")}>
              <span className="flex items-center gap-0.5">
                <GripVertical className="size-4 cursor-grab text-subtle active:cursor-grabbing" aria-hidden />
                <span className="flex flex-col">
                  <button type="button" className="text-subtle hover:text-fg disabled:opacity-30" disabled={i === 0} onClick={() => sortable.move(s.id, -1)} aria-label="Move section up"><ChevronUp className="size-3.5" /></button>
                  <button type="button" className="text-subtle hover:text-fg disabled:opacity-30" disabled={i === items.length - 1} onClick={() => sortable.move(s.id, 1)} aria-label="Move section down"><ChevronDown className="size-3.5" /></button>
                </span>
              </span>
              <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-card-hover">
                <Icon name={sectionTypeList.find((t) => t.type === s.type)?.icon} className="size-4 text-accent" />
              </span>
              <Link href={`/admin/sections/${s.id}`} className="min-w-0 flex-1 basis-48">
                <span className="block truncate font-medium hover:text-accent">{s.title || s.eyebrow || labelOf(s.type)}</span>
                <span className="mt-0.5 flex items-center gap-2 text-xs text-muted">
                  <Badge>{labelOf(s.type)}</Badge>
                  {s.anchor && <span className="font-mono text-subtle">#{s.anchor}</span>}
                </span>
              </Link>
              <div className="ml-auto flex items-center gap-2">
                <label className="flex items-center gap-1.5 text-[11px] text-subtle">
                  {s.visible ? "Visible" : "Hidden"}
                  <Switch checked={s.visible} onChange={() => toggle(s)} label={`Visible: ${s.title || labelOf(s.type)}`} />
                </label>
                <Link href={`/admin/sections/${s.id}`} className={iconBtn} aria-label="Edit section"><Pencil className="size-3.5" /></Link>
                <button type="button" className={iconBtn} onClick={() => duplicate(s)} aria-label="Duplicate section" disabled={pending}><Copy className="size-3.5" /></button>
                <button type="button" className={cn(iconBtn, "hover:border-red-500/40 hover:text-red-500")} onClick={() => setDeleting(s)} aria-label="Delete section"><Trash2 className="size-3.5" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={adding} onClose={() => setAdding(false)} title="Add a section" wide>
        <p className="mb-4 text-sm text-muted">Pick a block. You can edit its content on the next screen.</p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {sectionTypeList
            .filter((t) => t.type !== "hero" || true)
            .map((t) => (
              <li key={t.type}>
                <button type="button" disabled={pending} onClick={() => add(t.type)} className="flex h-full w-full items-start gap-3 rounded-2xl border border-line bg-card p-4 text-left transition-colors hover:border-accent disabled:opacity-60">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-line bg-card-hover">
                    <Icon name={t.icon} className="size-4 text-accent" />
                  </span>
                  <span>
                    <span className="block text-sm font-medium">{t.label}</span>
                    <span className="mt-0.5 block text-xs text-muted">{t.description}</span>
                  </span>
                </button>
              </li>
            ))}
        </ul>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete section?"
        message={<p>“{deleting?.title || (deleting && labelOf(deleting.type))}” and its content will be removed from this page. To keep it for later, hide it instead.</p>}
        busy={pending}
        onConfirm={remove}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}
