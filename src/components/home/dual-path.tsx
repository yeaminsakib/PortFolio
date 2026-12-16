"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { TiltCard } from "@/components/motion/tilt-card";
import { Icon } from "@/lib/cms/icons";

export type PathCard = { href: string; icon: string; eyebrow: string; title: string; body: string; points: string[] };

export function DualPath({ cards, id }: { cards: PathCard[]; id?: string }) {
  return (
    <section id={id || undefined} className="mx-auto max-w-6xl px-6 py-20">
      <Stagger className="grid gap-5 md:grid-cols-2">
        {cards.map(({ href, icon, eyebrow, title, body, points }, i) => (
          <StaggerItem key={`${href}-${i}`}>
            <Link href={href} className="block h-full rounded-3xl" aria-label={title}>
              <TiltCard className="p-8 md:p-10">
                <div className="flex items-start justify-between">
                  <span className="grid size-12 place-items-center rounded-2xl border border-line bg-card-hover">
                    <Icon name={icon} className="size-5 text-accent" />
                  </span>
                  <span className="grid size-10 place-items-center rounded-full border border-line transition-all duration-300 group-hover:rotate-45 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-fg">
                    <ArrowUpRight className="size-4" />
                  </span>
                </div>
                <p className="mt-10 font-mono text-xs uppercase tracking-[0.18em] text-subtle">{eyebrow}</p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight md:text-3xl">{title}</h2>
                <p className="mt-3 text-pretty text-muted">{body}</p>
                <ul className="mt-8 flex flex-wrap gap-2">
                  {points.map((p) => (
                    <li key={p} className="rounded-full border border-line px-3 py-1 font-mono text-[11px] text-muted">
                      {p}
                    </li>
                  ))}
                </ul>
              </TiltCard>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}
