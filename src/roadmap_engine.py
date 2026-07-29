"""
Rule-based roadmap engine.

Deliberately NOT an LLM call: given a child's age, state, and diagnosis
status, we filter the vetted milestone records by exact rule match and sort
by urgency. This keeps the "what should I do next" output 100% traceable to
a cited source, which matters a lot for legal/medical-adjacent content.
"""
from dataclasses import dataclass, field

from .data_loader import load_milestones, resource_by_id

URGENCY_ORDER = {"critical": 0, "high": 1, "medium": 2}


@dataclass
class RoadmapItem:
    id: str
    title: str
    action: str
    urgency: str
    deadline_note: str | None
    source_name: str
    source_url: str
    related_resources: list[dict] = field(default_factory=list)


def build_roadmap(age_months: int, state: str | None, diagnosis_status: str) -> list[RoadmapItem]:
    """
    diagnosis_status must be one of: 'any', 'suspected_or_diagnosed', 'diagnosed'.
    A milestone matches if the child's age falls in its range AND the
    milestone's required diagnosis_status is satisfied by what the family reports.
    """
    status_satisfies = {
        "any": {"any", "suspected_or_diagnosed", "diagnosed"},
        "suspected_or_diagnosed": {"any", "suspected_or_diagnosed"},
        "diagnosed": {"any", "suspected_or_diagnosed", "diagnosed"},
    }
    satisfied_statuses = status_satisfies.get(diagnosis_status, {"any"})

    milestones = load_milestones(state)
    matches = []
    for m in milestones:
        cond = m.get("applies_when", {})
        min_age = cond.get("age_months_min", 0)
        max_age = cond.get("age_months_max", 10_000)
        required_status = cond.get("diagnosis_status", "any")
        if min_age <= age_months <= max_age and required_status in satisfied_statuses:
            related = [
                r for r in (
                    resource_by_id(rid, state) for rid in m.get("related_resource_ids", [])
                ) if r
            ]
            matches.append(
                RoadmapItem(
                    id=m["id"],
                    title=m["title"],
                    action=m["action"],
                    urgency=m["urgency"],
                    deadline_note=m.get("deadline_note"),
                    source_name=m["source_name"],
                    source_url=m["source_url"],
                    related_resources=related,
                )
            )

    matches.sort(key=lambda item: URGENCY_ORDER.get(item.urgency, 99))
    return matches
