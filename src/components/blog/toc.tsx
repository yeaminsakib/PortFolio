"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { TocItem } from "@/lib/markdown";
import { cn } from "@/lib/utils";

export function TableOfContents({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const headings = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => !!el);
    if (!headings.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-90px 0px -65% 0px" },
    );
    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <nav aria-label="Table of contents">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">On this page</p>
      <ul className="mt-4 space-y-0.5 border-l border-line">
        {items.map((item) => (
          <li key={item.id} className="relative">
            {active === item.id && (
              <motion.span layoutId="toc-indicator" className="absolute -left-px top-0 h-full w-px bg-accent" />
            )}
            <a
              href={`#${item.id}`}
              className={cn(
                "block py-1.5 text-[13px] leading-snug transition-colors",
                item.level === 3 ? "pl-7" : "pl-4",
                active === item.id ? "text-fg" : "text-muted hover:text-fg",
              )}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
