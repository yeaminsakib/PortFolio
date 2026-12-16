import type { MetadataRoute } from "next";
import { getSettings, siteUrl } from "@/lib/cms/data";

export const revalidate = 3600;

export default async function robots(): Promise<MetadataRoute.Robots> {
  const seo = await getSettings("seo");
  const sitemap = `${siteUrl()}/sitemap.xml`;
  if (!seo.allowIndexing) return { rules: [{ userAgent: "*", disallow: "/" }], sitemap };
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api", ...seo.extraDisallow] }], sitemap };
}
