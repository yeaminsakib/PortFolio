"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FileText, Loader2, Search, Upload } from "lucide-react";
import { Modal, btnGhost, btnPrimary, EmptyState, Pagination, useToast } from "@/components/admin/ui";
import { inputCls } from "@/components/admin/form-bits";
import { cn } from "@/lib/utils";

export type MediaItem = { id: string; url: string; filename: string; mime: string; size: number; folder: string; alt: string; createdAt: string };
export type MediaList = { items: MediaItem[]; total: number; page: number; pageSize: number; folders: { name: string; count: number }[] };

export const formatBytes = (n: number) => (n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);
export const isImage = (mime: string) => mime.startsWith("image/");

export async function uploadFiles(files: File[], folder: string): Promise<{ saved: MediaItem[]; errors: { filename: string; error: string }[]; error?: string }> {
  const form = new FormData();
  for (const f of files) form.append("file", f);
  form.append("folder", folder);
  const res = await fetch("/api/admin/media", { method: "POST", body: form });
  const json = await res.json().catch(() => ({}));
  return { saved: json.saved ?? [], errors: json.errors ?? [], error: res.ok ? undefined : (json.error ?? "Upload failed.") };
}

export function MediaThumb({ item, className }: { item: Pick<MediaItem, "url" | "mime" | "filename" | "alt">; className?: string }) {
  if (isImage(item.mime)) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={item.url} alt={item.alt || item.filename} loading="lazy" className={cn("size-full object-cover", className)} />;
  }
  return (
    <span className={cn("flex size-full flex-col items-center justify-center gap-1 bg-card-hover text-muted", className)}>
      <FileText className="size-7" />
      <span className="font-mono text-[10px] uppercase">{item.filename.split(".").pop()}</span>
    </span>
  );
}

/** Library browser used by every image/file field. Selecting a file returns its public URL. */
export function MediaPicker({
  open,
  onClose,
  onSelect,
  kind = "image",
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (item: MediaItem) => void;
  kind?: "image" | "file";
}) {
  const toast = useToast();
  const [data, setData] = useState<MediaList | null>(null);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState("");
  const [folder, setFolder] = useState("__all");
  const [page, setPage] = useState(1);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const sp = new URLSearchParams({ q, folder, page: String(page), type: kind === "image" ? "image" : "all" });
      const res = await fetch(`/api/admin/media?${sp}`);
      if (res.ok) setData(await res.json());
      else toast.error("Could not load the media library.");
    } catch {
      toast.error("Could not load the media library.");
    } finally {
      setLoading(false);
    }
  }, [q, folder, page, kind, toast]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(load, q ? 250 : 0);
    return () => clearTimeout(t);
  }, [open, load, q]);

  async function upload(files: File[]) {
    if (!files.length) return;
    setUploading(true);
    const res = await uploadFiles(files, folder === "__all" ? "" : folder);
    setUploading(false);
    res.errors.forEach((e) => toast.error(`${e.filename}: ${e.error}`));
    if (res.error && !res.errors.length) toast.error(res.error);
    if (res.saved.length) {
      toast.success(`${res.saved.length} file${res.saved.length === 1 ? "" : "s"} uploaded`);
      if (res.saved.length === 1 && files.length === 1) {
        onSelect(res.saved[0]);
        return;
      }
      setPage(1);
      load();
    }
  }

  const pageCount = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={kind === "image" ? "Choose an image" : "Choose a file"}
      wide
      footer={
        <>
          <button type="button" className={btnGhost} onClick={onClose}>
            Cancel
          </button>
          <button type="button" className={btnPrimary} onClick={() => input.current?.click()} disabled={uploading}>
            {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />} Upload new
          </button>
        </>
      }
    >
      <input ref={input} type="file" hidden multiple accept={kind === "image" ? "image/png,image/jpeg,image/webp,image/gif,image/avif,image/x-icon,.ico" : undefined} onChange={(e) => { upload(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
      <div className="mb-4 flex flex-wrap gap-2">
        <div className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search by name or alt text…" className={cn(inputCls, "pl-9")} aria-label="Search media" />
        </div>
        <select value={folder} onChange={(e) => { setFolder(e.target.value); setPage(1); }} className={cn(inputCls, "w-auto")} aria-label="Folder">
          <option value="__all">All folders</option>
          {data?.folders.map((f) => (
            <option key={f.name} value={f.name}>
              {f.name || "Unfiled"} ({f.count})
            </option>
          ))}
        </select>
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); upload(Array.from(e.dataTransfer.files)); }}
        className={cn("min-h-60 rounded-2xl border border-dashed p-3 transition-colors", dragOver ? "border-accent bg-accent/5" : "border-line")}
      >
        {loading && !data ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-square animate-pulse rounded-xl bg-card" />
            ))}
          </div>
        ) : data && data.items.length > 0 ? (
          <ul className={cn("grid grid-cols-2 gap-3 sm:grid-cols-4", loading && "opacity-60")}>
            {data.items.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => onSelect(m)} className="group block w-full overflow-hidden rounded-xl border border-line text-left transition-colors hover:border-accent focus-visible:border-accent">
                  <span className="block aspect-square overflow-hidden bg-card">
                    <MediaThumb item={m} />
                  </span>
                  <span className="block truncate px-2.5 pt-2 text-xs">{m.filename}</span>
                  <span className="block px-2.5 pb-2 font-mono text-[10px] text-subtle">{formatBytes(m.size)}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No files here yet" message="Drop files onto this area or use “Upload new”. Images up to 8 MB (PNG, JPG, WebP, GIF, AVIF)." />
        )}
      </div>
      {data && <Pagination page={page} pageCount={pageCount} total={data.total} onPage={setPage} />}
    </Modal>
  );
}
