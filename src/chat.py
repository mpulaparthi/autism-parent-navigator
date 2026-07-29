"""
Formats a grounded, citation-only answer to a free-text parent question.
"""
from .retriever import retrieve, llm_provider

DISCLAIMER = (
    "This is not medical, legal, or financial advice. Information is drawn from "
    "public sources believed accurate as of their last-verified date - always "
    "confirm current details directly with the agency or organization."
)


def answer(query: str, state: str | None = None) -> str:
    retrieved = retrieve(query, state=state, top_k=3)

    if not retrieved:
        return (
            "I don't have a vetted resource matching that question yet. "
            "Try rephrasing, or consider contributing this resource - see "
            "docs/ADDING_A_STATE.md.\n\n" + DISCLAIMER
        )

    llm_answer = llm_provider(query, retrieved)
    if llm_answer:
        return llm_answer

    lines = ["Here's what I found in the vetted resource list:\n"]
    for item in retrieved:
        lines.append(f"- {item.title}: {item.text}")
        lines.append(f"  Source: {item.source_name} ({item.source_url})\n")
    lines.append(DISCLAIMER)
    return "\n".join(lines)
