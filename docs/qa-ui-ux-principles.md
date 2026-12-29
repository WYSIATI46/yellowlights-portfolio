# Yellowlights.ai — interaction QA principles

Agreed December 28, 2026. Apply these principles during artifact-by-artifact acceptance, not as a requirement to force all artifacts into one layout.

- **Put friction in thinking, not navigation.** Clear action labels, previous/next controls, predictable error recovery, and visible progress where there is a sequence.
- **Preserve the user's reasoning.** Context and prior inputs remain available when moving backward or editing. Avoid silently losing work, silently changing values, or treating stale outputs as current.
- **Guide without clutter.** Plain-language labels, explicit instructions and examples; optional concise help that works with mouse, keyboard and touch. Do not hide essential information in a hover.
- **Use a coherent visual language.** Warm/off-white backgrounds, legible type hierarchy, intentional margins, consistent primary and secondary actions, restrained color, and meaningful visualization. Do not force identical templates, or add decorative filler.
- **Respect accessibility.** Responsive layouts, no horizontal overflow at mobile widths, sufficient contrast, descriptive labels, visible keyboard focus, clear live status/error feedback and adequate hit targets.
- **Maintain epistemic integrity.** Distinguish user statements, assumptions, data, uncertainty and AI commentary; avoid unsupported quantitative certainty and pseudo-diagnoses. Preserve human agency.
- **Validate release readiness.** One artifact at a time: user evidence, agreed remedy, scoped QA change, automated regression, manual acceptance, then sign-off. No open P0/P1. Avoid production promotion during QA.
