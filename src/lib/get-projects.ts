import { getCollection } from "astro:content";
import { lineup } from "./projects";

export const getProjects = async () => lineup(await getCollection("projects"));
