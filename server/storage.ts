import { extractions, type Extraction, type InsertExtraction, workers, type Worker } from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Extraction methods
  createExtraction(extraction: InsertExtraction): Promise<Extraction>;
  getExtraction(id: number): Promise<Extraction | undefined>;
  listExtractions(): Promise<Extraction[]>;
  updateExtraction(id: number, updates: Partial<Extraction>): Promise<Extraction>;
  
  // Worker methods
  upsertWorker(sid: string, hostInfo: any): Promise<Worker>;
  getWorkerBySid(sid: string): Promise<Worker | undefined>;
  listOnlineWorkers(): Promise<Worker[]>;
  updateWorkerStatus(sid: string, status: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async createExtraction(extraction: InsertExtraction): Promise<Extraction> {
    const [newExtraction] = await db.insert(extractions).values(extraction).returning();
    return newExtraction;
  }

  async getExtraction(id: number): Promise<Extraction | undefined> {
    const [extraction] = await db.select().from(extractions).where(eq(extractions.id, id));
    return extraction;
  }

  async listExtractions(): Promise<Extraction[]> {
    return await db.select().from(extractions).orderBy(desc(extractions.createdAt));
  }

  async updateExtraction(id: number, updates: Partial<Extraction>): Promise<Extraction> {
    const [updated] = await db.update(extractions).set(updates).where(eq(extractions.id, id)).returning();
    return updated;
  }

  async upsertWorker(sid: string, hostInfo: any): Promise<Worker> {
    const [existing] = await db.select().from(workers).where(eq(workers.sid, sid));
    if (existing) {
      const [updated] = await db.update(workers)
        .set({ hostInfo, status: 'online', lastSeen: new Date() })
        .where(eq(workers.sid, sid))
        .returning();
      return updated;
    }
    const [inserted] = await db.insert(workers)
      .values({ sid, hostInfo, status: 'online' })
      .returning();
    return inserted;
  }

  async getWorkerBySid(sid: string): Promise<Worker | undefined> {
    const [worker] = await db.select().from(workers).where(eq(workers.sid, sid));
    return worker;
  }

  async listOnlineWorkers(): Promise<Worker[]> {
    return await db.select().from(workers).where(eq(workers.status, 'online'));
  }

  async updateWorkerStatus(sid: string, status: string): Promise<void> {
    await db.update(workers).set({ status, lastSeen: new Date() }).where(eq(workers.sid, sid));
  }
}

export const storage = new DatabaseStorage();
