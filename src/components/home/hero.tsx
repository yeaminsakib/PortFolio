"use client";

import { motion } from "framer-motion";
import { ArrowDown, ArrowRight } from "lucide-react";
import { KineticText } from "@/components/motion/kinetic-text";
import { Magnetic } from "@/components/motion/magnetic";
import { Spotlight } from "@/components/motion/spotlight";
import { ButtonLink } from "@/components/ui";
import { CopyEmail } from "@/components/copy-email";
import { Inline } from "@/components/inline";
import { Icon } from "@/lib/cms/icons";
import { cn } from "@/lib/utils";

const fade = (delay: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const, delay },
});

/* Hovering a headline line slides it right and fills it with a gradient of the two theme colours. */
const headlineLine =
  "block w-fit cursor-default bg-linear-to-r from-accent to-secondary bg-clip-text pb-[0.08em] " +
  "transition-[color,translate] duration-300 ease-out hover:translate-x-3 hover:text-transparent";

export type HeroConfig = {
  lines: { text: string; style: "default" | "muted" | "accent" }[];
  description: string;
  tags: string[];
  primaryLabel: string;
  primaryUrl: string;
  secondaryLabel: string;
  secondaryUrl: string;
  secondaryIcon: string;
  showAvailability: boolean;
  showEmail: boolean;
  profileImage: string;
  profileImageAlt: string;
  backgroundImage: string;
};

export function Hero({ config, availability, email, scrollTo }: { config: HeroConfig; availability: string; email: string; scrollTo?: string }) {
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden">
      {config.backgroundImage && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={config.backgroundImage} alt="" aria-hidden className="mask-fade-b absolute inset-0 size-full object-cover opacity-20" />
      )}
      <Spotlight />

      <div className="relative mx-auto w-full max-w-6xl px-6 pt-28 pb-20">
        {config.profileImage && (
          <motion.div {...fade(0.3)} className="absolute right-6 top-1/2 hidden w-56 -translate-y-1/2 lg:block xl:w-72">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={config.profileImage} alt={config.profileImageAlt} className="aspect-square w-full rounded-3xl border border-line object-cover" />
          </motion.div>
        )}

        {config.showAvailability && availability && (
          <motion.div {...fade(0)} className="mb-8">
            <motion.span
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="glass inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 text-xs text-muted"
            >
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-accent" />
              </span>
              {availability}
            </motion.span>
          </motion.div>
        )}

        <KineticText
          className="text-balance text-[clamp(2.6rem,7.5vw,6.25rem)] font-semibold leading-[0.98] tracking-[-0.04em]"
          lines={config.lines.map((l, i) => (
            <span key={i} className={cn(headlineLine, l.style === "muted" && "text-muted", l.style === "accent" && "text-accent")}>
              {l.text}
            </span>
          ))}
        />

        <motion.div {...fade(0.55)} className="mt-8 grid gap-6 md:grid-cols-[1.3fr_1fr] md:items-end">
          <p className="max-w-xl text-pretty text-lg leading-relaxed text-muted">
            <Inline text={config.description} />
          </p>
          {config.tags.length > 0 && (
            <div className="flex flex-col gap-2 font-mono text-xs text-subtle md:items-end">
              {config.tags.map((t) => (
                <span key={t}>
                  <span className="text-accent">●</span> {t}
                </span>
              ))}
            </div>
          )}
        </motion.div>

        <motion.div {...fade(0.7)} className="mt-10 flex flex-wrap items-center gap-3">
          {config.primaryLabel && config.primaryUrl && (
            <Magnetic>
              <ButtonLink href={config.primaryUrl}>
                {config.primaryLabel}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </ButtonLink>
            </Magnetic>
          )}
          {config.secondaryLabel && config.secondaryUrl && (
            <Magnetic>
              <ButtonLink href={config.secondaryUrl} variant="secondary">
                {config.secondaryIcon && <Icon name={config.secondaryIcon} className="size-4" />}
                {config.secondaryLabel}
              </ButtonLink>
            </Magnetic>
          )}
          {config.showEmail && email && <CopyEmail className="ml-1" email={email} />}
        </motion.div>
      </div>

      <motion.a
        href={scrollTo || "#paths"}
        aria-label="Scroll to content"
        {...fade(1)}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 text-subtle transition-colors hover:text-fg md:block"
      >
        <motion.span className="block" animate={{ y: [0, 6, 0] }} transition={{ duration: 2, repeat: Infinity }}>
          <ArrowDown className="size-4" />
        </motion.span>
      </motion.a>
    </section>
  );
}
