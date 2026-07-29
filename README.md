# Autism Parent Navigator (open source)

A free, open-source tool that helps parents and caregivers of autistic individuals navigate the fragmented landscape of early intervention, special education, Medicaid waivers, and advocacy resources - starting with a personalized, age-based roadmap and a grounded (citation-only) Q&A assistant.

**Not affiliated with any government agency or nonprofit.** Built as an independent open-source contribution. See `DISCLAIMER.md`.

## Why this exists

Existing tools in this space are either paid and regionally limited, or built for a single state by a single institution. Every family's journey - from suspecting a delay, to diagnosis, to early intervention, to the terrifying 10-15 year Medicaid waiver interest lists many states have - is currently pieced together from scattered PDFs, hotlines, and Facebook groups. This project's goal is a free, state-agnostic, citation-grounded alternative that any volunteer can extend to their own state. See `docs/ARCHITECTURE.md` for the full reasoning and prior-art comparison.

## What's included today

- A state-agnostic data schema (`data/schema/`) for resources and time-sensitive milestones
- A fully populated **national** dataset (SSI, IDEA Part C-to-B transition, Parent Training & Information Center network, Autism Speaks resources)
- A fully populated **Texas** dataset as the first state (Early Childhood Intervention, ECI-to-school transition, Texas Children's Autism Program, Medicaid waivers/interest lists, Texas Parent to Parent, Texas Autism Society, the ARD/IEP process)
- A rule-based roadmap engine that turns a child's age + state + diagnosis status into a sorted, cited action checklist
- A grounded retrieval Q&A assistant that only ever answers from the cited dataset (TF-IDF by default, no API key required, with an optional LLM hook for more natural phrasing)
- A CLI demo (`src/`), a data-quality validation script, and a test suite
- A full web app (`web-app/`) with the same roadmap + chat experience in the browser - live demo: **https://autism-parent-navigator.pplx.app**

## Repo layout

```
data/            <- the single source of truth: resources.json + milestones.json per state, plus national/ and the JSON schema. Both the CLI and the web app read from here.
src/             <- Python CLI + roadmap engine + retriever
scripts/         <- validate_data.py (data quality gate, also run in CI)
tests/           <- pytest suite for the roadmap engine
web-app/         <- Express + React web app (reads ../data at runtime; see web-app/README or server/lib/data.ts)
docs/            <- ADDING_A_STATE.md, ARCHITECTURE.md
.github/         <- issue templates, PR template, and the CI workflow that runs validate_data.py on every data PR
```

## Quickstart (CLI)

```bash
git clone <your-fork-url>
cd autism-parent-navigator
pip install -r requirements.txt
python -m src.cli
```

You'll be asked for the child's age in months, a state code (currently `TX` has dedicated data; any other state falls back to national-only resources), and diagnosis status - then you'll get a personalized roadmap and can ask free-text questions.

## Quickstart (web app)

```bash
cd web-app
npm install
npm run dev
```

The dev server reads data from `../data` (the same files the CLI uses) - no separate copy to keep in sync.

## Validate and test

```bash
python scripts/validate_data.py   # checks every record has required fields + valid citations
python -m pytest tests/           # or: python tests/test_roadmap_engine.py
```

This also runs automatically in CI (see `.github/workflows/validate-data.yml`) on any push or pull request touching `data/`.

## Contributing your state

The single most impactful contribution is adding your state's data - see `docs/ADDING_A_STATE.md`. Every state you add directly helps real families search less and act sooner. See `CONTRIBUTING.md` for the full contributor guide, and open an issue using the "Add a state" template to claim a state or check what's already in progress.

## License

MIT - see `LICENSE`. This is a personal open-source contribution, not tied to any single organization's employment or paid role, released freely for any nonprofit, school, or family to adopt.

## Key sources cited in the seed data

- [Social Security Administration - SSI for Children](https://www.ssa.gov/ssi/text-child-ussi.htm)
- [Center for Parent Information and Resources - Find Your Parent Center](https://www.parentcenterhub.org/find-your-center/)
- [U.S. Department of Education - IDEA Parents & Families](https://sites.ed.gov/idea/parents-families/)
- [Autism Speaks - Resource Guide](https://www.autismspeaks.org/resource-guide)
- [Texas HHSC - Early Childhood Intervention Services](https://www.hhs.texas.gov/services/disability/early-childhood-intervention-services)
- [Texas Education Agency - Guide to Early Transitions in Texas](https://spedsupport.tea.texas.gov/resource-library/guide-early-transitions-texas)
- [Navigate Life Texas - Medicaid Waiver Programs](https://www.navigatelifetexas.org/en/insurance-financial-help/texas-medicaid-waiver-programs-for-children-with-disabilities)
- [Texas Parent to Parent](https://www.txp2p.org/)
- [Texas Autism Society - Resource Guide](https://www.texasautismsociety.org/resourceguide-b/)
