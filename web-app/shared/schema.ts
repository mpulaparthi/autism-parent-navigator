import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import type * as zMini from "zod/mini";
import { z } from "zod";

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = zMini.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// ---------------------------------------------------------------------------
// Autism Parent Navigator domain types.
// These are NOT persisted in SQLite -- they describe the vetted, cited JSON
// records loaded from server/data/ (national + per-state) and the shapes
// returned by the roadmap + chat API routes. Every fact shown to a family
// must trace back to one of these records' source_name + url.
// ---------------------------------------------------------------------------
export const diagnosisStatusValues = ["any", "suspected_or_diagnosed", "diagnosed"] as const;
export type DiagnosisStatus = (typeof diagnosisStatusValues)[number];

export const urgencyValues = ["critical", "high", "medium"] as const;
export type Urgency = (typeof urgencyValues)[number];

export interface Resource {
  id: string;
  name: string;
  scope: "national" | "state";
  state: string | null;
  category: string;
  summary: string;
  eligibility?: string;
  cost?: string;
  how_to_apply?: string;
  urgency_note?: string;
  contact?: string;
  url: string;
  source_name: string;
  last_verified: string;
}

export interface Milestone {
  id: string;
  title: string;
  scope: "national" | "state";
  state: string | null;
  applies_when?: {
    age_months_min?: number;
    age_months_max?: number;
    diagnosis_status?: DiagnosisStatus;
  };
  action: string;
  deadline_note?: string;
  urgency: Urgency;
  related_resource_ids?: string[];
  source_url: string;
  source_name: string;
  last_verified: string;
}

export interface RoadmapItem {
  id: string;
  title: string;
  action: string;
  urgency: Urgency;
  deadline_note: string | null;
  source_name: string;
  source_url: string;
  related_resources: Resource[];
}

export const roadmapRequestSchema = z.object({
  ageMonths: z.number().int().min(0).max(300),
  state: z.string().length(2).nullable(),
  diagnosisStatus: z.enum(diagnosisStatusValues),
});
export type RoadmapRequest = z.infer<typeof roadmapRequestSchema>;

export interface RetrievedItem {
  kind: "resource" | "milestone";
  title: string;
  text: string;
  sourceName: string;
  sourceUrl: string;
  score: number;
}

export const chatRequestSchema = z.object({
  query: z.string().min(1).max(500),
  state: z.string().length(2).nullable(),
});
export type ChatRequest = z.infer<typeof chatRequestSchema>;

export interface ChatResponse {
  found: boolean;
  items: RetrievedItem[];
  disclaimer: string;
}

export interface StateOption {
  code: string;
  name: string;
}

export const DISCLAIMER =
  "This is not medical, legal, or financial advice. Information is drawn from public sources believed accurate as of their last-verified date \u2013 always confirm current details directly with the agency or organization.";
