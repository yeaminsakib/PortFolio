import Link from "next/link";
import { ArrowUpRight, BookOpen, FolderGit2, MapPin, ShieldCheck } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { TiltCard } from "@/components/motion/tilt-card";
import { TechMarquee } from "@/components/home/tech-marquee";
import { Inline } from "@/components/inline";
import { SectionHeading } from "@/components/section-heading";
import { Tag } from "@/components/ui";
import type { PostCardData, ProjectCardData } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export type HighlightsConfig = {
  showIntro: boolean;
  introLabel: string;
  introText: string;
  showLocation: boolean;
  locationNote: string;
  showStats: boolean;
  showToolbox: boolean;
  toolboxLabel: string;
  showProjects: boolean;
  projectsLabel: string;
  projectsLimit: number | null;
  showPosts: boolean;
  postsLabel: string;
  postsLimit: number | null;
};

export function Bento({
  id,
  eyebrow,
  title,
  description,
  config,
  location,
  stats,
  toolbox,
  projects,
  posts,
  categoryLabel,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  description: string;
  config: HighlightsConfig;
  location: string;
  stats: { id: string; value: string; label: string }[];
  toolbox: string[];
  projects: ProjectCardData[];
  posts: PostCardData[];
  categoryLabel: (value: string) => string;
}) {
  const shownProjects = projects.slice(0, config.projectsLimit ?? 4);
  const shownPosts = posts.slice(0, config.postsLimit ?? 3);
  const hasIntro = config.showIntro && (config.introText || (config.showLocation && location));
  const hasStats = config.showStats && stats.length > 0;

  return (
    <section id={id || undefined} className="mx-auto max-w-6xl px-6 py-20 md:py-28">
      {(eyebrow || title) && <SectionHeading eyebrow={eyebrow} title={title} description={description} />}

      <Stagger className="grid auto-rows-[minmax(0,auto)] gap-4 md:grid-cols-6">
        {hasIntro && (
          <StaggerItem className={hasStats ? "md:col-span-4" : "md:col-span-6"}>
            <TiltCard className="p-7">
              <div className="flex h-full flex-col justify-between gap-8">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="size-5 text-accent" />
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-subtle">{config.introLabel}</span>
                </div>
                {config.introText && (
                  <p className="text-balance text-xl font-medium leading-snug tracking-tight md:text-2xl">
                    <Inline text={config.introText} />
                  </p>
                )}
                {config.showLocation && location && (
                  <p className="inline-flex items-center gap-2 font-mono text-xs text-subtle">
                    <MapPin className="size-3.5" /> {location}
                    {config.locationNote && ` · ${config.locationNote}`}
                  </p>
                )}
              </div>
            </TiltCard>
          </StaggerItem>
        )}

        {hasStats && (
          <StaggerItem className={hasIntro ? "md:col-span-2" : "md:col-span-6"}>
            <TiltCard className="p-7">
              <dl className="grid h-full grid-cols-2 gap-x-4 gap-y-6">
                {stats.map((s) => (
                  <div key={s.id}>
                    <dt className="sr-only">{s.label}</dt>
                    <dd className="font-mono text-2xl font-semibold tracking-tight">{s.value}</dd>
                    <dd className="mt-1 text-xs leading-snug text-muted">{s.label}</dd>
                  </div>
                ))}
              </dl>
            </TiltCard>
          </StaggerItem>
        )}

        {config.showToolbox && toolbox.length > 0 && (
          <StaggerItem className="md:col-span-6">
            <TiltCard className="py-6" max={2}>
              <p className="mb-4 px-7 font-mono text-xs uppercase tracking-[0.18em] text-subtle">{config.toolboxLabel}</p>
              <TechMarquee items={toolbox} />
            </TiltCard>
          </StaggerItem>
        )}

        {config.showProjects && (
          <StaggerItem className={config.showPosts ? "md:col-span-4" : "md:col-span-6"}>
            <TiltCard className="p-7" max={3}>
              <div className="mb-5 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-subtle">
                  <FolderGit2 className="size-4 text-accent" /> {config.projectsLabel}
                </span>
                <Link href="/professional#projects" className="text-xs text-muted hover:text-fg">
                  View all →
                </Link>
              </div>
              <ul className="divide-y divide-line">
                {shownProjects.length === 0 && <li className="py-4 text-sm text-muted">Projects will appear here.</li>}
                {shownProjects.map((p) => (
                  <li key={p.id}>
                    <Link href={`/projects/${p.slug}`} className="group/row flex items-start justify-between gap-4 py-4">
                      <div>
                        <p className="font-medium tracking-tight transition-colors group-hover/row:text-accent">{p.title}</p>
                        <p className="mt-1 line-clamp-1 text-sm text-muted">{p.summary}</p>
                      </div>
                      <span className="flex shrink-0 items-center gap-2">
                        <Tag className="hidden sm:inline-flex">{p.track === "ACADEMIC" ? "Research" : "Client"}</Tag>
                        <ArrowUpRight className="size-4 text-subtle transition-transform group-hover/row:-translate-y-0.5 group-hover/row:translate-x-0.5" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </TiltCard>
          </StaggerItem>
        )}

        {config.showPosts && (
          <StaggerItem className={config.showProjects ? "md:col-span-2" : "md:col-span-6"}>
            <TiltCard className="p-7" max={3}>
              <div className="mb-5 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-subtle">
                  <BookOpen className="size-4 text-accent" /> {config.postsLabel}
                </span>
                <Link href="/blog" className="text-xs text-muted hover:text-fg">
                  Blog →
                </Link>
              </div>
              <ul className="space-y-5">
                {shownPosts.length === 0 && <li className="text-sm text-muted">Posts coming soon.</li>}
                {shownPosts.map((p) => (
                  <li key={p.id}>
                    <Link href={`/blog/${p.slug}`} className="group/post block">
                      <p className="font-mono text-[11px] text-subtle">
                        {formatDate(p.createdAt)} · {categoryLabel(p.category)}
                      </p>
                      <p className="mt-1 text-sm font-medium leading-snug transition-colors group-hover/post:text-accent">{p.title}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </TiltCard>
          </StaggerItem>
        )}
      </Stagger>
    </section>
  );
}
