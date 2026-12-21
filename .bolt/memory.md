# Project memory

## Product intent & audience

- Grammar learning app for young students with gamified stages across chapters; students pick a difficulty (A1, A2, B1) per chapter.
- Chapter 1: stages ending in a Final Timetable Seal boss. Chapter 2 ("Finding Things"): 8 stages culminating in "The Clutter Magpie" boss battle, then Epilogue → Can-Do Self-Assessment → Chapter 2 Complete screen with printable certificate.
- Per-student progress persisted in localStorage keyed by chapter (`ch1`/`ch2`) × student × difficulty; chapters are independent.

## Brand personality & voice

- Playful, kid-friendly, Muslim-friendly framing: whimsical villains (clockwork magpie with brass satchel), cheeky boss dialogue, cast including Amina (hijab), Bilal, Chen, Sofia, Teacher Farah; plain-language explanations of technical changes.
- Boss battle must feel energetic and playful, never scary.

## Visual design & UX direction

- Two-column stage layouts: main content + side panel (picture/diagram); tall images/questions scroll within their own panel, never the page.
- Boss battle uses Phase 14 illustrations with 3 visual HP states (healthy magpie → rage/whirring gears → dizzy/defeated), 225 HP scale, 15 damage per hit.
- All new screens must fit 1280×720–1920×1080 with zero whole-page scrolling; verify at small and large window sizes.
- Certificate prints via a locally generated printable tab/view (Print button; pop-up blocked shows a friendly message).

## Decisions, constraints & rationale

- Framework: Vite + React (user-specified).
- Raised recorded-recoveries cap per student so Chapter 2 counts aren't lost after a busy Chapter 1.
- Battle screen parameterized per chapter so Chapter 1 wording is unchanged.
- Boss save/validation format shared via progress module across both chapters; mid-battle state persists and resumes safely on reload.
- Boss battles integrate with existing Phase 8 power-ups/achievements without renaming/removing anything; replay and rapid clicks never duplicate rewards.
- Listening failures in boss battles must never cost HP, deal false damage, or lock the battle; Teacher Mode offers printable listening scripts and can unlock Chapter 2 boss without marking stages done.
- Speaking is teacher-rated (Nailed it / Good / Try Again), no microphone; Try Again never locks the item.
- Boss content: 54 tasks (18 per difficulty), all 8 Chapter 2 skills (vocabulary, grammar, reading, science/spatial logic, listening, speaking, phonics r/l, writing) must appear by Item 12; genuine difficulty progression A1→B1.
- Final Satchel Seal: boss HP can't drop below 15 before Item 12 completes, with an age-friendly explanatory badge; items 13–18 are a mixed-skill finale.
- Replaying battle/epilogue is reward-safe; "Try Another Difficulty" preserves completed levels.

## Open questions & assumptions

- Assistant cannot visually verify screens; user should confirm Boss Battle, Epilogue, Can-Do, and Chapter 2 Complete screens fit cleanly at small and large window sizes in preview.
- Phase 16–17 context partially truncated; more phases/fixes may follow.