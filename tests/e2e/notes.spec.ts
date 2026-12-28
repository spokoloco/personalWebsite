import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Runs against a second build made from tests/fixtures/notes, so it does not depend on real articles.
// playwright.config.ts starts it.
test.use({ baseURL: "http://localhost:4322" });

const article = "/notes/kitchen-sink";

test("the list shows published notes, newest first", async ({ page }) => {
  await page.goto("/notes");
  await expect(page.getByRole("heading", { level: 2 })).toHaveText([
    "Every element a note can use, in one long title",
    "The older test note",
  ]);
  await page.getByRole("link", { name: "The older test note" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The older test note");
});

test("a draft is not in the list, the feed, or the sitemap, and has no page or share image", async ({
  request,
}) => {
  for (const path of ["/notes", "/notes/rss.xml", "/sitemap-0.xml"]) {
    const body = await (await request.get(path)).text();
    expect(body).toContain("kitchen-sink");
    expect(body).not.toContain("unfinished");
  }
  expect((await request.get("/notes/unfinished")).status()).toBe(404);
  expect((await request.get("/og/notes/unfinished.png")).status()).toBe(404);
});

test("the feed gives each note a full address and a date", async ({ page, request }) => {
  await page.goto("/");
  const feed = await page.locator('link[type="application/rss+xml"]').getAttribute("href");
  const xml = await (await request.get(feed!)).text();
  expect(xml).toContain("<link>https://brettbrewster.com/notes/kitchen-sink</link>");
  expect(xml).toContain("<pubDate>Sat, 03 Feb 2001 00:00:00 GMT</pubDate>");
});

test("an article has its own title, description, dates, and share image", async ({
  page,
  request,
}) => {
  await page.goto(article);
  await expect(page).toHaveTitle(
    "Every element a note can use, in one long title · Brett Brewster",
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "A note that only the tests see.",
  );
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
  await expect(page.getByText("February 3, 2001 · Updated February 4, 2001")).toBeVisible();
  const image = await page.locator('meta[property="og:image"]').getAttribute("content");
  const response = await request.get(new URL(image!).pathname);
  expect(response.headers()["content-type"]).toContain("image/png");
});

for (const path of ["/notes", article]) {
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
