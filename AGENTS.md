<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Keep chapter lesson content in typed browser-safe data modules separate from the UI engine, so later chapters can reuse the classroom flow.
- Implement classroom screens as equivalent views within the index route, so the fixed game stage and teacher controls persist through transitions.
- Persist validated game settings and progress only through browser localStorage after hydration; this app is deliberately local-only.
- Store the versioned classroom state as profiles with independent progress per difficulty; project only the active record into the reusable game engine so switching never mixes scores or rewards.
- Validate JSON backups before preview or mutation, and migrate legacy single-team saves only into their original difficulty so existing progress remains intact.
- Keep Teacher Mode session-only and persist reversible unlock flags per profile/difficulty; FNV-1a PIN hashes are a local convenience mechanism, not authentication.
- Record attempts on activity entry and best score/time on completion, preserving replay rewards and separating teacher grants from earned power-ups.
- Scale a 1440×810 stage from viewport dimensions and fullscreen-change events, so every desktop view retains stable control geometry without page scrolling.

- Keep narrative art, vocabulary, and guide content in browser-safe typed catalogues and use a shared image wrapper with alt text and load-failure icons, so every classroom view stays accessible and assets are reusable.
- Only `audio-manager.ts` owns Web Speech/Web Audio, gesture initialization, voice loading, ducking, effect throttling and lifecycle cleanup; hooks delegate so sounds never overlap or affect scoring.
- Validate audio preferences globally through `audio-settings.ts`, separate from profile progress, so settings and older backups preserve all learning records.
- Chapter screens consume `chapter-content/manifest.ts`, composing authored banks once with stable content IDs and unchanged save keys; `StageEngine` runs all eight mechanics.
- Stage scoring (1 / 0.5 / 0 per task, stars at 70% and 90%) lives in pure helpers in `state.ts` so it is unit-tested and best results only ever increase.
- New stage mechanics plug into `StageEngine` by `mechanic`; batch-checked mechanics (Timetable Trails) own their play state in a sub-component and hand ordered outcomes back, so results/scoring stay shared.
- Typed answers are graded only against `answer` + explicit `accepted` variants via `normalizeAnswer` (no fuzzy/AI grading); timetable rules are encoded as data so tests prove each path has one solution.
- Sound Sonar uses cancellable system speech and synchronously opens escaped, self-contained script tabs with a modal fallback; no profile data enters printable documents.
- Role-play Spotlight accepts teacher rubric ratings only (3/2/0) and saves their total out of 30 through shared stage completion; no microphone, recognition, or automated speech grading is used.
- Phonics Cliffs owns task-level sound, spelling, sorting, and dictation interactions; audio starts only on button presses through the shared cancellable speech hook.
- Writing Workshop stores per-profile/difficulty sessions, drafts, original submissions, and teacher reviews; explicit draft writes are authoritative and stale session merges keep the newest `savedAt` copy.
- Open writing uses advisory surface-feature checks only, never AI or right/wrong grammar grading; Stage 8 records learning completion independently of boss victory and chapter reflection.
- Centralize all six power-ups and 14 achievements in `rewards.ts`; idempotent transactions and per-profile/difficulty state govern earning, spending, teacher actions, and backup merging.
- Muddle Observatory tasks live in `boss-tasks.ts`; pure rules in `boss-progress.ts` own 225 HP, 15-damage counters, two attempts, the Item 12 seal, isolated resumable sessions, and compatible power-up effects, while `boss-battle.tsx` owns presentation and cancellable speech.

- Chapter completion rules and validated data live in `chapter.ts`; normal epilogue/reflection screens persist per-profile/difficulty while teacher demonstrations use session-only copies, preventing previews from awarding completion.
- Reflection submissions are append-only, reset timestamps invalidate only current completion, and backup Merge unifies submission IDs and keeps newest drafts; this preserves prior responses without changing learning scores.
- Completion certificates render in a separate print-only body portal with escaped React text and only certificate fields; this excludes classroom controls and private records from printing.
- Save all normal-stage checkpoints through the existing versioned profile format, including timetable-owned state; this permits safe resume without mixing students or difficulty scores.
- Keep content auditing pure and Teacher Mode gated; diagnostics must never grade, spend rewards, or mutate progress.
- Keep Teacher Guide data static and teacher-gated; escaped local tabs and guide-only print portals exclude profile data.
