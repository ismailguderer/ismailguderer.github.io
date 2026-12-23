import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// one Markdown file per news item; the file name is its address
const news = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/news' }),
  schema: z.object({
    date: z.string().regex(/^\d{4}(-(0[1-9]|1[0-2]))?$/, 'use "YYYY-MM" or "YYYY"'),
    kind: z.enum(['Article', 'Review', 'Preprint', 'Talk', 'Poster', 'Education', 'Position', 'Award', 'Grant', 'Event']), title: z.string(),
    summary: z.string(),
    url: z.url().optional(), group: z.url().optional(), site: z.url().optional(), siteLabel: z.string().optional(), abstract: z.string().optional(), doi: z.string().optional(),
  }),
});

export const collections = { news };
