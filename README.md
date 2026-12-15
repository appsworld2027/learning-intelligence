# Learning Intelligence — Parent Plus × Coach Plus

Independent Node.js service foundation (v0.1.0). **Synthetic development only; no live child data, deployment, specialist-approved curriculum, or production authorization.**

## Run
Requires Node.js 22+, no dependencies or paid model.

```sh
npm test
npm run example
npm run demo
# locally: GET http://127.0.0.1:8765/health
# GET /v1/demo/skills, /v1/demo/coach, /v1/demo/parent
```

The demo accepts only fixed synthetic GET endpoints, no query parameters or write requests. It does not persist or accept real records. The engine exports pure functions for contract tests. See [product specification](docs/PRODUCT_SPECIFICATION.md), [integration architecture](docs/INTEGRATION.md) and [checkpoint](docs/SESSION_STATE.md).

## Built
- Draft catalogue extracted from original PRD: 10 skills, 50 strands, 200 progression cells. Not 200 approved milestones.
- Drawing and Yoga: six criterion/reference records, five draft activity variants, synthetic observations.
- Draft four-week theme path, scoped evidence-derived criterion timeline, reduced/mixed prompting insights, cross-skill agency examples, activity context filters, version checks, correction and deduplication logic.
- Fixed read-only local HTTP fixture interface, tests for supported and rejected cases.

No live app code is changed. No model is called. Do not interpret any generated draft as validated pedagogy or a recommendation for a real child.

## W1 detailed draft curriculum and programme engine
- All ten skill graphs have 5 strands × 4 levels, 200 authored milestone candidates, 200 new criteria, 375 context-specific activity variants, and source references. Legacy 200 progression cells and seed criteria remain intact. Draft only; not age benchmarks or validated curriculum.
- `curriculum/pilot.mjs`, `curriculum/extension.mjs`: proposed original teaching tasks, adaptations, criteria, caveats and prerequisites.
- `src/programme.mjs`: explicit entry level/goals, evidence-linked next learning choices, 4-week planned slots, time-budgeted session outlines and home practice cards. Missing inputs are explicit, and related legacy evidence never upgrades a new criterion.
- `src/app-projections.mjs`: separate Coach and Parent data payloads, including evidence-linked timelines and cross-skill examples.
- Fixed synthetic endpoints: `/v1/demo/ontology/<discipline>`, `/v1/demo/programme/<discipline>`, `/v1/demo/app/coach`, `/v1/demo/app/parent`. Discipline aliases in `src/catalog.mjs`.
- 42 local automated tests; no app integration, hosted deployment, real child records or specialist approval yet. See [checkpoint](docs/SESSION_STATE.md).
