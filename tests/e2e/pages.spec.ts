import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Checks every page has to pass. Add new routes here.
const pages = [
  { path: "/", title: "Brett Brewster · Dramatis Labs", heading: "Curtain up soon" },
  {
    path: "/404",
    title: "Scene not found · Brett Brewster",
    heading: "This scene was cut in rehearsal.",
  },
];

for (const { path, title, heading } of pages) {
  test.describe(path, () => {
    test("has its own title, description, and heading", async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveTitle(title);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /\S/);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    });

    for (const colorScheme of ["light", "dark"] as const) {
      test(`has no accessibility violations in the ${colorScheme} theme`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto(path);
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations).toEqual([]);
      });
    }

    test("does not scroll sideways at 320px", async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBe(0);
    });
  });
}

test("an unknown address gets the 404 page", async ({ page }) => {
  const response = await page.goto("/no-such-scene");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "This scene was cut in rehearsal.",
  );
  await page.getByRole("link", { name: "Back to the opening scene" }).click();
  await expect(page).toHaveURL("/");
});
