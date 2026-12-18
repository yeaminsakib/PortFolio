import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPageTitle } from "@/components/admin/page-title";
import { SettingsForm } from "@/components/admin/settings-form";
import { getSettings } from "@/lib/cms/data";
import { isSettingGroup, settingGroupKeys, settingGroups } from "@/lib/cms/settings";
import type { Values } from "@/lib/cms/fields";
import { cn } from "@/lib/utils";
import { requireAdmin } from "@/lib/auth";

export default async function SettingsPage({ params }: { params: Promise<{ group: string }> }) {
  await requireAdmin(); // the layout alone does not stop a page from being rendered
  const { group } = await params;
  if (!isSettingGroup(group)) notFound();
  const def = settingGroups[group];
  const values = await getSettings(group);

  return (
    <>
      <AdminPageTitle title={def.label} description={def.description} />
      <nav aria-label="Settings sections" className="mb-6 flex flex-wrap gap-1.5">
        {settingGroupKeys.map((k) => (
          <Link key={k} href={`/admin/settings/${k}`} className={cn("rounded-full border px-3 py-1 text-xs transition-colors", k === group ? "border-fg bg-fg text-bg" : "border-line text-muted hover:text-fg")}>
            {settingGroups[k].label}
          </Link>
        ))}
      </nav>
      <SettingsForm key={group} group={group} fields={def.fields as never} initial={values as unknown as Values} />
    </>
  );
}
