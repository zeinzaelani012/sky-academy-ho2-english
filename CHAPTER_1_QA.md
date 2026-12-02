# Chapter 1 Content & QA Report

Phase 12 · 2 December 2026 · Sky Academy: My Classes

## Architecture and preservation — Pass

- `src/game/chapter-content/manifest.ts` is the browser-safe local composition root for ordered stages, difficulty banks, scripts, narratives, vocabulary, guide content, assets, boss configuration, teacher rubrics, Can-Do goals and completion/certificate references. Authored data remains in its existing typed modules; screens now consume manifest projections rather than writing alternative banks.
- Normal content IDs follow `ch1-a1-s1-task01`; boss content IDs follow `ch1-a1-boss-task01`. Existing activity keys (`8-9`) and boss IDs (`boss-easy-1`) remain unchanged for saved progress, writing and reward transactions. No destructive content migration is required.
- All eight stages now save checkpoints. Timetable checkpoints preserve positions, locks and checks; speaking checkpoints retain 3/2/0 outcomes. Existing version-2 backups accept these additive fields; older saves remain valid.
- No accounts, backend, external audio, Chapter 2, scoring changes, reward replacement, or mobile layout was introduced. Existing six power-ups, 14 achievements, 225 HP, 15 damage and Item 12 seal are preserved.

## Exact playable inventory — Pass

| Bank | A1 | A2 | B1 |
| --- | ---: | ---: | ---: |
| Supply Beach | 10 | 10 | 10 |
| Word Woods | 10 | 10 | 10 |
| Reading Library | 10 | 10 | 10 |
| Schedule Gardens | 10 | 10 | 10 |
| Listening Lake | 10 | 10 | 10 |
| Speaking Amphitheater | 10 | 10 | 10 |
| Phonics Cliffs | 10 | 10 | 10 |
| Writing Workshop | 10 | 10 | 10 |
| Normal subtotal | 80 | 80 | 80 |
| The Muddle Master | 18 | 18 | 18 |
| Playable total | 98 | 98 | 98 |

**240 normal + 54 boss = 294 tasks.** Timetable positions count once each; supporting stories, guide explanations, scripts, rewards and Can-Do goals are excluded. No missing tasks or duplicate full activities were found, so no replacement banks were invented.

## Content audit — Pass with warnings

Teacher-only local action validates inventory, unique IDs, task assignment/types, prompts, feedback, choices and answers, passages/evidence, scaffolds, teacher rubrics, scripts, unique timetable solutions, distinct difficulty banks, stage ordering, next references, narratives, asset/vocabulary references, installed reward inventory, boss configuration, Item 12 skill coverage and reachability.

- **Pass:** zero failing findings against current content; 294 unique playable content IDs.
- **Warning:** 38 repeated-instruction findings identify the affected IDs. These use different sentences, questions or audio contexts; they are not duplicate full activities.
- **Warning:** one human-review notice acknowledges checks that cannot be certified automatically.
- **Pass:** mutation tests deliberately break IDs, options, assignments, feedback, scripts, rubrics, assets, navigation and boss inventory/coverage; the audit detects those changes.
- **Pass:** all six timetable paths have exactly one full solution. All eight skills appear in each boss bank by Item 12. Listening scripts match their task and difficulty.
- **Pass:** A1/A2/B1 banks differ in student-facing content and scaffolds. Both existing open compositions and all speaking tasks retain teacher assessment rather than automatic grammar/speech grading.

## Live full-journey testing — Pass

Fresh isolated browser contexts completed **six journeys**: A1, A2 and B1 at **1280×720 and 1920×1080**, from difficulty selection and prologue through the ordinary eight-island unlock sequence, boss, four-panel epilogue, five Can-Do ratings, Chapter Complete, certificate, reload and JSON export.

- Every normal task was answered through its normal controls, including reading evidence, both timetable paths, all phonics modes and genuine original open writing submissions.
- All 18 boss items were opened and exercised per difficulty/viewport. Three early counters were deliberately missed twice to reach Items 16–18 before victory, rather than allowing victory at Item 15. Later answers were submitted normally; speaking used teacher rubric buttons.
- A1 live checks included a wrong first answer then retry, reload during Supply Beach, saved results after Word Woods, reload after a complete timetable path and reload during the boss. Stage resume preserved valid checkpoints and boss HP.
- Live screenshots and page geometry checks covered each island opening/play and result, boss full/rage/seal/victory, epilogue, complete screen and certificate. No whole-page scrolling or out-of-viewport visible enabled primary buttons was detected. No page runtime errors occurred.
- The content audit is absent outside Teacher Mode. PIN entry opens it; repeated audits do not change the saved classroom. The fixed dialog fits at both desktop sizes and only its result list scrolls. Opening it clears the transient teacher toast so it does not cover the title.

## Save, backups and isolation — Pass

- Real exports from the fresh A1 journey were imported through **Replace**, then **Merge**. Completion and reflection read back through the UI; Merge did not duplicate reflection history.
- An unsupported version-99 backup was rejected with a safe explanation, no restore action and unchanged saved state.
- Switching difficulty displayed an empty independent reflection; adding a second student displayed zero stars and no reflection while the earlier completed record remained intact.
- Automated tests cover version-2 checkpoint roundtrip for all eight stages, malformed timetable checkpoint rejection, older saves, per-difficulty complete journeys, best-result preservation and replay inventory/achievement idempotence.
- Existing regression tests retain PIN, profile resets, rewards, writing drafts/reviews, backup conflicts and append-only reflection rules.

## Boss and reward mechanics — Pass

The existing mechanics suite passed again: 18 tasks per difficulty, all eight skills by Item 12, HP/damage/seal rules, attempts, rage, regroup/retry, reload compatibility, power-up effects and isolation. Full live journeys additionally exercised two misses, no-damage advances, successful counters, rage, low health and victory; reload preserved HP. Reward regression tests cover idempotent earning, recovery, spending and teacher actions. Every individual power-up was not manually re-exercised in this phase; its automated coverage and previous phase verification are retained.

## Audio and assets — Pass / Not Tested

- **Pass:** audio manager/listening regressions cover rapid Replay throttling, cancellation, voice failure, mute, ducking, one scheduler, and no learning-state mutation.
- **Pass:** live transition checks reran with controlled speech: task change, leaving mid-script, hidden-page silence, predictable resume, unchanged boss HP and native Chromium fallback with zero English voices.
- **Pass:** illustration references and alt text are audited; existing image-failure tests pass. Full journeys rendered their referenced stage/story art.
- **Not Tested:** audible speech, music comfort and actual printer output on the classroom device; Safari/Firefox and platform-specific voice engines; exhaustive new network-failure injection for every illustration.
- **Not Tested:** a complete keyboard-only journey and an independent human pedagogical review of every reasonable answer variant, illustration/modesty detail and age-level choice. Existing focus/labels/dialog controls are preserved, not claimed independently certified.

## Fixes completed

1. Added centralized manifest, compatible content IDs and detailed teacher-only audit.
2. Extended earlier-stage checkpoint persistence without erasing existing profiles, rewards, writing or audio settings.
3. Fixed the final speaking checkpoint being overwritten with nine outcomes during pause; added a concrete ten-outcome/30-point regression test.
4. Corrected misleading wording that said **washes ends with sh**: sh is inside the word before its final /iz/ sound. Correct answer, boss damage and scoring are unchanged.
5. Removed accidentally named answers from the permanent-writing vocabulary prompt and the shop spelling prompt, retaining their existing intended solutions.
6. Removed nonfunctional Chapter 2 coming-later labels; no future chapter button was added.
7. Prevented the transient teacher toast from covering the audit dialog title.

## Verification summary

**199 automated tests pass** (including 15 new Phase 12 tests); the preview reports build OK. Six live full journeys and real restore/isolation checks pass. The content audit reports zero fails and 39 explicit warnings. This is **not an unconditional release-readiness certification**: audible classroom sound, physical printing, other browser engines, keyboard-only journey and independent complete content review remain Not Tested.
