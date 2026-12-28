import type { APIRoute, GetStaticPaths } from "astro";
import { getProjects } from "../../../lib/get-projects";
import { shareImage } from "../../../lib/share-image";

export const getStaticPaths = (async () =>
  (await getProjects()).map(({ id, data }) => ({
    params: { slug: id },
    props: { title: data.title },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => shareImage(props.title);
