import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AnnouncementBanner } from "@/components/announcement-banner";
import { getSettings } from "@/lib/cms/data";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const banner = await getSettings("banner");
  const showBanner = banner.enabled && banner.text.trim() !== "";
  return (
    <>
      {showBanner && (
        <>
          {/* Reserves the banner's height before hydration so the header never jumps. */}
          <style dangerouslySetInnerHTML={{ __html: ":root{--banner-h:2.25rem}" }} />
          <AnnouncementBanner text={banner.text} linkLabel={banner.linkLabel} linkUrl={banner.linkUrl} tone={banner.tone} dismissible={banner.dismissible} />
        </>
      )}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-fg focus:px-4 focus:py-2 focus:text-bg"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="min-h-[70vh]">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
