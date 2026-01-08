import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const extractions = pgTable("extractions", {
  id: serial("id").primaryKey(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  status: text("status").notNull().default("pending"), // pending, processing, completed, error
  progress: integer("progress").default(0),
  total: integer("total").default(0),
  logs: jsonb("logs").$type<string[]>().default([]),
  downloadUrl: text("download_url"),
  message: text("message"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertExtractionSchema = createInsertSchema(extractions).omit({
  id: true,
  status: true,
  progress: true,
  total: true,
  logs: true,
  downloadUrl: true,
  message: true,
  createdAt: true,
});

export type Extraction = typeof extractions.$inferSelect;
export type InsertExtraction = z.infer<typeof insertExtractionSchema>;
