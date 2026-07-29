/**
 * Rule-based roadmap engine. Ported 1:1 from roadmap_engine.py.
 *
 * Deliberately NOT an LLM call: given a child's age, state, and diagnosis
 * status, we filter the vetted milestone records by exact rule match and
 * sort by urgency. This keeps the "what should I do next" output 100%
 * traceable to a cited source.
 */
import type { DiagnosisStatus, RoadmapItem, Urgency } from "@shared/schema";
import { loadMilestones, resourceById } from "./data";

const URGENCY_ORDER: Record<Urgency, number> = { critical: 0, high: 1, medium: 2 };

const STATUS_SATISFIES: Record<DiagnosisStatus, DiagnosisStatus[]> = {
  any: ["any", "suspected_or_diagnosed", "diagnosed"],
  suspected_or_diagnosed: ["any", "suspected_or_diagnosed"],
  diagnosed: ["any", "suspected_or_diagnosed", "diagnosed"],
};

export function buildRoadmap(
  ageMonths: number,
  state: string | null,
  diagnosisStatus: DiagnosisStatus
): RoadmapItem[] {
  const satisfiedStatuses = new Set(STATUS_SATISFIES[diagnosisStatus] ?? ["any"]);
  const milestones = loadMilestones(state);

  const matches: RoadmapItem[] = [];
  for (const m of milestones) {
    const cond = m.applies_when ?? {};
    const minAge = cond.age_months_min ?? 0;
    const maxAge = cond.age_months_max ?? 10_000;
    const requiredStatus = cond.diagnosis_status ?? "any";

    if (ageMonths >= minAge && ageMonths <= maxAge && satisfiedStatuses.has(requiredStatus)) {
      const related = (m.related_resource_ids ?? [])
        .map((rid) => resourceById(rid, state))
        .filter((r): r is NonNullable<typeof r> => Boolean(r));

      matches.push({
        id: m.id,
        title: m.title,
        action: m.action,
        urgency: m.urgency,
        deadline_note: m.deadline_note ?? null,
        source_name: m.source_name,
        source_url: m.source_url,
        related_resources: related,
      });
    }
  }

  matches.sort((a, b) => (URGENCY_ORDER[a.urgency] ?? 99) - (URGENCY_ORDER[b.urgency] ?? 99));
  return matches;
}
