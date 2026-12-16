"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { Check, Copy, Loader2, Replace, Search, Trash2, Upload } from "lucide-react";
import { deleteMedia, getMediaUsage, updateMedia } from "@/actions/cms";
import { inputCls } from "@/components/admin/form-bits";
import { MediaThumb, formatBytes, isImage, uploadFiles, type MediaItem, type MediaList } from "@/components/admin/media-picker";
import { ConfirmDialog, EmptyState, LoadingRows, Modal, Pagination, btnGhost, btnPrimary, useToast } from "@/components/admin/ui";
import type { MediaUsage } from "@/lib/cms/media";
import { cn } from "@/lib/utils";

export function MediaLibrary() {
  const toast = useToast();
  const [data, setData] = useState<MediaList | null>(null);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [folder, setFolder] = useState("__all");
  const [type, setType] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadFolder, setUploadFolder] = useState("");
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [usage, setUsage] = useState<MediaUsage[] | null>(null);
  const [meta, setMeta] = useState({ filename: "", alt: "", folder: "" });
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [blocked, setBlocked] = useState<MediaUsage[] | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const replaceInput = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const sp = new URLSearchParams({ q, folder, type, sort, page: String(page) });
      const res = await fetch(`/api/admin/media?${sp}`);
      if (res.ok) setData(await res.json());
      else toast.error("Could not load the media library.");
    } catch {
      toast.error("Could not load the media library.");
    } finally {
      setLoading(false);
    }
  }, [q, folder, type, sort, page, toast]);

  useEffect(() => {
    const t = setTimeout(load, q ? 250 : 0);
    return () => clearTimeout(t);
  }, [load, q]);

  function open(m: MediaItem) {
    setSelected(m);
    setMeta({ filename: m.filename, alt: m.alt, folder: m.folder });
    setUsage(null);
    setBlocked(null);
    getMediaUsage(m.id).then((r) => setUsage(r.data ?? []));
  }

  async function upload(files: File[]) {
    if (!files.length) return;
    setUploading(true);
    const res = await uploadFiles(files, uploadFolder || (folder === "__all" ? "" : folder));
    setUploading(false);
    res.errors.forEach((e) => toast.error(`${e.filename}: ${e.error}`));
    if (res.error && !res.errors.length) toast.error(res.error);
    if (res.saved.length) {
      toast.success(`${res.saved.length} file${res.saved.length === 1 ? "" : "s"} uploaded`);
      setPage(1);
      load();
    }
  }

  function saveMeta() {
    if (!selected) return;
    start(async () => {
      const res = await updateMedia(selected.id, meta);
      if (res.ok) {
        toast.success("File details saved");
        setSelected({ ...selected, ...meta });
        load();
      } else toast.error(res.error ?? "Could not save.");
    });
  }

  async function replace(file: File | undefined) {
    if (!file || !selected) return;
    const form = new FormData();
    form.append("file", file);
    start(async () => {
      const res = await fetch(`/api/admin/media/${selected.id}`, { method: "PUT", body: form });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success("File replaced — everywhere it is used is updated");
        setSelected({ ...selected, size: file.size, mime: file.type || selected.mime });
        load();
      } else toast.error(json.error ?? "Could not replace the file.");
    });
  }

  function remove() {
    if (!selected) return;
    start(async () => {
      const res = await deleteMedia(selected.id);
      setConfirmDelete(false);
      if (res.ok) {
        toast.success("File deleted");
        setSelected(null);
        load();
      } else {
        setBlocked(res.data ?? []);
        toast.error(res.error ?? "Could not delete.");
      }
    });
  }

  const pageCount = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const absoluteUrl = selected ? (typeof window === "undefined" ? selected.url : `${window.location.origin}${selected.url}`) : "";

  return (
    <>
      <input ref={input} type="file" hidden multiple onChange={(e) => { upload(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search files…" className={cn(inputCls, "pl-9")} aria-label="Search files" />
        </div>
        <select value={type} onChange={(e) => { setType(e.target.value); setPage(1); }} className={cn(inputCls, "w-auto")} aria-label="File type">
          <option value="all">All types</option>
          <option value="image">Images</option>
          <option value="pdf">PDFs</option>
          <option value="other">Other documents</option>
        </select>
        <select value={folder} onChange={(e) => { setFolder(e.target.value); setPage(1); }} className={cn(inputCls, "w-auto")} aria-label="Folder">
          <option value="__all">All folders</option>
          {data?.folders.map((f) => (
            <option key={f.name} value={f.name}>{f.name || "Unfiled"} ({f.count})</option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className={cn(inputCls, "w-auto")} aria-label="Sort">
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="name">Name</option>
          <option value="size">Largest</option>
        </select>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input value={uploadFolder} onChange={(e) => setUploadFolder(e.target.value)} placeholder="Upload into folder (optional)" list="media-folders" className={cn(inputCls, "w-64")} aria-label="Upload folder" />
        <datalist id="media-folders">{data?.folders.filter((f) => f.name).map((f) => <option key={f.name} value={f.name} />)}</datalist>
        <button type="button" className={btnPrimary} onClick={() => input.current?.click()} disabled={uploading}>
          {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />} Upload files
        </button>
        <span className="text-xs text-subtle">PNG, JPG, WebP, GIF, AVIF, ICO, PDF, DOCX, XLSX, PPTX · up to 8 MB each. Drop files anywhere below.</span>
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); upload(Array.from(e.dataTransfer.files)); }}
        className={cn("min-h-72 rounded-3xl border border-dashed p-4 transition-colors", dragOver ? "border-accent bg-accent/5" : "border-line")}
      >
        {loading && !data ? (
          <LoadingRows rows={4} />
        ) : data && data.items.length > 0 ? (
          <ul className={cn("grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6", loading && "opacity-60")}>
            {data.items.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => open(m)} className="block w-full overflow-hidden rounded-2xl border border-line bg-card text-left transition-colors hover:border-accent">
                  <span className="block aspect-square overflow-hidden bg-bg"><MediaThumb item={m} /></span>
                  <span className="block truncate px-3 pt-2 text-xs font-medium">{m.filename}</span>
                  <span className="block px-3 pb-2 font-mono text-[10px] text-subtle">{formatBytes(m.size)}{m.folder ? ` · ${m.folder}` : ""}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title={q || type !== "all" || folder !== "__all" ? "No files match" : "Your media library is empty"} message="Upload images and PDFs here, then pick them from any image field on the site." action={<button type="button" className={btnPrimary} onClick={() => input.current?.click()}><Upload className="size-4" /> Upload files</button>} />
        )}
      </div>
      {data && <Pagination page={page} pageCount={pageCount} total={data.total} onPage={setPage} />}

      <Modal
        open={!!selected}
        onClose={() => !pending && setSelected(null)}
        title={selected?.filename ?? "File"}
        wide
        footer={
          <>
            <input ref={replaceInput} type="file" hidden onChange={(e) => { replace(e.target.files?.[0]); e.target.value = ""; }} />
            <button type="button" className={cn(btnGhost, "mr-auto hover:border-red-500/40 hover:text-red-500")} onClick={() => setConfirmDelete(true)} disabled={pending}><Trash2 className="size-4" /> Delete</button>
            <button type="button" className={btnGhost} onClick={() => replaceInput.current?.click()} disabled={pending}><Replace className="size-4" /> Replace file</button>
            <button type="button" className={btnPrimary} onClick={saveMeta} disabled={pending}>{pending && <Loader2 className="size-4 animate-spin" />} Save details</button>
          </>
        }
      >
        {selected && (
          <div className="grid gap-6 md:grid-cols-[1fr_1.1fr]">
            <div className="overflow-hidden rounded-2xl border border-line bg-card">
              <div className={cn("grid place-items-center", isImage(selected.mime) ? "" : "aspect-square")}>
                {isImage(selected.mime) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`${selected.url}?v=${selected.size}`} alt={selected.alt || selected.filename} className="max-h-96 w-full object-contain" />
                ) : (
                  <MediaThumb item={selected} />
                )}
              </div>
              <p className="border-t border-line px-4 py-2 font-mono text-[11px] text-subtle">{selected.mime} · {formatBytes(selected.size)}</p>
            </div>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="m-url" className="text-xs font-medium text-muted">File URL</label>
                <div className="flex gap-2">
                  <input id="m-url" readOnly value={absoluteUrl} className={cn(inputCls, "font-mono text-xs")} onFocus={(e) => e.currentTarget.select()} />
                  <button type="button" className={btnGhost} onClick={async () => { await navigator.clipboard.writeText(absoluteUrl).catch(() => undefined); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
                    {copied ? <Check className="size-4 text-accent" /> : <Copy className="size-4" />} {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="m-name" className="text-xs font-medium text-muted">File name</label>
                <input id="m-name" value={meta.filename} onChange={(e) => setMeta({ ...meta, filename: e.target.value })} className={inputCls} />
              </div>
              {isImage(selected.mime) && (
                <div className="space-y-1.5">
                  <label htmlFor="m-alt" className="text-xs font-medium text-muted">Alt text (describes the image for screen readers & SEO)</label>
                  <input id="m-alt" value={meta.alt} onChange={(e) => setMeta({ ...meta, alt: e.target.value })} className={inputCls} />
                </div>
              )}
              <div className="space-y-1.5">
                <label htmlFor="m-folder" className="text-xs font-medium text-muted">Folder</label>
                <input id="m-folder" value={meta.folder} onChange={(e) => setMeta({ ...meta, folder: e.target.value })} list="media-folders" className={inputCls} placeholder="Unfiled" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted">Used in</p>
                {usage === null ? (
                  <p className="mt-1 text-xs text-subtle">Checking…</p>
                ) : usage.length === 0 ? (
                  <p className="mt-1 text-xs text-subtle">Not used anywhere — safe to delete.</p>
                ) : (
                  <ul className="mt-1 space-y-1 text-xs">
                    {usage.map((u, i) => (
                      <li key={i}>{u.href ? <a href={u.href} className="text-accent hover:underline">{u.where}</a> : u.where}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this file?"
        message={<p>“{selected?.filename}” will be permanently deleted. Files that are used on the website can’t be deleted.</p>}
        busy={pending}
        onConfirm={remove}
        onCancel={() => setConfirmDelete(false)}
      >
        {blocked && blocked.length > 0 && (
          <ul className="mt-3 space-y-1 rounded-xl border border-red-500/30 bg-red-500/5 p-3 text-xs">
            {blocked.map((u, i) => <li key={i}>{u.where}</li>)}
          </ul>
        )}
      </ConfirmDialog>
    </>
  );
}
