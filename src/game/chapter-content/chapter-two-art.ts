import map from "@/assets/ch2/ch2-map.webp";
import prologue from "@/assets/ch2/ch2-prologue.webp";
import swoop from "@/assets/ch2/ch2-magpie-swoop.webp";
import washroom from "@/assets/ch2/ch2-washroom.webp";
import courtyard from "@/assets/ch2/ch2-courtyard.webp";
import observatory from "@/assets/ch2/ch2-ant-observatory.webp";
import epilogue from "@/assets/ch2/ch2-epilogue.webp";
import bossFull from "@/assets/ch2/ch2-boss-full.webp";
import bossRage from "@/assets/ch2/ch2-boss-rage.webp";
import bossLow from "@/assets/ch2/ch2-boss-low.webp";
import sink from "@/assets/ch2/vocabulary/sink.webp";
import shower from "@/assets/ch2/vocabulary/shower.webp";
import counter from "@/assets/ch2/vocabulary/counter.webp";
import toilet from "@/assets/ch2/vocabulary/toilet.webp";
import comb from "@/assets/ch2/vocabulary/comb.webp";
import towel from "@/assets/ch2/vocabulary/towel.webp";
import toothbrush from "@/assets/ch2/vocabulary/toothbrush.webp";
import soap from "@/assets/ch2/vocabulary/soap.webp";
import yard from "@/assets/ch2/vocabulary/yard.webp";
import porch from "@/assets/ch2/vocabulary/porch.webp";
import swingSet from "@/assets/ch2/vocabulary/swing-set.webp";
import bush from "@/assets/ch2/vocabulary/bush.webp";
import ball from "@/assets/ch2/vocabulary/ball.webp";
import shovel from "@/assets/ch2/vocabulary/shovel.webp";
import bucket from "@/assets/ch2/vocabulary/bucket.webp";
import rope from "@/assets/ch2/vocabulary/rope.webp";
import antColony from "@/assets/ch2/vocabulary/ant-colony.webp";
import antHill from "@/assets/ch2/vocabulary/ant-hill.webp";
import antFarm from "@/assets/ch2/vocabulary/ant-farm.webp";
import queen from "@/assets/ch2/vocabulary/queen.webp";
import tunnel from "@/assets/ch2/vocabulary/tunnel.webp";
import cabinet from "@/assets/ch2/vocabulary/cabinet.webp";
import shelf from "@/assets/ch2/vocabulary/shelf.webp";
import type { Illustration } from "../illustrations";

export const chapterTwoMap: Illustration = {
  src: map,
  alt: "A sunny aerial map of Sky Academy’s Guest Day grounds: the Guest Cottage, Tidy Washroom Wing, Garden Porch, Courtyard Swing Set, Ant Observatory glasshouse, Echo Courtyard, Clue Amphitheater, River & Leaf Cliffs, Finder’s Desk Pavilion, and the Clutter Magpie’s Rooftop Perch.",
};

export const chapterTwoScenes = {
  prologue: {
    src: prologue,
    alt: "Amina in her hijab, Bilal, Chen, Sofia, and their kind teacher get the Guest Cottage and Courtyard Garden ready for Guest Day.",
  },
  swoop: {
    src: swoop,
    alt: "The cheeky clockwork Clutter Magpie swoops past the porch with a toothbrush, a comb, and a rope sticking out of its brass satchel.",
  },
  washroom: {
    src: washroom,
    alt: "A bright, tidy washroom counter with a sink, soap, folded towels on a hook, and an open cabinet.",
  },
  courtyard: {
    src: courtyard,
    alt: "A sunny courtyard with a porch, a swing set, round bushes, a shovel, a bucket, and a ball.",
  },
  observatory: {
    src: observatory,
    alt: "The Ant Observatory with a glass ant farm and a cross-section of an ant colony underground.",
  },
  epilogue: {
    src: epilogue,
    alt: "A happy Guest Day celebration in the courtyard with every item back in place and the friendly magpie resting on the porch rail.",
  },
} satisfies Record<string, Illustration>;

export const chapterTwoBossArt = {
  full: {
    src: bossFull,
    alt: "The Clutter Magpie stands proudly: a playful clockwork magpie with brass wings, a monocle, and an overflowing satchel.",
  },
  rage: {
    src: bossRage,
    alt: "The Clutter Magpie looks flustered, with whirring gears, ruffled metal feathers, and hidden objects swirling around it.",
  },
  low: {
    src: bossLow,
    alt: "The Clutter Magpie sits dizzily on its perch, kindly handing back the missing supplies.",
  },
} satisfies Record<"full" | "rage" | "low", Illustration>;

export const chapterTwoVocabularyImages: Record<string, string> = {
  sink,
  shower,
  counter,
  toilet,
  comb,
  towel,
  toothbrush,
  soap,
  yard,
  porch,
  "swing-set": swingSet,
  bush,
  ball,
  shovel,
  bucket,
  rope,
  "ant-colony": antColony,
  "ant-hill": antHill,
  "ant-farm": antFarm,
  queen,
  tunnel,
  cabinet,
  shelf,
};
