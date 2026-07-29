"""
Data quality gate. Run before every commit / in CI:  python scripts/validate_data.py

Checks (deliberately strict, since this data is legal/medical-adjacent):
  - every resource/milestone file is valid JSON
  - every record has the required fields, including url/source_url + source_name + last_verified
  - every id is unique within its file
  - urls look like real http(s) urls (not a guarantee they're live, but catches typos)
"""
import json
import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = REPO_ROOT / "data"

URL_RE = re.compile(r"^https?://")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")

REQUIRED_RESOURCE_FIELDS = ["id", "name", "scope", "category", "summary", "url", "source_name", "last_verified"]
REQUIRED_MILESTONE_FIELDS = ["id", "title", "scope", "action", "urgency", "source_url", "source_name", "last_verified"]


def check_file(path: Path, required_fields: list[str], url_field: str) -> list[str]:
    errors = []
    try:
        records = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        return [f"{path}: invalid JSON - {e}"]

    seen_ids = set()
    for i, record in enumerate(records):
        label = f"{path}[{i}]"
        for field in required_fields:
            if not record.get(field):
                errors.append(f"{label}: missing required field '{field}'")
        rid = record.get("id")
        if rid:
            if rid in seen_ids:
                errors.append(f"{label}: duplicate id '{rid}'")
            seen_ids.add(rid)
        url = record.get(url_field, "")
        if url and not URL_RE.match(url):
            errors.append(f"{label}: '{url_field}' does not look like a valid http(s) URL: {url}")
        last_verified = record.get("last_verified", "")
        if last_verified and not DATE_RE.match(last_verified):
            errors.append(f"{label}: 'last_verified' must be YYYY-MM-DD, got: {last_verified}")
    return errors


def main():
    all_errors = []

    all_errors += check_file(DATA_DIR / "national" / "resources.json", REQUIRED_RESOURCE_FIELDS, "url")
    all_errors += check_file(DATA_DIR / "national" / "milestones.json", REQUIRED_MILESTONE_FIELDS, "source_url")

    states_dir = DATA_DIR / "states"
    for state_dir in sorted(states_dir.iterdir()):
        if not state_dir.is_dir() or state_dir.name.startswith("_"):
            continue
        res_file = state_dir / "resources.json"
        mil_file = state_dir / "milestones.json"
        if res_file.exists():
            all_errors += check_file(res_file, REQUIRED_RESOURCE_FIELDS, "url")
        if mil_file.exists():
            all_errors += check_file(mil_file, REQUIRED_MILESTONE_FIELDS, "source_url")

    if all_errors:
        print(f"FAILED - {len(all_errors)} issue(s) found:\n")
        for err in all_errors:
            print(f"  - {err}")
        sys.exit(1)
    else:
        print("All data files passed validation.")


if __name__ == "__main__":
    main()
