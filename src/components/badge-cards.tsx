"use client";

import { useEffect, useRef, useState } from "react";
import { Award, ExternalLink, FileText } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion/reveal";

export type BadgeCard = { id: string; title: string; issuer: string; date: string; description: string; image: string; url: string };

/** Picture with a fallback: the file may be a PDF, or the link may not point at an image. */
function BadgeImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  // The browser can give up on the picture before React is listening for onError.
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth === 0) setFailed(true);
  }, []);
  if (!src || failed) {
    const Fallback = src ? FileText : Award;
    return <Fallback className="size-14 text-accent" aria-hidden />;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className="max-h-full max-w-full object-contain" />;
}

export function BadgeCards({ items }: { items: BadgeCard[] }) {
  return (
    <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((x) => (
        <StaggerItem key={x.id} className="h-full">
          <article className="glass flex h-full flex-col overflow-hidden rounded-3xl transition-colors hover:border-line-strong">
            {x.image ? (
              <a href={x.image} target="_blank" rel="noreferrer" aria-label={`Open the badge for ${x.title}`} className="flex h-44 items-center justify-center border-b border-line bg-card p-4">
                <BadgeImage src={x.image} alt={`${x.title} badge`} />
              </a>
            ) : (
              <div className="flex h-44 items-center justify-center border-b border-line bg-card p-4">
                <BadgeImage src="" alt="" />
              </div>
            )}
            <div className="flex flex-1 flex-col gap-2 p-5">
              {x.date && <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">{x.date}</p>}
              <h3 className="font-medium tracking-tight">{x.title}</h3>
              {x.issuer && <p className="text-sm text-muted">{x.issuer}</p>}
              {x.description && <p className="line-clamp-3 text-sm text-muted">{x.description}</p>}
              {x.url && (
                <a href={x.url} target="_blank" rel="noreferrer" className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm text-accent hover:underline">
                  View credential <ExternalLink className="size-3.5" aria-hidden />
                  <span className="sr-only">for {x.title}</span>
                </a>
              )}
            </div>
          </article>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
