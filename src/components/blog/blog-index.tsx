"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { PostCard } from "@/components/blog/post-card";
import type { PostCardData } from "@/lib/types";
import { cn } from "@/lib/utils";

export function BlogIndex({ posts, categories, allLabel }: { posts: PostCardData[]; categories: { value: string; label: string }[]; allLabel: string }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("ALL");
  const q = useDeferredValue(query.trim().toLowerCase());
  const tabs = [{ value: "ALL", label: allLabel }, ...categories];
  const labelOf = (v: string) => categories.find((c) => c.value === v)?.label ?? v;

  const filtered = useMemo(
    () =>
      posts.filter((p) => {
        if (category !== "ALL" && p.category !== category) return false;
        if (!q) return true;
        return [p.title, p.excerpt, ...p.tags].join(" ").toLowerCase().includes(q);
      }),
    [posts, category, q],
  );

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div role="tablist" aria-label="Filter by category" className="flex flex-wrap gap-1.5">
          {tabs.map((c) => (
            <button
              key={c.value}
              role="tab"
              aria-selected={category === c.value}
              onClick={() => setCategory(c.value)}
              className={cn(
                "relative rounded-full px-4 py-1.5 text-sm transition-colors",
                category === c.value ? "text-bg" : "text-muted hover:text-fg",
              )}
            >
              {category === c.value && <motion.span layoutId="blog-filter" className="absolute inset-0 -z-10 rounded-full bg-fg" />}
              {c.label}
            </button>
          ))}
        </div>
        <label className="glass flex items-center gap-2 rounded-full px-4 py-2 md:w-72">
          <Search className="size-4 text-subtle" />
          <span className="sr-only">Search posts</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles…"
            className="w-full bg-transparent text-sm outline-none placeholder:text-subtle"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
              <X className="size-3.5 text-subtle hover:text-fg" />
            </button>
          )}
        </label>
      </div>

      <motion.ul layout className="-mx-6 divide-y divide-line">
        <AnimatePresence initial={false}>
          {filtered.map((p) => (
            <motion.li
              key={p.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <PostCard post={p} categoryLabel={labelOf(p.category)} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {filtered.length === 0 && (
        <p className="rounded-3xl border border-dashed border-line p-10 text-center text-sm text-muted">
          No articles match{q ? ` “${query}”` : " this category"} yet.
        </p>
      )}
    </div>
  );
}
