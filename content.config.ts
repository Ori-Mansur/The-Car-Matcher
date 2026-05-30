// src/content/config.ts
import { defineCollection, z } from 'astro:content';

const regions = defineCollection({
  type: 'data', // Use 'data' for JSON/YAML
  schema: z.object({
    name: z.string(),
    currency: z.string().default('CAD'),
    isPlateMode: z.boolean(),
    hero: z.object({
      title: z.string(),
      subtitle: z.string(),
    }),
    trustMarkers: z.array(z.object({
      title: z.string(),
      icon: z.string(),
      description: z.string(),
    })),
    sellingInsights: z.object({
      trustTip: z.string(),
      vinNudge: z.string(),
      policyNote: z.string(),
    })
  }),
});

export const collections = { regions };