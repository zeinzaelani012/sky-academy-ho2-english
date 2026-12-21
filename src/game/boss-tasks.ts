import type { Difficulty } from "./content";

export const bossSkills = [
  "Vocabulary",
  "Grammar",
  "Reading",
  "Listening",
  "Speaking",
  "Phonics",
  "Writing",
  "Schedule comprehension",
] as const;
export const chapterTwoBossSkills = [
  "Vocabulary",
  "Grammar",
  "Reading",
  "Science & Spatial Logic",
  "Listening",
  "Speaking",
  "Phonics",
  "Writing",
] as const;
export type BossSkill = (typeof bossSkills)[number] | (typeof chapterTwoBossSkills)[number];
export type BossTaskKind = "choice" | "text" | "arrange" | "multi-select" | "sort" | "speaking";
export interface BossTask {
  id: string;
  skill: BossSkill;
  kind: BossTaskKind;
  prompt: string;
  hint: string;
  explanation: string;
  /** Choice/text/arrange: ordered parts. Multi-select: every correct option. Sort: group per option. */
  answers: string[];
  /** Additional accepted answers for each ordered text/choice/arrange part. */
  accepted?: string[][];
  options?: string[];
  tokens?: string[];
  groups?: string[];
  fields?: string[];
  script?: string;
  model?: string;
  requirement?: string;
  display?: { title: string; lines: string[] };
}

const task = (difficulty: Difficulty, number: number, value: Omit<BossTask, "id">): BossTask => ({
  ...value,
  id: `boss-${difficulty}-${number}`,
});

const easyTasks = [
  task("easy", 1, {
    skill: "Vocabulary", kind: "choice",
    prompt: "You use this to remove pencil marks. What is it?",
    options: ["notebook", "eraser", "ruler"], answers: ["eraser"],
    hint: "It rubs away pencil, not ink.", explanation: "An eraser removes pencil marks.",
  }),
  task("easy", 2, {
    skill: "Grammar", kind: "text",
    prompt: "Complete: Amina ___ a ruler.", fields: ["Missing word"], answers: ["has"],
    hint: "Amina is one person.", explanation: "Use has with one person: Amina has a ruler.",
  }),
  task("easy", 3, {
    skill: "Phonics", kind: "choice", script: "ship",
    prompt: "Listen. Which word do you hear?", options: ["sip", "ship"], answers: ["ship"],
    hint: "Listen for the sh sound at the beginning.", explanation: "Ship begins with the sh sound; sip begins with s.",
  }),
  task("easy", 4, {
    skill: "Schedule comprehension", kind: "choice",
    display: { title: "Class timetable", lines: ["Monday — English", "Tuesday — Art", "Wednesday — Math"] },
    prompt: "What class is on Monday?", options: ["English", "Art", "Math"], answers: ["English"],
    hint: "Find Monday in the timetable.", explanation: "Monday’s class is English.",
  }),
  task("easy", 5, {
    skill: "Grammar", kind: "text",
    prompt: "Complete: ___ you have a pen?", fields: ["Question word"], answers: ["Do"],
    hint: "Use the question word that goes with you.", explanation: "With you, begin a have question with Do.",
  }),
  task("easy", 6, {
    skill: "Listening", kind: "choice",
    script: "I am Bilal. I have math on Tuesday. I have a notebook and two pencils.",
    prompt: "When does Bilal have math?", options: ["Monday", "Tuesday", "Wednesday"], answers: ["Tuesday"],
    hint: "Listen for the day before math.", explanation: "Bilal says, “I have math on Tuesday.”",
  }),
  task("easy", 7, {
    skill: "Reading", kind: "choice",
    display: { title: "A note from Chen", lines: ["Dear Sofia,", "I have English on Monday. I have a book and a pen. I like English.", "From Chen"] },
    prompt: "Which two supplies does Chen have?",
    options: ["a book and a pen", "a notebook and two pencils", "a ruler and an eraser"], answers: ["a book and a pen"],
    hint: "Find the sentence that begins “I have…”.", explanation: "Chen has a book and a pen.",
  }),
  task("easy", 8, {
    skill: "Writing", kind: "arrange", tokens: ["on", "I", "Friday", "have", "music"],
    prompt: "Arrange the words to make a sentence.", answers: ["I have music on Friday"],
    hint: "Begin with I, then choose have.", explanation: "The correct order is: I have music on Friday.",
  }),
  task("easy", 9, {
    skill: "Speaking", kind: "speaking",
    prompt: "Ask a classmate whether they have a ruler.", model: "Do you have a ruler?", answers: ["Do you have a ruler?"],
    requirement: "The learner asks the question aloud. The teacher chooses Nailed it, Good, or Try Again.",
    hint: "Begin with Do you have…?", explanation: "A complete, understandable question earns a successful counter through the teacher rating.",
  }),
  task("easy", 10, {
    skill: "Grammar", kind: "text",
    prompt: "Complete: Bilal and Chen ___ new pencils.", fields: ["Missing word"], answers: ["have"],
    hint: "Bilal and Chen are two people.", explanation: "Use have with two or more people.",
  }),
  task("easy", 11, {
    skill: "Reading", kind: "text",
    display: { title: "Amina’s timetable", lines: ["Monday — English and Art", "Tuesday — Math"] },
    prompt: "Does Amina have art on Monday? Write a short answer.", fields: ["Short answer"], answers: ["Yes, she does"], accepted: [["Yes she does"]],
    hint: "Begin with Yes, then use she and does.", explanation: "Amina has art on Monday, so the short answer is “Yes, she does.”",
  }),
  task("easy", 12, {
    skill: "Listening", kind: "text", script: "The shop has six notebooks.",
    prompt: "Which word begins with the sh sound, and how many notebooks are there?",
    fields: ["Word with sh", "Number of notebooks"], answers: ["shop", "six"], accepted: [["shop"], ["six", "6"]],
    hint: "Listen for sh at the start and the number before notebooks.", explanation: "Shop begins with sh, and there are six notebooks.",
  }),
  task("easy", 13, {
    skill: "Grammar", kind: "text",
    prompt: "Complete: Does Chen ___ a bag?", fields: ["Missing word"], answers: ["have"],
    hint: "After Does, use the base form of the verb.", explanation: "After Does, use have: Does Chen have a bag?",
  }),
  task("easy", 14, {
    skill: "Phonics", kind: "choice",
    prompt: "Complete fi_ with sh or s.", options: ["sh", "s"], answers: ["sh"],
    hint: "Fish ends with the sh sound.", explanation: "Add sh to make fish.",
  }),
  task("easy", 15, {
    skill: "Schedule comprehension", kind: "choice",
    display: { title: "Friday’s order", lines: ["First — English", "Then — Art"] },
    prompt: "Which class comes first?", options: ["English", "Art"], answers: ["English"],
    hint: "Read the order from top to bottom.", explanation: "English comes before art.",
  }),
  task("easy", 16, {
    skill: "Writing", kind: "text",
    prompt: "Correct the sentence: “I has a pen.”", fields: ["Correct sentence"], answers: ["I have a pen"],
    hint: "Use have with I.", explanation: "With I, write have: I have a pen.",
  }),
  task("easy", 17, {
    skill: "Speaking", kind: "speaking",
    prompt: "Say one class and one supply.", model: "I have English. I have a notebook.", answers: ["I have English. I have a notebook."],
    requirement: "The learner says two short statements. The teacher rates the response; no microphone is used.",
    hint: "Use “I have…” for both ideas.", explanation: "Two complete class-and-supply statements complete this speaking challenge.",
  }),
  task("easy", 18, {
    skill: "Schedule comprehension", kind: "text",
    display: { title: "Final Timetable Seal · Sofia", lines: ["Monday — English", "Supply — a notebook"] },
    prompt: "Complete: ___ Sofia have English on Monday? Yes, she ___.",
    fields: ["Question word", "Short-answer word"], answers: ["Does", "does"],
    hint: "Sofia is one person, so use Does in both places.", explanation: "Does Sofia have English on Monday? Yes, she does. The final seal is restored!",
  }),
];

const coreTasks = [
  task("core", 1, {
    skill: "Vocabulary", kind: "choice",
    prompt: "You use this to draw straight lines. What is it?", options: ["eraser", "ruler", "notebook"], answers: ["ruler"],
    hint: "It has a straight edge and measurement marks.", explanation: "A ruler helps you draw straight lines.",
  }),
  task("core", 2, {
    skill: "Grammar", kind: "text",
    prompt: "Complete: Sofia ___ a blue folder.", fields: ["Missing word"], answers: ["has"],
    hint: "Sofia is one person.", explanation: "Use has with Sofia: Sofia has a blue folder.",
  }),
  task("core", 3, {
    skill: "Phonics", kind: "choice",
    prompt: "Is the sh sound in wash at the beginning or end?", options: ["beginning", "end"], answers: ["end"],
    hint: "Say wash slowly and listen to its final sound.", explanation: "The sh sound is at the end of wash.",
  }),
  task("core", 4, {
    skill: "Schedule comprehension", kind: "choice",
    display: { title: "Class timetable", lines: ["Monday — Math and English", "Tuesday — Art", "Wednesday — Music"] },
    prompt: "What class is on Tuesday?", options: ["Math", "Art", "Music"], answers: ["Art"],
    hint: "Look across from Tuesday.", explanation: "Art is on Tuesday.",
  }),
  task("core", 5, {
    skill: "Grammar", kind: "text",
    prompt: "Complete: ___ Amina have math on Tuesday?", fields: ["Question word"], answers: ["Does"],
    hint: "Amina is one person.", explanation: "Use Does with one person: Does Amina have math on Tuesday?",
  }),
  task("core", 6, {
    skill: "Listening", kind: "text",
    script: "Hello, I’m Chen. On Wednesday, I have science at nine and art at eleven. I need a ruler for art.",
    prompt: "What does Chen need for art?", fields: ["Needed supply"], answers: ["a ruler"], accepted: [["ruler"]],
    hint: "Listen for the supply connected to art.", explanation: "Chen needs a ruler for art.",
  }),
  task("core", 7, {
    skill: "Reading", kind: "text",
    display: { title: "A letter from Sofia", lines: ["Dear Amina,", "I have English on Monday and Thursday. I like English because I like stories. I have a new notebook, but I don’t have an eraser.", "From Sofia"] },
    prompt: "Why does Sofia like English?", fields: ["Reason"], answers: ["Because she likes stories"], accepted: [["She likes stories", "Because Sofia likes stories"]],
    hint: "Look for the word because.", explanation: "Sofia likes English because she likes stories.",
  }),
  task("core", 8, {
    skill: "Writing", kind: "arrange", tokens: ["you", "Do", "on Wednesday", "have", "art"],
    prompt: "Arrange the words to make a question.", answers: ["Do you have art on Wednesday"],
    hint: "Begin with Do, followed by you.", explanation: "Do you have art on Wednesday? is the correct question order.",
  }),
  task("core", 9, {
    skill: "Speaking", kind: "speaking",
    prompt: "Ask a partner whether they have English on Monday, then give a positive answer.",
    model: "Do you have English on Monday?\nYes, I do.", answers: ["Do you have English on Monday? Yes, I do."],
    requirement: "Role-play both lines with a partner. The teacher rates the exchange.", hint: "Use Do you have…? and Yes, I do.",
    explanation: "The exchange needs a complete question and a positive short answer.",
  }),
  task("core", 10, {
    skill: "Grammar", kind: "choice",
    prompt: "Complete with don’t or doesn’t: Chen ___ have an eraser.", options: ["don’t", "doesn’t"], answers: ["doesn’t"],
    hint: "Chen is one person.", explanation: "Use doesn’t with Chen, followed by have.",
  }),
  task("core", 11, {
    skill: "Reading", kind: "choice",
    display: { title: "Bilal’s timetable", lines: ["Monday — Math", "Tuesday — English and Art", "Thursday — Music"] },
    prompt: "Which day has two classes?", options: ["Monday", "Tuesday", "Thursday"], answers: ["Tuesday"],
    hint: "Count the classes on each day.", explanation: "Tuesday has two classes: English and art.",
  }),
  task("core", 12, {
    skill: "Listening", kind: "text", script: "She washes six shirts near the shop.",
    prompt: "Which action word contains the sh sound, and how many shirts are mentioned?",
    fields: ["Action word containing sh", "Number of shirts"], answers: ["washes", "six"], accepted: [["washes"], ["six", "6"]],
    hint: "Listen inside the action word, then for the number before shirts.", explanation: "Washes contains sh before its final iz sound, and there are six shirts.",
  }),
  task("core", 13, {
    skill: "Writing", kind: "text",
    prompt: "Correct the question: “Does he has a pencil?”", fields: ["Correct question"], answers: ["Does he have a pencil"],
    hint: "After Does, use have, not has.", explanation: "Does he have a pencil? uses the base form after Does.",
  }),
  task("core", 14, {
    skill: "Phonics", kind: "choice",
    prompt: "Find the different ending sound: fish, wash, bus, dish.", options: ["fish", "wash", "bus", "dish"], answers: ["bus"],
    hint: "Three words end with sh.", explanation: "Bus ends with s; fish, wash, and dish end with sh.",
  }),
  task("core", 15, {
    skill: "Schedule comprehension", kind: "choice",
    display: { title: "Morning timetable", lines: ["9:00 — Math", "10:00 — English", "11:00 — Art"] },
    prompt: "Which class is immediately after English?", options: ["Math", "English", "Art"], answers: ["Art"],
    hint: "Find English at ten, then read the next row.", explanation: "Art at eleven is immediately after English.",
  }),
  task("core", 16, {
    skill: "Writing", kind: "text",
    prompt: "Rewrite negatively: “She has a notebook.”", fields: ["Negative sentence"], answers: ["She doesn’t have a notebook"],
    accepted: [["She does not have a notebook"]], hint: "Use doesn’t followed by have.", explanation: "She doesn’t have a notebook. Does not is also correct.",
  }),
  task("core", 17, {
    skill: "Speaking", kind: "speaking",
    prompt: "Describe one scheduled class and a needed supply in two sentences.",
    model: "I have math on Tuesday. I have a notebook for math.", answers: ["I have math on Tuesday. I have a notebook for math."],
    requirement: "The learner says two sentences: one class with its day, then one supply. Teacher-rated only.",
    hint: "Use “I have [class] on [day]” and “I have [supply] for [class]”.", explanation: "A clear two-sentence description completes this speaking task.",
  }),
  task("core", 18, {
    skill: "Schedule comprehension", kind: "text",
    display: { title: "Final Timetable Seal · Monday", lines: ["Amina and Chen — English", "Amina — Art", "Chen — Math"] },
    prompt: "Complete: Amina and Chen ___ English. Amina ___ art, but Chen ___ math.",
    fields: ["With two students", "With Amina", "With Chen"], answers: ["have", "has", "has"],
    hint: "Two people use have; one person uses has.", explanation: "Amina and Chen have English. Amina has art, but Chen has math. The seal is restored!",
  }),
];

const challengingTasks = [
  task("challenging", 1, {
    skill: "Vocabulary", kind: "choice",
    prompt: "Complete: I write notes in my ___.", options: ["notebook", "ruler", "eraser"], answers: ["notebook"],
    hint: "It contains pages for writing.", explanation: "You write notes in a notebook.",
  }),
  task("challenging", 2, {
    skill: "Grammar", kind: "text",
    prompt: "Complete: My friends ___ new notebooks, but my teacher ___ a folder.",
    fields: ["With my friends", "With my teacher"], answers: ["have", "has"],
    hint: "Friends is plural; teacher is one person.", explanation: "My friends have new notebooks, but my teacher has a folder.",
  }),
  task("challenging", 3, {
    skill: "Phonics", kind: "sort", options: ["English", "this", "wash", "yes"], groups: ["sh sound", "s sound"],
    prompt: "Sort each word by its final sound.", answers: ["sh sound", "s sound", "sh sound", "s sound"],
    hint: "Say each word slowly and listen only to its ending.", explanation: "sh sound: English, wash. s sound: this, yes.",
  }),
  task("challenging", 4, {
    skill: "Schedule comprehension", kind: "choice",
    display: { title: "Weekly timetable", lines: ["Monday — English 9:00; Math 10:00", "Tuesday — Science 9:00; Art 10:00", "Thursday — English 9:00; Music 10:00"] },
    prompt: "Which class comes before music on Thursday?", options: ["English", "Math", "Science"], answers: ["English"],
    hint: "Find Thursday and read the class at nine.", explanation: "English at nine comes before music at ten on Thursday.",
  }),
  task("challenging", 5, {
    skill: "Writing", kind: "text",
    prompt: "Turn “Bilal has English on Friday” into a question.", fields: ["Question"], answers: ["Does Bilal have English on Friday"],
    hint: "Begin with Does and change has to have.", explanation: "Does Bilal have English on Friday? uses Does plus the base verb have.",
  }),
  task("challenging", 6, {
    skill: "Listening", kind: "text",
    script: "Hi, Sofia. This is Bilal. We have science at nine on Tuesday, not Thursday. Please bring a ruler and two pencils. We don’t need notebooks for this class.",
    prompt: "Give the corrected day and time, the required supplies, and whether notebooks are needed.",
    fields: ["Corrected day and time", "Required supplies", "Notebooks needed?"],
    answers: ["Tuesday at nine", "a ruler and two pencils", "no notebooks"],
    accepted: [["Tuesday at 9", "on Tuesday at nine", "on Tuesday at 9"], ["a ruler and 2 pencils", "ruler and two pencils", "ruler and 2 pencils"], ["no", "no, no notebooks", "notebooks are not needed", "we don’t need notebooks", "we do not need notebooks"]],
    hint: "Listen for the correction after “not Thursday”, then the list after bring.", explanation: "Science is Tuesday at nine. Bring a ruler and two pencils; no notebooks are needed.",
  }),
  task("challenging", 7, {
    skill: "Reading", kind: "text",
    display: { title: "A letter from Amina", lines: ["Dear Chen,", "Our Wednesday schedule has changed. English is still at nine, but art is now at ten. Please bring your notebook and two pencils. I’m happy because we can finish our class poster during art.", "See you on Wednesday, Amina"] },
    prompt: "What are Amina’s two main purposes?", fields: ["Two main purposes"], answers: ["To explain the schedule change and tell Chen what to bring"],
    accepted: [["To explain the schedule change and to tell Chen what to bring", "Explain the schedule change and tell Chen what to bring", "To tell Chen about the schedule change and what to bring"]],
    hint: "One purpose is about the changed classes; the other is about supplies.", explanation: "Amina explains the schedule change and tells Chen what to bring.",
  }),
  task("challenging", 8, {
    skill: "Writing", kind: "text",
    prompt: "Combine with but: “I have math. I don’t have science.”", fields: ["Combined sentence"], answers: ["I have math, but I don’t have science"],
    accepted: [["I have math but I don’t have science", "I have math, but I do not have science", "I have math but I do not have science"]],
    hint: "Keep the positive idea first and join the contrasting idea with but.", explanation: "I have math, but I don’t have science. Do not is also correct.",
  }),
  task("challenging", 9, {
    skill: "Speaking", kind: "speaking",
    prompt: "Role-play three lines with a new student: ask about English on Friday, give a negative answer, and ask about a notebook.",
    model: "Do you have English on Friday?\nNo, I don’t.\nDo you have a notebook?", answers: ["Do you have English on Friday? No, I don’t. Do you have a notebook?"],
    requirement: "Perform all three lines with a partner. The teacher rates the exchange.", hint: "Use Do you have…?, No, I don’t, then one more Do you have…? question.",
    explanation: "The three-line exchange practises a question, a negative short answer, and another question.",
  }),
  task("challenging", 10, {
    skill: "Grammar", kind: "text",
    prompt: "Correct both errors: “She don’t have a pen, but I has one.”", fields: ["Correct sentence"], answers: ["She doesn’t have a pen, but I have one"],
    accepted: [["She does not have a pen, but I have one", "She doesn’t have a pen but I have one", "She does not have a pen but I have one"]],
    hint: "Use doesn’t with she and have with I.", explanation: "She doesn’t have a pen, but I have one.",
  }),
  task("challenging", 11, {
    skill: "Reading", kind: "text",
    display: { title: "Three students’ classes", lines: ["Amina — English on Monday", "Chen — English on Monday", "Bilal — Math on Monday; English on Tuesday"] },
    prompt: "Which two students share a Monday class, and which class is it?", fields: ["Two students", "Shared class"], answers: ["Amina and Chen", "English"],
    accepted: [["Chen and Amina", "Amina & Chen", "Chen & Amina"], ["English"]],
    hint: "Compare the Monday rows, not Bilal’s Tuesday class.", explanation: "Amina and Chen share English on Monday.",
  }),
  task("challenging", 12, {
    skill: "Listening", kind: "multi-select", script: "She washes six shirts, and the shop opens at seven.",
    prompt: "Select every heard word containing the sh sound.", options: ["She", "washes", "six", "shirts", "shop", "seven"], answers: ["She", "washes", "shirts", "shop"],
    hint: "Listen for sh at the beginning or inside a word; six and seven contain only s.", explanation: "She, washes, shirts, and shop contain sh. Replay the script whenever you need it.",
  }),
  task("challenging", 13, {
    skill: "Writing", kind: "text",
    prompt: "Turn “Amina has a notebook” into a question.", fields: ["Question"], answers: ["Does Amina have a notebook"],
    hint: "Begin with Does and use have.", explanation: "Does Amina have a notebook? is the correct question.",
  }),
  task("challenging", 14, {
    skill: "Phonics", kind: "text",
    prompt: "Complete “My _irt is on the _elf beside _even books” using sh or s.",
    fields: ["_irt", "_elf", "_even"], answers: ["sh", "sh", "s"],
    hint: "The completed words are shirt, shelf, and seven.", explanation: "My shirt is on the shelf beside seven books.",
  }),
  task("challenging", 15, {
    skill: "Schedule comprehension", kind: "choice",
    display: { title: "Friday timetable", lines: ["9:00 — English", "12:00 — Friday prayer break", "1:00 — Art"] },
    prompt: "Which class is after the break?", options: ["English", "Art", "Math"], answers: ["Art"],
    hint: "Read the row after the twelve o’clock break.", explanation: "Art at one is after the break. This is timetable comprehension only.",
  }),
  task("challenging", 16, {
    skill: "Writing", kind: "text",
    prompt: "Correct all three errors: “Does Bilal has math? No, he don’t. He have English.”", fields: ["Correct exchange"],
    answers: ["Does Bilal have math? No, he doesn’t. He has English"],
    accepted: [["Does Bilal have math? No, he does not. He has English"]],
    hint: "Use have after Does, doesn’t for the short answer, and has with he.", explanation: "Does Bilal have math? No, he doesn’t. He has English.",
  }),
  task("challenging", 17, {
    skill: "Speaking", kind: "speaking",
    prompt: "Describe an ideal class day in at least three sentences. Include two subjects, one supply, and one reason using because.",
    model: "On Monday, I have English and art. I have a notebook for English. I like art because I like making posters.",
    answers: ["On Monday, I have English and art. I have a notebook for English. I like art because I like making posters."],
    requirement: "Fictional answers are welcome. The teacher checks two subjects, one supply, three sentences, and because.",
    hint: "Plan: day + two subjects; supply; a reason beginning with because.", explanation: "A complete fictional class-day description earns the teacher-rated counter.",
  }),
  task("challenging", 18, {
    skill: "Schedule comprehension", kind: "text",
    display: { title: "Final Timetable Seal · Friday", lines: ["9:00 — English", "12:00 — Friday prayer break", "1:00 — Art", "Bilal — English and Art; no Math"] },
    prompt: "Write three parts: one has/but sentence about Bilal’s classes, one Does…have…? question about math, and a negative short answer.",
    fields: ["Sentence with has and but", "Question about math", "Negative short answer"],
    answers: ["Bilal has English and art, but he doesn’t have math", "Does Bilal have math", "No, he doesn’t"],
    accepted: [
      ["Bilal has English and art but he doesn’t have math", "Bilal has English and art, but he does not have math", "Bilal has English and art but he does not have math"],
      ["Does Bilal have math?"],
      ["No, he does not", "No he doesn’t", "No he does not"],
    ],
    hint: "Describe English and art first, contrast no math, then use Does Bilal have…? and No, he doesn’t.",
    explanation: "Bilal has English and art, but he doesn’t have math. Does Bilal have math? No, he doesn’t. The final seal is restored!",
  }),
];

export const bossTasks: Record<Difficulty, BossTask[]> = {
  easy: easyTasks,
  core: coreTasks,
  challenging: challengingTasks,
};
export const bossTask = (difficulty: Difficulty, index: number): BossTask | undefined => bossTasks[difficulty][index];
