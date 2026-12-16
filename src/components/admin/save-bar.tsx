"use client";

import { useEffect } from "react";
import { Loader2, Save } from "lucide-react";
import { btnPrimary } from "@/components/admin/ui";

/** Sticky footer for editors: shows unsaved state, validation summary and the save button. */
export function SaveBar({ dirty, pending, error, onSave, label = "Save changes", extra }: { dirty: boolean; pending: boolean; error?: string; onSave: () => void; label?: string; extra?: React.ReactNode }) {
  // Warn before closing the tab with unsaved edits.
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  return (
    <div className="sticky bottom-4 z-20 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-bg/90 px-5 py-3 backdrop-blur">
      <p role="status" className={`text-sm ${error ? "text-red-500" : dirty ? "text-amber-600 dark:text-amber-400" : "text-subtle"}`}>
        {error || (dirty ? "You have unsaved changes." : "All changes saved.")}
      </p>
      <div className="flex items-center gap-3">
        {extra}
        <button type="button" onClick={onSave} disabled={pending || !dirty} className={btnPrimary}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} {label}
        </button>
      </div>
    </div>
  );
}
