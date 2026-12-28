import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const notes = defineCollection({
  // The browser tests build the site a second time from their own notes. See playwright.config.ts.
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

export const collections = { notes };
