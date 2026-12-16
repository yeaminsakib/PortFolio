import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { PlatformIcon } from "@/lib/cms/icons";
import { getNav, getSettings, getSocials } from "@/lib/cms/data";

const heading = "font-mono text-xs uppercase tracking-widest text-subtle";
const linkCls = "text-sm text-muted transition-colors hover:text-fg";

function FooterLink({ url, external, children }: { url: string; external?: boolean; children: React.ReactNode }) {
  const isExternal = external || /^(https?:|mailto:|tel:)/.test(url);
  if (isExternal || !url.startsWith("/")) {
    return (
      <a href={url} target={/^https?:/.test(url) ? "_blank" : undefined} rel="noreferrer" className={linkCls}>
        {children}
      </a>
    );
  }
  return (
    <Link href={url} className={linkCls}>
      {children}
    </Link>
  );
}

export async function SiteFooter() {
  const [footer, general, nav, socials] = await Promise.all([getSettings("footer"), getSettings("general"), getNav("footer"), getSocials()]);
  const columns = footer.columns.filter((c) => c.visible);
  const copyright = footer.copyright.replace("{year}", String(new Date().getFullYear()));

  return (
    <footer className="border-t border-line">
      <div
        className="mx-auto grid max-w-6xl gap-10 px-6 py-14"
        style={{ gridTemplateColumns: `repeat(auto-fit, minmax(${columns.length > 3 ? "10rem" : "12rem"}, 1fr))` }}
      >
        {columns.map((col, i) => {
          switch (col.type) {
            case "about":
              return (
                <div key={i} className={i === 0 ? "sm:col-span-2 lg:col-span-1" : undefined}>
                  <p className="text-sm font-semibold">{col.title || general.siteName}</p>
                  {footer.description && <p className="mt-2 max-w-sm text-sm text-muted">{footer.description}</p>}
                  {copyright && <p className="mt-6 font-mono text-xs text-subtle">{copyright}</p>}
                </div>
              );
            case "nav":
              return (
                <div key={i}>
                  <p className={heading}>{col.title}</p>
                  <ul className="mt-4 space-y-2">
                    {nav.map((n) => (
                      <li key={n.id}>
                        <FooterLink url={n.url} external={n.external}>
                          {n.label}
                        </FooterLink>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            case "social":
              return (
                <div key={i}>
                  <p className={heading}>{col.title}</p>
                  <ul className="mt-4 space-y-2">
                    {socials
                      .filter((s) => s.showInFooter)
                      .map((s) => (
                        <li key={s.id}>
                          <a href={s.url} target={s.url.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={`${linkCls} inline-flex items-center gap-2`}>
                            <PlatformIcon platform={s.platform} className="size-3.5" /> {s.label}
                          </a>
                        </li>
                      ))}
                  </ul>
                </div>
              );
            case "contact":
              return (
                <div key={i}>
                  <p className={heading}>{col.title}</p>
                  <ul className="mt-4 space-y-2">
                    {general.email && (
                      <li>
                        <a href={`mailto:${general.email}`} className={`${linkCls} inline-flex items-center gap-2`}>
                          <Mail className="size-3.5" /> {general.email}
                        </a>
                      </li>
                    )}
                    {general.phone && (
                      <li>
                        <a href={`tel:${general.phone.replace(/\s/g, "")}`} className={`${linkCls} inline-flex items-center gap-2`}>
                          <Phone className="size-3.5" /> {general.phone}
                        </a>
                      </li>
                    )}
                    {general.location && (
                      <li className="inline-flex items-center gap-2 text-sm text-muted">
                        <MapPin className="size-3.5" /> {general.location}
                      </li>
                    )}
                  </ul>
                </div>
              );
            default:
              return (
                <div key={i}>
                  <p className={heading}>{col.title}</p>
                  <ul className="mt-4 space-y-2">
                    {col.links.map((l, j) => (
                      <li key={j}>
                        <FooterLink url={l.url}>{l.label}</FooterLink>
                      </li>
                    ))}
                  </ul>
                </div>
              );
          }
        })}
      </div>
    </footer>
  );
}
