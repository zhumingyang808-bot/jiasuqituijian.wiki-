import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.enum([
      'pillar',
      'review',
      'vpn',
      'clients',
      'tutorials',
      'technology',
      'troubleshoot',
      'knowledge',
    ]),
    primaryKeyword: z.string(),
    secondaryKeywords: z.array(z.string()).default([]),
    publishedAt: z.string(),
    updatedAt: z.string(),
    readingMinutes: z.number().default(8),
    summaryAnswer: z.string(),
    relatedBrands: z.array(z.string()).default([]),
    faqs: z
      .array(
        z.object({
          q: z.string(),
          a: z.string(),
        })
      )
      .default([]),
  }),
});

export const collections = { articles };
