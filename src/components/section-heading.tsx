import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  className,
  action,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
}) {
  return (
    <Reveal className={cn("mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        {eyebrow && <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">{eyebrow}</p>}
        <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight md:text-4xl">{title}</h2>
        {description && <p className="mt-3 text-pretty text-muted">{description}</p>}
      </div>
      {action}
    </Reveal>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden pt-36 pb-14">
      <div aria-hidden className="dot-grid mask-fade-b absolute inset-0 opacity-50" />
      <div className="relative mx-auto max-w-6xl px-6">
        <Reveal>
          {eyebrow && <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">{eyebrow}</p>}
          <h1 className="mt-4 max-w-3xl text-balance text-4xl font-semibold tracking-tight md:text-6xl">{title}</h1>
          {description && <p className="mt-5 max-w-2xl text-pretty text-lg text-muted">{description}</p>}
          {children && <div className="mt-8 flex flex-wrap items-center gap-3">{children}</div>}
        </Reveal>
      </div>
    </section>
  );
}
