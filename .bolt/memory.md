# Project memory

## Product intent & audience

- Grammar learning app with gamified "stages" (e.g., "Preposition Porch"); students progress through chapters (Chapter 1, Chapter 2) and phases of fixes/features.
- Tracks per-student learning metrics, including "recoveries" (answered correctly after a mistake).

## Brand personality & voice

- Playful, kid-friendly framing: whimsical stage/location names (Preposition Porch, ant diagram) and plain-language explanations of technical changes.

## Visual design & UX direction

- Two-column stage layouts: main content + side panel (picture or diagram).
- Tall pictures or long questions must scroll inside their own panel, never stretch the page or cut off the top of an image.
- App should be checked at both small and large window sizes (responsive behavior matters).

## Decisions, constraints & rationale

- Framework: Vite + React (user-specified).
- Raised the cap on recorded recoveries per student so Chapter 2 recovery counts aren't lost after a busy Chapter 1.
- Constrained scrolling in stage side panels to the panel itself to prevent page-level layout shifts.

## Open questions & assumptions

- Assistant could not visually verify stages on screen; user should confirm layout in preview at small and large window sizes before sending Phase 16.
- Phase 16 content not yet provided; more fixes/features expected.