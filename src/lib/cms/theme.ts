import type { ThemeSettings } from "@/lib/cms/settings";
import { themeDefaults } from "@/lib/cms/settings";

const HEX = /^#[0-9a-fA-F]{6}$/;

export function rgbOf(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Dark text on light accents, light text on dark ones. */
function readableOn(hex: string) {
  const [r, g, b] = rgbOf(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? "#03140d" : "#ffffff";
}

/** CSS that overrides the design tokens. Every colour is validated as #rrggbb before it is interpolated. */
export function themeCss(t: ThemeSettings): string {
  const pick = (v: string, fallback: string) => (HEX.test(v) ? v : fallback);
  const light = pick(t.accentLight, themeDefaults.accentLight);
  const dark = pick(t.accentDark, themeDefaults.accentDark);
  const secLight = pick(t.secondaryLight, themeDefaults.secondaryLight);
  const secDark = pick(t.secondaryDark, themeDefaults.secondaryDark);
  return (
    `html:root{--accent:${light};--accent-rgb:${rgbOf(light).join(" ")};--accent-fg:${readableOn(light)};--secondary:${secLight}}` +
    `html.dark{--accent:${dark};--accent-rgb:${rgbOf(dark).join(" ")};--accent-fg:${readableOn(dark)};--secondary:${secDark}}`
  );
}
