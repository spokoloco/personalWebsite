import { getCollection } from "astro:content";
import { billing } from "./notes";

/** Every page, feed, and share image gets its notes here, so a draft cannot slip into a build. */
export const getNotes = async () =>
  billing(await getCollection("notes"), { drafts: import.meta.env.DEV });
