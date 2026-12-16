import { AdminPageTitle } from "@/components/admin/page-title";
import { PostsManager } from "@/components/admin/posts-manager";
import { getSettings } from "@/lib/cms/data";
import { prisma } from "@/lib/prisma";

export default async function AdminPostsPage() {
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
