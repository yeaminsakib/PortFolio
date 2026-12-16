"use client";

import { useEffect, useRef } from "react";

const COPY_ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
const CHECK_ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';

/**
 * Renders the article HTML, adds copy buttons to code blocks and
 * records one view per browser session.
 */
export function ArticleBody({ html, slug }: { html: string; slug: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const cleanups: (() => void)[] = [];
    root.querySelectorAll("pre").forEach((pre) => {
      if (pre.parentElement?.querySelector(":scope > .code-copy")) return;
      const host = pre.parentElement?.matches("figure") ? pre.parentElement : pre;
      host.classList.add("relative", "group/code");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "code-copy absolute right-3 top-3 z-10 grid size-8 place-items-center rounded-lg border border-line bg-bg/80 text-muted opacity-0 backdrop-blur transition-opacity hover:text-fg focus:opacity-100 group-hover/code:opacity-100";
      btn.setAttribute("aria-label", "Copy code");
      btn.innerHTML = COPY_ICON;
      const onClick = async () => {
        await navigator.clipboard.writeText(pre.innerText).catch(() => undefined);
        btn.innerHTML = CHECK_ICON;
        btn.classList.add("text-accent");
        setTimeout(() => {
          btn.innerHTML = COPY_ICON;
          btn.classList.remove("text-accent");
        }, 1500);
      };
      btn.addEventListener("click", onClick);
      host.appendChild(btn);
      cleanups.push(() => {
        btn.removeEventListener("click", onClick);
        btn.remove();
      });
    });
    return () => cleanups.forEach((fn) => fn());
  }, [html]);

  useEffect(() => {
    const key = `viewed:${slug}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* storage unavailable — still count */
    }
    fetch(`/api/posts/${encodeURIComponent(slug)}/view`, { method: "POST", keepalive: true }).catch(() => undefined);
  }, [slug]);

  return (
    <div
      ref={ref}
      className="prose prose-zinc dark:prose-invert prose-article"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
