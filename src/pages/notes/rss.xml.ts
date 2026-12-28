import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { pages } from "../../data/pages";
import { getNotes } from "../../lib/get-notes";

export const GET: APIRoute = async ({ site }) =>
  rss({
    title: pages.notes.title,
    description: pages.notes.description,
    site: site!,
    trailingSlash: false,
    items: (await getNotes()).map(({ id, data }) => ({
      title: data.title,
      description: data.description,
      pubDate: data.published,
      categories: data.tags,
      link: `/notes/${id}`,
    })),
  });
