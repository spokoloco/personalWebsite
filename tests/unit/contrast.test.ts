import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// axe cannot judge text that sits on a gradient, so the curtain's contrast is checked here.
const css = readFileSync("src/styles/tokens.css", "utf8");

type Theme = "light" | "dark";

function luminance(theme: Theme, token: string): number {
  const pair = css.match(new RegExp(`--${token}: light-dark\\(#([0-9a-f]{6}), #([0-9a-f]{6})\\);`));
  const hex = pair?.[theme === "light" ? 1 : 2];
  if (!hex) throw new Error(`Token --${token} not found`);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(theme: Theme, a: string, b: string): number {
  const [hi, lo] = [luminance(theme, a), luminance(theme, b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (hi + 0.05) / (lo + 0.05);
}

describe.each<Theme>(["light", "dark"])("%s theme", (theme) => {
  it.each([
    ["ink", "paper"],
    ["muted", "paper"],
    ["accent", "paper"],
    ["curtain-ink", "curtain"],
    ["curtain-ink", "curtain-shade"],
    ["curtain-ink", "stage"],
  ])("%s on %s meets WCAG AA", (text, background) => {
    expect(contrast(theme, text, background)).toBeGreaterThanOrEqual(4.5);
  });
});
