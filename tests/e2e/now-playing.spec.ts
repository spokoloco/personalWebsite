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

test("a project shows its dates and who it was built with", async ({ page }) => {
  await page.goto("/now-playing/agent-made");
  await expect(page.getByText("Closed · Opened February 3, 2001")).toBeVisible();
  await expect(page.getByText("Built with Robots")).toBeVisible();
});

test("a project shows its screenshots and their caption", async ({ page }) => {
  await page.goto("/now-playing/agent-made");
  const shots = page.getByRole("region", { name: "Screenshots" }).getByRole("img");
  await expect(shots).toHaveCount(2);
  await expect(shots.first()).toHaveAttribute("alt", "The first test shot");
  await expect(page.getByText("Shots that only the tests see.")).toBeVisible();
});

test("a project without a credit, links, or screenshots leaves them out", async ({ page }) => {
  await page.goto("/now-playing/hand-made");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The hand-made test show");
  await expect(page.getByText("Built with")).toHaveCount(0);
  await expect(page.getByRole("figure")).toHaveCount(0);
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
