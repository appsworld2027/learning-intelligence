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

## W1 ontology foundation
`GET /v1/demo/ontology/drawing` and `/v1/demo/ontology/yoga` expose draft skill graphs. `src/ontology.mjs` links 10 disciplines, 50 strands, 200 candidate progression cells, 3 example milestone/reference nodes, 6 criteria/reference nodes and 5 activities. Hard prerequisites cannot cycle or cross disciplines; restricted references cannot be practised. All content remains draft. The full specialist curriculum, publication validation and live application integration are outstanding.
