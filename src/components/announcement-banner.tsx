"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

const tones = {
  accent: "bg-accent text-accent-fg",
  neutral: "bg-fg text-bg",
  warning: "bg-amber-500 text-black",
};

/** Fixed strip above the header. Sets --banner-h so the header and page content make room for it. */
export function AnnouncementBanner({
  text,
  linkLabel,
  linkUrl,
  tone,
  dismissible,
}: {
  text: string;
  linkLabel: string;
  linkUrl: string;
  tone: keyof typeof tones;
  dismissible: boolean;
}) {
  const storageKey = `banner:${text}`;
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (dismissible && localStorage.getItem(storageKey)) setHidden(true);
  }, [dismissible, storageKey]);

  useEffect(() => {
    document.documentElement.style.setProperty("--banner-h", hidden ? "0px" : "2.25rem");
    return () => {
      document.documentElement.style.removeProperty("--banner-h");
    };
  }, [hidden]);

  if (hidden) return null;
  return (
    <div role="status" className={cn("fixed inset-x-0 top-0 z-[60] flex h-9 items-center justify-center gap-3 px-10 text-center text-xs font-medium", tones[tone])}>
      <span className="truncate">{text}</span>
      {linkLabel && linkUrl && (
        <a href={linkUrl} className="shrink-0 underline underline-offset-2">
          {linkLabel}
        </a>
      )}
      {dismissible && (
        <button
          type="button"
          aria-label="Dismiss announcement"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 opacity-70 hover:opacity-100"
          onClick={() => {
            localStorage.setItem(storageKey, "1");
            setHidden(true);
          }}
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}
