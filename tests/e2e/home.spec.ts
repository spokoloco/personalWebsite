import { expect, test } from "@playwright/test";

test("the curtain holds still when reduced motion is on", async ({ page }) => {
  const running = () => page.evaluate(() => document.getAnimations().length);

  await page.goto("/");
  expect(await running()).toBe(1);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  expect(await running()).toBe(0);
});
