# Project memory

## Product intent & audience

- Grammar learning app ("Sky Academy") for young students, gamified chapters with per-chapter difficulty (A1, A2, B1). Muslim-friendly, classroom-projected use.
- Chapter 1 "My Classes": subjects, supplies, schedules, `have/has`, `Do/Does`, `sh/s`; 8 stages + "Muddle Master" boss (Final Timetable Seal), Epilogue → Can-Do → printable certificate.
- Chapter 2 "Finding Things": washroom & courtyard vocabulary, `in/on/under`, `Where is/are`, short answers, Ant Colonies science, `/r/` vs `/l/` phonics; 8 stages + "Clutter Magpie" boss (Final Satchel Seal), Epilogue → Can-Do → certificate.
- Chapter Selector Hub lets Chapter 2 start without Chapter 1. Content totals: 240 normal + 54 boss tasks per chapter = 294 each, 588 total.
- Per-student progress in localStorage keyed by chapter (`ch1`/`ch2`) × student × difficulty; chapters independent.

## Brand personality & voice

- Playful, kid-friendly, Muslim-friendly: whimsical villains (clockwork magpie with brass satchel), cast incl. Amina (hijab), Bilal, Chen, Sofia, Teacher Farah; Teacher Mariam is the addressee of the Guest Cottage letters (intentional). Boss battles energetic, never scary.
- Modesty rules: tidy washroom scenes; Guest Cottage letters mention garden plants and academy cat (no dogs); Friday schedule clues and halal refreshments natural; no tasks grade religious practice, belief, clothing, or identity.

## Visual design & UX direction

- Two-column stage layouts (content + side panel); tall content scrolls in its own panel, never the page. All screens must fit 1280×720–1920×1080 with zero whole-page scrolling.
- Boss battles: Phase 14 illustrations, 3 visual HP states, 225 HP / 15 damage, rage transition mid-battle.
- Synthesized Web Audio themes per screen crossfade on navigation; no stacked oscillators or overlapping TTS. Fullscreen API entry/exit smooth; reduced-motion respected.
- Certificates and Teacher Guide print via local, self-contained printable views (Print/Close buttons; friendly message if pop-up blocked). No external requests; printable pages contain no student data.

## Decisions, constraints & rationale

- Framework: Vite + React (user-specified).
- Boss battles parameterized per chapter (Chapter 1 wording unchanged); shared save/validation format via progress module; mid-battle state resumes safely.
- Boss content: 18 items/difficulty, all 8 chapter skills by Item 12; Chapter 1 Final Timetable Seal: HP floor of 15 until Item 12 done, with age-friendly badge. Power-ups/achievements (Phase 8) unchanged; replay and rapid clicks never duplicate rewards.
- Listening failures never cost HP/damage/lock battles; teacher-script fallback for TTS. Speaking is teacher-rated (Nailed it / Good / Try Again), no microphone; Try Again never locks items.
- Content Audit validates both chapters: exact counts, unique task IDs (`ch1-`/`ch2-`), difficulty differentiation, listening scripts, teacher-rated speaking, boss rules, no placeholders. 588 tasks, automated checks passing.
- Backups: multi-chapter JSON export; older Chapter 1-only backups import cleanly with empty Chapter 2 slots; Merge vs Replace; invalid files rejected with plain-English message.
- Teacher Dashboard ("Class Overview"): All Chapters / Ch1 / Ch2 + A1/A2/B1 filters; per student per chapter shows stages/8, boss status, Can-Do stars, Stage 8 open-writing review; unlock toggles labeled "Ch 1"/"Ch 2"; reset warning covers both chapters.
- Teacher Guide (in-app panel + printable page) covers both chapters: quick start with chapter picking, routes through each chapter and both bosses/seals, Chapter 2 teaching notes (r/l tongue cues, Thing | Where? charts, Echo Courtyard & boss scripts), updated saved-data advice and 588-task audit. Nine sections; section menu fits all.
- Phase 19 polish fixes: narration stops on chapter/Chapter 2 stage switches; Help window subtitle reflects current chapter (was stuck on "Chapter 1"); corrected guide inaccuracies (Stage 4 ant sentence-building, r/l tongue cue wording).
- Release notes ("Sky Academy Chapters 1 & 2 Release Notes") record QA matrix honestly (Pass/Fail/Not Tested), fixes, and status. Build passes with no problems.

## Open questions & assumptions

- Phase 19 complete; status: "Chapters 1 & 2 Release Candidate".
- User must verify in preview before classroom use: layout at 1280×720/1920×1080, fullscreen, live speech and music, real printing, illustration modesty review — "Not Tested" items must not be trusted as Pass.
- Remaining audit warnings: repeated instruction text in Chapter 1; reminder for human content review.
- More phases/fixes may follow after Phase 19.