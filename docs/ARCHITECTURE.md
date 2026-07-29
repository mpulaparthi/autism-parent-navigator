# Architecture

## Why this project exists

Parents of autistic children face a fragmented landscape: early intervention programs, Medicaid waivers, school special-education processes, and advocacy nonprofits each require separate discovery and paperwork, with almost no tool tying them into one longitudinal, personalized view. Existing AI tools in this space are either paid and regionally limited (e.g. Undivided, California-centric) or narrowly scoped to one state (e.g. the University of Kansas's autism resource chatbot, Kansas-only). This project aims to be free, open-source, and state-agnostic by design, so any volunteer or nonprofit can extend it to their own state.

## Core design principle: grounded, not generative

Because this content is legal/medical-adjacent, the system is built so that **every fact traces back to a specific cited record** with a `source_name`, `url`/`source_url`, and `last_verified` date:

- `roadmap_engine.py` is a pure rule-based filter/sort over `milestone` records - no model in the loop, fully deterministic and testable.
- `retriever.py` defaults to TF-IDF keyword retrieval over the vetted dataset - answers are direct quotes/paraphrases of specific records, not free-form generation.
- An optional `llm_provider()` hook exists in `retriever.py` for anyone who wants to plug in an LLM (e.g. AWS Bedrock, OpenAI) to phrase answers more naturally - but it should only ever be given the already-retrieved snippets as context (retrieval-augmented generation), never asked to answer from open knowledge, and should preserve citations.

This means the "brain" of the product is really the **data**, not the model. Contributing a new state (see `docs/ADDING_A_STATE.md`) is the highest-leverage way to help.

## Data model

- `data/national/` - resources and milestones that apply to every family in the U.S. regardless of state (e.g. federal SSI, IDEA Part C-to-B transition, Parent Training and Information Centers network).
- `data/states/<xx>/` - two-letter state code directories with the same two files, for state-specific programs (e.g. Texas ECI, Medicaid waivers).
- `data/states/_template/` - copy this to bootstrap a new state.
- `data/schema/` - JSON Schema definitions both files must satisfy; enforced by `scripts/validate_data.py`.

## Components

```
src/data_loader.py     -> loads + merges national + state JSON
src/roadmap_engine.py  -> age/state/diagnosis -> sorted, cited checklist
src/retriever.py       -> free-text question -> cited snippets (TF-IDF or keyword fallback)
src/chat.py            -> formats retriever output into a readable, disclaimer-attached answer
src/cli.py             -> ties it together into an interactive terminal demo
```

## Roadmap for contributors

1. Add more states (see `docs/ADDING_A_STATE.md`) - this is the single highest-impact contribution.
2. Add a web front-end (the CLI in `src/cli.py` is intentionally minimal - a Next.js/Flask app could reuse `roadmap_engine.py` and `chat.py` directly).
3. Add a deadline/reminder notification layer (e.g. email/SMS reminders tied to milestone `deadline_note`s).
4. Add a real embeddings-based retriever as an alternative to TF-IDF for better recall on paraphrased questions, while keeping the extractive/cited output format.
5. Add automated periodic link-checking against `scripts/validate_data.py` to catch stale/broken URLs.
