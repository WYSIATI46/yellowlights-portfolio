# Secure AI migration pilot — 2026-12-21

Do not merge or activate production until integrated tests and budget review pass. The only provider model is approved server-side Haiku 5.5, with one shared quota and explicit opt-in. No browser API keys or free-form prompts.

## Prepared for QA

- Reasoning Coach (existing verified pilot)
- premortem-studio: `WYSIATI46/yl-app-premortem-studio` branch `pilot/secure-ai-migration` commit `1e9ff630cb7f756a9479e22cb83aa5df227a8c00`
- second-opinion: `WYSIATI46/yl-app-second-opinion` branch `pilot/secure-ai-migration` commit `be386fb5e942cf42f5aa1e1e1755c91b3c111ffc`
- decision-speed: `WYSIATI46/yl-app-decision-speed` branch `pilot/secure-ai-migration` commit `961e18f01a811f0cfec11249710a671a9fafa6cc`
- tradeoff-visualizer: `WYSIATI46/yl-app-tradeoff-visualizer` branch `pilot/secure-ai-migration` commit `16b6e28d3e044b1c0aac146f8b8b18f13ff50be0`
- experiencing-remembering: `WYSIATI46/yl-app-experiencing-remembering` branch `pilot/secure-ai-migration` commit `c644b4b975f56cc4f57af7c929be92ced144eca8`

- bias-scenario-lab: `WYSIATI46/yl-app-bias-scenario-lab` branch `pilot/secure-ai-migration` commit `bb679d4002c18e6fe674b72c3e503699b357927d`
- heuristics-playground: `WYSIATI46/yl-app-heuristics-playground` branch `pilot/secure-ai-migration` commit `1191eb46c1483a975d0c330123d004e29cc7af90`
- base-rate-finder: `WYSIATI46/yl-app-base-rate-finder` branch `pilot/secure-ai-migration` commit `68007276ee92a6361cb46ed1275cd5cafb44c216`

Review the Base Rate Finder product changes: reference classes are proposed research directions, observed counts and source are user-supplied, unknown stays unknown, and the explicit weighted blend is illustrative, not a validated forecast. Review Heuristics custom examples: fictional descriptions, no invented empirical statistics; built-in statistics are unchanged and still need evidence review.

The separate app previews are build checks only: the actual integrated QA preview is same-origin on the portfolio, with the preview-only credential and Redis quota. Keep the protected QA branch unmerged. No paid provider tests were used in this migration.

## Next wave

- Judgment Calibrator: verify factual answer keys and scoring; prefer curated questions with reliable provenance, keep calibration scoring local. Don't present fabricated factual answers as ground truth.
- Intuition Duel: custom forecasts are judgment estimates, not facts; verify dates/resolution criteria, validate rationales and weights.
- Bayesian Translator, Periodic Table of Cognitive Elements, Decision Protocol, Decision-to-Dashboard Fit Checker: inspect existing schemas/server routes, move prompt ownership to bounded actions. Avoid accepting arbitrary client prompts/history.
- Human–AI Decision Rights Mapper (not on current primary route list): inspect before enabling.
- Non-AI artifacts: no provider migration required; regression review separately.

## Tomorrow's checklist

1. Check integrated preview build(s), protected routes and browser asset bundles; validate no provider calls originate in browser.
2. Run representative live tests under the existing restricted QA allowance only after approval; inspect model ID, input/output tokens, errors, and quota records (no private text). Confirm fallback paths and quality. Do not increase billing or quotas.
3. Address next wave with explicit tests and truthful evidence, not a global search-and-replace. Model output evaluation is required before production.
4. Verify key expiry Jan 20 2027, workspace limit, Redis free-tier quota, per-action and global limits; plan replacement before expiry. Do not enable production until user approves.

## 2026-12-22 second wave

Prepared 6 more app pilot branches; source pins:
- periodic-table: WYSIATI46/Periodic-Table-of-Cognitive-Elements@b963fcdc421130208cc814aad194facd3376e5e8
- intuition-duel: WYSIATI46/yl-app-intuition-duel@fba62e247ffb51433791e158b6eb4dc194316943
- bayesian-translator: WYSIATI46/yl-app-bayesian-translator@b41fa5fd959f7c22f0ac2af39c0a7bf229101103
- judgment-calibrator: WYSIATI46/yl-app-judgment-calibrator@c6e456143f386de51288e7da04bb6d5cbc47a615
- decision-to-dashboard-fit-checker: WYSIATI46/yl-app-decisiontodashboard-fit-checker@1ae8aa72c4713f976094782e26b6fc37d493d1e5
- human-ai-decision-rights-mapper: WYSIATI46/yl-app-human-ai-decision-rights-mapper@16fd8dbc7a5f9d8d72d4efacec49305d4b98ec6d
- Decision Protocol is part of the portfolio: four fixed actions; user-triggered AI only. Retired legacy Gemini endpoint.
- Automated regression: 139 tests pass locally (mocked provider and Redis). Live preview tests are separate.
- Judgment Calibrator: offline arithmetic questions, AI-generated trivia not counted until independently resolved; personal future forecasts deferred. Intuition Duel measures estimate disagreement, not calibrated accuracy. Bayesian Translator asks for explicit rate confirmation; missing values/undefined conditionals stay unknown. Periodic Table labels archetypes and roleplay as illustrative.
- Fit Checker and Rights Mapper: ancillary routes in QA only; verify before linking publicly. Fit score is not validated. Small copy/encoding corrections in pinned QA sources must be carried back to source app pilot branches before production rollout.
- Use protected QA preview, no production promotion. Review non-AI apps separately.
