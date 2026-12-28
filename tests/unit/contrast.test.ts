import { readFileSync } from "node:fs";
import sharp from "sharp";
import { describe, expect, it, test } from "vitest";

const css = readFileSync("src/styles/tokens.css", "utf8");

type Theme = "light" | "dark";

function hexOf(theme: Theme, token: string): string {
  const pair = css.match(new RegExp(`--${token}: light-dark\\(#([0-9a-f]{6}), #([0-9a-f]{6})\\);`));
  const hex = pair?.[theme === "light" ? 1 : 2];
  if (!hex) throw new Error(`Token --${token} not found`);
  return hex;
}

function luminance(channels: number[]): number {
  const [r, g, b] = channels.map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const tokenLuminance = (theme: Theme, token: string) =>
  luminance([...Buffer.from(hexOf(theme, token), "hex")]);

function contrast(a: number, b: number): number {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

describe.each<Theme>(["light", "dark"])("%s theme", (theme) => {
  it.each([
    ["ink", "paper"],
    ["muted", "paper"],
    ["accent", "paper"],
  ])("%s on %s meets WCAG AA", (text, background) => {
    expect(
      contrast(tokenLuminance(theme, text), tokenLuminance(theme, background)),
    ).toBeGreaterThanOrEqual(4.5);
  });
});

// axe cannot judge text that sits on an image, so the cover's velvet header is checked here.
test.each(["ink", "muted"])("%s is readable on the brightest fold of the header", async (text) => {
  const { data, info } = await sharp("src/assets/stage/pleat.webp")
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let brightest = 0;
  for (let i = 0; i < data.length; i += info.channels)
    brightest = Math.max(brightest, luminance([...data.subarray(i, i + 3)]));
  expect(contrast(tokenLuminance("dark", text), brightest)).toBeGreaterThanOrEqual(4.5);
});
