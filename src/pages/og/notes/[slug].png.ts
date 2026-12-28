import type { APIRoute, GetStaticPaths } from "astro";
import { getNotes } from "../../../lib/get-notes";
import { shareImage } from "../../../lib/share-image";

export const getStaticPaths = (async () =>
  (await getNotes()).map(({ id, data }) => ({
    params: { slug: id },
    props: { title: data.title },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => shareImage(props.title);
