"""
CLI demo: intake -> personalized roadmap -> grounded Q&A chat loop.

Run with:  python -m src.cli
"""
from .data_loader import available_states
from .roadmap_engine import build_roadmap
from .chat import answer, DISCLAIMER

DIAGNOSIS_OPTIONS = {
    "1": "any",
    "2": "suspected_or_diagnosed",
    "3": "diagnosed",
}


def print_header():
    print("=" * 64)
    print("  Autism Parent Navigator (open-source prototype)")
    print("=" * 64)
    print(DISCLAIMER)
    print()


def intake():
    while True:
        raw = input("Child's age in months (e.g. 30): ").strip()
        if raw.isdigit():
            age_months = int(raw)
            break
        print("Please enter a whole number of months.")

    states = available_states()
    print(f"Available states with dedicated data: {', '.join(states) if states else '(none yet)'}")
    state = input("Two-letter state code (leave blank for national-only): ").strip().upper() or None
    if state and state not in states:
        print(f"No dedicated data for '{state}' yet - showing national resources only. "
              f"See docs/ADDING_A_STATE.md to contribute this state's data.")
        state = None

    print("Diagnosis status: 1) not yet evaluated  2) suspected/in evaluation  3) formally diagnosed")
    choice = input("Choose 1/2/3: ").strip()
    diagnosis_status = DIAGNOSIS_OPTIONS.get(choice, "any")

    return age_months, state, diagnosis_status


def show_roadmap(age_months, state, diagnosis_status):
    items = build_roadmap(age_months, state, diagnosis_status)
    if not items:
        print("\nNo matching milestones found for this age/status combination yet.\n")
        return
    print(f"\nPersonalized roadmap ({len(items)} item(s), most urgent first):\n")
    for i, item in enumerate(items, 1):
        print(f"{i}. [{item.urgency.upper()}] {item.title}")
        print(f"   -> {item.action}")
        if item.deadline_note:
            print(f"   Deadline note: {item.deadline_note}")
        print(f"   Source: {item.source_name} ({item.source_url})")
        for r in item.related_resources:
            print(f"   Related resource: {r['name']} - {r['url']}")
        print()


def chat_loop(state):
    print("Ask a question about resources (type 'exit' to quit):")
    while True:
        query = input("> ").strip()
        if query.lower() in ("exit", "quit", ""):
            break
        print()
        print(answer(query, state=state))
        print()


def main():
    print_header()
    age_months, state, diagnosis_status = intake()
    show_roadmap(age_months, state, diagnosis_status)
    chat_loop(state)


if __name__ == "__main__":
    main()
