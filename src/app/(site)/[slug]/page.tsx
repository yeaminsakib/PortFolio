import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageSections } from "@/components/sections/page-sections";
import { getSettings } from "@/lib/cms/data";
import { prisma } from "@/lib/prisma";
import { safe } from "@/lib/utils";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

/** Pages created in the admin panel (Pages → New page). Built-in pages have their own routes. */
const getCustomPage = (slug: string) => safe(() => prisma.page.findFirst({ where: { kind: "custom", slug, published: true } }), null);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [page, seo] = await Promise.all([getCustomPage(slug), getSettings("seo")]);
  if (!page) return { title: "Page not found" };
  const description = page.seoDescription || seo.description;
  const image = page.ogImage || seo.ogImage;
  return {
    title: page.seoTitle || page.title,
    description,
    keywords: page.seoKeywords || undefined,
    alternates: page.canonical ? { canonical: page.canonical } : undefined,
    robots: !seo.allowIndexing || (page.robots ?? "").includes("noindex") ? { index: false, follow: !(page.robots ?? "").includes("nofollow") } : undefined,
    openGraph: {
      title: page.ogTitle || page.seoTitle || page.title,
      description: page.ogDescription || description,
      images: image ? [{ url: image, alt: page.ogImageAlt || undefined }] : undefined,
    },
  };
}

export default async function CustomPage({ params }: Props) {
  const { slug } = await params;
  const page = await getCustomPage(slug);
  if (!page) notFound();
  return <PageSections pageKey={page.key} />;
}
