import { getCollection, type CollectionEntry } from "astro:content";

export type Project = CollectionEntry<"projects">;

/** Every project, in the order of the desktop. */
export async function allProjects(): Promise<Project[]> {
  const projects = await getCollection("projects");
  return projects.sort((a, b) => a.data.order - b.data.order);
}

export function pageOf(project: Project): string {
  return `/projects/${project.id}/`;
}
