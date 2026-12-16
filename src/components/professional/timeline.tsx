"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";

export type TimelineItem = {
  id: string;
  role: string;
  org: string;
  location: string;
  period: string;
  points: string[];
  achievements: string[];
  tags: string[];
  logo: string | null;
};

export function Timeline({ items }: { items: TimelineItem[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <ol ref={ref} className="relative ml-3 space-y-12 border-l border-line pl-8 md:ml-4 md:pl-12">
      <motion.span
        aria-hidden
        style={{ scaleY }}
        className="absolute -left-px top-0 h-full w-px origin-top bg-gradient-to-b from-accent via-accent to-transparent"
      />
      {items.map((job, i) => (
        <motion.li
          key={job.id}
          initial={{ opacity: 0, x: -12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, delay: i * 0.05 }}
          className="relative"
        >
          <span className="absolute -left-[calc(2rem+5px)] top-1.5 size-2.5 rounded-full border-2 border-bg bg-accent ring-4 ring-accent/15 md:-left-[calc(3rem+5px)]" />
          {job.period && <p className="font-mono text-xs text-subtle">{job.period}</p>}
          <div className="mt-2 flex items-start gap-3">
            {job.logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={job.logo} alt="" className="mt-1 size-9 shrink-0 rounded-lg border border-line object-contain" loading="lazy" />
            )}
            <div>
              <h3 className="text-xl font-semibold tracking-tight">{job.role}</h3>
              <p className="text-muted">{[job.org, job.location].filter(Boolean).join(" · ")}</p>
            </div>
          </div>
          {job.points.length > 0 && (
            <ul className="mt-4 space-y-2">
              {job.points.map((pt) => (
                <li key={pt} className="flex gap-3 text-sm leading-relaxed text-muted">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-subtle" />
                  {pt}
                </li>
              ))}
            </ul>
          )}
          {job.achievements.length > 0 && (
            <ul className="mt-3 space-y-2">
              {job.achievements.map((pt) => (
                <li key={pt} className="flex gap-3 text-sm leading-relaxed text-muted">
                  <span className="shrink-0 text-accent">→</span>
                  {pt}
                </li>
              ))}
            </ul>
          )}
          {job.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {job.tags.map((t) => (
                <span key={t} className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[11px] text-muted">
                  {t}
                </span>
              ))}
            </div>
          )}
        </motion.li>
      ))}
    </ol>
  );
}
