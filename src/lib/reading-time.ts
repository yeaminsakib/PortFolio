/** Estimate reading time in whole minutes (≈220 wpm, code blocks counted at half weight). */
export function readingTime(markdown: string): number {
  const codeBlocks = markdown.match(/```[\s\S]*?```/g) ?? [];
  const codeWords = codeBlocks.join(" ").split(/\s+/).filter(Boolean).length;
  const prose = markdown.replace(/```[\s\S]*?```/g, " ");
  const proseWords = prose.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round((proseWords + codeWords * 0.5) / 220));
}
