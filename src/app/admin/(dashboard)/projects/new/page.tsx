import { AdminPageTitle } from "@/components/admin/page-title";
import { ProjectEditor } from "@/components/admin/project-editor";

export default function NewProjectPage() {
  return (
    <>
      <AdminPageTitle title="New project" />
      <ProjectEditor
        id={null}
        initial={{ title: "", slug: "", track: "PROFESSIONAL", summary: "", status: "", category: "", techStack: "", liveUrl: "", repoUrl: "", paperUrl: "", coverImage: "", coverAlt: "", gallery: [], content: "## Problem\n\n\n## Solution\n\n\n## Outcome\n\n", featured: false, visible: true, seoTitle: "", seoDescription: "", ogImage: "", canonical: "", noindex: false }}
      />
    </>
  );
}
