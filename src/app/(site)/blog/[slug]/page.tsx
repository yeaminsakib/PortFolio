import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, Eye } from "lucide-react";
import { ReadingProgress } from "@/components/blog/reading-progress";
import { TableOfContents } from "@/components/blog/toc";
import { ArticleBody } from "@/components/blog/article-enhancer";
import { PostCard } from "@/components/blog/post-card";
import { Reveal } from "@/components/motion/reveal";
import { prisma } from "@/lib/prisma";
import { extractToc, renderMarkdown } from "@/lib/markdown";
import { getSettings } from "@/lib/cms/data";
import { site } from "@/lib/site";
import { postListSelect, toPostCard } from "@/lib/types";
import { formatDate, safe, toList } from "@/lib/utils";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

async function getPost(slug: string) {
  return safe(() => prisma.post.findFirst({ where: { slug, published: true } }), null);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Post not found" };
  const seo = await getSettings("seo");
  const description = post.seoDescription || post.excerpt;
  const image = post.ogImage || post.coverImage || seo.ogImage;
  return {
    title: post.seoTitle || post.title,
    description,
    alternates: post.canonical ? { canonical: post.canonical } : undefined,
    robots: !seo.allowIndexing || post.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "article",
      title: post.seoTitle || post.title,
      description,
      publishedTime: post.createdAt.toISOString(),
      authors: [site.name],
      images: image ? [{ url: image, alt: post.coverAlt || post.title }] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const blog = await getSettings("blog");
  const categoryLabel = (v: string) => blog.categories.find((c) => c.value === v)?.label ?? v;
  const [html, related] = await Promise.all([
    renderMarkdown(post.content),
    safe(
      () =>
        prisma.post.findMany({
          where: { published: true, id: { not: post.id } },
          orderBy: { createdAt: "desc" },
          take: 6,
          select: postListSelect,
        }),
      [],
    ),
  ]);
  const toc = extractToc(post.content);
  const relatedPosts = [...related]
    .sort((a, b) => Number(b.category === post.category) - Number(a.category === post.category))
    .slice(0, 2)
    .map(toPostCard);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.createdAt.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: { "@type": "Person", name: site.name, url: site.url },
  };

  return (
    <>
      <ReadingProgress />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="mx-auto max-w-6xl px-6 pt-36 pb-24">
        <Reveal className="mx-auto max-w-3xl lg:mx-0">
          <Link href="/blog" className="inline-flex items-center gap-2 font-mono text-xs text-muted transition-colors hover:text-fg">
            <ArrowLeft className="size-3.5" /> All articles
          </Link>
          <p className="mt-8 font-mono text-xs uppercase tracking-[0.2em] text-accent">{categoryLabel(post.category)}</p>
          <h1 className="mt-4 text-balance text-4xl font-semibold leading-[1.08] tracking-tight md:text-5xl">{post.title}</h1>
          <p className="mt-5 text-pretty text-lg text-muted">{post.excerpt}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-subtle">
            <time dateTime={post.createdAt.toISOString()}>{formatDate(post.createdAt, { dateStyle: "long" })}</time>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" /> {post.readingTime} min read
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Eye className="size-3.5" /> {post.views.toLocaleString()} views
            </span>
          </div>
        </Reveal>

        {post.coverImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.coverImage} alt={post.coverAlt ?? ""} className="mt-10 w-full rounded-3xl border border-line" />
        )}

        <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,1fr)_220px]">
          <div className="min-w-0 max-w-3xl">
            <ArticleBody html={html} slug={post.slug} />
            {toList(post.tags).length > 0 && (
              <ul className="mt-12 flex flex-wrap gap-1.5 border-t border-line pt-6">
                {toList(post.tags).map((t) => (
                  <li key={t} className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[11px] text-muted">
                    #{t}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <TableOfContents items={toc} />
            </div>
          </aside>
        </div>

        {relatedPosts.length > 0 && (
          <section className="mt-24 border-t border-line pt-12">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-subtle">Keep reading</p>
            <ul className="-mx-6 mt-6 divide-y divide-line">
              {relatedPosts.map((p) => (
                <li key={p.id}>
                  <PostCard post={p} categoryLabel={categoryLabel(p.category)} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
