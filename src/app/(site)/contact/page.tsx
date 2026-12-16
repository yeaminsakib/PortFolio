import type { Metadata } from "next";
import { PageSections } from "@/components/sections/page-sections";
import { pageMetadata } from "@/lib/cms/data";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata("contact");
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  return <PageSections pageKey="contact" contactTab={type?.toLowerCase() === "academic" ? "ACADEMIC" : "FREELANCE"} />;
}
