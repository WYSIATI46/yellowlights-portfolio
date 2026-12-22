# Secure AI migration pilot — 2026-12-21

Do not merge or activate production until integrated tests and budget review pass. The only provider model is approved server-side Haiku 5.5, with one shared quota and explicit opt-in. No browser API keys or free-form prompts.

## Prepared for QA

- Reasoning Coach (existing verified pilot)
- premortem-studio: `WYSIATI46/yl-app-premortem-studio` branch `pilot/secure-ai-migration` commit `1e9ff630cb7f756a9479e22cb83aa5df227a8c00`
- second-opinion: `WYSIATI46/yl-app-second-opinion` branch `pilot/secure-ai-migration` commit `be386fb5e942cf42f5aa1e1e1755c91b3c111ffc`
- decision-speed: `WYSIATI46/yl-app-decision-speed` branch `pilot/secure-ai-migration` commit `961e18f01a811f0cfec11249710a671a9fafa6cc`
- tradeoff-visualizer: `WYSIATI46/yl-app-tradeoff-visualizer` branch `pilot/secure-ai-migration` commit `16b6e28d3e044b1c0aac146f8b8b18f13ff50be0`
- experiencing-remembering: `WYSIATI46/yl-app-experiencing-remembering` branch `pilot/secure-ai-migration` commit `c644b4b975f56cc4f57af7c929be92ced144eca8`

The separate app previews are build checks only: the actual integrated QA preview is same-origin on the portfolio, with the preview-only credential and Redis quota. Keep the protected QA branch unmerged. No paid provider tests were used in this migration.

## Next wave

- Judgment Calibrator: verify factual answer keys and scoring; prefer curated questions with reliable provenance, keep calibration scoring local. Don't present fabricated factual answers as ground truth.
- Base Rate Finder: reference-class discovery is viable; replace historical-rate fabrication / 50% fallback with verified evidence or user-supplied data, explicitly indicate unknown. Requires UI changes.
- Bias Scenario Lab: bound custom fictional scenario; validate steps and bias labels; preserve built-in scenarios.
- Heuristics Playground: inspect custom experiments and use clearly synthetic outcomes, not invented empirical rates.
- Intuition Duel: custom forecasts are judgment estimates, not facts; verify dates/resolution criteria, validate rationales and weights.
- Bayesian Translator, Periodic Table of Cognitive Elements, Decision Protocol, Decision-to-Dashboard Fit Checker: inspect existing schemas/server routes, move prompt ownership to bounded actions. Avoid accepting arbitrary client prompts/history.
- Human–AI Decision Rights Mapper (not on current primary route list): inspect before enabling.
- Non-AI artifacts: no provider migration required; regression review separately.

## Tomorrow's checklist

1. Check integrated preview build(s), protected routes and browser asset bundles; validate no provider calls originate in browser.
2. Run representative live tests under the existing restricted QA allowance only after approval; inspect model ID, input/output tokens, errors, and quota records (no private text). Confirm fallback paths and quality. Do not increase billing or quotas.
3. Address next wave with explicit tests and truthful evidence, not a global search-and-replace. Model output evaluation is required before production.
4. Verify key expiry Jan 20 2027, workspace limit, Redis free-tier quota, per-action and global limits; plan replacement before expiry. Do not enable production until user approves.
