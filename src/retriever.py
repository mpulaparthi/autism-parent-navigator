"""
Grounded, citation-only retrieval.

By default this uses TF-IDF keyword matching over the vetted resource +
milestone records (no API key, no external calls, no hallucination risk -
answers are always a direct quote/paraphrase of a specific record plus its
citation). This is the right default for legal/medical-adjacent content.

If you want more natural-language answers, wire in an LLM in llm_provider()
below - but keep the LLM constrained to ONLY the retrieved snippets (RAG),
never open-ended generation, and keep citations attached.
"""
from dataclasses import dataclass

from .data_loader import load_resources, load_milestones

try:
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.metrics.pairwise import cosine_similarity
    _HAS_SKLEARN = True
except ImportError:
    _HAS_SKLEARN = False


@dataclass
class RetrievedItem:
    kind: str  # "resource" or "milestone"
    title: str
    text: str
    source_name: str
    source_url: str
    score: float


def _record_to_text(kind: str, r: dict) -> str:
    if kind == "resource":
        parts = [r.get("name", ""), r.get("summary", ""), r.get("eligibility", ""),
                  r.get("how_to_apply", ""), r.get("urgency_note", "") or ""]
    else:
        parts = [r.get("title", ""), r.get("action", ""), r.get("deadline_note", "") or ""]
    return " ".join(p for p in parts if p)


def _corpus(state: str | None):
    records = []
    for r in load_resources(state):
        records.append(("resource", r, _record_to_text("resource", r)))
    for m in load_milestones(state):
        records.append(("milestone", m, _record_to_text("milestone", m)))
    return records


def _keyword_score(query: str, text: str) -> float:
    q_words = set(query.lower().split())
    t_words = set(text.lower().split())
    if not q_words:
        return 0.0
    return len(q_words & t_words) / len(q_words)


def retrieve(query: str, state: str | None = None, top_k: int = 3) -> list[RetrievedItem]:
    records = _corpus(state)
    if not records:
        return []

    texts = [text for _, _, text in records]

    if _HAS_SKLEARN and len(texts) >= 2:
        vectorizer = TfidfVectorizer(stop_words="english")
        matrix = vectorizer.fit_transform(texts + [query])
        query_vec = matrix[-1]
        doc_matrix = matrix[:-1]
        scores = cosine_similarity(query_vec, doc_matrix)[0]
    else:
        scores = [_keyword_score(query, text) for text in texts]

    scored = list(zip(records, scores))
    scored.sort(key=lambda x: x[1], reverse=True)

    results = []
    for (kind, record, _text), score in scored[:top_k]:
        if score <= 0:
            continue
        title = record.get("name") or record.get("title", "")
        display_text = (
            record.get("summary", "") if kind == "resource" else record.get("action", "")
        )
        results.append(
            RetrievedItem(
                kind=kind,
                title=title,
                text=display_text,
                source_name=record.get("source_name", ""),
                source_url=record.get("url") or record.get("source_url", ""),
                score=float(score),
            )
        )
    return results


def llm_provider(query: str, retrieved: list[RetrievedItem]) -> str | None:
    """
    Optional extension point. Plug in AWS Bedrock, OpenAI, etc. here to
    phrase a more natural answer - but pass it ONLY the retrieved snippets
    as context, and keep the returned citations. Returns None by default,
    which makes chat.py fall back to the safe extractive formatting.
    """
    return None
