# Contributing

Thank you for considering contributing. This project only has value if its data is accurate and current, so please read this before opening a pull request.

## Ways to contribute

- **Add a new state's data** - see `docs/ADDING_A_STATE.md`. This is the most valuable contribution. Open an issue with the "Add a state" template first to claim a state and avoid duplicate work.
- **Update stale data** - if you notice a `last_verified` date is old, or a program's rules have changed (see the note on Texas's Children's Autism Program, which was mid-amendment as of mid-2026), please verify against the primary source and submit an update. Use the "Broken link or stale data" issue template.
- **Improve the engine** - `src/roadmap_engine.py` and `src/retriever.py` are intentionally simple; PRs that improve matching quality while preserving the "every answer is cited" principle are welcome.
- **Improve the web app** - `web-app/` is an Express + React app that reads the same `data/` folder as the CLI (see `web-app/server/lib/data.ts`). UI/UX improvements, accessibility fixes, and new features are welcome as long as the chatbot stays citation-only.
- **Report broken links or wrong information** by opening an issue.

Data PRs are automatically checked by `scripts/validate_data.py` via GitHub Actions (`.github/workflows/validate-data.yml`) - a red check means required fields, unique ids, or url/date formatting need fixing before merge.

## Ground rules

1. Every data record must cite a real, working URL to an official or clearly authoritative source, plus a `last_verified` date.
2. Do not have the chatbot answer from open-ended model knowledge - all answers must stay grounded in the vetted dataset (see `docs/ARCHITECTURE.md`).
3. Run `python scripts/validate_data.py` and `python -m pytest tests/` before opening a PR.
4. Keep the disclaimer language intact in any user-facing output.

## Code style

Plain Python 3.10+, type hints where practical, no heavy frameworks required for the core `src/` package (only `scripts/`/tests may assume `pytest`; `src/retriever.py` degrades gracefully without `scikit-learn`).
