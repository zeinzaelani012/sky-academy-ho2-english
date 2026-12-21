import type { Difficulty } from "./content";
import { readingLibrary, scheduleGardens } from "./stages-reading-schedule";
import { listeningLake, speakingAmphitheater } from "./stages-listening-speaking";
import { phonicsCliffs, writingWorkshop } from "./stages-phonics-writing";

export interface PhonicsGroup {
  label: string;
  items: string[];
}
export interface PhonicsSpec {
  mode:
    | "choice"
    | "gap"
    | "audio-choice"
    | "sort"
    | "select"
    | "odd"
    | "count"
    | "arrange"
    | "dictation";
  words?: string[];
  audio?: string[];
  options?: string[];
  correct?: string[];
  groups?: PhonicsGroup[];
  reveal?: string;
}
export interface PhonicsSounds {
  name: string;
  intro: string;
  listen: string;
  demo: string[];
  labels: { sound: string; text: string }[];
  gapLabel: string;
  teacherCue?: string;
}
export interface WritingSpec {
  open?: boolean;
  wordBank: string[];
  support?: string[];
  frames?: string[];
  minSentences?: number;
  maxSentences?: number;
  minWords?: number;
  maxWords?: number;
  subjects?: number;
  supplies?: number;
  days?: number;
  questions?: number;
  phrases?: string[];
  because?: boolean;
  doDoesHaveQuestions?: number;
  /** Advisory Chapter 2 checks: It's/They're, a place word, capital letter and full stop. */
  findingChecks?: boolean;
}

/** One auto-graded task. For picture tasks, `answer` and `distractors` are vocabulary ids. */
/** A small "item relation place" picture, e.g. soap on counter. */
export interface TaskScene {
  relation: "in" | "on" | "under" | "next to" | "behind" | "between";
  item: string;
  place: string;
  plural?: boolean;
}
export interface StageTask {
  /** Stable content id; also used as the saved activity id when present. */
  id?: string;
  /** Listening tasks: stable id of the spoken script. */
  scriptId?: string | null;
  /** Speaking cards: one-line teacher tip shown on request. */
  tip?: string;
  /** Picture Pack stages: render this task as word tiles instead of picture cards. */
  view?: "tiles";
  /** Evidence Explorer: index into the stage's passages for this difficulty. */
  passage?: number;
  scene?: TaskScene;
  prompt: string;
  /** Sentence Bridge: an optional question line shown above the broken sentence. */
  lead?: string;
  /** Sentence Bridge: the sentence with a single ___ gap. */
  sentence?: string;
  answer: string;
  distractors?: [string, string, string];
  hint: string;
  explain: string;
  skill: string;
  rule?: string;
  /** Evidence Explorer: "evidence" = pick sentences + answer; "note" = type into a class note. */
  kind?: "evidence" | "note";
  /** Evidence Explorer: indices of the letter sentences that support the answer. */
  evidence?: number[];
  /** Extra explicitly accepted spellings for typed answers. */
  accepted?: string[];
  script?: string;
  model?: string;
  roles?: string[];
  support?: string[];
  requirement?: string;
  phonics?: PhonicsSpec;
  writing?: WritingSpec;
}
export type StageMechanic =
  | "picture-pack"
  | "sentence-bridge"
  | "evidence-explorer"
  | "timetable-trails"
  | "sound-sonar"
  | "role-play-spotlight"
  | "phonics-cliffs"
  | "writing-workshop";
export interface StageLetter {
  title: string;
  sentences: string[];
}
/** Timetable rule used to prove each path has exactly one solution. */
export type TrailRule =
  ["at", string, number] | ["next", string, string] | ["before", string, string];
export interface TrailPath {
  id: "A" | "B";
  title: string;
  clues: string[];
  /** Fixed headers above each open position (e.g. class names for supply matching). */
  slotLabels?: string[];
  /** Correct chip for each of the five positions. */
  answers: string[];
  slotHints: string[];
  rules: TrailRule[];
  marker?: { afterSlot: number; label: string };
  reminder?: string;
}
export interface PictureCard {
  id: string;
  word: string;
  image: string;
  alt: string;
}
export interface StageDefinition {
  /** Toolbar/story label; defaults to the Chapter 1 island number. */
  badge?: string;
  /** Picture Pack cards; defaults to the Chapter 1 vocabulary. */
  pictures?: PictureCard[];
  packLabel?: string;
  passages?: Record<Difficulty, StageLetter[]>;
  /** Save sessions under each task's id instead of the Chapter 1 "stage-index" keys. */
  keyByTaskId?: boolean;
  /** Heading printed on teacher listening scripts; defaults to Chapter 1. */
  scriptHeading?: string;
  phonicsSounds?: PhonicsSounds;
  /** Results banner shown after the final learning stage. */
  finale?: { title: string; body: string };
  /** Writing stages: offer a button that reads the task instructions (never the student's text). */
  readInstructions?: boolean;
  /** Writing stages: Golden Quill starters and word bank; defaults to Chapter 1's class-book support. */
  quillSupport?: { starters: string; bankLabel: string; bank: string };
  id: number;
  mechanic: StageMechanic;
  mechanicName: string;
  skillFocus: string;
  opening: string[];
  closing: string[];
  /** Suggested par time per difficulty, in seconds. */
  par: Record<Difficulty, number>;
  tasks: Record<Difficulty, StageTask[]>;
  letters?: Record<Difficulty, StageLetter>;
  paths?: Record<Difficulty, [TrailPath, TrailPath]>;
}
export const parTimes: Record<Difficulty, number> = { easy: 360, core: 480, challenging: 600 };

type PictureRow = [string, string, [string, string, string], string, string, string];
const picture = ([prompt, answer, distractors, hint, explain, skill]: PictureRow): StageTask => ({
  prompt,
  answer,
  distractors,
  hint,
  explain,
  skill,
});

const supplyBeach: StageDefinition = {
  id: 1,
  mechanic: "picture-pack",
  mechanicName: "Picture Pack",
  skillFocus: "Concrete vocabulary and class-supply associations",
  opening: [
    "The timetable pieces have landed on Supply Beach — and so have everyone’s supplies! Backpacks are open, and notebooks, pencils, and rulers are scattered across the warm sand.",
    "Amina reads out each class request. Find the right picture card and pack it into the backpack, so every classmate is ready for the school day.",
  ],
  closing: [
    "Every backpack is packed and zipped. Yusuf finds the first glowing timetable piece tucked under a beach towel!",
    "With supplies ready, the class follows the path into Word Woods.",
  ],
  par: parTimes,
  tasks: {
    easy: [
      [
        "Find the pencil.",
        "pencil",
        ["pen", "eraser", "ruler"],
        "It has a sharp point and writes in grey.",
        "A pencil writes in grey, and you can erase it.",
        "Naming class supplies",
      ],
      [
        "Find the eraser.",
        "eraser",
        ["pencil", "ruler", "glue"],
        "It is small and rubs out pencil marks.",
        "An eraser rubs out pencil mistakes.",
        "Naming class supplies",
      ],
      [
        "Find the backpack.",
        "backpack",
        ["notebook", "calculator", "tablet"],
        "It has two shoulder straps.",
        "A backpack is a bag you carry on your back.",
        "Naming class supplies",
      ],
      [
        "Find the notebook.",
        "notebook",
        ["pen", "backpack", "eraser"],
        "It has many pages for writing.",
        "A notebook has pages where you write notes.",
        "Naming class supplies",
      ],
      [
        "Which class is gym?",
        "gym",
        ["music", "art", "science"],
        "Look for sports things.",
        "Gym is the class where we move and play sports.",
        "Naming school subjects",
      ],
      [
        "Which class is computers?",
        "computers",
        ["math", "science", "english"],
        "Look for a screen and a keyboard.",
        "In computers class we use a screen, keyboard, and mouse.",
        "Naming school subjects",
      ],
      [
        "Which class is music?",
        "music",
        ["art", "gym", "geography"],
        "Look for instruments.",
        "Music is the class where we sing and play instruments.",
        "Naming school subjects",
      ],
      [
        "Which class is science?",
        "science",
        ["geography", "math", "computers"],
        "Look for a microscope.",
        "Science uses tools like microscopes and flasks.",
        "Naming school subjects",
      ],
      [
        "Find the ruler.",
        "ruler",
        ["eraser", "pencil", "glue"],
        "It is long and has numbers along one edge.",
        "A ruler is long and straight and measures lines.",
        "Naming class supplies",
      ],
      [
        "Which class is art?",
        "art",
        ["music", "english", "gym"],
        "Look for paint and brushes.",
        "Art is the class where we paint and draw.",
        "Naming school subjects",
      ],
    ].map((r) => picture(r as PictureRow)),
    core: [
      [
        "For art, I need something to color with.",
        "colored-pencils",
        ["pen", "ruler", "eraser"],
        "Think of many colors in one set.",
        "Colored pencils add color to a picture.",
        "Supplies for art",
      ],
      [
        "For gym, I need these on my feet.",
        "sports-shoes",
        ["backpack", "tablet", "ruler"],
        "You wear them to run.",
        "Sports shoes keep our feet safe when we run in gym.",
        "Supplies for gym",
      ],
      [
        "For math, I need this for numbers.",
        "calculator",
        ["glue", "paintbrush", "scissors"],
        "It has number buttons.",
        "A calculator helps us work with numbers in math.",
        "Supplies for math",
      ],
      [
        "For English, I need somewhere to write notes.",
        "notebook",
        ["glue", "scissors", "ruler"],
        "It has many pages.",
        "A notebook has pages for notes in English.",
        "Supplies for English",
      ],
      [
        "For computers, I can use this device.",
        "tablet",
        ["notebook", "ruler", "backpack"],
        "It has a touch screen.",
        "A tablet is a small computer with a touch screen.",
        "Supplies for computers",
      ],
      [
        "For science, I need this to measure.",
        "ruler",
        ["eraser", "pencil", "glue"],
        "It has numbers along a straight edge.",
        "A ruler measures length in science.",
        "Supplies for science",
      ],
      [
        "For geography, I need these to color a map.",
        "colored-pencils",
        ["eraser", "scissors", "glue"],
        "Maps have many colors.",
        "Colored pencils let us color different places on a map.",
        "Supplies for geography",
      ],
      [
        "For music, I need this to write song words.",
        "pencil",
        ["eraser", "glue", "scissors"],
        "Which one writes?",
        "A pencil writes words, so we can write a song.",
        "Supplies for music",
      ],
      [
        "For art, I need this to stick paper.",
        "glue",
        ["scissors", "ruler", "eraser"],
        "It is sticky.",
        "Glue sticks pieces of paper together.",
        "Supplies for art",
      ],
      [
        "For English, I need this for a final draft.",
        "pen",
        ["eraser", "glue", "ruler"],
        "Your final writing should not rub out.",
        "We use a pen for a neat final draft.",
        "Supplies for English",
      ],
    ].map((r) => picture(r as PictureRow)),
    challenging: [
      [
        "I want to join two pieces of paper.",
        "glue",
        ["scissors", "ruler", "eraser"],
        "Joining means making them stay together.",
        "Glue joins paper; scissors would separate it.",
        "Supply functions",
      ],
      [
        "I need to measure a line on my map.",
        "ruler",
        ["pencil", "eraser", "colored-pencils"],
        "Measuring needs numbers along a straight edge.",
        "A ruler measures length; a pencil only draws the line.",
        "Supply functions",
      ],
      [
        "This helps me correct a pencil mistake.",
        "eraser",
        ["pen", "glue", "ruler"],
        "It removes marks.",
        "An eraser rubs out pencil marks so we can fix mistakes.",
        "Supply functions",
      ],
      [
        "I need something to carry all my class supplies.",
        "backpack",
        ["notebook", "tablet", "calculator"],
        "It must hold everything else.",
        "A backpack carries all your supplies at once.",
        "Supply functions",
      ],
      [
        "I want to color a science diagram.",
        "colored-pencils",
        ["paintbrush", "pen", "ruler"],
        "Coloring, not painting.",
        "Colored pencils are for coloring; a paintbrush is for painting.",
        "Supply functions",
      ],
      [
        "I need a tool for painting, not coloring.",
        "paintbrush",
        ["colored-pencils", "glue", "pencil"],
        "Painting uses wet paint.",
        "A paintbrush spreads paint; colored pencils are for coloring.",
        "Supply functions",
      ],
      [
        "I want to record ideas during English.",
        "notebook",
        ["ruler", "calculator", "eraser"],
        "Ideas need pages to live on.",
        "A notebook keeps our written ideas together.",
        "Supply functions",
      ],
      [
        "I want to use an online geography atlas.",
        "tablet",
        ["notebook", "calculator", "backpack"],
        "Online means it needs the internet.",
        "A tablet can open online maps and atlases.",
        "Supply functions",
      ],
      [
        "I need a tool for permanent writing, not erasable grey marks.",
        "pen",
        ["pencil", "colored-pencils", "eraser"],
        "Permanent writing cannot be erased.",
        "Pen ink is permanent, so it does not rub out.",
        "Supply functions",
      ],
      [
        "I need to cut shapes for an art poster.",
        "scissors",
        ["glue", "ruler", "paintbrush"],
        "Cutting needs two sharp blades.",
        "Scissors cut paper into shapes.",
        "Supply functions",
      ],
    ].map((r) => picture(r as PictureRow)),
  },
};

const HAVE = "Use have with I, you, we, they, and two or more people.";
const HAS = "Use has with he, she, it, one person, or one group.";
const NEG =
  "Negatives: I/you/we/they don’t have · he/she/it doesn’t have. After don’t or doesn’t, always use have.";
const QUESTION = "Questions: Do + I/you/we/they + have…? · Does + he/she/it + have…?";
const SHORT = "Short answers repeat do or does: Yes, I do. · No, he doesn’t.";
type TileRow = [
  string,
  string | undefined,
  string,
  string,
  [string, string, string],
  string,
  string,
  string,
];
const tile = ([
  prompt,
  lead,
  sentence,
  answer,
  distractors,
  hint,
  explain,
  rule,
]: TileRow): StageTask => ({
  prompt,
  ...(lead ? { lead } : {}),
  sentence,
  answer,
  distractors,
  hint,
  explain,
  rule,
  skill:
    rule === HAVE || rule === HAS
      ? "Have or has"
      : rule === NEG
        ? "Negatives with don’t / doesn’t"
        : rule === QUESTION
          ? "Do / Does questions"
          : "Short answers",
});
const FILL = "Choose the tile that repairs the sentence.";
const REPLY = "Choose the reply tile that repairs the bridge.";

const wordWoods: StageDefinition = {
  id: 2,
  mechanic: "sentence-bridge",
  mechanicName: "Sentence Bridge",
  skillFocus: "Have/has, do/does, negatives, questions, and short answers",
  opening: [
    "Deep in Word Woods, the wooden bridges between the trees are broken! Each one is missing a single word tile.",
    "Leo and Mei hold the lantern while your class chooses the right tile. Repair all ten bridges to cross the woods.",
  ],
  closing: [
    "The last bridge clicks into place, and the whole class crosses safely. A second timetable piece glows among the leaves!",
    "Mei smiles: “Small words make strong bridges.” The path to Reading Library is open.",
  ],
  par: parTimes,
  tasks: {
    easy: [
      [
        FILL,
        undefined,
        "I ___ a notebook.",
        "have",
        ["has", "is", "are"],
        "Who is speaking? I.",
        "With I, we say have.",
        HAVE,
      ],
      [
        FILL,
        undefined,
        "We ___ art on Monday.",
        "have",
        ["has", "is", "am"],
        "We is more than one person.",
        "With we, we say have.",
        HAVE,
      ],
      [
        FILL,
        undefined,
        "They ___ new backpacks.",
        "have",
        ["has", "is", "am"],
        "They is more than one person.",
        "With they, we say have.",
        HAVE,
      ],
      [
        FILL,
        undefined,
        "You ___ a red pen.",
        "have",
        ["has", "is", "am"],
        "Think about you.",
        "With you, we say have.",
        HAVE,
      ],
      [
        FILL,
        undefined,
        "He ___ a ruler.",
        "has",
        ["have", "are", "am"],
        "He is one person.",
        "With he, we say has.",
        HAS,
      ],
      [
        FILL,
        undefined,
        "She ___ music today.",
        "has",
        ["have", "are", "am"],
        "She is one person.",
        "With she, we say has.",
        HAS,
      ],
      [
        FILL,
        undefined,
        "The class ___ ten notebooks.",
        "has",
        ["have", "am", "are"],
        "The class is one group.",
        "The class is one group, so we say has.",
        HAS,
      ],
      [
        FILL,
        undefined,
        "My teacher ___ a tablet.",
        "has",
        ["have", "am", "are"],
        "My teacher is one person.",
        "My teacher is one person, so we say has.",
        HAS,
      ],
      [
        FILL,
        undefined,
        "I ___ two pencils.",
        "have",
        ["has", "is", "are"],
        "Who is speaking? I.",
        "With I, we say have — even with two pencils.",
        HAVE,
      ],
      [
        FILL,
        undefined,
        "Sara and Ali ___ sports shoes.",
        "have",
        ["has", "is", "am"],
        "Sara and Ali are two people.",
        "Two people take have.",
        HAVE,
      ],
    ].map((r) => tile(r as TileRow)),
    core: [
      [
        REPLY,
        "Do you have an eraser?",
        "___",
        "Yes, I do.",
        ["Yes, I does.", "Yes, I am.", "Yes, I has."],
        "A Do question gets a do answer.",
        "The question uses Do, so the short answer is Yes, I do.",
        SHORT,
      ],
      [
        REPLY,
        "Does he have art today?",
        "___",
        "No, he doesn’t.",
        ["No, he don’t.", "No, he isn’t.", "No, he not."],
        "A Does question gets a does answer.",
        "The question uses Does, so the answer is No, he doesn’t.",
        SHORT,
      ],
      [
        FILL,
        undefined,
        "We ___ science on Friday.",
        "don’t have",
        ["doesn’t have", "don’t has", "has"],
        "We goes with don’t.",
        "With we, the negative is don’t have.",
        NEG,
      ],
      [
        FILL,
        undefined,
        "Sara ___ a calculator.",
        "doesn’t have",
        ["don’t have", "doesn’t has", "have"],
        "Sara is one person.",
        "With one person, the negative is doesn’t have.",
        NEG,
      ],
      [
        REPLY,
        "Do they have gym today?",
        "___",
        "Yes, they do.",
        ["Yes, they does.", "Yes, they are.", "Yes, they has."],
        "Repeat the helper word from the question.",
        "The question uses Do, so the answer is Yes, they do.",
        SHORT,
      ],
      [
        REPLY,
        "Does the class have computers on Monday?",
        "___",
        "No, it doesn’t.",
        ["No, it don’t.", "No, it isn’t.", "No, they doesn’t."],
        "The class is one group: it.",
        "The class is it, and Does needs doesn’t: No, it doesn’t.",
        SHORT,
      ],
      [
        FILL,
        undefined,
        "I have English, but I ___ math today.",
        "don’t have",
        ["doesn’t have", "don’t has", "has"],
        "I goes with don’t.",
        "With I, the negative is don’t have.",
        NEG,
      ],
      [
        FILL,
        undefined,
        "He has a notebook, but he ___ a pen.",
        "doesn’t have",
        ["don’t have", "doesn’t has", "have"],
        "He goes with doesn’t.",
        "With he, the negative is doesn’t have.",
        NEG,
      ],
      [
        FILL,
        undefined,
        "___ we have geography after art?",
        "Do",
        ["Does", "Is", "Has"],
        "We goes with Do.",
        "Questions with we start with Do.",
        QUESTION,
      ],
      [
        FILL,
        undefined,
        "___ Aisha have sports shoes?",
        "Does",
        ["Do", "Is", "Has"],
        "Aisha is one person.",
        "Questions about one person start with Does.",
        QUESTION,
      ],
    ].map((r) => tile(r as TileRow)),
    challenging: [
      [
        REPLY,
        "Who has my ruler?",
        "___",
        "Omar has it.",
        ["Omar have it.", "Omar does it.", "Omar has."],
        "One person, and has needs an object.",
        "Omar is one person, so he has it — and has needs it after it.",
        HAS,
      ],
      [
        REPLY,
        "Do we have geography before science?",
        "___",
        "No, we don’t; it is after science.",
        [
          "No, we doesn’t; it is after science.",
          "Yes, we do; it is after science.",
          "No, we aren’t; it is after science.",
        ],
        "The answer must match the facts and use do.",
        "We takes don’t, and No matches it is after science.",
        SHORT,
      ],
      [
        REPLY,
        "Does the class have tablets?",
        "___",
        "No, it doesn’t, but the teacher has one.",
        [
          "No, it don’t, but the teacher has one.",
          "No, it doesn’t, but the teacher have one.",
          "No, it isn’t, but the teacher has one.",
        ],
        "Check both parts of the answer.",
        "The class is it (doesn’t), and the teacher is one person (has).",
        SHORT,
      ],
      [
        FILL,
        undefined,
        "I have a pen, but I ___ any paper.",
        "don’t have",
        ["doesn’t have", "don’t has", "am not"],
        "I goes with don’t.",
        "With I, the negative is don’t have.",
        NEG,
      ],
      [
        FILL,
        undefined,
        "My classmates have new schedules, but my schedule ___ a mistake.",
        "has",
        ["have", "does", "are"],
        "My schedule is one thing.",
        "My schedule is one thing, so it has a mistake.",
        HAS,
      ],
      [
        REPLY,
        "Does your brother have music on Tuesday?",
        "___",
        "Yes, he does.",
        ["Yes, he do.", "Yes, he have.", "Yes, he is."],
        "A Does question gets a does answer.",
        "The question uses Does, so the answer is Yes, he does.",
        SHORT,
      ],
      [
        FILL,
        undefined,
        "We ___ gym this morning; we have it this afternoon.",
        "don’t have",
        ["doesn’t have", "don’t has", "aren’t"],
        "We goes with don’t.",
        "With we, the negative is don’t have.",
        NEG,
      ],
      [
        REPLY,
        "Which bag has the colored pencils?",
        "___",
        "The blue one has them.",
        ["The blue one have them.", "The blue one does them.", "The blue one has it."],
        "One bag; many pencils.",
        "One bag takes has, and many pencils are them.",
        HAS,
      ],
      [
        REPLY,
        "Do you have everything for art?",
        "___",
        "I have paint, but I don’t have a brush.",
        [
          "I have paint, but I doesn’t have a brush.",
          "I has paint, but I don’t have a brush.",
          "I have paint, but I don’t has a brush.",
        ],
        "Check every verb after I.",
        "With I, use have and don’t have.",
        NEG,
      ],
      [
        FILL,
        undefined,
        "What ___ your teacher have in her backpack?",
        "does",
        ["do", "has", "is"],
        "Your teacher is one person.",
        "Questions about one person use does, then have.",
        QUESTION,
      ],
    ].map((r) => tile(r as TileRow)),
  },
};

export const engineStages: Record<number, StageDefinition> = {
  1: supplyBeach,
  2: wordWoods,
  3: readingLibrary,
  4: scheduleGardens,
  5: listeningLake,
  6: speakingAmphitheater,
  7: phonicsCliffs,
  8: writingWorkshop,
};

/** Treat straight and curly apostrophes (and spacing) as the same answer. */
export function normalizeAnswer(text: string): string {
  return text
    .replace(/[\u2018\u2019\u02BC`]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}
export function isCorrectAnswer(task: StageTask, choice: string): boolean {
  const c = normalizeAnswer(choice);
  return [task.answer, ...(task.accepted ?? [])].some((a) => normalizeAnswer(a) === c);
}
export function taskOptions(task: StageTask): string[] {
  return [task.answer, ...(task.distractors ?? [])];
}
export function stageActivityId(stageId: number, index: number): string {
  return `${stageId}-${index + 1}`;
}
/** Returns a shuffled copy; the source list is never changed. */
export function shuffled<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const a = copy[i] as T;
    copy[i] = copy[j] as T;
    copy[j] = a;
  }
  return copy;
}

/** True when the selected sentence indices exactly match the task's evidence. */
export function isCorrectEvidence(task: StageTask, selected: readonly number[]): boolean {
  const want = task.evidence ?? [];
  return selected.length === want.length && want.every((i) => selected.includes(i));
}
/** True when an ordering satisfies every rule of a timetable path. */
export function satisfiesTrail(order: readonly string[], rules: readonly TrailRule[]): boolean {
  return rules.every((r) => {
    if (r[0] === "at") return order[r[2]] === r[1];
    const a = order.indexOf(r[1]);
    const b = order.indexOf(r[2]);
    if (a < 0 || b < 0) return false;
    return r[0] === "next" ? b === a + 1 : a < b;
  });
}
