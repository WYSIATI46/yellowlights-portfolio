# December Journal — final local release gate

Date: December 7, 2026
Assistant: Codex
Repository: WYSIATI46/yellowlights-portfolio
Branch: feat/journal-december-2026
Base: origin/main, 0c8bb9f3773fecbad2a6fd4feffabd897c02f7b8
Commit / pull request: recorded in Git history; final release authorized by Trace.

## Changes

Add the five corrected manuscripts as persistent IDs 26–30. Render exactly
28 Journal cards and retain all 30 article routes. Two Systems, One Mind is
second; the final four entries are Human Judgment, Booking, Too Good To Go,
and Apple. German Bakery joins Designing for the Second Thought as unlisted,
with both routes, original metadata and audio preserved. Every original
article record is protected by the validation fingerprint.

Human Oversight now distinguishes nonsignificant differences from demonstrated
clinical deterioration, adds specific Microsoft, Spotify, hiring-diversity and
lending sources with design limitations, and identifies the retail examples
as hypothetical. Biases describes the small statistically significant pooled
benefit and uncertain real-world transfer. Apple's distinctions between
history, interpretation and speculation are retained. Approved titles,
descriptions, publication dates, identifiers and design remain unchanged.

Trace approved Option A: publish corrected written articles and defer
unresolved recordings. Biases, Oversight and Apple audio are deferred; Gut
also remains deferred because its spoken bat-and-ball prices are unverified.
All five recordings and originals remain outside Git. Removed the temporary
local-audio helper entirely; new articles currently render as standalone text.
Existing hosted audio associations remain unchanged. The manually uploaded
Deadlines recording is now bound to its permanent public Blob URL. Its SHA-256
matches the original approved recording exactly; AAC mono at 96 kbps,
17,721,191 bytes, 1453.453061 seconds. Full decoding and remote byte ranges pass.

## Verification

The production build and TypeScript checks pass. The build generates home plus
30 article pages, a 49-URL sitemap including 18 artifact destinations, and
robots.txt. The generated metadata, canonical URLs, JSON-LD, sitemap and
archive policy remain intact. Checks cover unique IDs/slugs, approved order,
metadata, footnote targets, original-record fingerprints and deferred players.
The release checks enforce permanent hosting for Deadlines and no audio for
the four deferred new recordings.

A local server applying the configured Journal rewrite verifies actual built
HTML for all 31 portfolio routes, including each expected article title. Plain
Vite Preview falls back to homepage HTML at extensionless article URLs and
causes a test-server hydration mismatch; that is not the configured Vercel
route behavior. Browser checks using the matching rewrite confirm direct-load
and refresh behavior without that mismatch. Desktop/mobile rendering,
standalone articles, footnote navigation, existing hosted playback and
seeking, navigation, inquiry links and non-AI artifact interactions were
checked. All 18 existing artifact destination URLs return HTTP 200 with their
own application titles. No live inquiry or billable AI request was submitted.

The pending source and generated output contain no credentials, temporary
audio origins or machine-specific paths. QA material and this note do not
enter the static build; no audio binaries or private research files are added.
Existing index.css and bundle-size warnings are outside this release's scope.

## Hosting

Trace manually uploaded the approved original Deadlines recording to the
existing public Blob store. Its name differs from the prepared copy, but its
hash exactly matches the original; no identity inference rests on the name.
The upload is already AAC at 96 kbps, and its duration matches the prepared
copy. Do not upload the four deferred files or delete existing Blob objects.
No credentials were requested, modified or added to the release.

## Deployment and rollback

Current production is main at 0c8bb9f3773fecbad2a6fd4feffabd897c02f7b8,
deployment dpl_DzQaVK3bvCHYw3VqXCMT8fHXi4Wu, project yellowlights-portfolio
in traces-projects-217c48ee. Preserve that deployment as the rollback target.
After approved release, Vercel Instant Rollback can restore its existing URL
without deleting Blob objects or rewriting Git history.

Trace authorized commit, push, preview verification and production release on
December 7, 2026, conditional on every release-blocking gate passing. Verify
the Git-linked Vercel preview before merging to main, then verify the live
site and approved audio. Roll back to the deployment above if a material
regression occurs. No billable AI request, audio regeneration, credential
modification or Google Sheets edit is authorized or needed.

The historical handoff's 24-card/25-route counts and earlier local-audio
instructions are superseded. The linked editorial QA preserves historical
transcript findings; deferred narration issues do not block written-only
publication. Final commit/deployment identifiers and post-release checks are
reported in the release conversation.
