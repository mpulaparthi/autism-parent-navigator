import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from src.roadmap_engine import build_roadmap
from src.data_loader import load_resources, load_milestones, available_states
from src.retriever import retrieve


def test_national_only_roadmap_has_items():
    items = build_roadmap(age_months=30, state=None, diagnosis_status="any")
    assert len(items) > 0
    assert all(item.source_url.startswith("http") for item in items)


def test_texas_roadmap_includes_state_specific_milestone():
    items = build_roadmap(age_months=30, state="TX", diagnosis_status="any")
    ids = {item.id for item in items}
    assert "tx_confirm_eci_to_ecse_referral" in ids
    assert "national_idea_part_c_to_b" in ids  # national items still included


def test_out_of_range_age_excludes_eci_milestone():
    items = build_roadmap(age_months=200, state="TX", diagnosis_status="any")
    ids = {item.id for item in items}
    assert "tx_refer_to_eci" not in ids


def test_available_states_includes_texas():
    assert "TX" in available_states()


def test_resources_and_milestones_load():
    assert len(load_resources("TX")) > 0
    assert len(load_milestones("TX")) > 0


def test_retrieval_returns_cited_results():
    results = retrieve("medicaid waiver waitlist", state="TX")
    assert len(results) > 0
    assert all(r.source_url.startswith("http") for r in results)


if __name__ == "__main__":
    test_national_only_roadmap_has_items()
    test_texas_roadmap_includes_state_specific_milestone()
    test_out_of_range_age_excludes_eci_milestone()
    test_available_states_includes_texas()
    test_resources_and_milestones_load()
    test_retrieval_returns_cited_results()
    print("All tests passed.")
