import { chapterOne } from './chapter-content/manifest';
import { escapeScriptText } from './listening-script';

export interface GuideSection { id: string; title: string; paragraphs: string[]; items: string[] }
export const teacherQuickStart = [
  'Select or create a student profile using a first name or class nickname.',
  'Choose Easy A1, Core A2, or Challenging B1; progress is separate at each level.',
  'Test Audio Settings and an available English voice; optionally enter fullscreen.',
  'Begin at the prologue/map and teach through the eight islands in order.',
  'Complete the boss, epilogue, Can-Do reflection, and certificate; export a JSON backup.',
];
export const teacherGuide: GuideSection[] = [
  { id: 'purpose', title: 'Purpose', paragraphs: [
    'Sky Academy: My Classes — Chapter 1 is a teacher-led English adventure for ages 7–15. Help Amina, Leo, Mei, and Yusuf restore the academy timetable through school supplies, class subjects, schedules, and teamwork.',
    'Project the desktop screen and invite students to discuss, listen, speak, and write while the teacher controls the game. There are no student accounts or logins; profiles are local learning records, not accounts.',
  ], items: [
    'Easy A1: shorter language and more scaffolding. Core A2: connected school-day language. Challenging B1: fuller explanations and more complex contexts. Choose the level that fits your class, not a student’s age alone.',
    'Learning goals: identify supplies, use have/has and questions, find reading evidence, solve timetable clues, understand announcements, role-play, notice sounds/spelling, and write a class-book page.',
    'All backgrounds are welcome. Quiet-room, prayer-break, Friday, and halal picnic details are ordinary story context, never assessment of identity, clothing, belief, or religious practice.',
  ] },
  { id: 'before', title: 'Before class', paragraphs: [
    'Use a current desktop Chrome or Edge browser and a 1280×720 to 1920×1080 classroom display. Chromium was tested; other browser engines require a local check. Check readability from the back of the room and start at 100% browser zoom.',
    'The top bar shows the active profile, difficulty, chapter stars, and audio state. The dashboard shows chapter progress; Continue Adventure chooses a valid next or resumable destination.',
  ], items: [
    'Open Manage students to create/select a first name or class nickname. The initial profile is Class Team. Leave an active task through its confirmation before switching students or difficulty.',
    'Choose A1, A2, or B1 on the dashboard. Students and difficulty levels have independent scores, drafts, rewards, and reflections.',
    'Use the fullscreen icon after a click. Use Exit fullscreen or Escape to return. Fullscreen is optional; if denied, use the normal desktop tab.',
    'Open Audio Settings. Enable classroom audio with a click if requested, select an English voice, preview it, and set speech/music/effects volumes. Test projector speakers; voices belong to the browser/operating system.',
    'Teacher Mode is session-only. Its initial PIN is 2580 unless changed; Settings → Change PIN accepts 4–6 digits. Enter it away from student view. This is a convenience lock, not account security. PIN recovery does not erase learning records.',
    'Saves belong to this browser/device. Export a JSON backup before class, before importing/resetting, and at the end of class. Keep backups somewhere safe.',
  ] },
  { id: 'route', title: 'Chapter route', paragraphs: [
    'Begin with the prologue and academy map. Complete each island to open the next. Every island has ten tasks at each level; there are 240 normal tasks plus 54 boss tasks across the three levels, 294 in total.',
  ], items: [
    ...chapterOne.stages.map(stage => `${stage.order}. ${stage.metadata.place} — ${stage.metadata.title}: ${[
      'identify and pack school supplies', 'build sentences and questions', 'read letters and select evidence', 'solve two five-position timetable paths', 'listen to announcements and choose a response', 'perform teacher-rated role-plays', 'practise sounds, spelling, sorting, and dictation', 'write eight structured answers and two original compositions',
    ][stage.order - 1] ?? stage.metadata.title}.`),
    'Muddle Observatory: 18 authored items per level, all eight skills by Item 12. Start at 225 HP; a successful counter removes 15 HP. There are two attempts per item, gentle rage feedback, and an Item 12 Final Timetable Seal. Supports never directly add damage. If regrouping is needed, retry without losing earlier island results.',
    'Victory opens the four-panel epilogue. Then complete five Can-Do self-ratings, review and submit them, view Chapter Complete, and print the certificate. Stage 8 alone does not award boss victory or chapter completion.',
  ] },
  { id: 'assessment', title: 'Assessment', paragraphs: [
    'Invite discussion before checking. Feedback names success or invites another try with text and symbols, not colour alone. Ordinary tasks earn 1 point first time, 0.5 after a retry, or 0 after revealing the answer. Stars use 70% and 90% thresholds; best results only increase.',
  ], items: [
    'Speaking is teacher-rated: Nailed it = 3, Good = 2, Try Again = 0. Assess clarity, target language, and completeness using the rubric. Ten speaking activities total 30 points. No microphone, recording, speech recognition, or automatic speaking assessment is used.',
    'Structured writing checks only the authored answer and explicit accepted variants. For a reasonable unlisted answer, discuss with the teacher rather than repeating guesses indefinitely.',
    'Open writing: students provide their own ideas. Surface checks are advisory, not AI or right/wrong grammar grading. Teachers review task completion, grammar use, organization, and capitalization/punctuation. Original submissions are retained separately from revised drafts.',
    'Can-Do stars describe student confidence: 1 = I need more practice, 2 = I can do this with some help, 3 = I can do this confidently. This is reflection, not a standardized exam. Revisions retain previous submissions.',
    'Never count a browser voice or display failure as a learning mistake. Read a listening script aloud before inviting the class’s answer, with repeats as needed.',
  ] },
  { id: 'support', title: 'Classroom support', paragraphs: [
    'Inventory shows six free supports with current charges, compatibility, and earning help. Confirm use only when appropriate; cancelling does not spend a charge. Teacher grants are labelled separately from learner earnings. The 14 installed achievements are final.',
  ], items: [
    ...chapterOne.rewards.powerUps.map(power => `${power.name}: ${power.use} Earn: ${power.earning}`),
    'Achievements: ' + chapterOne.rewards.achievements.map(item => item.name).join(', ') + '.',
    'Teacher Mode can reversibly unlock islands/boss for the selected profile and difficulty without inventing answers, scores, or completion. Restore locks to return to ordinary progression. Preview Epilogue and Demonstrate Can-Do do not award completion.',
    'Replay improves practice and best results; one-time rewards and achievements are not duplicated. Recovery rewards require distinct activities, not repeating the same mistake.',
    'Mute/unmute from the top bar. Audio Settings offers English voices, speech rate, independent volumes, and Stop Audio. Changing screens cancels narration. Hidden tabs stop sound; click again to re-enable when returning.',
    'If speech fails, use the teacher script action in listening activities/boss items. It opens a local script tab with Print Script; if blocked, use the script dialog. Read it aloud without penalizing students for technical failure. Browser whole-word voices may not model an isolated phoneme accurately; the teacher should model that sound.',
  ] },
  { id: 'saves', title: 'Saved data', paragraphs: [
    'Export JSON on the dashboard or Export Progress at Chapter Complete. Backups include all profiles and difficulty records, drafts/reflections, rewards, settings, and hashed teacher configuration. They may contain names and student writing: store them privately.',
  ], items: [
    'Import JSON validates the file before showing restore options. Merge combines profiles and compatible progress, preserves best results and reflection history, and avoids duplicate one-time rewards. Review the preview before confirming.',
    'Replace all data replaces this browser’s classroom with the backup and requires confirmation. Export the current classroom first; Replace is not an undoable shortcut.',
    'An invalid or unsupported backup is rejected without applying it. Keep the original, choose a known valid export, and do not reset student data to fix a file error.',
    'Clearing site storage, private browsing, a different browser, or changing devices may remove or hide local records. There is no cloud sync. Transfer a JSON backup deliberately to the new browser/device.',
    'If saving is blocked or storage is full, keep the tab open and export JSON immediately. Do not clear storage before securing the export. Audio preferences are independent of learning progress.',
  ] },
  { id: 'troubleshooting', title: 'Troubleshooting', paragraphs: [
    'Pause teaching for a technical issue rather than making students retry an otherwise correct response. This release is not certified fully offline and does not promise universal browser or voice support.',
  ], items: [
    'No sound/autoplay blocked: click Enable classroom audio, check master/narration switches, speech volume, device speakers, and tab mute. Preview Voice, then Stop Audio. If still unavailable, read aloud.',
    'No English voices: wait for the voice list; check your device’s installed speech voices. Teacher script reading remains available without a voice. Do not repeatedly score a failed audio attempt.',
    'Illustration fails: a labelled image/book fallback appears. Describe the scene verbally; if a picture is essential to the current question, pause that item and check the connection/reload after saving. Do not guess from a missing image.',
    'Fullscreen unavailable: open the app in its own desktop tab and continue without fullscreen. If browser zoom hides the desktop stage, return to 100% with the browser’s Reset zoom command.',
    'Wrong student/difficulty: leave the task using the established confirmation, check the top bar, then select the correct profile/level. Do not merge or reset records just to switch.',
    'Teacher Mode → Content Audit → Run Content Audit checks all 294 tasks and references without touching progress. Inspect Fail and Warning findings; repeated instruction warnings are disclosed, not hidden. Audio Settings → Browser audio diagnostics is teacher-only.',
    'Teacher support is needed for unlisted reasonable typed answers, open-writing judgement, isolated phoneme modelling, missing essential pictures, unavailable voices, and a content-audit failure. Preserve a backup and do not repeatedly penalize students.',
  ] },
];

/** Static teaching material only: no profile, PIN hash, answer key, or save record is accepted. */
export function teacherGuideDocument(sections: readonly GuideSection[] = teacherGuide): string {
  const esc = escapeScriptText;
  const sectionHTML = sections.map(section => `<section><h2>${esc(section.title)}</h2>${section.paragraphs.map(p => `<p>${esc(p)}</p>`).join('')}<ul>${section.items.map(item => `<li>${esc(item)}</li>`).join('')}</ul></section>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer"><title>Teacher Guide · Sky Academy: My Classes — Chapter 1</title><style>:root{--paper:white;--ink:#172d38;--line:#ccd8db}*{box-sizing:border-box}body{font:17px/1.6 system-ui,sans-serif;background:var(--paper);color:var(--ink);max-width:900px;margin:32px auto;padding:24px}h1{font-size:28px}h2{font-size:22px;border-bottom:1px solid var(--line);padding-bottom:6px}li{margin:8px 0}nav{display:flex;gap:12px}button{font:inherit;padding:10px 18px;color:var(--ink);background:var(--paper);border:1px solid var(--line);border-radius:6px}h2{break-after:avoid}li,p{orphans:3;widows:3}@media print{nav{display:none}body{margin:0;padding:0;max-width:none;font-size:11pt}@page{margin:18mm}}</style></head><body><h1>Sky Academy: My Classes — Chapter 1</h1><p>Teacher Guide · Chapter 1 Release Candidate · 2 December 2026</p><nav><button onclick="window.print()">Print Teacher Guide</button><button onclick="window.close()">Close Tab</button></nav><section><h2>Five-step quick start</h2><ol>${teacherQuickStart.map(step => `<li>${esc(step)}</li>`).join('')}</ol></section>${sectionHTML}</body></html>`;
}
/** Open directly in the teacher's click; blocked tabs keep the in-app fallback available. */
export function openTeacherGuide(): boolean {
  let tab: Window | null = null;
  try {
    tab = window.open('', '_blank');
    if (!tab) return false;
    tab.opener = null;
    tab.document.open();
    tab.document.write(teacherGuideDocument());
    tab.document.close();
    return true;
  } catch {
    tab?.close();
    return false;
  }
}
