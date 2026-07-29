import type { Express } from "express";
import { createServer } from 'node:http';
import type { Server } from 'node:http';
import { availableStates } from "./lib/data";
import { buildRoadmap } from "./lib/roadmap";
import { retrieve } from "./lib/retriever";
import { roadmapRequestSchema, chatRequestSchema, DISCLAIMER } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // List states with seeded data (state-agnostic design -- more states can
  // be added by contributors without any code change, see docs/ADDING_A_STATE.md
  // in the open-source repo).
  app.get("/api/states", async (_req, res) => {
    res.json(availableStates());
  });

  // Personalized roadmap: age (months) + state + diagnosis status -> sorted,
  // cited action items. Pure rule-based filter, no LLM involved.
  app.post("/api/roadmap", async (req, res) => {
    const parsed = roadmapRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Invalid request", issues: parsed.error.issues });
      return;
    }
    const { ageMonths, state, diagnosisStatus } = parsed.data;
    const items = buildRoadmap(ageMonths, state, diagnosisStatus);
    res.json({ items, disclaimer: DISCLAIMER });
  });

  // Grounded Q&A: keyword retrieval over the same vetted records, always
  // returns a citation. Never generates an answer that isn't a paraphrase
  // of a specific record.
  app.post("/api/chat", async (req, res) => {
    const parsed = chatRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Invalid request", issues: parsed.error.issues });
      return;
    }
    const { query, state } = parsed.data;
    const items = retrieve(query, state, 3);
    res.json({ found: items.length > 0, items, disclaimer: DISCLAIMER });
  });

  return httpServer;
}
