## What does this PR do?

<!-- e.g. "Adds California data" / "Fixes stale Texas Medicaid waiver phone number" / "Improves retriever matching" -->

## If this adds or edits data records

- [ ] Every new/edited record has a real, working `url`/`source_url` to an official or clearly authoritative source (state agency, school district, or well-established nonprofit — not a blog or forum)
- [ ] Every new/edited record has a `source_name` and a `last_verified` date (`YYYY-MM-DD`, today's date)
- [ ] I actually visited each source before citing it
- [ ] `python scripts/validate_data.py` passes locally
- [ ] `python -m pytest tests/` passes locally

**Sources used and date verified:**

<!-- List each source URL and the date you checked it. -->

## If this changes code (engine, chatbot, or web app)

- [ ] Existing tests still pass
- [ ] The "every answer is cited" principle is preserved — no answer is generated from open-ended model knowledge (see `docs/ARCHITECTURE.md`)
- [ ] Disclaimer language is intact in any user-facing output

## Anything else reviewers should know?
