import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { runScraper } from "./scraper";
import { z } from "zod";

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  app.post(api.extractions.create.path, async (req, res) => {
    try {
      const input = api.extractions.create.input.parse(req.body);
      const extraction = await storage.createExtraction(input);
      
      // Start scraping in background
      runScraper(extraction.id, input.startDate, input.endDate).catch(err => console.error("Scraper failed to start", err));

      res.status(201).json(extraction);
    } catch (err) {
       if (err instanceof z.ZodError) {
          res.status(400).json({ message: err.errors[0].message });
       } else {
          console.error(err);
          res.status(500).json({ message: "Internal Server Error" });
       }
    }
  });

  app.get(api.extractions.get.path, async (req, res) => {
    const extraction = await storage.getExtraction(Number(req.params.id));
    if (!extraction) return res.status(404).json({ message: "Not found" });
    res.json(extraction);
  });

  app.get(api.extractions.list.path, async (req, res) => {
    const list = await storage.listExtractions();
    res.json(list);
  });

  return httpServer;
}
