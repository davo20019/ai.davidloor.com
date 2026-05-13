import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const lessons = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/lessons" }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    module: z.number().int().min(1),
    order: z.number().int().min(1),
    minutes: z.number().int().default(5),
  }),
});

export const collections = { lessons };
