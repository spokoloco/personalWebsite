import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Checks every page has to pass. Add new routes here.
const pages = [
  { path: "/", title: "Brett Brewster · Senior Software Engineer", heading: "Brett Brewster" },
  { path: "/company", title: "The Company · Brett Brewster", heading: "The Company" },
  { path: "/now-playing", title: "Now Playing · Brett Brewster", heading: "Now Playing" },
  {
    path: "/now-playing/this-site",
    title: "The Play Within a Play · Brett Brewster",
    heading: "The Play Within a Play",
  },
  {
    path: "/now-playing/gratitudinals",
    title: "Gratitudinals · Brett Brewster",
    heading: "Gratitudinals",
  },
  { path: "/notes", title: "Program Notes · Brett Brewster", heading: "Program Notes" },
  {
    path: "/notes/empty-report",
    title: "An Empty Report Is Not an All-Clear · Brett Brewster",
    heading: "An Empty Report Is Not an All-Clear",
  },
  { path: "/stage-door", title: "Stage Door · Brett Brewster", heading: "Stage Door" },
  {
    path: "/404",
    title: "Scene Not Found · Brett Brewster",
    heading: "This scene was cut in rehearsal.",
  },
];

// Short words that stay lowercase inside a title.
const minor = /^(a|an|the|and|but|or|nor|for|of|in|on|at|to|by|from|with|as)$/;

for (const { path, title, heading } of pages) {
  test.describe(path, () => {
    test("has its own title, description, and heading", async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveTitle(title);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /\S/);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    });

    test("sets every heading in title case, unless it is a full sentence", async ({ page }) => {
      await page.goto(path);
      const headings = await page.locator("h1, h2, h3, h4").allInnerTexts();
      const uneven = headings
        .map((text) => text.trim())
        .filter((text) => !text.endsWith("."))
        .filter((text) =>
          text.split(/[\s-]+/).some((word, i) => /^[a-z]/.test(word) && (i === 0 || !minor.test(word))),
        );
      expect(uneven).toEqual([]);
    });

    for (const colorScheme of ["light", "dark"] as const) {
      test(`has no accessibility violations in the ${colorScheme} theme`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto(path);
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations).toEqual([]);
      });
    }

    for (const width of [320, 768, 1280]) {
      test(`lets every link and button be clicked at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(path);
        // A trial click fails if something else, such as a decoration, covers the target.
        for (const target of await page.locator("a:visible, button:visible").all()) {
          await target.click({ trial: true, timeout: 3000 });
        }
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

test("every page in the sitemap has its own share image, and links to no missing page", async ({
  page,
  request,
}) => {
  const sitemap = await (await request.get("/sitemap-0.xml")).text();
  const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]!).pathname);
  expect(paths.map((path) => path.replace(/(.)\/$/, "$1")).sort()).toEqual([
    "/",
    "/company",
    "/notes",
    "/notes/empty-report",
    "/now-playing",
    "/now-playing/gratitudinals",
    "/now-playing/this-site",
    "/stage-door",
  ]);

  const images = new Set<string>();
  for (const path of paths) {
    await page.goto(path);
    const image = await page.locator('meta[property="og:image"]').getAttribute("content");
    images.add(image!);
    const response = await request.get(new URL(image!).pathname);
    expect(response.headers()["content-type"]).toContain("image/png");

    const links = await page
      .locator('a[href^="/"]')
      .evaluateAll((anchors) => anchors.map((a) => a.getAttribute("href")!));
    for (const link of links) expect((await request.get(link)).status(), link).toBe(200);
  }
  expect(images.size).toBe(paths.length);
});

test("an unknown address gets the 404 page", async ({ page }) => {
  const response = await page.goto("/no-such-scene");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "This scene was cut in rehearsal.",
  );
  await page.getByRole("link", { name: "Back to the opening scene" }).click();
  await expect(page).toHaveURL("/");
});
