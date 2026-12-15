import { defineCatalog } from '@json-render/core';
import { schema } from '@json-render/react/schema';
import { z } from 'zod';

export const catalog = defineCatalog(schema, {
  components: {
    Stack: {
      props: z.object({
        direction: z.enum(['vertical', 'horizontal']).nullable(),
      }),
      slots: ['default'],
      description: 'Lays its children out in a column (default) or a row.',
    },
    Card: {
      props: z.object({
        title: z.string(),
        description: z.string().nullable(),
      }),
      slots: ['default'],
      description: 'A titled container for related content.',
    },
    Metric: {
      props: z.object({
        label: z.string(),
        value: z.string().describe('The number as text, already formatted, read from query_database'),
        unit: z.string().nullable(),
      }),
      description: 'One number with its label and unit.',
    },
    Badge: {
      props: z.object({
        text: z.string(),
        tone: z.enum(['default', 'danger', 'muted']).nullable(),
      }),
      description: 'A short status label.',
    },
    Text: {
      props: z.object({ text: z.string() }),
      description: 'A short paragraph.',
    },
    DataTable: {
      props: z.object({
        query: z
          .string()
          .describe('One read-only SELECT with no LIMIT; the server pages it. Name columns for people with AS "…".'),
        title: z.string().nullable(),
      }),
      description: 'A paged table filled by running the query on the database.',
    },
  },
  actions: {},
});
