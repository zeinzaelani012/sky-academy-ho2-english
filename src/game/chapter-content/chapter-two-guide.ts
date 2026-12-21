import type { PrepositionId } from "./chapter-two-vocabulary";

export interface GuideExchange {
  prompt: string;
  /** Spoken form when the printed prompt shows an optional contraction in brackets. */
  spoken?: string;
  answers: string[];
}
export interface ChapterTwoGuideSection {
  id: string;
  title: string;
  explanation: string;
  note: string;
  diagrams?: { basic: PrepositionId[]; advanced: PrepositionId[] };
  exchanges: GuideExchange[];
  advancedExchanges?: GuideExchange[];
  soundPairs?: [string, string][];
}

export const chapterTwoGuide: ChapterTwoGuideSection[] = [
  {
    id: "prepositions",
    title: "Prepositions of Place",
    explanation: "Prepositions tell us where something is. Look at the ball and the bucket.",
    note: "In = inside. On = on top. Under = below. A2 and B1 add next to, behind, and between.",
    diagrams: { basic: ["in", "on", "under"], advanced: ["next to", "behind", "between"] },
    exchanges: [
      { prompt: "The ball is in the bucket.", answers: [] },
      { prompt: "The ball is on the bucket.", answers: [] },
      { prompt: "The ball is under the bucket.", answers: [] },
    ],
    advancedExchanges: [
      { prompt: "The ball is next to the bucket.", answers: [] },
      { prompt: "The ball is behind the bucket.", answers: [] },
      { prompt: "The ball is between the buckets.", answers: [] },
    ],
  },
  {
    id: "singular-plural",
    title: "Singular vs. Plural",
    explanation: "One thing: is → it’s. Two or more things: are → they’re.",
    note: "Use it for one thing and they for two or more things.",
    exchanges: [
      { prompt: "The soap is on the counter.", answers: ["It’s on the counter."] },
      { prompt: "The towels are under the sink.", answers: ["They’re under the sink."] },
    ],
  },
  {
    id: "where",
    title: "Asking “Where…?”",
    explanation: "Ask Where is (Where’s) for one thing. Ask Where are for two or more things.",
    note: "Where’s = Where is. Answer with It’s… or They’re… and a preposition.",
    exchanges: [
      {
        prompt: "Where is (Where’s) the pink comb?",
        spoken: "Where’s the pink comb?",
        answers: ["It’s in the sink."],
      },
      { prompt: "Where are the toothbrushes?", answers: ["They’re under the sink."] },
    ],
  },
  {
    id: "yes-no",
    title: "Yes/No Location Questions",
    explanation: "Start with Is or Are. Give a short answer, then the correct place.",
    note: "Short answers: Yes, it is. / No, it isn’t. Yes, they are. / No, they aren’t.",
    exchanges: [
      {
        prompt: "Is the shovel under the porch?",
        answers: ["Yes, it is.", "No, it isn’t. It’s in the bush."],
      },
      {
        prompt: "Are the buckets in the bush?",
        answers: ["Yes, they are.", "No, they aren’t. They’re on the porch."],
      },
    ],
  },
  {
    id: "there-rl",
    title: "There is / There are & /r/ vs /l/",
    explanation:
      "There is + one thing. There are + two or more things. Then listen for /r/ and /l/.",
    note: "For /r/, keep your tongue back and don’t touch the top of your mouth. For /l/, touch the top of your mouth just behind your teeth.",
    exchanges: [
      { prompt: "There is a bucket on the porch.", answers: [] },
      { prompt: "There are two balls in the yard.", answers: [] },
    ],
    soundPairs: [
      ["lake", "rake"],
      ["lights", "right"],
      ["lock", "rock"],
      ["long", "wrong"],
    ],
  },
];
