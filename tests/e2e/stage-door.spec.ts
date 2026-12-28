import { expect, test } from "@playwright/test";

test("lists the email address first and links it", async ({ page }) => {
  await page.goto("/stage-door");
  const first = page.getByRole("main").getByRole("link").first();
  await expect(first).toHaveText("stagedoor@brettbrewster.com");
  await expect(first).toHaveAttribute("href", "mailto:stagedoor@brettbrewster.com");
});
