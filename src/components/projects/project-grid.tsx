"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, ExternalLink, FileText } from "lucide-react";
import { GithubIcon } from "@/components/icons";
import type { ProjectCardData } from "@/lib/types";
import { cn } from "@/lib/utils";

function ProjectCard({ project, index }: { project: ProjectCardData; index: number }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [index % 2 ? 18 : 10, index % 2 ? -18 : -10]);

  return (
    <motion.article
      ref={ref}
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.3 }}
      style={reduce ? undefined : { y }}
      className="glass group relative flex flex-col overflow-hidden rounded-3xl transition-[border-color,transform] duration-300 hover:border-line-strong"
    >
      {project.coverImage && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={project.coverImage} alt={project.coverAlt} className="aspect-[16/9] w-full border-b border-line object-cover" loading="lazy" />
      )}
      <div className="flex flex-1 flex-col p-7">
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-lg font-semibold leading-snug tracking-tight">
            <Link href={`/projects/${project.slug}`} className="after:absolute after:inset-0">
              {project.title}
            </Link>
          </h3>
          <ArrowUpRight className="size-5 shrink-0 text-subtle transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
        </div>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{project.summary}</p>
        <ul className="mt-6 flex flex-wrap gap-1.5">
          {project.status && (
            <li className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 font-mono text-[11px] text-accent">{project.status}</li>
          )}
          {project.techStack.slice(0, 5).map((t) => (
            <li key={t} className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[11px] text-muted">
              {t}
            </li>
          ))}
        </ul>
        {(project.liveUrl || project.repoUrl || project.paperUrl) && (
          <div className="relative z-10 mt-6 flex gap-4 border-t border-line pt-4 text-xs">
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-muted hover:text-fg">
                <ExternalLink className="size-3.5" /> Live
              </a>
            )}
            {project.repoUrl && (
              <a href={project.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-muted hover:text-fg">
                <GithubIcon className="size-3.5" /> Code
              </a>
            )}
            {project.paperUrl && (
              <a href={project.paperUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-muted hover:text-fg">
                <FileText className="size-3.5" /> Paper
              </a>
            )}
          </div>
        )}
      </div>
    </motion.article>
  );
}

/** Filterable project grid. Filters are derived from the most common tech tags. */
export function ProjectGrid({
  projects,
  filterId = "projects",
  maxFilters = 5,
}: {
  projects: ProjectCardData[];
  filterId?: string;
  maxFilters?: number;
}) {
  const filters = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of projects) for (const t of p.techStack) counts.set(t, (counts.get(t) ?? 0) + 1);
    return [
      "All",
      ...[...counts.entries()]
        .filter(([, n]) => n > 1)
        .sort((a, b) => b[1] - a[1])
        .slice(0, maxFilters)
        .map(([t]) => t),
    ];
  }, [projects, maxFilters]);

  const [active, setActive] = useState("All");
  const visible = active === "All" ? projects : projects.filter((p) => p.techStack.includes(active));

  if (projects.length === 0) {
    return <p className="rounded-3xl border border-dashed border-line p-10 text-center text-sm text-muted">No projects yet.</p>;
  }

  return (
    <div>
      {filters.length > 2 && (
        <div role="tablist" aria-label="Filter projects" className="mb-8 flex flex-wrap gap-1.5">
          {filters.map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={active === f}
              onClick={() => setActive(f)}
              className={cn(
                "relative rounded-full px-4 py-1.5 text-sm transition-colors",
                active === f ? "text-bg" : "text-muted hover:text-fg",
              )}
            >
              {active === f && (
                <motion.span layoutId={`filter-${filterId}`} className="absolute inset-0 -z-10 rounded-full bg-fg" />
              )}
              {f}
            </button>
          ))}
        </div>
      )}
      <motion.div layout className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence initial={false}>
          {visible.map((p, i) => (
            <ProjectCard key={p.id} project={p} index={i} />
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
