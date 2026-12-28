import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Runs against the second build, made from tests/fixtures. playwright.config.ts starts it.
test.use({ baseURL: "http://localhost:4322" });

test("the list shows each project with its status, rehearsals before closed shows", async ({
  page,
}) => {
  await page.goto("/now-playing");
  await expect(page.getByRole("heading", { level: 2 })).toHaveText([
    "The hand-made test show",
    "The agent-made test show",
  ]);
  const shows = page.getByRole("main").getByRole("listitem");
  await expect(shows.nth(0)).toContainText("In Rehearsal");
  await expect(shows.nth(1)).toContainText("Closed");
});

test("the cover lists only featured projects", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "The hand-made test show" })).toBeVisible();
  await expect(page.getByText("The agent-made test show")).toHaveCount(0);
});

test("a project with agent pull requests shows its build record", async ({ page }) => {
  await page.goto("/now-playing/agent-made");
  await expect(page.getByText("Closed · Opened February 3, 2001")).toBeVisible();
  await expect(
    page.getByText(
      "Built with Robots · 47 pull requests merged · 39 written by Robots · 6 reworked by hand",
    ),
  ).toBeVisible();
  await expect(page.getByText("As of February 4, 2001")).toBeVisible();
});

test("a project without agent pull requests has no build record, and no links it lacks", async ({
  page,
}) => {
  await page.goto("/now-playing/hand-made");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The hand-made test show");
  await expect(page.getByText(/merged|As of/)).toHaveCount(0);
  await expect(page.getByRole("main").getByRole("link")).toHaveText(["All productions"]);
});

for (const path of ["/now-playing", "/now-playing/agent-made"]) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`${path} has no accessibility violations in the ${colorScheme} theme`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations).toEqual([]);
    });
  }

  test(`${path} does not scroll sideways at 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
}
