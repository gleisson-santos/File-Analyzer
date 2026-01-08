import { z } from 'zod';
import { insertExtractionSchema, extractions } from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  extractions: {
    create: {
      method: 'POST' as const,
      path: '/api/extractions',
      input: insertExtractionSchema,
      responses: {
        201: z.custom<typeof extractions.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/extractions/:id',
      responses: {
        200: z.custom<typeof extractions.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/extractions',
      responses: {
        200: z.array(z.custom<typeof extractions.$inferSelect>()),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
