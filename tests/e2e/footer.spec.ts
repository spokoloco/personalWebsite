import { expect, test } from "@playwright/test";

const logo = "Dramatis Labs: software with a dramatic flair";

test("pointing at the footer says break a leg, and nothing around it moves", async ({ page }) => {
  await page.goto("/stage-door");
  const footer = page.getByRole("contentinfo");
  const wish = footer.getByText("Break a leg!");
  const source = footer.getByRole("link", { name: "Source" });
  await expect(wish).toHaveCSS("opacity", "0");
  await source.scrollIntoViewIfNeeded();
  const before = await source.boundingBox();

  await footer.getByAltText(logo).hover();
  await expect(wish).toHaveCSS("opacity", "1");
  await expect(footer.getByText("A Dramatis Labs production")).toHaveCSS("opacity", "0");
  expect(await source.boundingBox()).toEqual(before);
});

test("the footer changes at once when reduced motion is on", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/stage-door");
  const footer = page.getByRole("contentinfo");
  await footer.getByAltText(logo).hover();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await expect(footer.getByText("Break a leg!")).toHaveCSS("opacity", "1");
});
