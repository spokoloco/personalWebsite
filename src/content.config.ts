import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// The browser tests build the site a second time from their own content. See playwright.config.ts.
const notes = defineCollection({
  loader: glob({ pattern: "**/*.md", base: process.env.NOTES_DIR ?? "src/content/notes" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    published: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()),
    /** Drafts show in `npm run dev` only. The repo is public, so a committed draft can still be read there. */
    draft: z.boolean(),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: "*.md", base: process.env.PROJECTS_DIR ?? "src/content/projects" }),
  schema: z
    .object({
      title: z.string(),
      /** What it is in plain words, for a title that doesn't say. */
      subject: z.string(),
      tagline: z.string(),
      status: z.enum(["in-rehearsal", "now-playing", "closed"]),
      stack: z.array(z.string()),
      /** Leave out a link until it works. `npm run check:links` fails on a missing page. */
      repo: z.url().optional(),
      demo: z.url().optional(),
      started: z.coerce.date(),
      /** The day it shipped. */
      opened: z.coerce.date().optional(),
      /** Listed on the cover. */
      featured: z.boolean(),
      /** Who the build record credits for the agent pull requests. */
      builtWith: z.string().optional(),
    })
    .refine(({ status, opened }) => status === "in-rehearsal" || opened, {
      message: "A project that is playing or closed needs an `opened` date",
    }),
});

export const collections = { notes, projects };
