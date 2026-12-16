import { renderMarkdown } from "@/lib/markdown";

/** Server-rendered Markdown (raw HTML in the source is never rendered). */
export async function Markdown({ source }: { source: string }) {
  const html = await renderMarkdown(source);
  return <div className="prose prose-zinc dark:prose-invert prose-article max-w-none" dangerouslySetInnerHTML={{ __html: html }} />;
}
