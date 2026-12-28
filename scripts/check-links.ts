// Fails if any page in dist/ links to an outside page that is missing. Run `npm run build` first.
// Links within the site are covered by tests/e2e/pages.spec.ts.
import { glob, readFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";

const TRIES = 3;

const links = new Map<string, string>();
for await (const file of glob("dist/**/*.html")) {
  const html = await readFile(file, "utf8");
  for (const [, href] of html.matchAll(/<a\s[^>]*?href="(https?:[^"]+)"/g)) {
    links.set(href!.replaceAll("&amp;", "&").replaceAll("&#38;", "&"), file);
  }
}
if (links.size === 0) throw new Error("Found no links. Is the site built?");

/** Why a link is broken, or undefined. Some sites turn scripts away (403, 429, 999), which is not a missing page. */
async function problem(url: string): Promise<string | undefined> {
  for (let attempt = 1; ; attempt++) {
    try {
      const { status } = await fetch(url, { signal: AbortSignal.timeout(15_000) });
      return status === 404 || status === 410 ? String(status) : undefined;
    } catch (error) {
      if (attempt === TRIES) return `no answer (${(error as Error).message})`;
      await sleep(attempt * 2000);
    }
  }
}

const results = await Promise.all(
  [...links].map(async ([url, file]) => ({ url, file, reason: await problem(url) })),
);
for (const { url, file, reason } of results) {
  console.log(reason ? `BROKEN ${url} in ${file}: ${reason}` : `ok ${url}`);
}
if (results.some(({ reason }) => reason)) process.exitCode = 1;
