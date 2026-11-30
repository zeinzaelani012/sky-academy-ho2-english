import map from "@/assets/chapter-map.jpg";
import prologue from "@/assets/story-prologue.jpg";
import supply from "@/assets/story-supply-beach.jpg";
import woods from "@/assets/story-word-woods.jpg";
import library from "@/assets/story-reading-library.jpg";
import gardens from "@/assets/story-schedule-gardens.jpg";
import lake from "@/assets/story-listening-lake.jpg";
import theater from "@/assets/story-speaking-amphitheater.jpg";
import cliffs from "@/assets/story-phonics-cliffs.jpg";
import workshop from "@/assets/story-writing-workshop.jpg";
import approach from "@/assets/story-boss-approach.jpg";
import epilogue from "@/assets/story-epilogue.jpg";
import full from "@/assets/muddle-full.jpg";
import rage from "@/assets/muddle-rage.jpg";
import low from "@/assets/muddle-low.jpg";
export interface Illustration {
  src: string;
  alt: string;
}
export const chapterMap: Illustration = {
  src: map,
  alt: "Eight floating islands joined by a dotted cloud path: Supply Beach, Word Woods, Reading Library, Schedule Gardens, Listening Lake, Speaking Amphitheater, Phonics Cliffs, and Writing Workshop, leading to Muddle Observatory.",
};
export const narrativeArt = {
  prologue: {
    src: prologue,
    alt: "Four diverse classmates, including Amina in her hijab and Yusuf with glasses, and their kind teacher collect glowing timetable fragments from a brass projector.",
  },
  approach: {
    src: approach,
    alt: "The class team helps the friendly brass owl-like Muddle Master collect scrambled timetable pages outside Muddle Observatory.",
  },
  epilogue: {
    src: epilogue,
    alt: "Students and their teacher share a halal picnic of fruit, vegetable sandwiches, and juice at sunset, presenting a restored balanced class timetable.",
  },
} satisfies Record<string, Illustration>;
export const stageArt: Record<number, Illustration> = {
  1: {
    src: supply,
    alt: "Classmates sort mixed-up backpacks, notebooks, pencils, and other supplies on Supply Beach.",
  },
  2: {
    src: woods,
    alt: "Classmates match drifting subject pictograms to classrooms in leafy Word Woods.",
  },
  3: {
    src: library,
    alt: "The classmates read an illustrated schedule letter from a new student in the bright Reading Library.",
  },
  4: {
    src: gardens,
    alt: "Classmates plan timetable paths in Schedule Gardens, beside a clean, peaceful prayer-and-quiet room.",
  },
  5: {
    src: lake,
    alt: "Classmates listen to floating sound bubbles from a friendly brass audio-guide robot beside Listening Lake.",
  },
  6: {
    src: theater,
    alt: "Students confidently perform a polite pencil-borrowing role-play in Speaking Amphitheater.",
  },
  7: {
    src: cliffs,
    alt: "Students explore shell-shaped and sun-shaped sound stones along the safe path at Phonics Cliffs.",
  },
  8: {
    src: workshop,
    alt: "Students make illustrated postcards and a class-schedule poster among paper planes in Writing Workshop.",
  },
};
export type BossMood = "full" | "rage" | "low";
export const bossArt: Record<BossMood, Illustration> = {
  full: {
    src: full,
    alt: "The Muddle Master stands confidently: a round brass clockwork owl robot with teal eyes and a neat timetable satchel.",
  },
  rage: {
    src: rage,
    alt: "The same Muddle Master looks comically flustered, with orange-red eyes, spinning gear eyebrows, and a harmless swirl of blank paper.",
  },
  low: {
    src: low,
    alt: "The same Muddle Master looks tired and wobbly but hopeful, with dim teal eyes and a few loose gears beside his feet.",
  },
};
export function bossMood(gear: number): BossMood {
  return gear >= 2 ? "low" : gear === 1 ? "rage" : "full";
}
