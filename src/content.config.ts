import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const guides = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/guides" }),
  schema: z.object({
    title: z.string().min(8),
    /** `<title>` when `title` is too long. The visible h1 stays `title`. */
    seoTitle: z.string().min(8).max(65).optional(),
    description: z.string().min(40).max(170),
    category: z.enum([
      "factoring",
      "fuel-cards",
      "elds",
      "insurance",
      "compliance",
    ]),
    published: z.coerce.date(),
    lastVerified: z.coerce.date(),
    /** True when the page uses partner: links and may carry affiliate links later. */
    affiliate: z.boolean().default(false),
    /** Set true to keep a file out of the build while drafting. */
    draft: z.boolean().default(false),
    sources: z
      .array(
        z.object({
          title: z.string(),
          url: z.string().url(),
          publisher: z.string(),
        }),
      )
      .min(1),
    faq: z
      .array(
        z.object({
          question: z.string(),
          answer: z.string(),
        }),
      )
      .optional(),
  }),
});

export const collections = { guides };
