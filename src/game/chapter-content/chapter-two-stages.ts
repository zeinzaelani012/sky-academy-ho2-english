import { parTimes, type PictureCard, type StageDefinition } from "../stages";
import { chapterTwoVocabulary } from "./chapter-two-vocabulary";
import { chapterTwoStageOneTasks } from "./chapter-two-s1-vocabulary";
import { chapterTwoStageTwoTasks } from "./chapter-two-s2-grammar";
import { chapterTwoReadingPassages, chapterTwoStageThreeTasks } from "./chapter-two-s3-reading";
import { chapterTwoStageFourTasks } from "./chapter-two-s4-ants";
import { chapterTwoStageFiveTasks } from "./chapter-two-s5-listening";
import { chapterTwoStageSixTasks } from "./chapter-two-s6-speaking";

const pictures: PictureCard[] = chapterTwoVocabulary.flatMap((word) =>
  word.image ? [{ id: word.id, word: word.word, image: word.image, alt: word.alt }] : [],
);

export const chapterTwoStageDefinitions: Record<number, StageDefinition> = {
  1: {
    id: 1,
    badge: "STAGE 01",
    keyByTaskId: true,
    mechanic: "picture-pack",
    mechanicName: "Finder’s Basket",
    skillFocus: "Washroom, cottage, yard and courtyard words",
    pictures,
    packLabel: "Finder’s basket",
    opening: [
      "The Guest Cottage washroom is a muddle! The Clutter Magpie has dropped soap, combs and towels everywhere — and some yard things too.",
      "Amina holds the Finder’s Basket. Read each clue, find the right card, and put it in the basket so the team can tidy up.",
    ],
    closing: [
      "The washroom sparkles and the yard is neat again. Chen spots a trail of tiny feathers leading to the porch.",
    ],
    par: parTimes,
    tasks: chapterTwoStageOneTasks,
  },
  2: {
    id: 2,
    badge: "STAGE 02",
    keyByTaskId: true,
    mechanic: "sentence-bridge",
    mechanicName: "Preposition Porch",
    skillFocus: "In, on, under, next to, behind, between · It’s / They’re · Where is / Where are",
    opening: [
      "On the Preposition Porch, the Magpie has left a pile of muddled sentences. Is the shovel in the bush, on the porch, or under it?",
      "Bilal reads each sentence. Look at the picture and choose the words that say exactly where things are.",
    ],
    closing: [
      "Every sentence now says exactly where things are. Sofia finds a folded letter tucked behind the porch swing.",
    ],
    par: parTimes,
    tasks: chapterTwoStageTwoTasks,
  },
  3: {
    id: 3,
    badge: "STAGE 03",
    keyByTaskId: true,
    mechanic: "evidence-explorer",
    mechanicName: "Letter Detective",
    skillFocus: "Reading notes, letters and clue maps for exact locations",
    opening: [
      "Three notes are waiting at the Guest Cottage: a welcome note, a busy-morning story and a treasure map of clues.",
      "Read carefully. Choose the sentence that proves your answer, then choose the answer.",
    ],
    closing: [
      "Every note is read and every clue checked. The last clue points across the garden to the glass Ant Observatory.",
    ],
    par: parTimes,
    tasks: chapterTwoStageThreeTasks,
    passages: chapterTwoReadingPassages,
  },
  4: {
    id: 4,
    badge: "STAGE 04",
    keyByTaskId: true,
    mechanic: "sentence-bridge",
    mechanicName: "Ant Observatory",
    skillFocus: "Ant colonies, ant hills, ant farms and spatial clues",
    opening: [
      "Inside the Ant Observatory, Teacher Farah shows the team a busy ant colony. The ants are small, but their home is big!",
      "Use the diagram beside each question. Find the rooms, the tunnels, the ant hill and the glass ant farm.",
    ],
    closing: [
      "The team understands the whole colony — from the ant hill to the queen’s room. Outside, an echo drifts across the courtyard…",
    ],
    par: parTimes,
    tasks: chapterTwoStageFourTasks,
  },
  5: {
    id: 5,
    badge: "STAGE 05",
    keyByTaskId: true,
    scriptHeading: "Sky Academy: Finding Things — Chapter 2",
    mechanic: "sound-sonar",
    mechanicName: "Echo Listening",
    skillFocus: "Listening for where things are, corrections and science facts",
    pictures,
    opening: [
      "Voices are bouncing around the Echo Courtyard! Amina, Bilal, Chen and Sofia are calling out clues about the missing Guest Day things.",
      "Press Play Audio and listen carefully. You can replay each echo as many times as you need before you choose.",
    ],
    closing: [
      "Every echo has been heard and every clue followed. Teacher Farah smiles: “Now let’s share our clues out loud!”",
    ],
    par: parTimes,
    tasks: chapterTwoStageFiveTasks,
  },
  6: {
    id: 6,
    badge: "STAGE 06",
    keyByTaskId: true,
    mechanic: "role-play-spotlight",
    mechanicName: "Clue Amphitheater",
    skillFocus: "Saying, asking and answering where things are",
    pictures,
    opening: [
      "The Clue Amphitheater is ready for the Guest Day clue show. Each card shows a picture, a sentence frame and a role to play.",
      "Speak clearly to the class. Your teacher listens and chooses Nailed it, Good or Try Again.",
    ],
    closing: [
      "What a clue show! Every clear sentence helped the team. Chen points to the river path: “The Magpie dropped more things by the cliffs!”",
    ],
    par: parTimes,
    tasks: chapterTwoStageSixTasks,
  },
};
