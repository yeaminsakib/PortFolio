import type { Metadata, Viewport } from "next";
import { Providers } from "@/components/providers";
import { getAllSettings } from "@/lib/cms/data";
import { themeCss } from "@/lib/cms/theme";
import { fontMonoVar, fontSansVar, fontVariableClasses } from "@/lib/fonts";
import { site } from "@/lib/site";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { general, seo } = await getAllSettings();
  const images = seo.ogImage ? [{ url: seo.ogImage, alt: seo.ogImageAlt || undefined }] : undefined;
  return {
    metadataBase: new URL(site.url),
    title: { default: seo.siteTitle, template: seo.titleTemplate.includes("%s") ? seo.titleTemplate : "%s" },
    description: seo.description,
    authors: [{ name: general.siteName, url: site.url }],
    keywords: seo.keywords || undefined,
    robots: seo.allowIndexing ? undefined : { index: false, follow: false },
    icons: general.favicon ? { icon: general.favicon } : undefined,
    openGraph: { type: "website", title: seo.siteTitle, description: seo.description, url: site.url, siteName: general.shortName, images },
    twitter: { card: "summary_large_image", title: seo.siteTitle, description: seo.description, site: seo.twitterHandle || undefined, images: images?.map((i) => i.url) },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#08080a" },
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { theme } = await getAllSettings();
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={fontVariableClasses}
      style={{ "--font-body": `var(${fontSansVar(theme.fontSans)})`, "--font-code": `var(${fontMonoVar(theme.fontMono)})` } as React.CSSProperties}
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeCss(theme) }} />
      </head>
      <body>
        <Providers defaultTheme={theme.defaultMode}>{children}</Providers>
      </body>
    </html>
  );
}
