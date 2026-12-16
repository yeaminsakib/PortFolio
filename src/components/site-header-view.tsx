"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ChevronDown, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

export type NavLink = {
  id: string;
  label: string;
  url: string;
  external: boolean;
  children: { id: string; label: string; url: string; external: boolean }[];
};

export type HeaderBrand = { shortName: string; initials: string; logo: string; logoAlt: string; showLogoText: boolean };

function isActive(pathname: string, url: string) {
  const path = url.split(/[?#]/)[0] || "/";
  if (!path.startsWith("/")) return false;
  if (path === "/") return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
}

function NavAnchor({ item, className, children, onClick }: { item: { url: string; external: boolean }; className?: string; children: React.ReactNode; onClick?: () => void }) {
  if (item.external || !item.url.startsWith("/")) {
    return (
      <a href={item.url} className={className} target={item.external ? "_blank" : undefined} rel={item.external ? "noreferrer" : undefined} onClick={onClick}>
        {children}
      </a>
    );
  }
  return (
    <Link href={item.url} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}

export function SiteHeaderView({
  brand,
  nav,
  cta,
  showThemeToggle,
}: {
  brand: HeaderBrand;
  nav: NavLink[];
  cta: { label: string; url: string } | null;
  showThemeToggle: boolean;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [dropdown, setDropdown] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 12));
  useEffect(() => {
    setOpen(false);
    setDropdown(null);
  }, [pathname]);

  return (
    <header className="fixed inset-x-0 z-50 px-4 pt-4" style={{ top: "var(--banner-h, 0px)" }}>
      <nav
        aria-label="Main"
        className={cn(
          "mx-auto flex max-w-5xl items-center justify-between rounded-full border px-3 py-2 transition-all duration-300",
          scrolled ? "glass border-line shadow-lg shadow-black/5" : "border-transparent",
        )}
      >
        <Link href="/" className="group flex items-center gap-2.5 pl-1.5" aria-label={`${brand.shortName} — home`}>
          {brand.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={brand.logo} alt={brand.logoAlt} className="size-8 rounded-full object-cover" />
          ) : (
            <span className="grid size-8 place-items-center rounded-full border border-line-strong font-mono text-[11px] font-semibold tracking-wider transition-colors group-hover:border-accent group-hover:text-accent">
              {brand.initials}
            </span>
          )}
          {brand.showLogoText && <span className="hidden text-sm font-semibold tracking-tight sm:inline">{brand.shortName}</span>}
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {nav.map((item) => {
            const active = isActive(pathname, item.url) || item.children.some((c) => isActive(pathname, c.url));
            const hasChildren = item.children.length > 0;
            return (
              <li
                key={item.id}
                className="relative"
                onMouseEnter={() => hasChildren && setDropdown(item.id)}
                onMouseLeave={() => hasChildren && setDropdown(null)}
                onKeyDown={(e) => e.key === "Escape" && setDropdown(null)}
              >
                <NavAnchor
                  item={item}
                  className={cn(
                    "relative inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm transition-colors",
                    active ? "text-fg" : "text-muted hover:text-fg",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-full border border-line bg-card-hover"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  {item.label}
                  {hasChildren && <ChevronDown className={cn("size-3.5 transition-transform", dropdown === item.id && "rotate-180")} />}
                </NavAnchor>
                {hasChildren && dropdown === item.id && (
                  <div className="absolute left-0 top-full z-10 pt-2">
                    <ul className="glass min-w-48 rounded-2xl p-1.5 shadow-lg shadow-black/10">
                      {item.children.map((c) => (
                        <li key={c.id}>
                          <NavAnchor item={c} className="block rounded-xl px-3 py-2 text-sm text-muted transition-colors hover:bg-card-hover hover:text-fg">
                            {c.label}
                          </NavAnchor>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          {showThemeToggle && <ThemeToggle />}
          {cta && (
            <NavAnchor
              item={{ url: cta.url, external: /^https?:\/\//.test(cta.url) }}
              className="hidden rounded-full bg-fg px-4 py-1.5 text-sm font-medium text-bg transition-opacity hover:opacity-85 sm:inline-block"
            >
              {cta.label}
            </NavAnchor>
          )}
          <button
            type="button"
            className="grid size-9 place-items-center rounded-full border border-line md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="glass mx-auto mt-2 max-w-5xl rounded-2xl p-2 md:hidden"
          >
            {nav.map((item) => (
              <div key={item.id}>
                <NavAnchor
                  item={item}
                  className={cn("block rounded-xl px-4 py-3 text-sm", isActive(pathname, item.url) ? "bg-card-hover text-fg" : "text-muted")}
                >
                  {item.label}
                </NavAnchor>
                {item.children.map((c) => (
                  <NavAnchor
                    key={c.id}
                    item={c}
                    className={cn("block rounded-xl py-2.5 pl-8 pr-4 text-sm", isActive(pathname, c.url) ? "bg-card-hover text-fg" : "text-muted")}
                  >
                    {c.label}
                  </NavAnchor>
                ))}
              </div>
            ))}
            {cta && (
              <NavAnchor item={{ url: cta.url, external: /^https?:\/\//.test(cta.url) }} className="mt-1 block rounded-xl bg-fg px-4 py-3 text-center text-sm font-medium text-bg">
                {cta.label}
              </NavAnchor>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
