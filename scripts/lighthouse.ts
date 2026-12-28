// Fails if any page scores under 95 in a Lighthouse category on mobile. Run `npm run build` first.
// Set CHROME_PATH to use a browser other than Playwright's.
import { glob } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { preview } from "astro";
import lighthouse from "lighthouse";

const MINIMUM = 95;
const TRIES = 3;
const DEBUG_PORT = 9333;

const paths: string[] = [];
for await (const file of glob("dist/**/*.html")) {
  paths.push(file.replace(/^dist/, "").replace(/(index)?\.html$/, ""));
}
if (paths.length === 0) throw new Error("Found no pages. Is the site built?");

const server = await preview({ root: ".", server: { port: 4323 }, logLevel: "error" });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: [`--remote-debugging-port=${DEBUG_PORT}`],
});

/** Scores out of 100 by category. A category Lighthouse could not score counts as 0. */
async function audit(url: string): Promise<Record<string, number>> {
  const result = await lighthouse(url, {
    port: DEBUG_PORT,
    onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
  });
  if (!result) throw new Error(`Lighthouse gave no result for ${url}`);
  const { categories, runtimeError } = result.lhr;
  if (runtimeError) throw new Error(`${url}: ${runtimeError.message}`);
  return Object.fromEntries(
    Object.values(categories).map(({ id, score }) => [id, Math.round((score ?? 0) * 100)]),
  );
}

const passes = (scores: Record<string, number>) =>
  Object.values(scores).every((score) => score >= MINIMUM);

try {
  // One page at a time, because pages measured together slow each other down.
  for (const path of paths.sort()) {
    // A busy machine can spoil one measurement, so a page fails only if every try does.
    for (let attempt = 1; ; attempt++) {
      const scores = await audit(`http://localhost:${server.port}${path}`);
      const ok = passes(scores);
      console.log(ok ? "ok " : "LOW", path, JSON.stringify(scores));
      if (ok) break;
      if (attempt === TRIES) {
        process.exitCode = 1;
        break;
      }
    }
  }
} finally {
  await browser.close();
  await server.stop();
}
