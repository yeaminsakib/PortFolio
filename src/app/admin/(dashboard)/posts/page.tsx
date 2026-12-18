import { AdminPageTitle } from "@/components/admin/page-title";
import { PostsManager } from "@/components/admin/posts-manager";
import { getSettings } from "@/lib/cms/data";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export default async function AdminPostsPage() {
  await requireAdmin(); // the layout alone does not stop a page from being rendered
  const [posts, blog] = await Promise.all([
    prisma.post.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, title: true, slug: true, category: true, published: true, views: true, createdAt: true, updatedAt: true, noindex: true } }),
    getSettings("blog"),
  ]);
  return (
    <>
      <AdminPageTitle title="Blog posts" description="Write in Markdown. Published posts appear on /blog instantly." />
      <PostsManager
        initial={posts.map((p) => ({ ...p, createdAt: p.createdAt.toISOString(), updatedAt: p.updatedAt.toISOString() }))}
        categories={blog.categories}
      />
    </>
  );
}
