import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { TiltCard } from "@/components/motion/tilt-card";
import { Icon } from "@/lib/cms/icons";
import { toLines } from "@/lib/utils";

export type ServiceItem = { id: string; title: string; description: string; icon: string; image: string | null; deliverables: string };

export function Services({ items }: { items: ServiceItem[] }) {
  if (items.length === 0) return null;
  return (
    <Stagger className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {items.map((s) => (
        <StaggerItem key={s.id}>
          <TiltCard className="p-7" max={4}>
            {s.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.image} alt="" className="size-11 rounded-2xl border border-line object-cover" loading="lazy" />
            ) : (
              <span className="grid size-11 place-items-center rounded-2xl border border-line bg-card-hover">
                <Icon name={s.icon || "ShieldCheck"} className="size-5 text-accent" />
              </span>
            )}
            <h3 className="mt-6 text-lg font-semibold tracking-tight">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{s.description}</p>
            {toLines(s.deliverables).length > 0 && (
              <ul className="mt-5 space-y-1.5 border-t border-line pt-4">
                {toLines(s.deliverables).map((d) => (
                  <li key={d} className="font-mono text-[11px] text-subtle">
                    <span className="text-accent">→</span> {d}
                  </li>
                ))}
              </ul>
            )}
          </TiltCard>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
