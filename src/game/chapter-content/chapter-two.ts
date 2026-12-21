import { difficulties, type Difficulty } from "../content";
import type { Illustration } from "../illustrations";
import type { StageTask } from "../stages";
import { chapterTwoBossArt, chapterTwoMap, chapterTwoScenes } from "./chapter-two-art";
import { chapterTwoStageDefinitions } from "./chapter-two-stages";
import { chapterTwoVocabulary } from "./chapter-two-vocabulary";
import { chapterTwoGuide } from "./chapter-two-guide";

export type Leveled = Record<Difficulty, string>;
export type ChapterTwoIcon =
  "droplets" | "map-pin" | "mail" | "bug" | "ear" | "mic" | "waves" | "pen";

const level = (difficulty: Difficulty) =>
  (difficulties.find((d) => d.id === difficulty)?.level ?? "A2").toLowerCase();
export const chapterTwoTaskId = (difficulty: Difficulty, stage: number, index: number) =>
  `ch2-${level(difficulty)}-s${stage}-task${String(index + 1).padStart(2, "0")}`;
export const chapterTwoBossTaskId = (difficulty: Difficulty, index: number) =>
  `ch2-boss-${level(difficulty)}-${String(index + 1).padStart(2, "0")}`;

export interface ChapterTwoStage {
  id: string;
  order: number;
  nextId: string;
  title: string;
  place: string;
  skill: string;
  focus: string;
  icon: ChapterTwoIcon;
  x: number;
  y: number;
  assetId: string;
  openingId: string;
  closingId: string;
  /** An empty bank marks a stage whose activities arrive in a later build phase. */
  tasks: Record<Difficulty, StageTask[]>;
}
export interface ChapterTwoScene {
  id: string;
  title: string;
  assetId: string;
  text: Leveled;
}

const stageList: (Omit<
  ChapterTwoStage,
  "id" | "nextId" | "assetId" | "openingId" | "closingId" | "tasks"
> & { art: keyof typeof chapterTwoScenes })[] = [
  {
    order: 1,
    art: "washroom",
    title: "Cottage Washroom & Yard",
    place: "Tidy Washroom Wing",
    skill: "Vocabulary",
    focus: "Home and yard words",
    icon: "droplets",
    x: 22,
    y: 66,
  },
  {
    order: 2,
    art: "courtyard",
    title: "Preposition Porch",
    place: "Garden Porch",
    skill: "Grammar",
    focus: "Prepositions and Where…? questions",
    icon: "map-pin",
    x: 33,
    y: 40,
  },
  {
    order: 3,
    art: "prologue",
    title: "Guest Cottage Letters",
    place: "Guest Cottage",
    skill: "Reading",
    focus: "Reading notes and letters",
    icon: "mail",
    x: 50,
    y: 24,
  },
  {
    order: 4,
    art: "observatory",
    title: "Ant Observatory",
    place: "Ant Observatory",
    skill: "Science & Spatial Logic",
    focus: "Ant colonies and spatial clues",
    icon: "bug",
    x: 68,
    y: 32,
  },
  {
    order: 5,
    art: "courtyard",
    title: "Echo Courtyard",
    place: "Echo Courtyard",
    skill: "Listening",
    focus: "Listening for locations",
    icon: "ear",
    x: 52,
    y: 52,
  },
  {
    order: 6,
    art: "swoop",
    title: "Clue Amphitheater",
    place: "Clue Amphitheater",
    skill: "Speaking",
    focus: "Asking and giving location clues",
    icon: "mic",
    x: 82,
    y: 50,
  },
  {
    order: 7,
    art: "courtyard",
    title: "River & Leaf Cliffs",
    place: "River & Leaf Cliffs",
    skill: "Phonics",
    focus: "/r/ and /l/ sounds",
    icon: "waves",
    x: 62,
    y: 78,
  },
  {
    order: 8,
    art: "prologue",
    title: "Finder’s Desk",
    place: "Finder’s Desk Pavilion",
    skill: "Writing",
    focus: "Writing where things are",
    icon: "pen",
    x: 84,
    y: 76,
  },
];
const emptyBank = (): Record<Difficulty, StageTask[]> => ({ easy: [], core: [], challenging: [] });
const stages: ChapterTwoStage[] = stageList.map(({ art, ...stage }) => ({
  ...stage,
  id: `ch2-s${stage.order}`,
  nextId: stage.order < 8 ? `ch2-s${stage.order + 1}` : "ch2-boss",
  assetId: `ch2-art-${art}`,
  openingId: `ch2-s${stage.order}-opening`,
  closingId: `ch2-s${stage.order}-closing`,
  tasks: chapterTwoStageDefinitions[stage.order]?.tasks ?? emptyBank(),
}));

const prologue: ChapterTwoScene[] = [
  {
    id: "ch2-scene-01",
    title: "Getting Ready for Guest Day",
    assetId: "ch2-art-prologue",
    text: {
      easy: "It is Guest Day at Sky Academy! Amina, Bilal, Chen, and Sofia help their teacher. They clean the Guest Cottage and the Courtyard Garden.",
      core: "Today is Guest Day at Sky Academy. Amina, Bilal, Chen, and Sofia are helping their teacher get the Guest Cottage and the Courtyard Garden ready for visitors.",
      challenging:
        "Sky Academy is preparing for Guest Day, and visitors will arrive this afternoon. Amina, Bilal, Chen, and Sofia have volunteered to help their teacher make the Guest Cottage and the Courtyard Garden neat and welcoming.",
    },
  },
  {
    id: "ch2-scene-02",
    title: "Whoosh! The Clutter Magpie",
    assetId: "ch2-art-swoop",
    text: {
      easy: "Whoosh! A clockwork bird flies over the porch. It is the Clutter Magpie! It has a big brass bag. A toothbrush, a comb, and a rope are in the bag.",
      core: "Suddenly, a shiny clockwork bird swoops past the porch. It’s the Clutter Magpie! Its brass satchel is full of things: a toothbrush, a comb, and even a rope.",
      challenging:
        "Without warning, a cheeky clockwork bird swoops past the porch with a bulging brass satchel. The Clutter Magpie loves collecting shiny things, and a toothbrush, a comb, and a coil of rope are already poking out of its bag.",
    },
  },
  {
    id: "ch2-scene-03",
    title: "Things in Silly Places",
    assetId: "ch2-art-courtyard",
    text: {
      easy: "Oh no! The soap is in a bucket. The towels are under a bush. The shovels are on the porch. Where are the things? Let’s find them!",
      core: "The Magpie hides everything in silly places. The soap is in a bucket, the towels are under a bush, and the shovels are on the porch! Can you help the team find every missing item?",
      challenging:
        "The Magpie has hidden the supplies in the silliest places: soap in a bucket, towels under a bush, and shovels on the porch. The team must ask clear questions, follow clues, and put everything back before the guests arrive.",
    },
  },
];
const milestones: ChapterTwoScene[] = [
  {
    id: "ch2-scene-04",
    title: "A Sparkling Washroom",
    assetId: "ch2-art-washroom",
    text: {
      easy: "The washroom is clean. The soap is on the counter. The towels are on the hooks.",
      core: "The washroom is tidy again. The soap is back on the counter, and the towels are hanging on their hooks.",
      challenging:
        "The guest washroom sparkles once more: the soap is back on the counter, and every towel is folded neatly on its hook.",
    },
  },
  {
    id: "ch2-scene-05",
    title: "Secrets of the Ant Colony",
    assetId: "ch2-art-observatory",
    text: {
      easy: "Look! Ants live in tunnels. The queen is in the colony.",
      core: "In the Ant Observatory, the team sees tunnels under the ant hill. The queen is deep inside the colony.",
      challenging:
        "Inside the glasshouse, the team studies how an ant colony organises its tunnels, with the queen safely protected in the deepest chamber.",
    },
  },
  {
    id: "ch2-scene-06",
    title: "Up to the Rooftop Perch",
    assetId: "ch2-art-boss-full",
    text: {
      easy: "The Clutter Magpie is on the roof. It has the last things. Let’s go!",
      core: "The Clutter Magpie is waiting on its Rooftop Perch with the last missing things. It’s time to get them back!",
      challenging:
        "Perched proudly on the rooftop, the Clutter Magpie guards the final missing items. Only careful, clear English will persuade it to return them.",
    },
  },
];
/** Short illustrated beats shown when moving on from a finished stage; they never award anything. */
const transitions: Record<number, ChapterTwoScene> = {
  1: milestones[0] as ChapterTwoScene,
  2: {
    id: "ch2-beat-02",
    title: "A Letter on the Porch",
    assetId: "ch2-art-prologue",
    text: {
      easy: "Everything is in the right place. Look! A letter is on the porch. Let’s read it!",
      core: "Every sentence is fixed, and the porch is tidy. Sofia finds some notes on the porch swing. They’re from the Guest Cottage!",
      challenging:
        "With every location described precisely, the porch is finally tidy. Tucked behind the swing, Sofia discovers a bundle of notes addressed to the Guest Cottage.",
    },
  },
  3: milestones[1] as ChapterTwoScene,
  4: {
    id: "ch2-beat-04",
    title: "An Echo in the Courtyard",
    assetId: "ch2-art-courtyard",
    text: {
      easy: "Great work, ant scientists! Listen… there is an echo in the courtyard. What is it?",
      core: "The ant colony makes sense now. Outside, the team hears an echo in the courtyard. Is the Magpie hiding there?",
      challenging:
        "Having mapped the entire colony, the team steps outside and hears a strange echo bouncing around the courtyard walls — perhaps the Magpie is close.",
    },
  },
  5: {
    id: "ch2-beat-05",
    title: "Clues for the Clue Show",
    assetId: "ch2-art-swoop",
    text: {
      easy: "The echoes stop. The team has lots of clues! Now it is time to say them out loud.",
      core: "The courtyard is quiet again, and the team’s notebooks are full of clues. Teacher Farah leads everyone to the Clue Amphitheater to share them.",
      challenging:
        "With every echo decoded and every corrected guess noted, the team carries its clues to the Clue Amphitheater, where each friend must explain clearly where the missing things are.",
    },
  },
  6: {
    id: "ch2-beat-06",
    title: "Off to the River Path",
    assetId: "ch2-art-courtyard",
    text: {
      easy: "Great speaking! Look — a feather is on the river path. Is the Magpie there?",
      core: "The clue show is a big success. Then Chen spots a shiny feather on the river path. The Magpie went that way!",
      challenging:
        "The clue show ends with cheers. As the audience leaves, Chen notices a brass feather glinting on the river path — the Magpie must have flown towards the cliffs.",
    },
  },
  7: {
    id: "ch2-beat-07",
    title: "To the Finder’s Desk",
    assetId: "ch2-art-courtyard",
    text: {
      easy: "The R and L signs are fixed! Look — a desk with clue cards. Let’s write!",
      core: "The cliff signs are right again. At the top, the team finds the Finder’s Desk. It’s covered in empty clue cards for the guests.",
      challenging:
        "With every R and L sign restored, the team reaches the clifftop Finder’s Desk, where blank clue cards and an unfinished welcome note are waiting to be written.",
    },
  },
};
const epilogue: ChapterTwoScene[] = [
  {
    id: "ch2-epilogue-1",
    title: "Everything in Its Place",
    assetId: "ch2-art-boss-low",
    text: {
      easy: "The Magpie is sorry. It gives back the things. Thank you, Magpie!",
      core: "The dizzy Magpie gives back every missing thing. “Sorry!” it chirps. The team puts everything back in its place.",
      challenging:
        "Dizzy but cheerful, the Magpie returns every item it borrowed. The team thanks it kindly and puts each thing back exactly where it belongs.",
    },
  },
  {
    id: "ch2-epilogue-2",
    title: "Happy Guest Day!",
    assetId: "ch2-art-epilogue",
    text: {
      easy: "The guests are here! The courtyard is tidy. Everyone is happy.",
      core: "The guests arrive, and the courtyard looks wonderful. Everyone enjoys fruit, juice, and a happy Guest Day together.",
      challenging:
        "When the guests arrive, the courtyard is welcoming and tidy. Over fruit and juice, the friends realise that teamwork and clear questions helped them find every missing thing.",
    },
  },
];

export const chapterTwoCanDo = [
  { text: "I can name things in a home and a yard.", example: "sink, towel, porch, shovel" },
  {
    text: "I can say where things are with in, on, and under.",
    example: "The soap is on the counter.",
  },
  {
    text: "I can ask and answer Where…? and yes/no location questions.",
    example: "Is the ball under the bush? No, it isn’t.",
  },
  { text: "I can hear and say /r/ and /l/ sounds.", example: "rake / lake, right / lights" },
] as const;

const assets: Record<string, Illustration> = {
  "ch2-map": chapterTwoMap,
  ...Object.fromEntries(
    Object.entries(chapterTwoScenes).map(([key, art]) => [`ch2-art-${key}`, art]),
  ),
  ...Object.fromEntries(
    Object.entries(chapterTwoBossArt).map(([key, art]) => [`ch2-art-boss-${key}`, art]),
  ),
  ...Object.fromEntries(
    chapterTwoVocabulary
      .filter((w) => w.image)
      .map((w) => [`ch2-vocab-${w.id}`, { src: w.image ?? "", alt: w.alt }]),
  ),
};

export const chapterTwo = {
  id: "ch2" as const,
  version: 1,
  number: 2,
  title: "Finding Things",
  unit: "Hang Out 2 · Unit 5",
  subtitle: "Home, Courtyard, Prepositions & Ant Colonies",
  difficulties,
  stages,
  prologue,
  milestones,
  transitions,
  epilogue,
  assets,
  vocabulary: chapterTwoVocabulary,
  languageGuide: chapterTwoGuide,
  canDo: chapterTwoCanDo,
  boss: {
    id: "ch2-boss",
    name: "The Clutter Magpie",
    place: "Rooftop Perch",
    maxHP: 225,
    taskCount: 18,
    narrativeId: "ch2-scene-06",
    nextId: "ch2-epilogue-1",
    assetIds: ["ch2-art-boss-full", "ch2-art-boss-rage", "ch2-art-boss-low"],
    taskSlots: Object.fromEntries(
      difficulties.map(({ id }) => [
        id,
        Array.from({ length: 18 }, (_, i) => chapterTwoBossTaskId(id, i)),
      ]),
    ) as Record<Difficulty, string[]>,
    tasks: emptyBank(),
  },
};

export function chapterTwoAsset(id: string): Illustration {
  return chapterTwo.assets[id] ?? chapterTwoMap;
}
export function chapterTwoStagePlayable(stage: ChapterTwoStage, difficulty: Difficulty): boolean {
  return stage.tasks[difficulty].length > 0;
}
