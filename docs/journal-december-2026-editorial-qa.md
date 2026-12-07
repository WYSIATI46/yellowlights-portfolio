# December Journal editorial QA

December 7, 2026 · Codex · Stage 2, local implementation only.

**Final release disposition:** Trace approved corrected written publication.
Biases, Oversight, Apple and the unverified Gut narration are deferred. The
recordings remain outside Git and their players are absent from the release
candidate. Historical narration concerns below do not block these written-only
articles. Deadlines audio is approved and now uses the permanent Blob URL manually
uploaded by Trace; its file hash matches the approved original.

**Targeted correction follow-up, December 7:** The publication copies now make
the clinical statistical caveat explicit, clarify the debiasing pooled sample,
qualify the oversight inference, identify the four missing primary sources in
footnotes 17–20, and label the retail examples as hypothetical. The lending
paper is identified as a 2025 working paper and the hiring-diversity study as
observational. Apple's manuscript and all registry metadata remain unchanged.
This supersedes the written-manuscript citation-gap findings below; the
original-transcript findings still require audio review. No audio was changed.
The original body-preservation description below records the Stage 2 import,
before these authorized targeted corrections.

The five supplied transcripts support the manuscript associations below. The
article bodies preserve the candidate manuscripts verbatim after removing their
original title/subtitle blocks and the Apple top byline. Approved editorial
metadata appears in the registries. Research qualifications, citations, source
lists and cutoff statements remain intact. No research claims were silently
corrected or expanded.

| New ID / slug | Source manuscript | Supplied recording | Read time |
| --- | --- | --- | --- |
| 26 / `terrible-predictions` | `02_The_Outside_View.md` | Why Smart People Miss Project Deadlines | 12 min |
| 27 / `knowing-your-biases` | `05_Does_Knowing_Your_Biases_Actually_Help.md` | Why Knowing Your Biases Won't Stop Them | 10 min |
| 28 / `human-oversight-ai` | `04_Who_Needs_Decision_Science_in_the_Age_of_AI.md` | Why Human Oversight Makes AI Worse | 13 min |
| 29 / `two-systems-one-mind` | `01_Two_Systems_One_Mind.md` | When to Trust Your Gut | 11 min |
| 30 / `psychology-of-thinking-different` | `The_Psychology_of_Thinking_Different_v2.md` | Apple's Fifty-Year Psychology Experiment | 32 min |

The four numbered manuscripts come from the November 2026 six-edited-essays
folder. Read times use narrative words before the reference section, divided by
225 and rounded up. New entries use December 2026; existing publication dates
are unchanged.

## Findings that need review before publication

### Bat and ball: likely transcription formatting; narration unconfirmed

The written article correctly states a $1.10 total, a bat costing $1 more than
the ball, and a five-cent answer. The supplied transcript renders the total as
`$110`, later renders the incorrect combined price as `$120`, but also says
“a dollar10” and gives the five-cent answer. That pattern is consistent with
lost decimal formatting. It does not establish that the recording says
“one hundred and ten dollars.”

The recording decodes and plays in the browser. Those technical checks do not
verify the spoken prices. No local speech-recognition executable or cached
Whisper model was found in the locations checked; no external transcription
service was used. Listen to the opening and the later attribute-substitution
example before classifying this as a narration error or requesting regeneration.
The transcript's phonetic name variants likewise do not establish audible
mispronunciations.

### Human oversight: title fits, with material qualifications

The approved title fits the manuscript's central question: when intervention
helps and when it harms. The article is broader than an argument against
oversight: it covers ten domains, governance, objectives, measurement and
accountability. Its opening and conclusion support the approved subtitle.

The supplied transcript turns the clinical comparison into a stronger claim of
human-caused deterioration. The [publisher's study abstract](https://www.nature.com/articles/s41746-026-02545-1)
reports 85% and 82% for collaborative workflows, 75% with conventional resources,
and 90% for AI alone; differences from AI alone were not statistically
significant. The manuscript preserves that qualification. Neither the
transcript's stronger interpretation nor clinical-vignette results justify a
general claim about harm to actual patients.

The [2024 collaboration meta-analysis](https://www.nature.com/articles/s41562-024-02024-1)
supports average losses relative to the better standalone performer, with
important variation by task and baseline. It does not establish that every
human intervention is noise. The transcript also adds concrete road-closure and
competitor-exit examples without labeling them as illustrations; these were
not verified as observed facts in the inventory study.

Citation coverage in the manuscript needs attention before public release:

- Footnote 13 points to the general NIST AI RMF page, yet is also attached to
  Microsoft/Spotify experimentation claims and a specific 2026 lending study.
  Those claims need study-specific source pointers.
- Footnote 10 identifies the AI-interview working paper but also accompanies a
  separate diversity-outcomes claim without identifying the second study.
- Verify online-first versus issue dates for the underwriting paper; the
  manuscript/transcript calls it 2024 while the journal issue is 2025.

These gaps are reported rather than repaired by inventing references. A
complete audit of every numerical claim and every cited paper has not occurred.

### Apple: manuscript separates history and interpretation; transcript is stronger

The manuscript explicitly marks the Simon/Markkula comparison and the Cook
leadership interpretation as analysis, says Norman's particular approval
arrangement cannot be assumed to persist, avoids diagnosing Maps' internal
failure from its outcome, and distinguishes public evidence from internal
company intentions. Retain these qualifications and the final independent
analysis disclosure.

The [Apple research summary](https://machinelearning.apple.com/research/mapping)
confirms eight practitioner interviews and a 20-person Wizard-of-Oz study.
The manuscript identifies the simulation and its limited generalizability;
it does not claim to predict a deployed Apple product. The
[WWDC26 security session](https://developer.apple.com/videos/play/wwdc2026/347/)
describes contextual risk assessment and confirmation within App Intents.
That supports the manuscript's scoped technical account, not a universal
guarantee that all agents stop before every dangerous action.

The supplied transcript goes further: it implies continuity from Norman's
approval structure to Cook's organization, diagnoses Apple's Maps assumptions,
calls the no-research story a deliberate smokescreen, and describes the curse
of knowledge as a literal structural loss of cognitive ability. These are
stronger causal or psychological claims than the manuscript establishes.
Check the recording before attributing any particular wording to narration.

### Forecasting and bias education: associated correctly; preserve caveats

The deadlines transcript follows the outside-view manuscript: Kahneman/Fox,
planning fallacy, Sydney Opera House, project-overrun distributions, reference
classes and a labeled hypothetical rollout. The manuscript distinguishes ten
years of delay from fourteen years of construction and treats historical sample
results as sample results, not universal forecasts. No association mismatch was
found. A fresh claim-by-claim source audit remains incomplete.

The bias transcript follows the edited debiasing manuscript and distinguishes
the 2015 training work from the 2019 Carter Racing study. However, it describes
the small pooled effect as indistinguishable from background noise. The
manuscript instead reports a statistically significant small effect, g = 0.26,
95% CI 0.14–0.39, while noting methodological limitations and uncertain real-world
transfer. It also qualifies process design; neither education nor architecture
guarantees immunity. Preserve those distinctions.

## Formatting and privacy review

All footnote references in the four footnoted manuscripts have definitions.
GFM renders the citations and hyperlinks; a browser check confirmed a footnote
and its return link navigate in the same tab. Apple uses inline source links
and a selected-source list. All five bodies match their source bodies after
the documented header removal.

No obvious private contact data, credentials or confidential internal documents
were identified in the new articles. Apple's discussion of confidential survey
information refers to a linked public court declaration, not an uploaded
internal dataset. This was an editorial screening, not a guarantee that every
external source is complete, accurate or permanently accessible.

## Release boundary

Local implementation can proceed with these findings recorded. Before release,
resolve material citation gaps and review the flagged spoken passages. Do not
publish a correction to a recording based solely on transcript formatting.
New audio is development-only until the approved upload supplies permanent
Blob URLs. No recordings or transcripts are stored in Git.
