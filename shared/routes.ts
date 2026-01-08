import { z } from 'zod';
import { insertExtractionSchema, extractions, workers } from './schema';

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
  workers: {
    list: {
      method: 'GET' as const,
      path: '/api/workers',
      responses: {
        200: z.array(z.custom<typeof workers.$inferSelect>()),
      },
    },
  }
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

export const ws = {
  // Client sends these
  send: {
    registerWorker: z.object({ hostInfo: z.record(z.any()) }),
    workerProgress: z.object({
      extractionId: z.number(),
      mensagem: z.string(),
      progresso: z.number(),
      numDownloads: z.number().optional()
    }),
    workerDone: z.object({
      extractionId: z.number(),
      totalBaixado: z.number()
    }),
  },
  // Server broadcasts these
  receive: {
    startJob: z.object({
      extractionId: z.number(),
      startDate: z.string(),
      endDate: z.string(),
      filtro: z.array(z.string())
    }),
  },
};
