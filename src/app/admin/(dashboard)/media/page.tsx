import { AdminPageTitle } from "@/components/admin/page-title";
import { MediaLibrary } from "@/components/admin/media-library";
import { requireAdmin } from "@/lib/auth";

export default async function MediaPage() {
  await requireAdmin(); // the layout alone does not stop a page from being rendered
  return (
    <>
      <AdminPageTitle title="Media library" description="Upload images and documents once, then reuse them anywhere. Files that are in use can't be deleted." />
      <MediaLibrary />
    </>
  );
}
