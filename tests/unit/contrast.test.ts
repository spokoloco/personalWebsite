import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// axe cannot judge text that sits on a gradient, so the curtain's contrast is checked here.
const css = readFileSync("src/styles/tokens.css", "utf8");
const [light = "", dark = ""] = css.split("@media (prefers-color-scheme: dark)");

function luminance(block: string, token: string): number {
  const hex = block.match(new RegExp(`--${token}: #([0-9a-f]{6});`))?.[1];
  if (!hex) throw new Error(`Token --${token} not found`);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(block: string, a: string, b: string): number {
  const [hi, lo] = [luminance(block, a), luminance(block, b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (hi + 0.05) / (lo + 0.05);
}

describe.each([
  ["light", light],
  ["dark", dark],
])("%s theme", (_, block) => {
  it.each([
    ["ink", "paper"],
    ["curtain-ink", "curtain"],
    ["curtain-ink", "curtain-shade"],
  ])("%s on %s meets WCAG AA", (text, background) => {
    expect(contrast(block, text, background)).toBeGreaterThanOrEqual(4.5);
  });
});
