import Link from "next/link";
import { ArrowUpRight, Eye } from "lucide-react";
import type { PostCardData } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export function PostCard({ post, categoryLabel }: { post: PostCardData; categoryLabel: string }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group grid gap-3 rounded-3xl p-6 transition-colors hover:bg-card-hover md:grid-cols-[180px_1fr_auto] md:gap-8"
    >
      <div className="font-mono text-xs text-subtle">
        <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
        <p className="mt-1 text-accent">{categoryLabel}</p>
      </div>
      <div>
        <h3 className="text-lg font-semibold leading-snug tracking-tight transition-colors group-hover:text-accent">
          {post.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{post.excerpt}</p>
        <p className="mt-3 flex items-center gap-3 font-mono text-[11px] text-subtle">
          <span>{post.readingTime} min read</span>
          <span className="inline-flex items-center gap-1">
            <Eye className="size-3" /> {post.views.toLocaleString()}
          </span>
        </p>
      </div>
      <ArrowUpRight className="hidden size-5 text-subtle transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg md:block" />
    </Link>
  );
}
