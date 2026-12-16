import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { Icon } from "@/lib/cms/icons";

export type SkillGroup = { title: string; items: { id: string; name: string; icon: string; level: number | null; description: string }[] };

export function SkillsGrid({ groups, showLevels = true }: { groups: SkillGroup[]; showLevels?: boolean }) {
  if (groups.length === 0) return <p className="rounded-3xl border border-dashed border-line p-10 text-center text-sm text-muted">No skills added yet.</p>;
  return (
    <Stagger className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
      {groups.map((g) => (
        <StaggerItem key={g.title} className="bg-bg p-7">
          <h3 className="text-sm font-semibold tracking-tight">{g.title}</h3>
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {g.items.map((item) => (
              <li
                key={item.id}
                title={item.description || undefined}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-0.5 font-mono text-[11px] text-muted"
              >
                {item.icon && <Icon name={item.icon} className="size-3 text-accent" />}
                {item.name}
                {showLevels && item.level != null && (
                  <span aria-label={`${item.level}% proficiency`} className="ml-0.5 h-1 w-7 overflow-hidden rounded-full bg-line-strong">
                    <span className="block h-full rounded-full bg-accent" style={{ width: `${item.level}%` }} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
