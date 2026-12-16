import Link from "next/link";
import { resourceList } from "@/lib/cms/resources";
import { cn } from "@/lib/utils";

export function ContentTabs({ active }: { active?: string }) {
  return (
    <nav aria-label="Content types" className="mb-6 flex flex-wrap gap-1.5">
      {resourceList.map((r) => (
        <Link key={r.key} href={`/admin/content/${r.key}`} className={cn("rounded-full border px-3 py-1 text-xs transition-colors", r.key === active ? "border-fg bg-fg text-bg" : "border-line text-muted hover:text-fg")}>
          {r.label}
        </Link>
      ))}
    </nav>
  );
}
