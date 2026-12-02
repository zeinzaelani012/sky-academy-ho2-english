# Chapter 1 Release Notes

**Sky Academy: My Classes — Chapter 1**  
Phase 13 · RC1 · 2 December 2026  
**Status: Chapter 1 Release Candidate — no unresolved confirmed critical blockers.**

**Final verification:** 204 automated tests in 21 files passed; the preview reports build OK. Six fresh full journeys (A1/A2/B1 at 1280×720 and 1920×1080) passed, including all eight islands, all 18 boss items, epilogue, reflection, certificate, reload and JSON export. Device-specific and human-review checks remain Not Tested below.

## Final polish

- Added a practical English Teacher Guide with seven sections and a five-step quick start. Open it from Teacher Mode or Help → Teacher Guide → PIN. Keyboard-accessible section tabs keep long guidance in an intentional reading panel.
- Print Teacher Guide opens an escaped, self-contained local tab. Its Print action hides navigation. If the browser blocks new tabs, a guide-only body portal prints from the classroom window instead; no profile, saved writing, score, or PIN hash enters the guide.
- Made focus outlines stronger, aligned teacher actions, reserved close-button/title space, and bounded long dialogs. All teacher dashboard actions now fit without panel scrolling, even at the effective 125% zoom viewport tested. Existing colours, art, characters, status symbols, and reduced-motion support remain.
- Added a visible next destination to chapter progress. Fullscreen entry/exit retains one fixed-width icon to avoid top-bar layout shifts. Fullscreen denial remains a non-destructive optional-display warning.
- Removed unreachable temporary one-question story/activity/result screens and their unused question banks, not the 294 authored tasks. Preserved all island metadata, stories, stage engine, scoring, boss rules, save keys, six power-ups and 14 achievements.
- Prevented repeated reflection submission and original-writing submission. Added regression coverage without changing append-only revision rules.
- Exposed unreadable-save errors persistently and prevented exporting the empty recovery classroom as if it were the original save. The unreadable original remains untouched until a deliberate valid restore; no automatic erase or recovery migration occurs.

## Content totals and blocker review

| Content | A1 | A2 | B1 | Total |
| --- | ---: | ---: | ---: | ---: |
| Eight islands, ten tasks each | 80 | 80 | 80 | 240 |
| Muddle Observatory | 18 | 18 | 18 | 54 |
| Playable tasks | 98 | 98 | 98 | **294** |

The Phase 12 report was reviewed before changes. Its zero-failure content audit, complete banks, unique IDs, reachable progression, listening scripts, isolated saves, and boss rules were rechecked rather than bypassed. No confirmed critical content/data blocker was identified. Current audit: **zero Fail findings; 39 disclosed Warning findings** (38 repeated instructions with different contexts and one human-review reminder). Warnings are not hidden or called independently reviewed.

All 37 unique catalogue image URLs were fetched successfully from the current preview. A deliberately failed optional illustration produced a labelled fallback with working navigation. This does not make a missing essential picture pedagogically answerable: pause that item and restore the image rather than score guesses.

## Final release test matrix

Evidence distinguishes actual live interaction, automated rules, controlled browser capabilities, and physical-device checks. Pass never implies universal browser support.

| # | Check | Result | Evidence / boundary |
| ---: | --- | --- | --- |
| 1 | Empty-storage first launch | Pass | Fresh isolated Chromium contexts; Class Team, dashboard and local settings |
| 2 | Default Teacher PIN | Pass | 2580 opens controls; guide/answer tools remain teacher-gated |
| 3 | Create/select profile and choose all levels | Pass | Live new-profile isolation and three difficulty journeys; changed PIN rejects old PIN |
| 4 | Prologue and map | Pass | Fresh-start journey and missing-illustration navigation |
| 5 | Every supported task type | Pass | Full eight-island journeys; authored banks/audit and mechanics regressions |
| 6 | Correct/incorrect/retry/feedback/navigation | Pass | A1 deliberate wrong answer and retry, ordinary finish controls; regression tests |
| 7 | All stage/difficulty totals | Pass | Live teacher audit, 240 normal + 54 boss, zero fails |
| 8 | A1/A2/B1 progress separation | Pass | Live difficulty change and validated backup readback; isolation regressions |
| 9 | No duplicate one-time replay rewards | Pass | Actual ten-task Supply Beach replay preserves inventory, achievements, transactions; best outcomes may improve |
| 10 | 18 boss tasks per level | Pass | Manifest/audit tests and full live boss item coverage |
| 11 | Eight skills by Item 12 | Pass | Explicit content-audit and boss-task regressions |
| 12 | 225 HP, 15 damage, rage, seal, victory/retry | Pass | Live misses, full/rage/seal/victory; pure rules include regroup/retry and idempotent counters |
| 13 | Valid epilogue/reflection/completion/certificate route | Pass | Ordinary progression through eight islands and boss, not teacher-granted completion |
| 14 | Reload after completion | Pass | Completion reads back through UI, certificate and real JSON export |
| 15 | Voice picker/preview/mute/volume/rate/Stop/rapid Replay | Pass | Live controlled US/GB/AU voice callbacks, settings reload, one manager; **not audible device certification** |
| 16 | Narration cancellation across screens | Pass | Controlled live task/screen/hidden-tab transitions; unchanged HP and progress |
| 17 | Listening-script fallback and printing | Pass | Local script tab, Print dispatch, complete listening stage with zero voices; physical output not tested |
| 18 | Browser/OS voice dependency documented | Pass | In-app guide, audio settings, these notes; native headless Chromium has zero English voices |
| 19 | Normal-stage/boss reload | Pass | A1 task/checkpoint, timetable locks, boss HP readback; checkpoint regression tests |
| 20 | JSON export/Merge/Replace/invalid file | Pass | Real exported-file restore, duplicate-history protection, invalid version rejection without mutation |
| 21 | Teacher unlocks without genuine results | Pass | Live comparison of scores/stages/rewards before and after unlock; teacher preview regressions |
| 22 | Audit has no unexplained errors | Pass | Zero Fail findings; 39 warnings categorized and retained |
| 23 | Main journey at both desktop sizes | Pass | Final six fresh full journeys completed at 1280×720 and 1920×1080, all three levels; no runtime errors or whole-page scrolling |
| 24 | Fullscreen entry/exit/denial | Pass | Actual user-click API entry/exit; deliberately rejected request leaves normal shell and saved records intact |
| 25 | Reachable controls/no whole-page scroll | Pass | 1280×720, 1920×1080; all teacher actions visible; intentional guide/audit/audio internal scrolling |
| 26 | Keyboard focus and non-colour cues | Pass | Keyboard Enter/Tab/Escape, modal focus containment, visible 3px focus outline, selected border plus labels/icons; not a full keyboard-only journey |

### Additional explicit Not Tested checks

| Check | Result | Classroom response |
| --- | --- | --- |
| Real projector legibility and audible speech/music comfort | Not Tested | Check from the back of the room; preview voices and adjust independent volumes before teaching |
| Physical printer output | Not Tested | Local print document and print-mode visibility were checked; preview a print/PDF on the actual device |
| Safari, Firefox, branded Chrome/Edge installations, other OS voice engines | Not Tested | Current Chromium is the tested engine; run a local smoke test before adopting another environment |
| OS/browser-menu zoom itself | Not Tested | Effective CSS viewports for 80/100/110/125% at a 1280×720 display were checked; Reset zoom to 100% if the desktop notice appears |
| Complete keyboard-only journey | Not Tested | Core focus, tabs, modal close/trap and activation checked; teacher can use pointer for game mechanics |
| Independent pedagogical review of all accepted answers, age fit, modesty and sound modelling | Not Tested | Teacher reviews lesson suitability; reasonable unlisted answers and isolated phonemes require teacher judgement |
| Every asset under every network failure | Not Tested | Catalogue URLs passed and injected story failure passed; pause essential-picture tasks if art is missing |
| Fully offline operation | Not Tested / not implemented | Images/fonts may need connectivity; local saves are not an offline-service guarantee |

## Supported environment actually tested

Headless Chromium on the current Linux sandbox; 1280×720 and 1920×1080 CSS viewports, reduced-motion setting, and effective classroom zoom dimensions 1600×900, 1164×655 and 1024×576. No mobile version was added. The fixed desktop notice remains below the supported desktop threshold. Fullscreen is optional.

## Known limitations and workarounds

- Browser voices vary by OS/browser and can be absent. Native headless Chromium reported zero English voices. Controlled speech callback tests do not certify pronunciation or audible output. Read/print teacher listening scripts without penalizing a technical failure; model isolated phonemes yourself.
- All classroom records live in this browser's localStorage. Clearing storage/private browsing/device changes can lose access. Export JSON before and after class and before imports/resets. Merge combines validated records; Replace deliberately replaces all browser records after confirmation. Keep names and student writing in backups private.
- If a saved classroom is unreadable, it is preserved, a persistent import warning appears, and writing/exporting the empty recovery classroom is not silently substituted for the original. Restore a known valid JSON backup; do not clear storage as an error-recovery shortcut.
- This is a teacher-led tool, not standardized examination or secure authentication. No microphone assessment, recording, student login, backend, mobile version, analytics, paid services, advertisements, external audio files, or Chapter 2 was added.
- Classroom-device audio, printing, other browser engines and human review remain explicit checks, not critical confirmed application defects. No unconditional release-readiness or universal/offline-support claim is made.

## Five-step teacher quick start

1. Select or create a student using a first name or class nickname.
2. Choose Easy A1, Core A2, or Challenging B1.
3. Test classroom audio and an English voice; optionally enter fullscreen.
4. Begin at the prologue/map and teach through the eight stages.
5. Finish the boss and epilogue, submit Can-Do reflection, print the certificate, then export a JSON backup.
