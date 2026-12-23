# Secure AI migration pilot — 2026-12-21

Do not merge or activate production until integrated tests and budget review pass. The only provider model is approved server-side Haiku 5.5, with one shared quota and explicit opt-in. No browser API keys or free-form prompts.

## Prepared for QA

- Reasoning Coach (existing verified pilot)
- premortem-studio: `WYSIATI46/yl-app-premortem-studio` branch `pilot/secure-ai-migration` commit `4b595b803d8db198bf644737c66f179de9f9c391`
- second-opinion: `WYSIATI46/yl-app-second-opinion` branch `pilot/secure-ai-migration` commit `fbe3d3e1e60b799993323179d688a37227909c86`
- decision-speed: `WYSIATI46/yl-app-decision-speed` branch `pilot/secure-ai-migration` commit `961e18f01a811f0cfec11249710a671a9fafa6cc`
- tradeoff-visualizer: `WYSIATI46/yl-app-tradeoff-visualizer` branch `pilot/secure-ai-migration` commit `a00383e8f32ca61d710171e7d5c263443a1bffe3`
- experiencing-remembering: `WYSIATI46/yl-app-experiencing-remembering` branch `pilot/secure-ai-migration` commit `c644b4b975f56cc4f57af7c929be92ced144eca8`

- bias-scenario-lab: `WYSIATI46/yl-app-bias-scenario-lab` branch `pilot/secure-ai-migration` commit `bb679d4002c18e6fe674b72c3e503699b357927d`
- heuristics-playground: `WYSIATI46/yl-app-heuristics-playground` branch `pilot/secure-ai-migration` commit `1191eb46c1483a975d0c330123d004e29cc7af90`
- base-rate-finder: `WYSIATI46/yl-app-base-rate-finder` branch `pilot/secure-ai-migration` commit `68007276ee92a6361cb46ed1275cd5cafb44c216`

Review the Base Rate Finder product changes: reference classes are proposed research directions, observed counts and source are user-supplied, unknown stays unknown, and the explicit weighted blend is illustrative, not a validated forecast. Review Heuristics custom examples: fictional descriptions, no invented empirical statistics; built-in statistics are unchanged and still need evidence review.

The separate app previews are build checks only: the actual integrated QA preview is same-origin on the portfolio, with the preview-only credential and Redis quota. Keep the protected QA branch unmerged. No paid provider tests were used in the initial Dec 21 migration.

## Next wave

- Judgment Calibrator: verify factual answer keys and scoring; prefer curated questions with reliable provenance, keep calibration scoring local. Don't present fabricated factual answers as ground truth.
- Intuition Duel: custom forecasts are judgment estimates, not facts; verify dates/resolution criteria, validate rationales and weights.
- Bayesian Translator, Periodic Table of Cognitive Elements, Decision Protocol, Decision-to-Dashboard Fit Checker: inspect existing schemas/server routes, move prompt ownership to bounded actions. Avoid accepting arbitrary client prompts/history.
- Human–AI Decision Rights Mapper (not on current primary route list): inspect before enabling.
- Non-AI artifacts: no provider migration required; regression review separately.

## Release gate checklist

1. Check integrated preview build(s), protected routes and browser asset bundles; validate no provider calls originate in browser.
2. Run representative live tests under the existing restricted QA allowance only after approval; inspect model ID, input/output tokens, errors, and quota records (no private text). Confirm fallback paths and quality. Do not increase billing or quotas.
3. Address next wave with explicit tests and truthful evidence, not a global search-and-replace. Model output evaluation is required before production.
4. Verify key expiry Jan 20 2027, workspace limit, Redis free-tier quota, per-action and global limits; plan replacement before expiry. Do not enable production until user approves.

## 2026-12-22 second wave

Prepared 6 more app pilot branches; source pins:
- periodic-table: WYSIATI46/Periodic-Table-of-Cognitive-Elements@2b28f345cd2dd6e3482403ed1b712ad53953f9e9
- intuition-duel: WYSIATI46/yl-app-intuition-duel@37e78cb1e6ef32298391d0095e26c71d1f9ab553
- bayesian-translator: WYSIATI46/yl-app-bayesian-translator@1269ae0c495a0a9396ad4addcdd004003bd8bac0
- judgment-calibrator: WYSIATI46/yl-app-judgment-calibrator@59f3b4aa8bb7fc5b7bbd5969007d0867224150bb
- decision-to-dashboard-fit-checker: WYSIATI46/yl-app-decisiontodashboard-fit-checker@5371d815c332812755e848eef24a480ea04ca534
- human-ai-decision-rights-mapper: WYSIATI46/yl-app-human-ai-decision-rights-mapper@6b756148e1793a8eceb4aec435e017072dcc5c2c
- Decision Protocol is part of the portfolio: four fixed actions; user-triggered AI only. Retired legacy Gemini endpoint.
- Automated regression: 142 tests pass locally (mocked provider and Redis). Live preview tests are separate.
- Judgment Calibrator: offline arithmetic questions, AI-generated trivia not counted until independently resolved; personal future forecasts deferred. Intuition Duel measures estimate disagreement, not calibrated accuracy. Bayesian Translator asks for explicit rate confirmation; missing values/undefined conditionals stay unknown. Periodic Table labels archetypes and roleplay as illustrative.
- Fit Checker and Rights Mapper: ancillary routes in QA only; verify before linking publicly. Fit score is not validated. Targeted user-facing encoding corrections and the Pre-Mortem timeline correction have been carried back to the pinned app branches. Build-comment encoding is cosmetic.
- Use protected QA preview, no production promotion. Review non-AI apps separately.

## Dec 22 controlled live QA results

Approval: maximum ten live requests or estimated $0.25, no billing changes. Ten requests used; all provider responses HTTP 200, seven usable app responses, three rejected outputs. Across the three preview deployments: 6,422 input tokens, 8,612 output tokens, no cache tokens; estimated $0.004948 at the quoted Haiku rates of $0.10/$0.50 per million. This is a calculation, not a billing invoice. No further paid tests without approval.

| App/action | Evidence | Remaining work |
|---|---|---|
| Judgment Calibrator / practice | First response rejected; retest passed. Offline arithmetic scored 0.250 at 50% for a true outcome. AI answer stays unscored until independently verified. | Review factual question provenance and full session; personal future forecasts deferred. |
| Bayesian Translator / extract | Explicit fictional 2%, 90%, 5% inputs extracted; user confirms; local posterior 26.9%. | Test ambiguous rates and explanatory action. |
| Base Rate Finder / reference classes | Three proposed research directions, user-entered 6/10 yields 60%; 75/25 blend with 80% inside view yields 65%. | Evidence source and other scenarios. |
| Intuition Duel / scenarios | Two responses rejected by contract, static fallback remains available. Removed fictitious AI scoring. Added field-name/count diagnostics (no contents), 142 mock tests pass. | Do not release custom generation until a subsequent approved live test passes; inspect diagnostics, then fix the specific invalid fields. |
| Periodic Table / analyze | Plausible hypotheses and alternative explanations. False precision removed, recommendation displayed on later build. | Revised output not live-tested; synthesize/roleplay also need testing. |
| Rights Mapper / decompose | Eight process nodes returned, first step classification UI verified. | Complete mapping, export, and standalone deployment checks if needed. |
| Pre-Mortem / red team | Three substantive challenges; tripwires and report exercised. | Corrected hard-coded 18-month prompts to use entered timeline; verify revised build. |
| Second Opinion / perspectives | Enter the Crucible succeeded with two meaningful challenges and falsification conditions. | Memo synthesis and full flow not yet live-tested. |

Other migrated actions still need targeted manual evaluation, including Decision Speed, Tradeoff Visualizer, Experience/Remembering, Bias Lab, Heuristics, Decision Protocol, and Fit Checker. Five of the six newly migrated standalone projects passed build checks; Rights Mapper has no corresponding standalone deployment record. Integrated protected QA preview exercised the shared API. Non-AI artifacts require a separate UI regression pass. Do not mistake successful builds or mocks for live output quality. Production remains untouched; revoked Gemini credentials can leave public versions nonfunctional until a separately authorized release.

## Tradeoff Visualizer — user-led QA (Dec 22)
- User completed manual 3-option/5-criterion enterprise AI-adoption example. Baseline weighted scores 7.20, 7.05, 8.05 verified; sensitivity slider reversed the leader as expected. Original screen displayed independently rounded weights totaling 99% and rounded 7.05 downward.
- User approved hidden-by-default optional weighted score column, criterion weights in headers, Decision Matrix name, and clearer comparisons. Updated pilot to use integer percentage allocations summing to exactly 100, accurate half-up display rounding, clearer qualified tradeoff statements, tie recognition, and mandatory valid integer ratings before results. Five deterministic calculation tests passed locally; protected preview UI verification pending. Existing AI-assisted scoring still needs a separately approved live test; no new provider requests used.


## Dec 22 — numerical and epistemic integrity remediation
- Decision Protocol: integer percentage weights (including zero), shared-score half-up display, explicit selection among tied leaders, qualified score interpretation, strict outcome input validation, clearly conditional triangular simulations and corrected memo terminology/range, editable risk assessment and mitigation, no repeated fifth risk. AI memo review is now supplementary, not a replacement for the deterministic record; removed unsafe HTML rendering.
- Intuition Duel: whole 0–100 percentage-point contract in prompt, schema and validator; invalid fractional history entries excluded rather than guessed. Prior custom scenario output used fractional estimates. Live custom generation must be retested on the new preview.
- Added calculation and probability-contract regressions. Targeted local suite: 114 passes, zero failures. Preview build and browser checks still required. Production unchanged.

- Preview 8fb99b8: built successfully. Browser verified tied-leader selection, correct 8.1/7.2/7.1 weighted results and same criterion order, conditional Monte Carlo (approximately $129K mean, 17% simulated losses for -$180K/$120K/$450K inputs), editable risk likelihood/mitigation, and original memo plus supplemental live Haiku review. Intuition live call passed whole-percent validation but failed only aiReasoningType; now constrained to six concise approach labels by structured schema. 115 local tests pass; retest new preview before release.

- Preview 12e45ce: build ready. Intuition live request returned three scenarios with valid integer probabilities and reasoning labels but failed humanFactors/aiFactors only. Removed unnecessarily brittle exact-three requirement for these qualitative lists; accept 1–6 non-empty bounded strings, deduplicate displayed phrases, prompt for 2–3 short factors. Full shared AI service/action and Protocol math tests: 143 passed. Browser retest required before marking custom generation ready.

- Preview fed5b7d: browser completed custom Intuition Duel with three generated scenarios, whole-percent estimates, rationale comparisons and accurate history gaps (19.7 pp mean absolute, 19.0 pp signed), one successful live request. More coverage before release.

## Dec 23 — Centaur and Decision Speed
- Centaur: QA-only pinned source copy from WYSIATI46/yl-app-centaur-composer main d19efa324681c463dede3531b8e036ac6390b297. Replaced invented simulation and guaranteed hybrid-win messaging with actual workflow counts, limited risk scan, editable planned safeguards, human/AI/hybrid comparison protocol, user-defined success and stop criteria, and text playbook export. No measured results implied. Requires preview browser verification; standalone source and prod routing unchanged.
- Decision Speed: local rubric controls review intensity, high stakes or difficult reversal cannot be averaged away, urgency handled distinctly, AI contributes supplemental checks instead of replacing score. Session-only override rationale shown; removed inert tool button. No fixed waiting periods or validated-score claims. 152 local node tests passed, including all 15,625 combinations of six 1–5 ratings. Preview build/browser tests pending.

- Preview ae59a6b: ready. Centaur browser verified workflow editing, risk scan, planned vs suggested safeguards, and generated playbook with real workflow counts and user-entered success/stop criteria. Download control clicked but browser download event timed out; file persistence unconfirmed. Decision Speed high-stakes/urgent route and saved session override worked; live AI produced useful contextual checks but inaccurately characterized the local rubric. Replaced legacy AI score/tool schema with review questions only. Heuristics static framing and live fictional example ran; live example included a third option with extra context, so tightened framing prompt and validation to two choices. 153 local tests pass. New preview browser retests pending.

- Preview be5e6c7: ready. Local low-stakes, routine calibration confirmed on ae59a6b, without prior overrides or AI. Revised speed live call reached Haiku (provider HTTP 200) but failed questions-only response validation; correct built-in high-stakes result and clearly labeled AI-unavailable fallback. Explicit JSON field/length/format descriptions and fixed-field diagnostics added without weakening validation or logging prompts/generated text. 154 local tests pass. Live questions-only output still requires retest; updated framing example requires retest. Production unchanged.

- Preview ab7bc7e: ready. Decision Speed live review passed with three questions on rollback, vendor deadline/partial rollout, and data baseline. Framing follow-up on be5e6c7 passed: two equivalent fictional choices, correct complementary outcomes, no empirical response distribution or personal diagnosis. Centaur export file persistence still unconfirmed.

## Dec 23 — PTCE focused credibility/interaction pass
- Preserve the table and reaction chamber. Clearly label groupings/affinities as illustrative; eliminate artificial mass and stability (including provider contract). Tighten five descriptions and built-in hypothetical patterns without claiming measured effects. Synthesis requires two to four distinct known symbols, validated formula. Align result with current selected symbols and restore saved artifact selection. Allow redo from zero elements, keyboard selection, explicit AI vs built-in synthesis, prompt labels, safe local notebook read/write errors and duplicate save feedback. Old notebook content preserved; no clinical or quantified claims. 158 local tests passed. Preview build and browser checks pending. No production changes.

- Preview 5092f59: ready. Browser verified built-in Echo Chamber, removal of mass/stability, correct reset and undo/redo, duplicate-save message, notebook persistence after refresh, restore and deletion of test entry; live La+Sc custom synthesis, fictional roleplay, and scenario analysis all returned usable responses. Scenario analysis returned grounded tentative mechanisms and alternative explanations/actionable interventions, four-symbol transfer to chamber verified. Roleplay technically passes but substantive fidelity to the fictional pattern could be improved. Visual check found selected tile invisibility due to duplicate shared layout IDs; removed them, increased contrast for relevant controls, reduced table minimum width. 158 tests pass; retest visual selection after preview ready. No production changes.


## Dec 23 — Non-AI QA regression
- Preview 2e7564d: browser verified Cb, Sp and Ig are rendered at opacity 1, pressed, and visible; Echo Chamber example opens correctly. PTCE selection regression resolved.
- Prospect Theory Lab and Signal vs Noise: browser completed respective original flows, found misleading fixed reference-point comparisons, dot clipping at extremes, mojibake, print label mismatch, and conflicting bubble background/text colors plus arbitrary top-five signal classification. QA-only copies pinned from `WYSIATI46/yl-app-prospect-theory@02ecf374510c7e84d67f2d55cd0e99e591fe0cae` and `WYSIATI46/yl-app-signal-noise@27457f6b203d7fc1296a40ff0b5c387e5eb452a9`. New plot scales, neutral zero, adjustable hypothetical reference points, qualified model claims, copy contract and explicit print option. Signal map now discrete non-overlapping matrix using explicit self-rated criteria, no arbitrary top-five cap or claim that vividness proves noise; all inputs and constraints remain visible, edit ratings/reflection preserved. Three targeted tests pass; full preview build and revised browser checks pending. No production changes, provider calls or dependency changes.


## Dec 23 — Afternoon validation and experience remediation
- Preview 039e2ff: Signal vs Noise matrix and editable rating/evidence flow passed; Prospect Theory reference, extreme chart, diminishing sensitivity, copy passed (PDF print unverified). Second Opinion live contextual critique and memo passed, with practical-significance wording for future review. Tradeoff live questions and explicit score application passed. Judgment Calibrator offline ten 50% probability examples: 0.250 Brier, n=10. Revised Pre-Mortem success and failure prompts both correctly use entered 12-week horizon.
- Judgment lesson request diagnosed via preview telemetry: provider HTTP 200, output reached 260 tokens, incomplete_stop rejected at gateway. Increase only lesson output cap to 500, explicitly ask for <=90 words; keep complete response and schema validation. Live retry pending. 
- Experiencing/Remembering Self original QA flow completed, but arbitrary tradeoff slider fabricated intensity changes, signed negative peaks were missed, and verdict overclaimed actual memory. Remove automatic rating manipulation; preserve editable sample timeline, equal-weight vs illustrative peak-end comparison (strongest magnitude, earliest tie); labels, research link, bounded inputs, reset and revise controls; avoid advice to introduce discomfort. Optional narrative stays fictional and bounded. 165 automated tests passed locally (no dependencies altered). Protected preview build and live browser checks pending. No production changes.


## Dec 23 — Heuristics scientific integrity pass
- Original 039e2ff QA config had 46 hard-coded percentages across 22 generic-choice examples, surfaced as “Research Averages” with no source fields. All 22 scenarios remain interactive; remove unsourced figures from schema, AI mapping, and UI; label scenarios illustrative, not diagnostic; provide evidence-aware explanations and practical countermeasures. Replaced coconut mortality, marriage divorce, occupational prevalence and above-average-driver claims with fictional or uncertainty-respecting scenarios. Clarify actor–observer evidence and Dunning–Kruger interpretation limitations, actual denominator and conditional calculation for fictional base-rate example, and asymmetrically dominated decoy. Retain original 25 items.
- Verify published anchoring means 50.1 and 66.7 years against Strack & Mussweiler (1997), Study 3 appendix: https://bear.warrington.ufl.edu/brenner/mar7588/Papers/strack-mussweiler-jpsp97.pdf ; display common 0–150 years scale/validation. Verify framing 72% (n=152) vs 22% (n=155) certainty against Tversky & Kahneman (1981), Problems 1–2: https://doi.org/10.1126/science.7455683 . Both identify original separate group samples, not live benchmarks or individual diagnoses. Loss-aversion exercise replaces unsupported universal 2× and implied psychometric measurement with actual hypothetical gain-to-loss ratio, expected monetary value, explicit range and no-acceptance path. Sources for context-dependence: https://doi.org/10.1016/j.joep.2024.102740 and https://pubmed.ncbi.nlm.nih.gov/17073526/ .
- 168 tests passed locally (including coverage of all 25 exercises, no synthetic empirical figures, key source and benchmark labels). Preview build and live UI retests pending. No production, dependency, quota, or configuration changes.
- Prior c1f333f preview built READY; both revised artifact landing screens loaded; browser connector then returned 401, so revised judgment live lesson and experience scoring/blueprint still require retest.
