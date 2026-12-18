import { AdminPageTitle } from "@/components/admin/page-title";
import { PostEditor } from "@/components/admin/post-editor";
import { getSettings } from "@/lib/cms/data";
import { requireAdmin } from "@/lib/auth";

export default async function NewPostPage() {
  await requireAdmin(); // the layout alone does not stop a page from being rendered
  const blog = await getSettings("blog");
  return (
    <>
      <AdminPageTitle title="New post" />
      <PostEditor
        id={null}
        categories={blog.categories}
        initial={{ title: "", slug: "", excerpt: "", category: blog.categories[0]?.value ?? "", tags: "", publishedAt: new Date().toISOString().slice(0, 10), coverImage: "", coverAlt: "", content: "## Introduction\n\nStart writing…\n", seoTitle: "", seoDescription: "", ogImage: "", canonical: "", noindex: false, published: false }}
      />
    </>
  );
}
