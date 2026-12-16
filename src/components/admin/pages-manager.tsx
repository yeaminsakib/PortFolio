"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Layers, Loader2, Plus, Settings2, Trash2 } from "lucide-react";
import { createPage, deletePage } from "@/actions/cms";
import { inputCls } from "@/components/admin/form-bits";
import { Badge, ConfirmDialog, Modal, btnGhost, btnPrimary, iconBtn, useToast } from "@/components/admin/ui";
import { cn, slugify } from "@/lib/utils";

export type PageRow = { key: string; title: string; path: string; custom: boolean; published: boolean; sections: number; visibleSections: number };

export function PagesManager({ pages }: { pages: PageRow[] }) {
  const router = useRouter();
  const toast = useToast();
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [touched, setTouched] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const [deleting, setDeleting] = useState<PageRow | null>(null);
  const [pending, start] = useTransition();

  function create() {
    start(async () => {
      const res = await createPage({ title, slug });
      if (res.ok && res.data) {
        toast.success("Page created — add some sections");
        router.push(`/admin/pages/${res.data.key}`);
      } else {
        setErrors(res.fieldErrors ?? {});
        if (!res.fieldErrors) toast.error(res.error ?? "Could not create the page.");
      }
    });
  }

  function remove() {
    if (!deleting) return;
    const p = deleting;
    start(async () => {
      const res = await deletePage(p.key);
      setDeleting(null);
      if (res.ok) {
        toast.success("Page deleted");
        router.refresh();
      } else toast.error(res.error ?? "Could not delete.");
    });
  }

  return (
    <>
      <div className="mb-4 flex justify-end">
        <button type="button" className={btnPrimary} onClick={() => { setTitle(""); setSlug(""); setTouched(false); setErrors({}); setCreating(true); }}>
          <Plus className="size-4" /> New page
        </button>
      </div>
      <ul className="space-y-2">
        {pages.map((p) => (
          <li key={p.key} className="glass flex flex-wrap items-center gap-3 rounded-2xl px-4 py-3">
            <div className="min-w-0 flex-1 basis-52">
              <Link href={`/admin/pages/${p.key}`} className="font-medium hover:text-accent">{p.title}</Link>
              <p className="mt-0.5 flex items-center gap-2 text-xs text-muted">
                <span className="font-mono">{p.path}</span>
                <Badge>{p.custom ? "Custom" : "Built-in"}</Badge>
                {!p.published && <Badge tone="warn">Draft</Badge>}
              </p>
            </div>
            <span className="text-xs text-muted">{p.visibleSections}/{p.sections} sections visible</span>
            <div className="ml-auto flex items-center gap-2">
              <Link href={`/admin/pages/${p.key}`} className={cn(btnGhost, "px-3 py-1.5 text-xs")}><Layers className="size-3.5" /> Sections</Link>
              <Link href={`/admin/pages/${p.key}?tab=seo`} className={cn(btnGhost, "px-3 py-1.5 text-xs")}><Settings2 className="size-3.5" /> SEO</Link>
              {(p.published || !p.custom) && <Link href={p.path} target="_blank" className={iconBtn} aria-label={`View ${p.title}`}><ExternalLink className="size-3.5" /></Link>}
              {p.custom && <button type="button" className={cn(iconBtn, "hover:border-red-500/40 hover:text-red-500")} onClick={() => setDeleting(p)} aria-label={`Delete ${p.title}`}><Trash2 className="size-3.5" /></button>}
            </div>
          </li>
        ))}
      </ul>

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="New page"
        footer={
          <>
            <button type="button" className={btnGhost} onClick={() => setCreating(false)}>Cancel</button>
            <button type="button" className={btnPrimary} onClick={create} disabled={pending || !title.trim()}>{pending && <Loader2 className="size-4 animate-spin" />} Create page</button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="np-title" className="text-xs font-medium text-muted">Page name</label>
            <input id="np-title" value={title} onChange={(e) => { setTitle(e.target.value); if (!touched) setSlug(slugify(e.target.value)); }} className={inputCls} placeholder="e.g. Services" autoFocus />
            {errors.title?.[0] && <p className="text-xs text-red-500">{errors.title[0]}</p>}
          </div>
          <div className="space-y-1.5">
            <label htmlFor="np-slug" className="text-xs font-medium text-muted">URL</label>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm text-subtle">/</span>
              <input id="np-slug" value={slug} onChange={(e) => { setTouched(true); setSlug(slugify(e.target.value)); }} className={cn(inputCls, "font-mono")} placeholder="services" />
            </div>
            {errors.slug?.[0] && <p className="text-xs text-red-500">{errors.slug[0]}</p>}
          </div>
          <p className="text-xs text-subtle">New pages start as drafts. Publish them from the SEO tab once they are ready, then add them under Navigation.</p>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete page?"
        message={<p>“{deleting?.title}” and all of its sections will be deleted, and its menu links removed. This can’t be undone.</p>}
        busy={pending}
        onConfirm={remove}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}
