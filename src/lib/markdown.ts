import "server-only";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeStringify from "rehype-stringify";
import GithubSlugger from "github-slugger";

export { readingTime } from "@/lib/reading-time";

export type TocItem = { id: string; text: string; level: 2 | 3 };

type HtmlNode = { tagName?: string; properties?: Record<string, unknown>; children?: HtmlNode[] };

/** Drops `javascript:`, `data:` and other unsafe addresses; relative, #anchor, http(s), mailto and tel stay. */
function rehypeSafeUrls() {
  const unsafe = (url: unknown) => {
    const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(String(url).replace(/[\u0000-\u0020]/g, ""));
    return !!scheme && !["http", "https", "mailto", "tel"].includes(scheme[1]!.toLowerCase());
  };
  const walk = (node: HtmlNode) => {
    for (const attr of ["href", "src"]) if (node.properties?.[attr] !== undefined && unsafe(node.properties[attr])) delete node.properties[attr];
    node.children?.forEach(walk);
  };
  return (tree: unknown) => walk(tree as HtmlNode);
}

/**
 * Markdown → HTML with GFM, heading anchors and Shiki syntax highlighting
 * (dual light/dark themes switched in CSS). Raw HTML in markdown is NOT rendered,
 * so even admin-authored content cannot inject scripts.
 */
export async function renderMarkdown(markdown: string): Promise<string> {
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSafeUrls)
    .use(rehypeSlug)
    .use(rehypeAutolinkHeadings, {
      behavior: "append",
      properties: { className: ["heading-anchor"], ariaLabel: "Link to section", tabIndex: -1 },
      content: { type: "text", value: "#" },
    })
    .use(rehypePrettyCode, {
      theme: { dark: "github-dark-dimmed", light: "github-light" },
      keepBackground: false,
      defaultLang: "plaintext",
    })
    .use(rehypeStringify)
    .process(markdown);
  return String(file);
}

/** Strip inline markdown so ids match what rehype-slug produces from the rendered text. */
function plainHeadingText(raw: string) {
  return raw
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .replace(/<[^>]+>/g, "")
    .trim();
}

export function extractToc(markdown: string): TocItem[] {
  const slugger = new GithubSlugger();
  const items: TocItem[] = [];
  let inFence = false;
  for (const line of markdown.split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) continue;
    const level = match[1]!.length;
    const text = plainHeadingText(match[2]!);
    const id = slugger.slug(text); // every heading advances the slugger, like rehype-slug
    if (level === 2 || level === 3) items.push({ id, text, level });
  }
  return items;
}
