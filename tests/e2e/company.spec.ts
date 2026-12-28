import { expect, test } from "@playwright/test";

for (const width of [320, 1200]) {
  test(`the portrait loads and stays inside the page at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/company");
    const portrait = page.getByRole("img", { name: /portrait of Brett Brewster/ });
    await expect(portrait).toBeVisible();
    await expect
      .poll(() => portrait.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
    const box = (await portrait.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(16);
    expect(box.x + box.width).toBeLessThanOrEqual(width - 16);
  });
}
