import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, FileText } from "lucide-react";
import { GithubIcon } from "@/components/icons";
import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui";
import { getSettings } from "@/lib/cms/data";
import { prisma } from "@/lib/prisma";
import { renderMarkdown } from "@/lib/markdown";
import { safe, toLines, toList } from "@/lib/utils";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

async function getProject(slug: string) {
  return safe(() => prisma.project.findFirst({ where: { slug, visible: true } }), null);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: "Project not found" };
  const seo = await getSettings("seo");
  const image = project.ogImage || project.coverImage || seo.ogImage;
  const description = project.seoDescription || project.summary;
  return {
    title: project.seoTitle || project.title,
    description,
    alternates: project.canonical ? { canonical: project.canonical } : undefined,
    robots: !seo.allowIndexing || project.noindex ? { index: false, follow: true } : undefined,
    openGraph: { title: project.seoTitle || project.title, description, images: image ? [{ url: image, alt: project.coverAlt || project.title }] : undefined },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  const html = await renderMarkdown(project.content);
  const stack = toList(project.techStack);
  const gallery = toLines(project.gallery);
  const back = project.track === "ACADEMIC" ? { href: "/academic#projects", label: "Academic" } : { href: "/professional#projects", label: "Professional" };

  return (
    <article className="mx-auto max-w-3xl px-6 pt-36 pb-28">
      <Reveal>
        <Link href={back.href} className="inline-flex items-center gap-2 font-mono text-xs text-muted transition-colors hover:text-fg">
          <ArrowLeft className="size-3.5" /> {back.label} work
        </Link>
        <p className="mt-8 font-mono text-xs uppercase tracking-[0.2em] text-accent">
          {[project.track === "ACADEMIC" ? "Research project" : "Case study", project.category, project.status].filter(Boolean).join(" · ")}
        </p>
        <h1 className="mt-4 text-balance text-4xl font-semibold tracking-tight md:text-5xl">{project.title}</h1>
        <p className="mt-5 text-pretty text-lg text-muted">{project.summary}</p>

        <div className="mt-8 grid gap-6 rounded-3xl border border-line p-6 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">Tech stack</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {stack.map((t) => (
                <li key={t} className="rounded-full border border-line bg-card px-2.5 py-0.5 font-mono text-[11px] text-muted">
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap gap-2">
            {project.liveUrl && (
              <ButtonLink href={project.liveUrl} external className="px-4 py-2">
                <ExternalLink className="size-4" /> Live demo
              </ButtonLink>
            )}
            {project.repoUrl && (
              <ButtonLink href={project.repoUrl} external variant="secondary" className="px-4 py-2">
                <GithubIcon className="size-4" /> GitHub
              </ButtonLink>
            )}
            {project.paperUrl && (
              <ButtonLink href={project.paperUrl} external variant="secondary" className="px-4 py-2">
                <FileText className="size-4" /> Paper
              </ButtonLink>
            )}
          </div>
        </div>
      </Reveal>

      {project.coverImage && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={project.coverImage} alt={project.coverAlt ?? ""} className="mt-10 w-full rounded-3xl border border-line" />
      )}

      {gallery.length > 0 && (
        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {gallery.map((src) => (
            <li key={src}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={project.title} className="aspect-[16/10] w-full rounded-2xl border border-line object-cover" loading="lazy" />
            </li>
          ))}
        </ul>
      )}

      <Reveal delay={0.1}>
        <div className="prose prose-zinc mt-12 dark:prose-invert prose-article" dangerouslySetInnerHTML={{ __html: html }} />
      </Reveal>

      <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
        <p className="text-muted">Want something like this for your team?</p>
        <ButtonLink href={project.track === "ACADEMIC" ? "/contact?type=academic" : "/contact?type=freelance"}>
          {project.track === "ACADEMIC" ? "Discuss this research" : "Start a project"}
        </ButtonLink>
      </div>
    </article>
  );
}
