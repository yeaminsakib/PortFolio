import type { Metadata } from "next";
import { PageSections } from "@/components/sections/page-sections";
import { pageMetadata } from "@/lib/cms/data";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("blog");
}

export default function BlogPage() {
  return <PageSections pageKey="blog" />;
}
