import { notFound } from "next/navigation";
import { AdminPageTitle } from "@/components/admin/page-title";
import { PostEditor } from "@/components/admin/post-editor";
import { getSettings } from "@/lib/cms/data";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin(); // the layout alone does not stop a page from being rendered
  const { id } = await params;
  const [post, blog] = await Promise.all([prisma.post.findUnique({ where: { id } }), getSettings("blog")]);
  if (!post) notFound();
  // A category that was removed from settings must stay selectable for this post.
  const categories = blog.categories.some((c) => c.value === post.category) ? blog.categories : [...blog.categories, { value: post.category, label: post.category }];

  return (
    <>
      <AdminPageTitle title="Edit post" description={`${post.views} views · ${post.readingTime} min read`} />
      <PostEditor
        key={`${post.id}-${post.updatedAt.getTime()}`}
        id={post.id}
        slug={post.published ? post.slug : undefined}
        categories={categories}
        initial={{
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          category: post.category,
          tags: post.tags,
          publishedAt: post.createdAt.toISOString().slice(0, 10),
          coverImage: post.coverImage ?? "",
          coverAlt: post.coverAlt ?? "",
          content: post.content,
          seoTitle: post.seoTitle ?? "",
          seoDescription: post.seoDescription ?? "",
          ogImage: post.ogImage ?? "",
          canonical: post.canonical ?? "",
          noindex: post.noindex,
          published: post.published,
        }}
      />
    </>
  );
}
