"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Quote } from "lucide-react";
import { GithubIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

function CopyCitation({ label, text }: { label: string; text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text).catch(() => undefined);
        setDone(true);
        setTimeout(() => setDone(false), 1600);
      }}
      className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 font-mono text-[11px] text-muted transition-colors hover:border-line-strong hover:text-fg"
    >
      {done ? <Check className="size-3 text-accent" /> : <Quote className="size-3" />}
      {done ? "Copied" : label}
    </button>
  );
}

export type Thesis = {
  title: string;
  type: string;
  year: string;
  institution: string;
  abstract: string;
  keywords: string[];
  repoUrl: string;
  bibtex: string;
  apa: string;
};

export function ThesisCard({ thesis, author }: { thesis: Thesis; author: string }) {
  const [open, setOpen] = useState(true);
  return (
    <article className="glass overflow-hidden rounded-3xl">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-start justify-between gap-6 p-7 text-left md:p-9"
      >
        <div>
          <p className="font-mono text-xs text-accent">
            {thesis.type} · {thesis.year}
          </p>
          <h3 className="mt-3 text-balance text-xl font-semibold leading-snug tracking-tight md:text-2xl">{thesis.title}</h3>
          <p className="mt-2 text-sm text-muted">{author} — {thesis.institution}</p>
        </div>
        <ChevronDown className={cn("mt-1 size-5 shrink-0 text-subtle transition-transform duration-300", open && "rotate-180")} />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-line px-7 pb-7 pt-6 md:px-9 md:pb-9">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">Abstract</p>
              <p className="mt-3 max-w-3xl text-pretty leading-relaxed text-muted">{thesis.abstract}</p>
              <ul className="mt-5 flex flex-wrap gap-1.5">
                {thesis.keywords.map((k) => (
                  <li key={k} className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[11px] text-muted">
                    {k}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap items-center gap-2">
                {thesis.repoUrl && (
                <a
                  href={thesis.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-fg px-3 py-1 text-[12px] font-medium text-bg hover:opacity-90"
                >
                  <GithubIcon className="size-3.5" /> Source code
                </a>
                )}
                {thesis.bibtex && <CopyCitation label="Copy BibTeX" text={thesis.bibtex} />}
                {thesis.apa && <CopyCitation label="Copy APA" text={thesis.apa} />}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
