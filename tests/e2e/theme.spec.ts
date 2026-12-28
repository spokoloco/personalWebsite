import { expect, test, type Page } from "@playwright/test";

const LIGHT = "rgb(245, 239, 227)";
const DARK = "rgb(20, 17, 16)";

const dimmer = (page: Page) => page.getByRole("switch", { name: "House lights" });
const background = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor);

/** Color of one pixel of the header logo, where the cube's top face is gilt. */
async function logoColor(page: Page): Promise<string> {
  const png = await page.locator("header img").screenshot();
  return page.evaluate(async (base64) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0);
    const pixel = context.getImageData(image.width / 2, Math.round(image.height * 0.28), 1, 1);
    return [...pixel.data.slice(0, 3)].join(",");
  }, png.toString("base64"));
}

test("follows the system theme until the dimmer is used", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  expect(await background(page)).toBe(LIGHT);
  await expect(dimmer(page)).toBeChecked();

  await page.emulateMedia({ colorScheme: "dark" });
  expect(await background(page)).toBe(DARK);
  await expect(dimmer(page)).not.toBeChecked();
});

for (const [system, before, after] of [
  ["light", LIGHT, DARK],
  ["dark", DARK, LIGHT],
] as const) {
  test(`the dimmer overrides a ${system} system theme and is remembered`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: system });
    await page.goto("/");
    expect(await background(page)).toBe(before);

    await dimmer(page).click();
    expect(await background(page)).toBe(after);

    await page.reload();
    expect(await background(page)).toBe(after);
    await expect(dimmer(page)).toBeChecked({ checked: after === LIGHT });

    // Sliding it back hands control to the system again.
    await dimmer(page).click();
    expect(await background(page)).toBe(before);
    expect(await page.evaluate(() => localStorage.getItem("house-lights"))).toBeNull();
  });
}

test("the logo's own dark colors switch with the dimmer", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  // Not the cover, whose header sits on dark velvet in both themes.
  await page.goto("/company");
  expect(await logoColor(page)).toBe("184,137,43");
  await dimmer(page).click();
  await expect.poll(() => logoColor(page)).toBe("217,168,74");
});

test("the dimmer works from the keyboard", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await dimmer(page).focus();
  await page.keyboard.press("Space");
  expect(await background(page)).toBe(DARK);
});

test("still works when the browser blocks storage", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("blocked");
      },
    });
  });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await dimmer(page).click();
  expect(await background(page)).toBe(DARK);
});

test("the knob does not slide when reduced motion is on", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const duration = await page
    .locator(".knob")
    .evaluate((knob) => getComputedStyle(knob).transitionDuration);
  expect(duration).toBe("0s");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the page still reads and hides the dimmer", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("[data-dimmer]")).toBeHidden();
  });
});
