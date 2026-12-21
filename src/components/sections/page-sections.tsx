import Link from "next/link";
import { Award, Clock, ExternalLink, FileText, GraduationCap, Languages, Mail, MapPin, Phone } from "lucide-react";
import { ProjectGrid } from "@/components/projects/project-grid";
import { Services } from "@/components/professional/services";
import { Timeline } from "@/components/professional/timeline";
import { SkillsGrid } from "@/components/skills-grid";
import { ThesisCard, type Thesis } from "@/components/academic/thesis-card";
import { Hero, type HeroConfig } from "@/components/home/hero";
import { DualPath, type PathCard } from "@/components/home/dual-path";
import { Bento, type HighlightsConfig } from "@/components/home/bento";
import { BadgeCards } from "@/components/badge-cards";
import { PageMenu, type PageMenuItem } from "@/components/page-menu";
import { MapEmbed, mapEmbedSrc } from "@/components/contact/map-embed";
import { BlogIndex } from "@/components/blog/blog-index";
import { PostCard } from "@/components/blog/post-card";
import { ContactForm } from "@/components/contact/contact-form";
import { LocalTime } from "@/components/contact/local-time";
import { CopyEmail } from "@/components/copy-email";
import { Inline } from "@/components/inline";
import { Magnetic } from "@/components/motion/magnetic";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { TiltCard } from "@/components/motion/tilt-card";
import { PageHeader, SectionHeading } from "@/components/section-heading";
import { ButtonLink, Section } from "@/components/ui";
import { Markdown } from "@/components/markdown";
import { Icon, PlatformIcon } from "@/lib/cms/icons";
import { getPageSections, getSettings, getSocials, loadSectionData, resolveUrl, type SectionRow } from "@/lib/cms/data";
import { formatPeriod } from "@/lib/cms/resources";
import { NO_MENU_TYPES, getSectionDef, type DataKey } from "@/lib/cms/sections";
import { toPostCard, toProjectCard } from "@/lib/types";
import { cn, toLines, toList } from "@/lib/utils";

type Cfg = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
type Button = { label: string; url: string; style: string; icon?: string; download?: boolean };

/** Config string lists are stored as arrays. */
const strs = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.trim() !== "") : []);

const isExternal = (url: string) => /^https?:\/\//i.test(url);

function Buttons({ list, cv, className }: { list: Button[] | undefined; cv: { cvAcademic: string; cvProfessional: string }; className?: string }) {
  if (!list?.length) return null;
  return (
    <>
      {list.map((b, i) => {
        const href = resolveUrl(b.url, cv);
        return (
          <ButtonLink
            key={i}
            href={href}
            variant={b.style === "secondary" ? "secondary" : "primary"}
            download={b.download || undefined}
            external={!b.download && isExternal(href)}
            className={className}
          >
            {b.icon && <Icon name={b.icon} className="size-4" />}
            {b.label}
          </ButtonLink>
        );
      })}
    </>
  );
}

/**
 * Renders every visible section of a page, in the order set in the admin panel.
 * All text, images and lists come from the database.
 */
const clip = (s: string) => (s.length > 22 ? `${s.slice(0, 21)}…` : s);
const sentence = (s: string) => s.replace(/[-_]+/g, " ").replace(/^./, (c) => c.toUpperCase());

export async function PageSections({ pageKey, contactTab }: { pageKey: string; contactTab?: "FREELANCE" | "ACADEMIC" }) {
  const sections = await getPageSections(pageKey);
  const needs = new Set<DataKey>();
  for (const s of sections) for (const k of getSectionDef(s.type)?.needs ?? []) needs.add(k);

  const [data, general, blog, contactSettings, socials, header] = await Promise.all([
    loadSectionData(needs),
    getSettings("general"),
    getSettings("blog"),
    getSettings("contact"),
    getSocials(),
    getSettings("header"),
  ]);
  const cv = { cvAcademic: general.cvAcademic, cvProfessional: general.cvProfessional };
  const categoryLabel = (v: string) => blog.categories.find((c) => c.value === v)?.label ?? v;

  // Sections that can be jumped to from the "on this page" menu. One without an anchor gets its type as id.
  const menu: (PageMenuItem & { sectionId: string })[] = [];
  const used = new Set<string>();
  const autoId = new Map<string, string>();
  for (const s of sections) {
    const mc = s.config as Cfg;
    if (NO_MENU_TYPES.has(s.type) || mc.inMenu === false || !(s.anchor || s.eyebrow || s.title || mc.menuLabel)) continue;
    let id = s.anchor || s.type;
    for (let n = 2; used.has(id); n++) id = `${s.anchor || s.type}-${n}`;
    used.add(id);
    if (!s.anchor) autoId.set(s.id, id);
    menu.push({ id, sectionId: s.id, label: clip(String(mc.menuLabel ?? "").trim() || s.eyebrow || s.title || sentence(s.anchor)) });
  }

  const out: React.ReactNode[] = [];
  sections.forEach((s, i) => {
    const prev = sections[i - 1];
    // The first block under a page header sits closer to it.
    const tight = prev?.type === "page-header" ? "pt-6" : undefined;
    const c = s.config as Cfg;
    const id = s.anchor || autoId.get(s.id) || undefined;
    const heading = (s.eyebrow || s.title) && <SectionHeading eyebrow={s.eyebrow} title={s.title} description={s.description ? <Inline text={s.description} /> : undefined} />;
    let node: React.ReactNode = null;

    switch (s.type) {
      case "hero":
        node = <Hero config={c as HeroConfig} availability={general.availability} email={general.email} scrollTo={sections[i + 1]?.anchor ? `#${sections[i + 1].anchor}` : undefined} />;
        break;

      case "page-header":
        node = (
          <PageHeader eyebrow={s.eyebrow} title={s.title} description={s.description ? <Inline text={s.description} /> : undefined}>
            <Buttons list={c.buttons} cv={cv} />
          </PageHeader>
        );
        break;

      case "path-cards":
        node = <DualPath id={id} cards={(c.cards ?? []) as PathCard[]} />;
        break;

      case "highlights":
        node = (
          <Bento
            id={id}
            eyebrow={s.eyebrow}
            title={s.title}
            description={s.description}
            config={c as HighlightsConfig}
            location={general.location}
            stats={data.stats.map((x) => ({ id: x.id, value: x.value, label: x.label }))}
            toolbox={data.skills.filter((x) => x.featured).map((x) => x.name)}
            projects={data.projects.filter((p) => p.featured).map(toProjectCard)}
            posts={data.posts.map(toPostCard)}
            categoryLabel={categoryLabel}
          />
        );
        break;

      case "stats":
        node = (
          <Section id={id} className={tight}>
            {heading}
            <Stagger className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {data.stats.map((x) => (
                <StaggerItem key={x.id}>
                  <TiltCard className="p-7">
                    <p className="font-mono text-3xl font-semibold tracking-tight">{x.value}</p>
                    <p className="mt-2 text-sm text-muted">{x.label}</p>
                  </TiltCard>
                </StaggerItem>
              ))}
            </Stagger>
          </Section>
        );
        if (!data.stats.length) node = null;
        break;

      case "services": {
        const items = data.services.filter((x) => !c.onlyFeatured || x.featured);
        if (!items.length) break;
        node = (
          <Section id={id} className={tight}>
            {heading}
            <Services items={items.map((x) => ({ id: x.id, title: x.title, description: x.description, icon: x.icon, image: x.image, deliverables: x.deliverables }))} />
          </Section>
        );
        break;
      }

      case "experience": {
        const items = data.experience.slice(0, c.limit ?? undefined);
        if (!items.length) break;
        node = (
          <Section id={id} className={tight}>
            <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
              <SectionHeading className="lg:sticky lg:top-32 lg:self-start" eyebrow={s.eyebrow} title={s.title} description={s.description ? <Inline text={s.description} /> : undefined} />
              <Timeline
                items={items.map((x) => ({
                  id: x.id,
                  role: x.role,
                  org: x.company,
                  location: x.location,
                  period: formatPeriod(x.startDate, x.endDate, x.current, x.periodLabel),
                  points: toLines(x.responsibilities),
                  achievements: toLines(x.achievements),
                  tags: toList(x.tags),
                  logo: x.logo,
                }))}
              />
            </div>
          </Section>
        );
        break;
      }

      case "education": {
        if (!data.education.length) break;
        node = (
          <Section id={id} className={tight}>
            {heading}
            <Stagger className="divide-y divide-line overflow-hidden rounded-3xl border border-line">
              {data.education.map((e) => {
                const period = formatPeriod(e.startDate, e.endDate, e.current, "", "year");
                return (
                  <StaggerItem key={e.id} className="grid gap-2 bg-card p-7 md:grid-cols-[1fr_auto] md:items-start md:gap-8">
                    <div className="flex gap-4">
                      {e.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={e.logo} alt="" className="mt-0.5 size-8 shrink-0 rounded-lg border border-line object-contain" loading="lazy" />
                      ) : (
                        <GraduationCap className="mt-1 size-5 shrink-0 text-accent" />
                      )}
                      <div>
                        <h3 className="font-semibold tracking-tight">{e.degree}</h3>
                        <p className="text-sm text-muted">{[e.institution, e.department].filter(Boolean).join(" · ")}</p>
                        {e.description && <p className="mt-2 text-sm text-muted">{e.description}</p>}
                      </div>
                    </div>
                    <div className="flex flex-row gap-3 pl-9 md:flex-col md:items-end md:pl-0">
                      {period && <span className="font-mono text-xs text-subtle">{period}</span>}
                      {e.result && <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 font-mono text-[11px] text-accent">{e.result}</span>}
                    </div>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </Section>
        );
        break;
      }

      case "projects": {
        const wanted = data.projects.filter((p) => (c.source === "ALL" || !c.source ? true : c.source === "FEATURED" ? p.featured : p.track === c.source));
        const list = wanted.slice(0, c.limit ?? undefined);
        const tags = (c.tags ?? []) as string[];
        node = (
          <Section id={id} className={tight}>
            {heading}
            <ProjectGrid projects={list.map(toProjectCard)} filterId={c.filterId || "projects"} />
            {tags.length > 0 && (
              <Reveal className="mt-12">
                {c.tagsLabel && <p className="font-mono text-xs uppercase tracking-[0.18em] text-subtle">{c.tagsLabel}</p>}
                <ul className="mt-4 flex flex-wrap gap-2">
                  {tags.map((t) => (
                    <li key={t} className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">
                      {t}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </Section>
        );
        break;
      }

      case "skills": {
        const groups = new Map<string, typeof data.skills>();
        for (const sk of data.skills) groups.set(sk.category, [...(groups.get(sk.category) ?? []), sk]);
        node = (
          <Section id={id} className={tight}>
            {heading}
            <SkillsGrid
              showLevels={c.showLevels !== false}
              groups={[...groups].map(([title, items]) => ({ title, items: items.map((x) => ({ id: x.id, name: x.name, icon: x.icon, level: x.level, description: x.description })) }))}
            />
          </Section>
        );
        break;
      }

      case "certifications": {
        const langs = (c.languages ?? []) as { name: string; level: string }[];
        const showLangs = c.showLanguages && langs.length > 0;
        const when = (x: (typeof data.certifications)[number]) => (x.issueDate ?? x.createdAt).getTime();
        const certs = c.order === "newest" ? [...data.certifications].sort((a, b) => when(b) - when(a)) : data.certifications;
        const dateText = (x: (typeof certs)[number]) => x.dateLabel || (x.issueDate ? String(x.issueDate.getUTCFullYear()) : "");
        if (c.layout === "cards") {
          node = (
            <Section id={id} className={tight}>
              {heading}
              <BadgeCards items={certs.map((x) => ({ id: x.id, title: x.title, issuer: x.issuer, date: dateText(x), description: x.description, image: x.file ?? "", url: x.credentialUrl ?? "" }))} />
              {showLangs && (
                <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                  <Languages className="size-4 text-accent" aria-hidden />
                  {langs.map((l) => (
                    <span key={l.name}>
                      {l.name} <span className="font-mono text-xs text-subtle">{l.level}</span>
                    </span>
                  ))}
                </p>
              )}
              {c.note && <p className="mt-3 text-xs text-muted">{c.note}</p>}
            </Section>
          );
          break;
        }
        node = (
          <Section id={id} className={tight}>
            <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
              <div className="lg:sticky lg:top-32 lg:self-start">
                <SectionHeading eyebrow={s.eyebrow} title={s.title} />
                {showLangs && (
                  <Reveal className="glass rounded-3xl p-6">
                    <p className="flex items-center gap-2 text-sm font-semibold">
                      <Languages className="size-4 text-accent" /> {c.languagesTitle || "Languages"}
                    </p>
                    <ul className="mt-3 space-y-1.5">
                      {langs.map((l) => (
                        <li key={l.name} className="flex justify-between text-sm">
                          <span>{l.name}</span>
                          <span className="font-mono text-xs text-subtle">{l.level}</span>
                        </li>
                      ))}
                    </ul>
                    {c.note && <p className="mt-5 border-t border-line pt-4 text-xs text-muted">{c.note}</p>}
                  </Reveal>
                )}
                {!showLangs && c.note && <p className="text-xs text-muted">{c.note}</p>}
              </div>
              <Stagger className="space-y-3">
                {certs.map((x) => (
                  <StaggerItem key={x.id}>
                    <div className="glass flex gap-5 rounded-2xl p-5 transition-colors hover:border-line-strong">
                      <span className="w-16 shrink-0 pt-0.5 font-mono text-xs text-subtle">{x.dateLabel || (x.issueDate ? String(x.issueDate.getUTCFullYear()) : "")}</span>
                      <div className="flex-1">
                        <p className="flex items-start gap-2 font-medium tracking-tight">
                          <Award className="mt-0.5 size-4 shrink-0 text-accent" />
                          {x.title}
                        </p>
                        {x.issuer && <p className="mt-1 text-sm text-muted">{x.issuer}</p>}
                        {x.credentialId && <p className="mt-1 font-mono text-[11px] text-subtle">ID: {x.credentialId}</p>}
                        {x.description && <p className="mt-2 text-sm text-muted">{x.description}</p>}
                      </div>
                      <div className="flex flex-col items-center gap-2 self-start">
                        {x.credentialUrl && (
                          <a href={x.credentialUrl} target="_blank" rel="noreferrer" aria-label={`Verify ${x.title}`} className="text-subtle transition-colors hover:text-accent">
                            <ExternalLink className="size-4" />
                          </a>
                        )}
                        {x.file && (
                          <a href={x.file} target="_blank" rel="noreferrer" aria-label={`Open certificate for ${x.title}`} className="text-subtle transition-colors hover:text-accent">
                            <FileText className="size-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          </Section>
        );
        break;
      }

      case "achievements": {
        if (!data.achievements.length) break;
        node = (
          <Section id={id} className={tight}>
            {heading}
            <Stagger className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {data.achievements.map((a) => {
                const body = (
                  <TiltCard className="h-full p-7" max={3}>
                    <div className="flex items-center justify-between">
                      <span className="grid size-10 place-items-center rounded-xl border border-line bg-card-hover">
                        <Icon name={a.icon || "Trophy"} className="size-4 text-accent" />
                      </span>
                      {a.dateLabel && <span className="font-mono text-xs text-subtle">{a.dateLabel}</span>}
                    </div>
                    <h3 className="mt-5 font-semibold tracking-tight">{a.title}</h3>
                    {a.description && <p className="mt-2 text-sm text-muted">{a.description}</p>}
                  </TiltCard>
                );
                return (
                  <StaggerItem key={a.id}>
                    {a.url ? (
                      <a href={a.url} target={isExternal(a.url) ? "_blank" : undefined} rel="noreferrer" className="block h-full rounded-3xl">
                        {body}
                      </a>
                    ) : (
                      body
                    )}
                  </StaggerItem>
                );
              })}
            </Stagger>
          </Section>
        );
        break;
      }

      case "testimonials": {
        if (!data.testimonials.length) break;
        node = (
          <Section id={id} className={tight}>
            {heading}
            <Stagger className="grid gap-4 md:grid-cols-2">
              {data.testimonials.map((t) => (
                <StaggerItem key={t.id}>
                  <figure className="glass flex h-full flex-col justify-between gap-6 rounded-3xl p-7">
                    <blockquote className="text-pretty leading-relaxed text-muted">“{t.quote}”</blockquote>
                    <figcaption className="flex items-center gap-3">
                      {t.avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={t.avatar} alt="" className="size-10 rounded-full border border-line object-cover" loading="lazy" />
                      ) : (
                        <span className="grid size-10 place-items-center rounded-full border border-line font-mono text-xs">{t.name.slice(0, 1)}</span>
                      )}
                      <span>
                        <span className="block text-sm font-medium">{t.name}</span>
                        <span className="block text-xs text-subtle">{[t.role, t.company].filter(Boolean).join(" · ")}</span>
                      </span>
                    </figcaption>
                  </figure>
                </StaggerItem>
              ))}
            </Stagger>
          </Section>
        );
        break;
      }

      case "research": {
        const thesis = c.thesis as Thesis | undefined;
        node = (
          <Section id={id} className={tight}>
            {heading}
            {strs(c.interests).length > 0 && (
              <Reveal className="mb-8 flex flex-wrap gap-2">
                {(c.interests as string[]).map((r) => (
                  <span key={r} className="glass rounded-full px-4 py-1.5 text-sm">
                    {r}
                  </span>
                ))}
              </Reveal>
            )}
            {thesis?.title && (
              <Reveal>
                <ThesisCard thesis={thesis} author={general.siteName} />
              </Reveal>
            )}
            {c.note && <p className="mt-4 font-mono text-xs text-subtle">{c.note}</p>}
          </Section>
        );
        break;
      }

      case "about": {
        const image = c.image || general.profileImage;
        node = (
          <Section id={id} className={tight}>
            {heading}
            <div className={cn("grid gap-10", image && "lg:grid-cols-[1fr_1.6fr]")}>
              {image && (
                <Reveal>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={image} alt={c.imageAlt || general.profileImageAlt} className="aspect-square w-full max-w-sm rounded-3xl border border-line object-cover" />
                </Reveal>
              )}
              <Reveal className="space-y-6">
                {c.summary && <p className="text-pretty text-xl leading-relaxed">{c.summary}</p>}
                {c.bio && <Markdown source={c.bio} />}
                {c.careerGoals && (
                  <div className="glass rounded-2xl p-6">
                    <p className="font-mono text-xs uppercase tracking-[0.18em] text-subtle">Career goals</p>
                    <div className="mt-3">
                      <Markdown source={c.careerGoals} />
                    </div>
                  </div>
                )}
                {strs(c.facts).length > 0 && (
                  <ul className="flex flex-wrap gap-2">
                    {(c.facts as string[]).map((f) => (
                      <li key={f} className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">
                        {f}
                      </li>
                    ))}
                  </ul>
                )}
                {c.showCv && (
                  <div className="flex flex-wrap gap-3">
                    {general.cvProfessional && (
                      <ButtonLink href={general.cvProfessional} download>
                        Resume PDF
                      </ButtonLink>
                    )}
                    {general.cvAcademic && (
                      <ButtonLink href={general.cvAcademic} variant="secondary" download>
                        Academic CV
                      </ButtonLink>
                    )}
                  </div>
                )}
              </Reveal>
            </div>
          </Section>
        );
        break;
      }

      case "rich-text": {
        const pos = c.imagePosition as string;
        node = (
          <Section id={id} className={tight}>
            {heading}
            <div className={cn("grid items-start gap-10", c.image && pos !== "top" && "lg:grid-cols-2")}>
              {c.image && (
                <Reveal className={pos === "left" ? "lg:order-first" : pos === "right" ? "lg:order-last" : undefined}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.image} alt={c.imageAlt || ""} className="w-full rounded-3xl border border-line object-cover" loading="lazy" />
                </Reveal>
              )}
              <Reveal>
                <Markdown source={c.content ?? ""} />
              </Reveal>
            </div>
          </Section>
        );
        break;
      }

      case "cards": {
        const cols = c.columns === "2" ? "md:grid-cols-2" : c.columns === "4" ? "md:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-2 lg:grid-cols-3";
        node = (
          <Section id={id} className={tight}>
            {heading}
            <Stagger className={cn("grid gap-4", cols)}>
              {((c.cards ?? []) as Cfg[]).map((card, j) => (
                <StaggerItem key={j}>
                  <TiltCard className="h-full p-7" max={3}>
                    {card.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={card.image} alt="" className="mb-5 aspect-[16/9] w-full rounded-2xl border border-line object-cover" loading="lazy" />
                    ) : card.icon ? (
                      <span className="mb-5 grid size-11 place-items-center rounded-2xl border border-line bg-card-hover">
                        <Icon name={card.icon} className="size-5 text-accent" />
                      </span>
                    ) : null}
                    <h3 className="text-lg font-semibold tracking-tight">{card.title}</h3>
                    {card.body && <p className="mt-2 text-sm leading-relaxed text-muted">{card.body}</p>}
                    {card.linkUrl && (
                      <Link href={card.linkUrl} className="mt-4 inline-block text-sm text-accent hover:underline" {...(isExternal(card.linkUrl) ? { target: "_blank", rel: "noreferrer" } : {})}>
                        {card.linkLabel || "Learn more"} →
                      </Link>
                    )}
                  </TiltCard>
                </StaggerItem>
              ))}
            </Stagger>
          </Section>
        );
        break;
      }

      case "cta": {
        const buttons = c.buttons as Button[] | undefined;
        if (c.variant === "solid") {
          node = (
            <Section id={id} className="pt-0">
              <Reveal className="relative overflow-hidden rounded-3xl bg-fg px-8 py-14 text-bg md:px-14">
                <div aria-hidden className="absolute -right-20 -top-20 size-72 rounded-full bg-accent/30 blur-3xl" />
                <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
                  <div className="max-w-xl">
                    <h2 className="text-balance text-3xl font-semibold tracking-tight md:text-4xl">{s.title}</h2>
                    {s.description && <p className="mt-3 opacity-70">{s.description}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    {buttons?.map((b, j) => {
                      const href = resolveUrl(b.url, cv);
                      const btn = (
                        <ButtonLink
                          key={j}
                          href={href}
                          download={b.download || undefined}
                          external={!b.download && isExternal(href)}
                          className={b.style === "secondary" ? "border border-current/20 bg-transparent text-bg" : "bg-bg text-fg"}
                        >
                          {b.icon && <Icon name={b.icon} className="size-4" />}
                          {b.label}
                        </ButtonLink>
                      );
                      return b.style === "secondary" ? btn : <Magnetic key={j}>{btn}</Magnetic>;
                    })}
                  </div>
                </div>
              </Reveal>
              {c.showEmail && general.email && (
                <div className="mt-6 flex justify-center">
                  <CopyEmail email={general.email} />
                </div>
              )}
            </Section>
          );
        } else {
          node = (
            <section id={id} className="mx-auto max-w-6xl px-6 pb-28">
              <Reveal className="glass relative overflow-hidden rounded-3xl px-8 py-14 text-center md:px-16">
                <div aria-hidden className="dot-grid absolute inset-0 opacity-50" />
                <div className="relative">
                  <h2 className="mx-auto max-w-2xl text-balance text-3xl font-semibold tracking-tight md:text-4xl">{s.title}</h2>
                  {s.description && <p className="mx-auto mt-3 max-w-xl text-muted">{s.description}</p>}
                  <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <Buttons list={buttons} cv={cv} />
                  </div>
                  {c.showEmail && general.email && (
                    <div className="mt-6 flex justify-center">
                      <CopyEmail email={general.email} />
                    </div>
                  )}
                </div>
              </Reveal>
            </section>
          );
        }
        break;
      }

      case "tag-list": {
        const tags = strs(c.tags);
        node = (
          <Section id={id} className={tight}>
            {heading}
            <ul className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <li key={t} className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">
                  {t}
                </li>
              ))}
            </ul>
          </Section>
        );
        break;
      }

      case "blog-latest": {
        const posts = data.posts.slice(0, c.limit ?? 3);
        node = (
          <Section id={id} className={tight}>
            {heading}
            {posts.length === 0 ? (
              <p className="rounded-3xl border border-dashed border-line p-10 text-center text-sm text-muted">Posts coming soon.</p>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {posts.map((p) => (
                  <PostCard key={p.id} post={toPostCard(p)} categoryLabel={categoryLabel(p.category)} />
                ))}
              </div>
            )}
          </Section>
        );
        break;
      }

      case "blog-index":
        node = (
          <section id={id} className={cn("mx-auto max-w-6xl px-6 pb-28", tight)}>
            <BlogIndex posts={data.posts.map(toPostCard)} categories={blog.categories} allLabel={blog.allLabel} />
          </section>
        );
        break;

      case "contact-form":
        node = (
          <section id={id} className="mx-auto grid max-w-6xl gap-8 px-6 pb-28 lg:grid-cols-[1.6fr_1fr]">
            <div className="space-y-6">
              <Reveal>
                {contactSettings.formEnabled ? (
                  <ContactForm key={contactTab} initialTab={contactTab ?? "FREELANCE"} config={contactSettings} />
                ) : (
                  <div className="glass rounded-3xl p-8 text-sm text-muted">{contactSettings.disabledMessage}</div>
                )}
              </Reveal>
                {contactSettings.showMap && (() => {
                  const src = mapEmbedSrc(contactSettings.mapAddress, general.location);
                  if (!src) return null;
                  const place = /^https?:\/\//i.test(contactSettings.mapAddress.trim()) || contactSettings.mapAddress.includes("<iframe") ? general.location : contactSettings.mapAddress.trim() || general.location;
                  const openUrl = contactSettings.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
                  return <MapEmbed src={src} openUrl={openUrl} label={contactSettings.mapLabel || "Open in Google Maps"} />;
                })()}
            </div>

            <Reveal delay={0.1} className="space-y-4">
              {contactSettings.availabilityStatus !== "none" && (
                <div className="glass flex items-start gap-3 rounded-3xl p-6 text-sm">
                  <span
                    className={cn(
                      "mt-1.5 size-2.5 shrink-0 rounded-full",
                      contactSettings.availabilityStatus === "available" ? "bg-accent" : contactSettings.availabilityStatus === "busy" ? "bg-amber-500" : "bg-red-500",
                    )}
                  />
                  <span>
                    <span className="font-medium">
                      {contactSettings.availabilityStatus === "available" ? "Available for work" : contactSettings.availabilityStatus === "busy" ? "Limited availability" : "Not taking new work"}
                    </span>
                    {contactSettings.availabilityNote && <span className="mt-1 block text-muted">{contactSettings.availabilityNote}</span>}
                  </span>
                </div>
              )}

              {contactSettings.showEmail && general.email && (
                <div className="glass rounded-3xl p-6">
                  <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">
                    <Mail className="size-3.5" /> Email
                  </p>
                  <CopyEmail email={general.email} className="mt-4 w-full justify-start" />
                  <a href={`mailto:${general.email}`} className="mt-3 inline-block text-xs text-muted underline-offset-4 hover:text-fg hover:underline">
                    or open your mail app →
                  </a>
                </div>
              )}

              {((contactSettings.showPhone && general.phone) || (contactSettings.showLocation && general.location) || (contactSettings.showLocalTime && general.timezone) || contactSettings.details.some((d) => d.visible)) && (
                <div className="glass space-y-4 rounded-3xl p-6 text-sm">
                  {contactSettings.showPhone && general.phone && (
                    <p className="flex items-center justify-between gap-4">
                      <span className="flex items-center gap-2 text-muted">
                        <Phone className="size-4" /> Phone
                      </span>
                      <a href={`tel:${general.phone.replace(/\s/g, "")}`} className="hover:text-accent">
                        {general.phone}
                      </a>
                    </p>
                  )}
                  {contactSettings.showLocation && general.location && (
                    <p className="flex items-center justify-between gap-4">
                      <span className="flex items-center gap-2 text-muted">
                        <MapPin className="size-4" /> Location
                      </span>
                      <span className="text-right">
                        {contactSettings.mapUrl ? (
                          <a href={contactSettings.mapUrl} target="_blank" rel="noreferrer" className="hover:text-accent" title={contactSettings.mapLabel}>
                            {general.location} ↗
                          </a>
                        ) : (
                          general.location
                        )}
                      </span>
                    </p>
                  )}
                  {contactSettings.showLocalTime && general.timezone && (
                    <p className="flex items-center justify-between gap-4">
                      <span className="flex items-center gap-2 text-muted">
                        <Clock className="size-4" /> Local time
                      </span>
                      <span className="font-mono text-xs">
                        <LocalTime timeZone={general.timezone} />
                      </span>
                    </p>
                  )}
                  {contactSettings.details
                    .filter((d) => d.visible)
                    .map((d, j) => (
                      <p key={j} className="flex items-center justify-between gap-4">
                        <span className="text-muted">{d.label}</span>
                        {d.url ? (
                          <a href={d.url} className="text-right hover:text-accent" {...(isExternal(d.url) ? { target: "_blank", rel: "noreferrer" } : {})}>
                            {d.value}
                          </a>
                        ) : (
                          <span className="text-right">{d.value}</span>
                        )}
                      </p>
                    ))}
                </div>
              )}

              {contactSettings.showSocials && socials.some((x) => x.showInContact) && (
                <ul className="glass divide-y divide-line overflow-hidden rounded-3xl">
                  {socials
                    .filter((x) => x.showInContact)
                    .map((x) => (
                      <li key={x.id}>
                        <a href={x.url} target={isExternal(x.url) ? "_blank" : undefined} rel="noreferrer" className="group flex items-center justify-between px-6 py-4 transition-colors hover:bg-card-hover">
                          <span className="flex items-center gap-3 text-sm">
                            <PlatformIcon platform={x.platform} className="size-4 text-muted transition-colors group-hover:text-accent" /> {x.label}
                          </span>
                          {x.handle && <span className="font-mono text-xs text-subtle">{x.handle}</span>}
                        </a>
                      </li>
                    ))}
                </ul>
              )}
            </Reveal>
          </section>
        );
        break;
    }

    if (node) out.push(<SectionBoundary key={s.id} section={s}>{node}</SectionBoundary>);
  });

  if (out.length === 0) return null;
  return (
    <>
      {header.showSectionMenu && menu.length >= 2 && <PageMenu items={menu.map(({ id, label }) => ({ id, label }))} />}
      {out}
    </>
  );
}

/** Plain pass-through; kept as a seam so a failing block can later be isolated without touching the renderer. */
function SectionBoundary({ children }: { section: SectionRow; children: React.ReactNode }) {
  return <>{children}</>;
}
