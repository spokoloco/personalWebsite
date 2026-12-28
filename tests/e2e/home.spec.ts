import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("says the curtain is going up soon", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Brett Brewster · Dramatis Labs");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Curtain up soon");
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`has no accessibility violations in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("/");
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
  });
}

test("does not scroll sideways at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

test("the curtain holds still when reduced motion is on", async ({ page }) => {
  const running = () => page.evaluate(() => document.getAnimations().length);

  await page.goto("/");
  expect(await running()).toBe(1);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  expect(await running()).toBe(0);
});

test("ships no client JavaScript", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("script")).toHaveCount(0);
});
