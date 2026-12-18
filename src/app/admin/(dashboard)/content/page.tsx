import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";

export default async function ContentIndex() {
  await requireAdmin(); // the layout alone does not stop a page from being rendered
  redirect("/admin/content/skills");
}
