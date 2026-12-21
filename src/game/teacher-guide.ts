import { chapterOne } from './chapter-content/manifest';
import { chapterTwo } from './chapter-content/chapter-two';
import { escapeScriptText } from './listening-script';

export interface GuideSection { id: string; title: string; paragraphs: string[]; items: string[] }
export const teacherGuideTitle = 'Sky Academy · Chapters 1 & 2: My Classes and Finding Things';
export const teacherGuideEdition = 'Teacher Guide · Chapters 1 & 2 · 21 December 2026';
export const teacherGuideFacts = [
  '588 playable tasks: 294 in Chapter 1 and 294 in Chapter 2 (240 stage tasks + 54 boss tasks each)',
  '6 free supports · 14 achievements shared across both chapters',
  'Browser voices, physical printing, projector sound, and other browser engines need a classroom-device check. This is not a fully offline or mobile version.',
];
export const teacherQuickStart = [
  'Select or create a student profile using a first name or class nickname (Manage students).',
  'Choose Easy A1, Core A2, or Challenging B1; progress is separate at each level and in each chapter.',
  'Press Continue Adventure and pick Chapter 1 (My Classes) or Chapter 2 (Finding Things) in the Chapter Selector. Chapter 2 does not require Chapter 1.',
  'Test Audio Settings and an available English voice; optionally enter fullscreen.',
  'Teach the eight stages, the boss, epilogue, Can-Do reflection, and certificate; export a JSON backup at the end of class.',
];

const chapterOneActivities = [
  'identify and pack school supplies', 'build sentences and questions', 'read letters and select evidence', 'solve two five-position timetable paths', 'listen to announcements and choose a response', 'perform teacher-rated role-plays', 'practise sounds, spelling, sorting, and dictation', 'write eight structured answers and two original compositions',
];
const chapterTwoActivities = [
  'name washroom and courtyard things from pictures', 'use in, on, and under (A2/B1 add next to, behind, between) and Where is / Where are', 'read Guest Cottage letters and choose evidence', 'complete sentences about ant colonies, ant hills, and ant farms using spatial clues', 'listen to Echo Courtyard messages and choose where things are', 'say, ask, and answer where things are, including Is it…? / Are they…? short answers, rated by the teacher', 'tell /r/ and /l/ apart in whole words such as lake/rake, lights/right, rope, and fly', 'write Thing | Where? location charts and a Guest Cottage welcome note',
];

export const teacherGuide: GuideSection[] = [
  { id: 'purpose', title: 'Purpose', paragraphs: [
    'Sky Academy is a teacher-led English adventure for ages 7–15 with two complete chapters. Project the desktop screen and invite students to discuss, listen, speak, and write while the teacher controls the game. There are no student accounts or logins; profiles are local learning records, not accounts.',
    'Chapter 1: My Classes — school subjects, supplies, and schedules; have/has; Do/Does questions; the sh and s sounds. Students help their friends restore the academy timetable and outwit the Muddle Master.',
    'Chapter 2: Finding Things — washroom and courtyard vocabulary; in/on/under; Where is / Where are; Is/Are short answers; Ant Colonies science; /r/ vs /l/ phonics. Amina, Bilal, Chen, Sofia, and Teacher Farah get the Guest Cottage ready for Guest Day and win back items from the Clutter Magpie.',
  ], items: [
    'Teachers can start directly in Chapter 2 without completing Chapter 1. Each chapter keeps its own progress for every student and difficulty.',
    'Easy A1: shorter language and more scaffolding. Core A2: connected everyday language. Challenging B1: fuller explanations and more complex contexts. Choose the level that fits your class, not a student’s age alone.',
    'All backgrounds are welcome. Quiet-room, prayer-break, Friday, and halal refreshment details are ordinary story context, never assessment of identity, clothing, belief, or religious practice. Washroom scenes are tidy everyday rooms, and the Guest Cottage letters mention garden plants and the friendly academy cat.',
  ] },
  { id: 'before', title: 'Before class', paragraphs: [
    'Use a current desktop Chrome or Edge browser and a 1280×720 to 1920×1080 classroom display. Chromium was tested; other browser engines require a local check. Check readability from the back of the room and start at 100% browser zoom.',
    'The top bar shows the active profile, difficulty, active chapter, chapter stars, and audio state. Select the chapter badge in the top bar to return to the Chapter Selector at any time.',
  ], items: [
    'Open Manage students to create/select a first name or class nickname. The initial profile is Class Team. Leave an active task through its confirmation before switching students, chapters, or difficulty.',
    'Choose A1, A2, or B1 on the dashboard or in the Chapter Selector. Students, chapters, and difficulty levels have independent scores, drafts, boss progress, and reflections. Power-ups and achievements are shared by the student at that difficulty.',
    'Use the fullscreen icon after a click. Use Exit fullscreen or Escape to return. Fullscreen is optional; if denied, use the normal desktop tab.',
    'Open Audio Settings. Enable classroom audio with a click if requested, select an English voice, preview it, and set speech/music/effects volumes. Test projector speakers; voices belong to the browser/operating system.',
    'Teacher Mode is session-only. Its initial PIN is 2580 unless changed; Settings → Change PIN accepts 4–6 digits. Enter it away from student view. This is a convenience lock, not account security. PIN recovery does not erase learning records.',
    'Saves belong to this browser/device. Export a JSON backup before class, before importing/resetting, and at the end of class. Keep backups somewhere safe.',
  ] },
  { id: 'route-1', title: 'Chapter 1 route', paragraphs: [
    'Begin with the prologue and academy map. Complete each island to open the next. Every island has ten tasks at each level: 240 stage tasks plus 54 boss tasks across the three levels, 294 in total.',
  ], items: [
    ...chapterOne.stages.map(stage => `${stage.order}. ${stage.metadata.place} — ${stage.metadata.title}: ${chapterOneActivities[stage.order - 1] ?? stage.metadata.title}.`),
    'Muddle Observatory: 18 authored items per level, all eight skills by Item 12. Start at 225 HP; a successful counter removes 15 HP. There are two attempts per item, gentle rage feedback, and an Item 12 Final Timetable Seal. Supports never directly add damage. If regrouping is needed, retry without losing earlier island results.',
    'Victory opens the four-panel epilogue. Then complete five Can-Do self-ratings, review and submit them, view Chapter Complete, and print the certificate. Stage 8 alone does not award boss victory or chapter completion.',
  ] },
  { id: 'route-2', title: 'Chapter 2 route', paragraphs: [
    `Choose Chapter 2 in the Chapter Selector. The prologue introduces Guest Day, then the map opens eight stages in order. Every stage has ten tasks at each level: 240 stage tasks plus 54 boss tasks across the three levels, 294 in total.`,
  ], items: [
    ...chapterTwo.stages.map(stage => `${stage.order}. ${stage.place} — ${stage.title} (${stage.skill}): ${chapterTwoActivities[stage.order - 1] ?? stage.title}.`),
    `${chapterTwo.boss.name} at the ${chapterTwo.boss.place}: 18 authored items per level, all eight Chapter 2 skills by Item 12. Start at ${chapterTwo.boss.maxHP} HP; a successful answer removes 15 HP. The magpie becomes flustered (rage state) as HP falls, and the Final Satchel Seal keeps the last 15 HP until Item 12 is complete. Retrying keeps all stage results.`,
    'Victory opens the three-scene epilogue. Then complete the five Chapter 2 Can-Do goals, view Chapter 2 Complete, and print the Chapter 2 certificate.',
  ] },
  { id: 'chapter-2-notes', title: 'Chapter 2 notes', paragraphs: [
    'These notes cover the parts of Chapter 2 that need the most teacher support.',
  ], items: [
    'River & Leaf Cliffs (/r/ vs /l/): browser voices speak complete words only, such as lake/rake, lights/right, rope, and fly. Pair each word with the on-screen tongue-position cue: for L the tongue touches behind the top teeth; for R the tongue curls back without touching. Model the isolated sounds yourself; a browser voice may not say them accurately.',
    'Finder’s Desk (Stage 8): structured tasks use Thing | Where? location charts, and students write It’s… or They’re… sentences. Open tasks ask for a classroom location chart and a Guest Cottage welcome note. Review the ideas, the location language, and capitalization/punctuation; surface checks are advisory only.',
    'Echo Courtyard (Stage 5) and Clutter Magpie listening items: if browser speech is unavailable or unclear, use the teacher script action. It opens a local Teacher Script tab with a Print button; if the tab is blocked, a script dialog appears. Read it aloud and replay as needed. A speech failure never changes scores, HP, or completion.',
    'Clue Amphitheater (Stage 6) and boss speaking items: the learner speaks aloud, and the teacher chooses Nailed it, Good, or Try Again. No microphone or recording is used, and Try Again never locks an item.',
    'Ant Observatory: this is a science and spatial-language stage. Before students choose, invite them to say where ants, the queen, and tunnels are using in, on, under, next to, behind, and between.',
  ] },
  { id: 'assessment', title: 'Assessment', paragraphs: [
    'Invite discussion before checking. Feedback names success or invites another try with text and symbols, not colour alone. Ordinary tasks earn 1 point first time, 0.5 after a retry, or 0 after revealing the answer. Stars use 70% and 90% thresholds; best results only increase. These rules are the same in both chapters.',
  ], items: [
    'Speaking is teacher-rated: Nailed it = 3, Good = 2, Try Again = 0. Assess clarity, target language, and completeness using the rubric. Ten speaking activities total 30 points in each chapter. No microphone, recording, speech recognition, or automatic speaking assessment is used.',
    'Structured writing checks only the authored answer and explicit accepted variants. For a reasonable unlisted answer, discuss with the teacher rather than repeating guesses indefinitely.',
    'Open writing: students provide their own ideas. Surface checks are advisory, not AI or right/wrong grammar grading. Teachers review task completion, grammar use, organization, and capitalization/punctuation. Original submissions are retained separately from revised drafts.',
    'Teacher Mode → Class Overview shows every student’s stages, boss status, and Can-Do stars for Chapter 1 and Chapter 2, filtered by chapter and difficulty, plus all submitted Stage 8 open writing from both chapters. To rate or comment, select the student and open their Stage 8 in Teacher Mode.',
    'Can-Do stars describe student confidence: 1 = I need more practice, 2 = I can do this with some help, 3 = I can do this confidently. This is reflection, not a standardized exam.',
    'Never count a browser voice or display failure as a learning mistake. Read a listening script aloud before inviting the class’s answer, with repeats as needed.',
  ] },
  { id: 'support', title: 'Classroom support', paragraphs: [
    'Inventory shows six free supports with current charges, compatibility, and earning help. Confirm use only when appropriate; cancelling does not spend a charge. Teacher grants are labelled separately from learner earnings. The 14 installed achievements are final.',
  ], items: [
    ...chapterOne.rewards.powerUps.map(power => `${power.name}: ${power.use} Earn: ${power.earning}`),
    'Achievements: ' + chapterOne.rewards.achievements.map(item => item.name).join(', ') + '.',
    'Teacher Mode unlock buttons are labelled Ch 1 and Ch 2. Each one reversibly unlocks the stages or boss for the selected student, chapter, and difficulty only, without inventing answers, scores, or completion. Restore locks to return to ordinary progression. Preview Epilogue and Demonstrate Can-Do do not award completion.',
    'Replay improves practice and best results; one-time rewards and achievements are not duplicated. Recovery rewards require distinct activities, not repeating the same mistake.',
    'Mute/unmute from the top bar. Audio Settings offers English voices, speech rate, independent volumes, and Stop Audio. Changing screens or chapters cancels narration, and music crossfades between map, stage, boss, and celebration themes. Hidden tabs stop sound; click again to re-enable when returning.',
  ] },
  { id: 'saves', title: 'Saved data', paragraphs: [
    'Export JSON on the dashboard or Export Progress at Chapter Complete. One backup file holds every student with Chapter 1 and Chapter 2 records at all three difficulties: stage results, Stage 8 writing, boss progress, Can-Do ratings, chapter completion, rewards, settings, and the hashed teacher PIN. Backups may contain names and student writing: store them privately.',
  ], items: [
    'Import JSON validates the whole file before showing restore options. The preview shows each student’s Chapter 1 and Chapter 2 progress separately.',
    'Older Chapter 1-only backups import safely: Chapter 1 progress is loaded and clean, empty Chapter 2 slots are created. The preview labels these files.',
    'Merge keeps this classroom’s settings and PIN and adds or combines students by name. Chapter 1 and Chapter 2 records are combined without deleting either side: higher scores, completed bosses, and newer drafts win, and one-time rewards are not duplicated.',
    'Replace all data replaces this browser’s classroom with the backup only after validation succeeds and you confirm. Export the current classroom first; Replace is not an undoable shortcut.',
    'An invalid or damaged backup is rejected with a plain-English message and nothing in this classroom is changed. Keep the original, choose a known valid export, and do not reset student data to fix a file error.',
    'Clearing site storage, private browsing, a different browser, or changing devices may remove or hide local records. There is no cloud sync. Transfer a JSON backup deliberately to the new browser/device.',
    'If saving is blocked or storage is full, keep the tab open and export JSON immediately. Audio preferences are independent of learning progress.',
  ] },
  { id: 'troubleshooting', title: 'Troubleshooting', paragraphs: [
    'Pause teaching for a technical issue rather than making students retry an otherwise correct response. This release is not certified fully offline and does not promise universal browser or voice support.',
  ], items: [
    'No sound/autoplay blocked: click Enable classroom audio, check master/narration switches, speech volume, device speakers, and tab mute. Preview Voice, then Stop Audio. If still unavailable, read the teacher script aloud.',
    'No English voices: wait for the voice list; check your device’s installed speech voices. Teacher script reading remains available without a voice. Do not repeatedly score a failed audio attempt.',
    'Illustration fails: a labelled fallback appears. Describe the scene verbally; if a picture is essential to the current question, pause that item and reload after saving. Do not guess from a missing image.',
    'Fullscreen unavailable: open the app in its own desktop tab and continue without fullscreen. If browser zoom hides the desktop stage, return to 100% with the browser’s Reset zoom command.',
    'Wrong student, chapter, or difficulty: leave the task using the confirmation, check the top bar, then select the correct profile, chapter, or level. Do not merge or reset records just to switch.',
    'Teacher Mode → Content Audit → Run Content Audit checks all 588 tasks across both chapters (294 each), plus scripts, scenes, and references, without touching progress. Filter by chapter or by Pass, Warning, and Fail; repeated instruction warnings are disclosed, not hidden. Audio Settings → Browser audio diagnostics is teacher-only.',
    'Teacher support is needed for unlisted reasonable typed answers, open-writing judgement, isolated phoneme modelling, missing essential pictures, unavailable voices, and a content-audit failure. Preserve a backup and do not repeatedly penalize students.',
  ] },
];

/** Static teaching material only: no profile, PIN hash, answer key, or save record is accepted. */
export function teacherGuideDocument(sections: readonly GuideSection[] = teacherGuide): string {
  const esc = escapeScriptText;
  const sectionHTML = sections.map(section => `<section><h2>${esc(section.title)}</h2>${section.paragraphs.map(p => `<p>${esc(p)}</p>`).join('')}<ul>${section.items.map(item => `<li>${esc(item)}</li>`).join('')}</ul></section>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer"><title>${esc(teacherGuideTitle)} · Teacher Guide</title><style>:root{--paper:white;--ink:#172d38;--line:#ccd8db}*{box-sizing:border-box}body{font:17px/1.6 system-ui,sans-serif;background:var(--paper);color:var(--ink);max-width:900px;margin:32px auto;padding:24px}h1{font-size:28px}h2{font-size:22px;border-bottom:1px solid var(--line);padding-bottom:6px}li{margin:8px 0}nav{display:flex;gap:12px}button{font:inherit;padding:10px 18px;color:var(--ink);background:var(--paper);border:1px solid var(--line);border-radius:6px}h2{break-after:avoid}li,p{orphans:3;widows:3}@media print{nav{display:none}body{margin:0;padding:0;max-width:none;font-size:11pt}@page{margin:18mm}}</style></head><body><h1>${esc(teacherGuideTitle)}</h1><p>${esc(teacherGuideEdition)}</p><nav><button onclick="window.print()">Print Teacher Guide</button><button onclick="window.close()">Close Tab</button></nav><section><h2>Five-step quick start</h2><ol>${teacherQuickStart.map(step => `<li>${esc(step)}</li>`).join('')}</ol><ul>${teacherGuideFacts.map(fact => `<li>${esc(fact)}</li>`).join('')}</ul></section>${sectionHTML}</body></html>`;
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
