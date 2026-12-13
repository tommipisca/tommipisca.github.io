import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { defineCollection } from "astro:content";

/** One Markdown file for each project. Its body is the text under "How it's built". */
const projects = defineCollection({
  loader: glob({ pattern: "*.md", base: "src/content/projects" }),
  schema: ({ image }) =>
    z.strictObject({
      name: z.string(),
      /** Place on the desktop, and in the tour from one project to the next. */
      order: z.number().int(),
      /** Space on the desktop. "flexible" is small, but wide when there are two columns. */
      size: z.enum(["small", "flexible", "medium", "tall", "large"]),
      /** What grows into the project page: the whole tile, or one object inside it. */
      grows: z.enum(["tile", "object"]).default("tile"),
      sentence: z.string(),
      action: z.strictObject({
        label: z.enum(["Open the site", "Download for Windows", "View the source"]),
        href: z.url(),
      }),
      /** What a visitor should know before following the action. */
      note: z.string().optional(),
      points: z.tuple([z.string(), z.string(), z.string()]),
      repository: z.url(),
      /** Shown on the project page instead of the widget. */
      screenshot: z.strictObject({ src: image(), alt: z.string() }).optional(),
    }),
});

export const collections = { projects };
