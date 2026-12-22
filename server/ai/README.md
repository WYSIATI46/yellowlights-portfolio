# Yellowlights AI service — multi-artifact pilot

## Contract
The portfolio owns `POST /api/ai`. Artifact browsers submit a fixed action and a structured task record; the server controls every provider prompt, model, schema, and limit. The expanded pilot exposes 26 fixed actions, including reasoning review, Pre-Mortem, Second Opinion, Decision Speed, Tradeoff Visualizer, Experiencing vs. Remembering, Bias Scenario Lab, Heuristics Playground, Base Rate Finder, Bayesian Translator, Periodic Table, Intuition Duel, Judgment Calibrator, Decision Protocol, Fit Checker and Rights Mapper. See `actions.mjs` and the migration checklist.

Each migrated Vite client requests the same-origin endpoint. On the hosted portfolio, the existing `/reasoning-coach/*` rewrite serves the artifact, while `/api/ai` resolves to the portfolio function. A direct standalone artifact deployment will not have that endpoint. The protected QA branch contains pinned source copies for integrated QA only; the copy/build system must not be merged to production. Resolve preview access through Vercel without committing protection bypass tokens. Do not change production rewrites until reviewed. Browser test the exact combined preview origin, including the request URL and the same-origin check.

## Activation
Disabled by default; the service fails closed. No credentials in client code or repository.
- `YL_AI_ENABLED=true` only for an explicitly approved preview environment.
- `ANTHROPIC_API_KEY`: new server-only Developer API key, stored as a sensitive Vercel Preview env var. Never use VITE_ or a browser build substitution. Do not reuse revoked keys.
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`: provision or reuse an approved durable Redis REST database. The Vercel Marketplace aliases `KV_REST_API_URL` and `KV_REST_API_TOKEN` are also supported when no explicit Upstash variables are set. No store, no paid AI call; store failures also fail closed. Use one store/key namespace for shared quotas. The pilot does not provision any paid service.
- `YL_AI_MODEL`: defaults to `claude-haiku-5-5`; the explicit server-side model allowlist currently admits only Haiku. Changing providers or approving a new model requires a change to this shared service, not each artifact.
- `YL_AI_MONTHLY_REQUESTS` (400 default, maximum 1000), `YL_AI_DAILY_REQUESTS` (60 default), `YL_AI_PER_IP_HOUR` (10 default): atomic UTC-window reservation before each attempted provider request, shared across all instances. A reservation counts even when an upstream call fails. No automatic upstream retry.
- `YL_AI_PRODUCTION_ENABLED=true` is a second deliberate production-only opt-in, requiring review and approval.

Input has a 12 KB UTF-8 body ceiling and per-field limits (not an exact token count). Every action has a bounded output token cap (200–2,000 tokens). Rate limits bound request count, not exact dollars. Review real provider token/cost telemetry and configure an independent provider-side spend limit before enabling public traffic. Origin and same-site checks are browser protection, not authentication. Consider production WAF/challenge for abusive or distributed traffic; do not depend on in-memory counters or hidden browser credentials.

The service records action, model, HTTP status, upstream status, token counts, duration, and request ID; never record prompts, secrets, raw IPs, or provider error bodies. Users should avoid sending sensitive decision details. Each action validates exact input fields, response structure, and action-specific invariants. Coach questions must be 3–4 distinct nonempty strings. Errors never masquerade as generated content.

## Test and release
`node --test tests/ai-service.test.mjs tests/ai-actions.test.mjs` on Node 24: mocked provider and Redis transport, including malformed/oversized/unknown input, configuration failures, atomic reservation request, rate denial, timeout, malformed provider responses, and log redaction. Actual Redis/Lua execution and real Anthropic API response must be tested in a protected preview before release. Use a small approved budget; disable auto-reload. Check normal flow, skip, retry, quota, print, back/edit, and UI navigation manually. Do not merge either branch solely on mocked tests.

## Provider docs
- https://platform.claude.com/docs/en/models/haiku-5-5/overview
- https://platform.claude.com/docs/en/build-with-claude/structured-outputs/raw-json-schema
- https://platform.claude.com/docs/en/manage-claude/api-keys
- https://upstash.com/docs/redis/features/restapi
- https://vercel.com/docs/functions/quickstart
