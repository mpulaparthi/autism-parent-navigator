/**
 * Grounded, citation-only retrieval. Ported from retriever.py's keyword
 * fallback path (no sklearn/TF-IDF in Node -- keyword overlap scoring keeps
 * this dependency-free and just as auditable).
 *
 * Answers are always a direct quote/paraphrase of a specific vetted record
 * plus its citation -- never open-ended generation. No API key, no external
 * calls, no hallucination risk. This is the right default for
 * legal/medical-adjacent content.
 */
import type { RetrievedItem } from "@shared/schema";
import { loadResources, loadMilestones } from "./data";

const STOP_WORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "do", "does", "did", "for",
  "of", "in", "on", "to", "and", "or", "my", "i", "how", "what", "when",
  "where", "can", "should", "will", "it", "with", "at", "as", "be", "this",
  "that", "me", "we", "you", "our",
]);

function recordToText(kind: "resource" | "milestone", r: Record<string, any>): string {
  const parts =
    kind === "resource"
      ? [r.name, r.summary, r.eligibility, r.how_to_apply, r.urgency_note]
      : [r.title, r.action, r.deadline_note];
  return parts.filter(Boolean).join(" ");
}

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 1 && !STOP_WORDS.has(w))
  );
}

function keywordScore(queryWords: Set<string>, text: string): number {
  if (queryWords.size === 0) return 0;
  const textWords = tokenize(text);
  let overlap = 0;
  for (const w of queryWords) if (textWords.has(w)) overlap += 1;
  return overlap / queryWords.size;
}

interface CorpusRecord {
  kind: "resource" | "milestone";
  record: Record<string, any>;
  text: string;
}

function corpus(state: string | null): CorpusRecord[] {
  const records: CorpusRecord[] = [];
  for (const r of loadResources(state)) {
    records.push({ kind: "resource", record: r as any, text: recordToText("resource", r as any) });
  }
  for (const m of loadMilestones(state)) {
    records.push({ kind: "milestone", record: m as any, text: recordToText("milestone", m as any) });
  }
  return records;
}

export function retrieve(query: string, state: string | null = null, topK = 3): RetrievedItem[] {
  const records = corpus(state);
  if (records.length === 0) return [];

  const queryWords = tokenize(query);
  const scored = records.map((rec) => ({ rec, score: keywordScore(queryWords, rec.text) }));
  scored.sort((a, b) => b.score - a.score);

  const results: RetrievedItem[] = [];
  for (const { rec, score } of scored.slice(0, topK)) {
    if (score <= 0) continue;
    const { kind, record } = rec;
    const title = record.name ?? record.title ?? "";
    const displayText = kind === "resource" ? record.summary ?? "" : record.action ?? "";
    results.push({
      kind,
      title,
      text: displayText,
      sourceName: record.source_name ?? "",
      sourceUrl: record.url ?? record.source_url ?? "",
      score,
    });
  }
  return results;
}
