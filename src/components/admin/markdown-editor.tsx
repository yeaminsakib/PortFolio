"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Bold, Code, Heading2, Image as ImageIcon, Italic, Link2, List, ListOrdered, Quote } from "lucide-react";
import { inputCls } from "@/components/admin/form-bits";
import { MediaPicker } from "@/components/admin/media-picker";
import { cn } from "@/lib/utils";

type Tool = { label: string; icon: typeof Bold; run: (sel: string) => { text: string; select?: [number, number] } };

const tools: Tool[] = [
  { label: "Bold", icon: Bold, run: (s) => ({ text: `**${s || "bold text"}**` }) },
  { label: "Italic", icon: Italic, run: (s) => ({ text: `*${s || "italic text"}*` }) },
  { label: "Heading", icon: Heading2, run: (s) => ({ text: `\n## ${s || "Heading"}\n` }) },
  { label: "Link", icon: Link2, run: (s) => ({ text: `[${s || "link text"}](https://)` }) },
  { label: "Bulleted list", icon: List, run: (s) => ({ text: (s || "item").split("\n").map((l) => `- ${l}`).join("\n") }) },
  { label: "Numbered list", icon: ListOrdered, run: (s) => ({ text: (s || "item").split("\n").map((l, i) => `${i + 1}. ${l}`).join("\n") }) },
  { label: "Quote", icon: Quote, run: (s) => ({ text: (s || "quote").split("\n").map((l) => `> ${l}`).join("\n") }) },
  { label: "Code block", icon: Code, run: (s) => ({ text: `\n\`\`\`\n${s || "code"}\n\`\`\`\n` }) },
];

/** Markdown textarea with a formatting toolbar, image picker and live preview (rendered by the same pipeline as the site). */
export function MarkdownEditor({
  name,
  defaultValue,
  rows = 22,
  onValueChange,
  minHeight = 420,
}: {
  name?: string;
  defaultValue: string;
  rows?: number;
  onValueChange?: (v: string) => void;
  minHeight?: number;
}) {
  const [value, setValue] = useState(defaultValue);
  const [mode, setMode] = useState<"write" | "split" | "preview">("write");
  const [html, setHtml] = useState("");
  const [loading, setLoading] = useState(false);
  const [picker, setPicker] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const id = name ?? "md";

  const update = (v: string) => {
    setValue(v);
    onValueChange?.(v);
  };

  useEffect(() => {
    if (mode === "write") return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ markdown: value }),
          signal: ctrl.signal,
        });
        if (res.ok) setHtml(((await res.json()) as { html: string }).html);
      } catch {
        /* aborted */
      } finally {
        setLoading(false);
      }
    }, 350);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [value, mode]);

  function insert(fn: Tool["run"]) {
    const el = area.current;
    if (!el) return;
    const { selectionStart: a, selectionEnd: b } = el;
    const out = fn(value.slice(a, b));
    const next = value.slice(0, a) + out.text + value.slice(b);
    update(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(a + out.text.length, a + out.text.length);
    });
  }

  const words = value.split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1 rounded-full border border-line p-0.5">
          {(["write", "split", "preview"] as const).map((m) => (
            <button key={m} type="button" onClick={() => setMode(m)} className={cn("relative rounded-full px-3 py-1 text-xs capitalize", mode === m ? "text-bg" : "text-muted hover:text-fg")}>
              {mode === m && <motion.span layoutId={`md-mode-${id}`} className="absolute inset-0 -z-10 rounded-full bg-fg" />}
              {m}
            </button>
          ))}
        </div>
        <span className="font-mono text-[11px] text-subtle">
          {words} words · ~{Math.max(1, Math.round(words / 220))} min {loading && "· rendering…"}
        </span>
      </div>

      {mode !== "preview" && (
        <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-1 rounded-xl border border-line bg-card p-1">
          {tools.map((t) => (
            <button key={t.label} type="button" title={t.label} aria-label={t.label} onClick={() => insert(t.run)} className="grid size-8 place-items-center rounded-lg text-muted hover:bg-card-hover hover:text-fg">
              <t.icon className="size-4" />
            </button>
          ))}
          <button type="button" title="Insert image from library" aria-label="Insert image" onClick={() => setPicker(true)} className="grid size-8 place-items-center rounded-lg text-muted hover:bg-card-hover hover:text-fg">
            <ImageIcon className="size-4" />
          </button>
        </div>
      )}

      <div className={cn("grid gap-3", mode === "split" && "lg:grid-cols-2")}>
        <textarea
          ref={area}
          id={id}
          name={name}
          value={value}
          onChange={(e) => update(e.target.value)}
          rows={rows}
          spellCheck
          style={{ minHeight }}
          className={cn(inputCls, "resize-y font-mono text-[13px] leading-relaxed", mode === "preview" && "hidden")}
        />
        {mode !== "write" && (
          <div style={{ minHeight }} className="overflow-auto rounded-xl border border-line bg-bg p-5">
            <div className="prose prose-sm prose-zinc dark:prose-invert prose-article" dangerouslySetInnerHTML={{ __html: html }} />
          </div>
        )}
      </div>

      <MediaPicker
        open={picker}
        onClose={() => setPicker(false)}
        onSelect={(m) => {
          setPicker(false);
          insert(() => ({ text: `![${m.alt || m.filename.replace(/\.[^.]+$/, "")}](${m.url})` }));
        }}
      />
    </div>
  );
}
