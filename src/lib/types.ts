import type { Post, Project } from "@prisma/client";
import { toList } from "@/lib/utils";

export type PostListRow = Pick<Post, "id" | "slug" | "title" | "excerpt" | "category" | "tags" | "coverImage" | "published" | "views" | "readingTime" | "createdAt" | "updatedAt">;

export type ProjectCardData = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  track: "PROFESSIONAL" | "ACADEMIC";
  techStack: string[];
  liveUrl: string | null;
  repoUrl: string | null;
  paperUrl: string | null;
  coverImage: string | null;
  coverAlt: string;
  status: string;
  category: string;
  featured: boolean;
};

export type PostCardData = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  readingTime: number;
  views: number;
  createdAt: string;
};

export function toProjectCard(p: Project): ProjectCardData {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    track: p.track,
    techStack: toList(p.techStack),
    liveUrl: p.liveUrl,
    repoUrl: p.repoUrl,
    paperUrl: p.paperUrl,
    coverImage: p.coverImage,
    coverAlt: p.coverAlt ?? "",
    status: p.status,
    category: p.category,
    featured: p.featured,
  };
}

export function toPostCard(p: PostListRow): PostCardData {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    category: p.category,
    tags: toList(p.tags),
    readingTime: p.readingTime,
    views: p.views,
    createdAt: p.createdAt.toISOString(),
  };
}

/** Prisma `select` for post lists (everything except the heavy content column). */
export const postListSelect = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  category: true,
  tags: true,
  coverImage: true,
  published: true,
  views: true,
  readingTime: true,
  createdAt: true,
  updatedAt: true,
} as const;
