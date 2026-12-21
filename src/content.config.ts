import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const notes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    // Optional: last real content update, shown on the page and used as dateModified.
    updated: z.coerce.date().optional(),
    // Optional: short title for the share image, when the full title is too long.
    ogTitle: z.string().optional(),
    // Optional: the service page and case pages this note links to at the end.
    service: z.string().optional(),
    cases: z.array(z.string()).default([]),
    // Optional: questions answered at the end of the note, also emitted as FAQPage schema.
    faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
  }),
});

export const collections = { notes };
