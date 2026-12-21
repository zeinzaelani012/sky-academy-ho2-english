# Sky Academy Chapters 1 & 2 Release Notes

## Release status

**Chapters 1 & 2 Release Candidate.** No critical blockers remain in the code, content audit or automated tests.

Before classroom use, a teacher must still do these manual browser checks (all Not Tested): layout at 1280×720 and 1920×1080, fullscreen, live audio and browser voices, physical printing, and a visual review of the illustrations.

## Confirmed content totals

| Chapter | Normal stages | Boss | Subtotal |
| --- | --- | --- | --- |
| Chapter 1 · My Classes | 8 × 10 × 3 = 240 | Muddle Master 18 × 3 = 54 | 294 |
| Chapter 2 · Finding Things | 8 × 10 × 3 = 240 | Clutter Magpie 18 × 3 = 54 | 294 |
| **Grand total** | | | **588** |

## Final Content Audit results

- Chapter 1: 294 tasks, 0 fails. There are some "Repeated instruction" warnings, and these are disclosed.
- Chapter 2: 294 tasks, 0 fails. There is one "Human review" warning.
- Cross-chapter checks pass: 588 unique task IDs with the correct `ch1-` and `ch2-` prefixes, and a grand total of 588.
- Overall status is **Warning**, not Fail. No counts were inflated.

## QA matrix

| # | Check | Result |
| --- | --- | --- |
| 1 | Chapter 1 regression (map, menu, stages, boss, epilogue, Can-Do, certificate) | Pass (automated tests). Visual check: Not Tested |
| 2 | Chapter 1 saves survive alongside Chapter 2 | Pass (automated) |
| 3 | Hub launches Chapter 2 without Chapter 1 | Pass (automated) |
| 4 | Representative Chapter 2 tasks, stages 1–8, A1/A2/B1 | Pass (automated). Manual play: Not Tested |
| 5 | Clutter Magpie: 225 HP, 15 damage, rage, Final Satchel Seal, Item 12 skill coverage, victory, retry, epilogue, Can-Do, certificate | Pass (automated and audit). Printing: Not Tested |
| 6 | Content Audit totals 294 + 294 = 588, no critical errors | Pass |
| 7 | No leaks between students, chapters or difficulties | Pass (automated) |
| 8 | Export, Merge, Replace, legacy Chapter 1 import, invalid-file rejection | Pass (automated) |
| 9 | Rapid Replay speech overlap, script tab printing, audio failure safety | Not Tested (needs a live browser) |
| 10 | Desktop check at 1280×720 and 1920×1080, console errors | Not Tested |
| 11 | Teacher Guide and printable tab cover both chapters (routes, bosses, seals, r/l word cues, Thing \| Where? charts, welcome note, Echo Courtyard scripts, multi-chapter backups, 588-task audit) | Pass (automated). Physical printing: Not Tested |
| 12 | Printable guide is self-contained: Print and Close buttons, no saved data, no outside requests, escaped text | Pass (automated) |
| 13 | Modesty and inclusion text review (no dogs at the academy, tidy washroom scenes, hijab and prayer-break details as ordinary context) | Pass (code and content review only). Visual check of the illustrations: Not Tested |
| 14 | Switching chapter or Chapter 2 stage stops narration; music crossfades between scenes | Pass (code review). Live listening: Not Tested |
| 15 | No leftover debug output, alerts, TODOs or "Coming soon" screens | Pass (code scan) |

Automated suite: 30 files and 297 tests pass. Typecheck and production build pass.

## Phase 19 fixes

- Content Audit now covers both chapters separately and combined, with a grand total, chapter and result filters, and the IDs of every issue.
- Removed the leftover "Coming in next build phase" modal and its unused code.
- Backups:
  - Older Chapter 1-only backups import cleanly with empty Chapter 2 slots, and the import preview shows a notice when this happens.
  - The import preview shows Chapter 1 and Chapter 2 progress separately.
  - Damaged files are rejected in plain English and nothing is changed.
- New Teacher Mode **Class Overview**:
  - Filters: All Chapters, Chapter 1, Chapter 2, plus A1, A2 and B1.
  - For each student and chapter: stages out of 8, stars, boss status and Can-Do stars.
  - Submitted Stage 8 writing from both chapters, with full text available.
- Dashboard unlock buttons are now labelled per chapter (Ch 1 and Ch 2). Before this fix, a button could show Chapter 1's lock state while toggling Chapter 2.
- The "Reset student" warning now says correctly that both chapters are reset.
- Rewrote the Teacher Guide and its printable tab for both chapters:
  - A five-step quick start that includes choosing a chapter.
  - A route for each chapter, plus Chapter 2 teaching notes: r/l whole-word voices with tongue cues, Thing | Where? charts, the Guest Cottage welcome note, Echo Courtyard and boss scripts, teacher-rated speaking, and the Ant Observatory.
  - Updated Saved Data (multi-chapter backups, legacy import, Merge versus Replace) and the 588-task audit.
- The guide's section menu now fits all nine sections without scrolling.
- Switching chapters or Chapter 2 stages now stops any narration that is still playing.
- The Help window now names the active chapter instead of always saying Chapter 1.

## Known limitations

- Speech uses the browser's built-in voices. Voice availability and quality vary by browser and device.
- Progress is stored only in this browser (localStorage). Clearing browser data erases it, so export JSON backups regularly.
- The Teacher PIN is a local convenience lock, not a security feature.

## Teacher quick start

1. Open **Manage students** and select or add the student or team.
2. Choose a difficulty: Easy A1, Core A2 or Challenging B1.
3. Press **Continue Adventure** and pick Chapter 1 or Chapter 2. Chapter 2 does not require Chapter 1.
4. Check the sound and voice in Audio Settings, then switch to fullscreen.
5. At the end of each lesson, use **Export JSON** to save a classroom backup.
