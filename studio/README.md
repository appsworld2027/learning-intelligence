# Learning Intelligence Cloud — independent SaaS demo

Founder direction, 15 December 2026: sell the intelligence independently of Parent Plus and Coach Plus. Those are example customers, not architectural dependencies. Working brand is provisional.

## Run
`node studio/build.mjs` produces `studio/index.html`, a self-contained browser demo. Open it in Chrome. Node 22+ for build; Chromium 122+ or another browser supporting Map.groupBy / Object.groupBy for demo. No external network or paid model required. The existing loopback service remains available through `npm run local`.

## Customer experience
Overview, skill library (all ten disciplines, levels, draft milestone details, observable criteria, teaching prompts, source anchors), programme lab (age, duration, frequency, entry level or focused goal), evidence lab (rule-based extraction and explicit confirmation), learning journey (visible evidence, comparable changes, cross-skill examples, home practice, withdrawal), API playground (local JSON invocation), and workspace/plan concept. Two sample workspaces isolate in-browser fictional observations. Browser storage is best effort; reset restores fixture. Demo users are not authenticated tenants, and sample plan tiers are not paid subscriptions.

The build wraps the original engine modules and embeds their data without rewriting their behaviour. The planner and API execute real engine functions in the browser. Evidence confirmation calls the same scoped evidence validation and projection logic; it does not use the persistent server ledger. The API console's operations are local calls, not network endpoints. No live user data, paid models or external services. Draft pedagogy requires specialist validation before actual teaching.

## SaaS product direction
Customers: education/academy providers, school platforms, edtech and parenting apps; direct educators can use the console. Core service owns versioned knowledge graph, programme, observation vocabulary, evidence rules and derived insight. Customers retain ownership of user identity, rosters, class schedules, original notes and access relationships. Clients send minimal scoped evidence and learning context and consume structured versioned responses. Parent Plus and Coach Plus adapters remain optional. Commercial packaging: developer sandbox, education provider dashboard, platform partner API (pricing and quotas to validate, not activated).

Next production increments: customer signup and tenant admin, server-side authorization and scoped service keys, persistent tenant-separated evidence store, versioned OpenAPI contracts, ingestion idempotency and lifecycle webhooks, usage metering/quotas, billing, deployment/monitoring and integration SDK, specialist curriculum publishing. Preserve existing app contracts and avoid embedding app-specific data assumptions. Formal review deferred during synthetic development; production activation is not claimed.

## Demo verification
Baseline engine suite 61/61 local PASS. Chromium loaded HTML content directly (file/HTTP navigation blocked by test environment); all ten catalogue filters, focused and general programme generation, note extraction/confirmation, evidence withdrawal and in-session retention, workspace switching, three local API operations, reset and narrow viewport tested. Zero runtime errors after correction. Browser storage across reload not tested; no hosted service, CI or independent review.
