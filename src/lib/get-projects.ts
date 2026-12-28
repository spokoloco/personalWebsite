import { getCollection } from "astro:content";
import { readFile } from "node:fs/promises";
import type { BuildRecord } from "./build-record";
import { lineup } from "./projects";

export const getProjects = async () => lineup(await getCollection("projects"));

/** The counts that scripts/build-record.ts wrote. The browser tests supply their own. */
export const getBuildRecord = async (): Promise<BuildRecord> =>
  JSON.parse(await readFile(process.env.BUILD_RECORD ?? "src/data/build-record.json", "utf8"));
