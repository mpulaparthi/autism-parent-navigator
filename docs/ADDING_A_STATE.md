# Adding a new state

This is the highest-impact way to contribute. Each state you add directly helps real families in that state.

## Steps

1. **Copy the template:**
   ```bash
   cp -r data/states/_template data/states/<xx>   # <xx> = your state's two-letter lowercase code, e.g. ca, ny
   ```
2. **Research vetted resources.** For each program/org you add, you need:
   - The program's official name
   - A plain-language summary (1-3 sentences)
   - Eligibility criteria
   - Cost (free / sliding scale / insurance / Medicaid)
   - How to apply, in concrete steps
   - A contact (phone/email) if publicly available
   - A **real, working URL** from an official or clearly authoritative source (state agency, school district, well-established nonprofit)
   - The source's publisher name (`source_name`)
   - Today's date as `last_verified` (`YYYY-MM-DD`)

   Good categories to research first (these exist in some form in every state):
   - Early intervention program (birth-3) - usually a state health/human-services agency
   - The state's Parent Training and Information Center is already covered nationally, but check for state-specific advocacy orgs too
   - State Medicaid waiver / long-term services & supports program for I/DD, and how to join its interest list
   - State-specific autism therapy funding program (if any)
   - The state's IEP/special-education process (usually via the state Department of Education)
   - A state or regional autism society / directory

3. **Fill in `resources.json`** following `data/schema/resource_schema.json`. One JSON object per resource.

4. **Fill in `milestones.json`** for anything time-sensitive - i.e., something a parent should act on by a specific age or as soon as possible. Follow `data/schema/milestone_schema.json`.

5. **Validate your data:**
   ```bash
   python scripts/validate_data.py
   ```
   This checks required fields, unique IDs, and URL/date formatting. It does **not** verify that a URL is currently live or that the facts are accurate - that's on you as the contributor. Please actually visit each source before citing it.

6. **Run the tests** to make sure nothing broke:
   ```bash
   python -m pytest tests/
   ```

7. **Open a pull request.** In the description, briefly note which sources you used and the date you verified them.

## What NOT to do

- Do not paraphrase from a blog post or forum when an official government/agency source exists - always prefer the primary source.
- Do not invent phone numbers, hours, or hotlines you haven't verified.
- Do not remove the disclaimer language or citation fields "to make it look cleaner" - the citations are the whole point.
