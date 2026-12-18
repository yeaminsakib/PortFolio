import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";

export default async function SettingsIndex() {
  await requireAdmin(); // the layout alone does not stop a page from being rendered
  redirect("/admin/settings/general");
}
