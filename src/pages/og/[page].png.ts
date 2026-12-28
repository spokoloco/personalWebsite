import type { APIRoute, GetStaticPaths } from "astro";
import { pages, type PageId } from "../../data/pages";
import { shareImage } from "../../lib/share-image";

export const getStaticPaths = (() =>
  Object.keys(pages).map((page) => ({ params: { page } }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params }) => shareImage(pages[params.page as PageId].card);
