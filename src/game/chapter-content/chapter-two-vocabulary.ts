import type { Difficulty } from "../content";
import { chapterTwoVocabularyImages } from "./chapter-two-art";

export type ChapterTwoWordGroup = "washroom" | "courtyard" | "extra";
export type PrepositionId = "in" | "on" | "under" | "next to" | "behind" | "between";
export interface ChapterTwoWord {
  id: string;
  word: string;
  partOfSpeech: "noun" | "preposition";
  group: ChapterTwoWordGroup;
  image: string | null;
  diagram: PrepositionId | null;
  alt: string;
  examples: Record<Difficulty, string>;
}
export const chapterTwoWordGroups: { id: ChapterTwoWordGroup; label: string; levels: string }[] = [
  { id: "washroom", label: "Washroom & Cottage", levels: "A1 · A2 · B1" },
  { id: "courtyard", label: "Courtyard & Garden", levels: "A1 · A2 · B1" },
  { id: "extra", label: "Ant Science & Extra Words", levels: "A2 · B1" },
];

type Entry = [id: string, word: string, easy: string, core: string, challenging: string];
const noun =
  (group: ChapterTwoWordGroup) =>
  ([id, word, easy, core, challenging]: Entry): ChapterTwoWord => ({
    id,
    word,
    group,
    partOfSpeech: "noun",
    diagram: null,
    image: chapterTwoVocabularyImages[id] ?? null,
    alt: `Illustration of ${word === "toilet" ? "a clean, simple toilet" : `a ${word}`}.`,
    examples: { easy, core, challenging },
  });
const washroom: Entry[] = [
  [
    "sink",
    "sink",
    "The soap is in the sink.",
    "Where’s the pink comb? It’s in the sink.",
    "Someone left the pink comb in the sink, so we put it back on the shelf.",
  ],
  [
    "shower",
    "shower",
    "This is the shower.",
    "The towels are next to the shower.",
    "The guest shower is clean, and the fresh towels are hanging beside it.",
  ],
  [
    "counter",
    "counter",
    "The soap is on the counter.",
    "Is the soap on the counter? Yes, it is.",
    "We cleared the counter so the guests have space for their things.",
  ],
  [
    "toilet",
    "toilet",
    "The toilet is clean.",
    "The washroom has a sink, a shower, and a toilet.",
    "The washroom has a sink, a shower, and a toilet, and every one of them is sparkling clean.",
  ],
  [
    "comb",
    "comb",
    "I have a pink comb.",
    "Where’s the pink comb? It’s on the counter.",
    "The Magpie hid the pink comb inside the cabinet, behind the towels.",
  ],
  [
    "towel",
    "towel",
    "The towel is blue.",
    "The towels are under the sink.",
    "We folded the towels and hung one on each hook before the guests arrived.",
  ],
  [
    "toothbrush",
    "toothbrush",
    "This is my toothbrush.",
    "Where are the toothbrushes? They’re in the cup.",
    "The new toothbrushes were missing until Chen found them between two buckets.",
  ],
  [
    "soap",
    "soap",
    "The soap is in the bucket!",
    "Is the soap in the sink? No, it isn’t. It’s in the bucket.",
    "Bilal laughed when he found the soap floating in a bucket of water.",
  ],
];
const courtyard: Entry[] = [
  [
    "yard",
    "yard",
    "The ball is in the yard.",
    "There are two buckets in the yard.",
    "The yard looks much tidier now that every tool is back in place.",
  ],
  [
    "porch",
    "porch",
    "The shovel is on the porch.",
    "Are the shovels on the porch? Yes, they are.",
    "Guests will sit on the porch, so we moved the shovels to the garden shed.",
  ],
  [
    "swing-set",
    "swing set",
    "I like the swing set.",
    "The rope is under the swing set.",
    "Sofia noticed a coil of rope hanging from the top of the swing set.",
  ],
  [
    "bush",
    "bush",
    "The towel is under the bush.",
    "Is the ball in the bush? No, it isn’t. It’s on the porch.",
    "Something white was peeking out from under the bush. It was a missing towel!",
  ],
  [
    "ball",
    "ball",
    "The ball is red.",
    "Where’s the ball? It’s next to the bucket.",
    "The red ball rolled behind the swing set while we were looking for the rope.",
  ],
  [
    "shovel",
    "shovel",
    "This is a shovel.",
    "Where are the shovels? They’re on the porch.",
    "We need the shovel to plant flowers, but the Magpie dropped it on the porch.",
  ],
  [
    "bucket",
    "bucket",
    "The soap is in the bucket.",
    "There are three buckets next to the porch.",
    "Amina stacked the buckets neatly so nobody would trip over them.",
  ],
  [
    "rope",
    "rope",
    "The rope is long.",
    "Is the rope on the swing set? Yes, it is.",
    "Chen used the rope to tie the welcome banner between two trees.",
  ],
];
const extraNouns: Entry[] = [
  [
    "ant-colony",
    "ant colony",
    "An ant colony lives under the ground.",
    "An ant colony lives under the ground.",
    "An ant colony can have thousands of ants working together underground.",
  ],
  [
    "ant-hill",
    "ant hill",
    "There is an ant hill next to the bush.",
    "There is an ant hill next to the bush.",
    "The ants build an ant hill by carrying tiny grains of soil to the surface.",
  ],
  [
    "ant-farm",
    "ant farm",
    "The ant farm is on the table.",
    "The ant farm is on the table.",
    "Through the glass of the ant farm, we can watch the ants dig new tunnels.",
  ],
  [
    "queen",
    "queen",
    "The queen is in the big room.",
    "The queen is in the big room.",
    "The queen lays the eggs, and the worker ants keep her safe deep inside the colony.",
  ],
  [
    "tunnel",
    "tunnel",
    "The ants are in the tunnel.",
    "The ants are in the tunnel.",
    "The tunnels connect the rooms of the colony like little roads.",
  ],
  [
    "cabinet",
    "cabinet",
    "The towels are in the cabinet.",
    "The towels are in the cabinet.",
    "We found the missing soap behind the towels in the cabinet.",
  ],
  [
    "shelf",
    "shelf",
    "The comb is on the shelf.",
    "The comb is on the shelf.",
    "There’s a toothbrush cup on the top shelf, next to the mirror.",
  ],
];
const prepositions: [PrepositionId, string, string][] = [
  ["next to", "The ball is next to the bucket.", "The shovel is leaning next to the porch steps."],
  [
    "behind",
    "The rope is behind the bush.",
    "Sofia spotted the bucket hiding behind the swing set.",
  ],
  [
    "between",
    "The ball is between the buckets.",
    "The toothbrush was stuck between the sink and the counter.",
  ],
];

export const chapterTwoVocabulary: ChapterTwoWord[] = [
  ...washroom.map(noun("washroom")),
  ...courtyard.map(noun("courtyard")),
  ...extraNouns.map(noun("extra")),
  ...prepositions.map(([word, core, challenging]): ChapterTwoWord => ({
    id: word.replace(" ", "-"),
    word,
    group: "extra",
    partOfSpeech: "preposition",
    image: null,
    diagram: word,
    alt: `Diagram showing a ball ${word} ${word === "between" ? "two buckets" : "a bucket"}.`,
    examples: { easy: core, core, challenging },
  })),
];
