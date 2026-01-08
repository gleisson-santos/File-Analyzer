import { extractions, type Extraction, type InsertExtraction } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  createExtraction(extraction: InsertExtraction): Promise<Extraction>;
  getExtraction(id: number): Promise<Extraction | undefined>;
  listExtractions(): Promise<Extraction[]>;
  updateExtraction(id: number, updates: Partial<Extraction>): Promise<Extraction>;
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
}

export const storage = new DatabaseStorage();
