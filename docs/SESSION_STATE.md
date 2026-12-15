# Checkpoint — 15 Dec 2026

## Founder decisions
- 15 Dec: repository stays public; continue development without routine founder approvals. Formal security/risk review deferred during synthetic development; no real child data, credentials, paid models or production deployment. Reviewed learning evidence and curriculum-version correctness remain core product requirements.
- Parent Plus and Coach Plus retain ownership of identity, access, schedules and original records; the independent service owns curriculum knowledge and derived learning intelligence. No existing application files changed.

## W0 / W1 / W3 contract increment
- Starting verified remote main: `dba1c7768b0743e8c17ea21f8429d87002a6771f`. W0 baseline 24 tests reproduced locally. This is a bootstrap development main update; no working branch or deployment.
- W1 expanded all 10 draft skill verticals: 200 detailed milestone candidates, 200 linked new observation criteria, 375 new context-specific activity variants (200 coach, 130 parent, 45 child-directed with adult nearby). 200 original progression cells and 3 legacy example/reference milestones retained. Ontology: 1,049 nodes / 1,393 edges; additional curriculum versions tracked per criterion. Source anchors R01–R21; not specialist-validated content or age norms.
- W1 planner: `src/programme.mjs` returns explicit goals or entry level, missing inputs, prioritized evidence-linked targets, age context exclusions, related next learning choices (not mastery), 4-week session slots, time-budgeted coach lesson outlines and short home practice. `src/engine.mjs` returns chronological criterion evidence, comparable support changes and cross-skill examples. Legacy v1 APIs remain compatible.
- W3 interface prototype: `src/app-projections.mjs` emits Coach and Parent-specific synthetic outputs; fixed HTTP previews cover all ten skill graphs and programmes and both app projections. No live adapter, actual database writes or authenticated child record ingestion yet.
- Verification: `npm test` 42/42 local PASS (all ten skills × four entry levels, context/age filtering, versioned observations, evidence correction, related follow-up, client projections and actual loopback HTTP endpoints). Independent specialist review, external reviewer and hosted CI NOT RUN.
- Public repo contains engineering scope and draft curriculum data. The earlier full product specification and original local history are preserved in the project artifacts. No private records included.

## Next work, in order (no founder decision currently needed)
1. W2: implement synthetic persistent learning event ledger, event idempotency/corrections and versioned import/export; use a disposable local store, not real app DB.
2. W3: add TypeScript contract and mock Coach Plus/Parent Plus integration adapter; verify exact current Parent Plus V4+ module contracts and version compatibility; shadow-mode integration only before app rollout.
3. W4: extend each milestone into multiple evidence criteria, curriculum variations by age/readiness/language, distinct teaching material and activity templates, specialist research and content review queue. Current 200 milestone records and 375 activities are draft examples, not complete or approved curricula.
4. W5: build deterministic text-to-observation suggestions and optional free-model adapter; no unreviewed evidence write. W6: end-to-end synthetic QA and later specialist review and release gates.
