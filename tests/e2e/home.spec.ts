import { expect, test, type Page } from "@playwright/test";

const running = (page: Page) => page.evaluate(() => document.getAnimations().length);

test("the curtains part on the first visit only", async ({ page }) => {
  await page.goto("/");
  expect(await running(page)).toBe(2);

  await page.reload();
  expect(await running(page)).toBe(0);
});

test("the curtains are already open when reduced motion is on", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await running(page)).toBe(0);
});
