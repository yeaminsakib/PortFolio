"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type PageMenuItem = { id: string; label: string };

/**
 * Second menu under the header: jumps to the sections of the current page and
 * highlights the one being read. It floats (zero height), so the page layout does not move.
 */
export function PageMenu({ items }: { items: PageMenuItem[] }) {
  const [active, setActive] = useState<string | null>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let current: string | null = null;
      for (const item of items) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.3) current = item.id;
      }
      // At the very bottom the last section is the one being read, even if it is short.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = items[items.length - 1]?.id ?? current;
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  // Keep the highlighted item in view when the row scrolls sideways on small screens.
  useEffect(() => {
    const box = list.current;
    const el = box?.querySelector<HTMLElement>("[aria-current=true]");
    if (box && el) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" });
  }, [active]);

  return (
    <>
      {/* Anchored headings stop below both menus instead of hiding behind them. */}
      <style dangerouslySetInnerHTML={{ __html: "[id]{scroll-margin-top:calc(8.5rem + var(--banner-h,0px))}" }} />
      <div className="sticky z-40 h-0" style={{ top: "calc(var(--banner-h, 0px) + 4.5rem)" }}>
        <nav aria-label="On this page" className="pointer-events-none flex justify-center px-4">
          <ul ref={list} className="glass bg-bg/90 pointer-events-auto flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border border-line p-1 shadow-md shadow-black/5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {items.map((item) => (
              <li key={item.id} className="shrink-0">
                <a
                  href={`#${item.id}`}
                  aria-current={active === item.id ? "true" : undefined}
                  onClick={() => setActive(item.id)}
                  className={cn(
                    "block whitespace-nowrap rounded-full px-3 py-1 text-xs transition-colors",
                    active === item.id ? "bg-fg text-bg" : "text-fg hover:bg-card-hover",
                  )}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
