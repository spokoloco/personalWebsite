// Counts each project's merged pull requests on GitHub and writes src/data/build-record.json.
// Run by .github/workflows/build-record.yml. Leaves the file alone when no count has changed.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import {
  countPullRequests,
  type BuildRecord,
  type Commit,
  type PullRequest,
} from "../src/lib/build-record.ts";

const PROJECTS = "src/content/projects";
const RECORD = "src/data/build-record.json";
const token = process.env.GITHUB_TOKEN;

async function getAll<T>(path: string): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; ; page++) {
    const url = `https://api.github.com/${path}${path.includes("?") ? "&" : "?"}per_page=100&page=${page}`;
    const response = await fetch(url, {
      headers: {
        accept: "application/vnd.github+json",
        ...(token && { authorization: `Bearer ${token}` }),
      },
    });
    // A partial count would be a wrong number on the site, so any failure stops the script.
    if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${url}`);
    const batch = (await response.json()) as T[];
    items.push(...batch);
    if (batch.length < 100) return items;
  }
}

const projects: BuildRecord["projects"] = {};
for (const file of (await readdir(PROJECTS)).sort()) {
  const source = await readFile(`${PROJECTS}/${file}`, "utf8");
  const repo = source.match(/^repo: https:\/\/github\.com\/([\w.-]+\/[\w.-]+)$/m)?.[1];
  if (!repo) continue;
  projects[file.replace(/\.md$/, "")] = await countPullRequests(
    await getAll<PullRequest>(`repos/${repo}/pulls?state=closed`),
    (pr) => getAll<Commit>(`repos/${repo}/pulls/${pr.number}/commits`),
  );
}

const old = JSON.parse(await readFile(RECORD, "utf8").catch(() => "{}")) as Partial<BuildRecord>;
if (isDeepStrictEqual(old.projects, projects)) {
  console.log("No change.");
} else {
  const record: BuildRecord = { generatedAt: new Date().toISOString(), projects };
  await writeFile(RECORD, `${JSON.stringify(record, null, 2)}\n`);
  console.log(projects);
}
