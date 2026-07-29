"""
Loads and merges resource/milestone data from data/national and data/states/<state>.

Design principle: every fact surfaced to a family must trace back to a vetted
JSON entry with a source_name + url + last_verified date. Nothing here is
generated or paraphrased by a model - see retriever.py for how answers stay
grounded in these exact records.
"""
import json
import os
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = REPO_ROOT / "data"


def _load_json(path: Path):
    if not path.exists():
        return []
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def load_resources(state: str | None = None) -> list[dict]:
    """Return national resources plus a given state's resources (if any)."""
    items = _load_json(DATA_DIR / "national" / "resources.json")
    if state:
        state_dir = DATA_DIR / "states" / state.lower()
        items += _load_json(state_dir / "resources.json")
    return items


def load_milestones(state: str | None = None) -> list[dict]:
    """Return national milestones plus a given state's milestones (if any)."""
    items = _load_json(DATA_DIR / "national" / "milestones.json")
    if state:
        state_dir = DATA_DIR / "states" / state.lower()
        items += _load_json(state_dir / "milestones.json")
    return items


def available_states() -> list[str]:
    states_dir = DATA_DIR / "states"
    return sorted(
        p.name.upper()
        for p in states_dir.iterdir()
        if p.is_dir() and not p.name.startswith("_")
    )


def resource_by_id(resource_id: str, state: str | None = None) -> dict | None:
    for r in load_resources(state):
        if r["id"] == resource_id:
            return r
    return None
