import { SiteHeaderView } from "@/components/site-header-view";
import { getNav, getSettings } from "@/lib/cms/data";

/** Server wrapper: reads the menu and header settings from the database. */
export async function SiteHeader() {
  const [nav, general, header] = await Promise.all([getNav("header"), getSettings("general"), getSettings("header")]);
  return (
    <SiteHeaderView
      brand={{ shortName: general.shortName, initials: general.initials, logo: general.logo, logoAlt: general.logoAlt || general.shortName, showLogoText: general.showLogoText }}
      nav={nav.map((n) => ({
        id: n.id,
        label: n.label,
        url: n.url,
        external: n.external,
        children: n.children.map((c) => ({ id: c.id, label: c.label, url: c.url, external: c.external })),
      }))}
      cta={header.showCta && header.ctaLabel ? { label: header.ctaLabel, url: header.ctaUrl || "/contact" } : null}
      showThemeToggle={header.showThemeToggle}
    />
  );
}
