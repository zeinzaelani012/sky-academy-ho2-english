import { parTimes, type PictureCard, type StageDefinition } from "../stages";
import { chapterTwoVocabulary } from "./chapter-two-vocabulary";
import { chapterTwoStageOneTasks } from "./chapter-two-s1-vocabulary";
import { chapterTwoStageTwoTasks } from "./chapter-two-s2-grammar";
import { chapterTwoReadingPassages, chapterTwoStageThreeTasks } from "./chapter-two-s3-reading";
import { chapterTwoStageFourTasks } from "./chapter-two-s4-ants";
import { chapterTwoStageFiveTasks } from "./chapter-two-s5-listening";
import { chapterTwoStageSixTasks } from "./chapter-two-s6-speaking";
import { chapterTwoStageSevenTasks } from "./chapter-two-s7-phonics";
import { chapterTwoStageEightTasks } from "./chapter-two-s8-writing";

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
  7: {
    id: 7,
    badge: "STAGE 07",
    keyByTaskId: true,
    mechanic: "phonics-cliffs",
    mechanicName: "River & Leaf Cliffs",
    skillFocus: "Hearing, spelling and sorting /r/ and /l/ in whole words",
    phonicsSounds: {
      name: "r and l",
      intro: "R and L are different sounds. Your tongue moves in a different way for each one.",
      listen: "Listen to the whole word, then look at the tongue tips to help you.",
      demo: ["lake", "rake", "lights", "right", "rope", "fly"],
      labels: [
        { sound: "L — tongue touches behind top teeth", text: "lake, lights, fly" },
        { sound: "R — tongue curls back without touching", text: "rake, right, rope" },
      ],
      gapLabel: "r or l gap",
      teacherCue:
        "Say “lake” slowly with your tongue tip touching behind your top teeth, then “rake” with your tongue curled back and not touching. Ask students to watch and copy, then repeat with lights / right.",
    },
    opening: [
      "The river path climbs up to the River & Leaf Cliffs. The Clutter Magpie has mixed up the R and L signs on every rock!",
      "Listen to each whole word, look at the tongue tips, and fix the signs so the team can climb safely.",
    ],
    closing: [
      "Every sign is fixed. At the top of the cliffs, Sofia finds the Finder’s Desk — covered in empty clue cards.",
    ],
    par: parTimes,
    tasks: chapterTwoStageSevenTasks,
  },
  8: {
    id: 8,
    badge: "STAGE 08",
    keyByTaskId: true,
    mechanic: "writing-workshop",
    mechanicName: "Finder’s Desk",
    skillFocus: "Writing where things are with It’s / They’re and in, on, under, next to",
    opening: [
      "The Finder’s Desk is ready for the Guest Day. The team needs clear notes, charts and clue cards so every guest can find things.",
      "Write carefully. Some tasks are checked straight away; open writing is saved for your teacher to read.",
    ],
    closing: [
      "The desk is full of neat notes and clue cards. Up on the roof, something shiny flashes — the Clutter Magpie is waiting!",
    ],
    finale: {
      title: "Chapter 2 learning stages complete!",
      body: "The Clutter Magpie’s Rooftop Perch is now ready for this student and difficulty.",
    },
    readInstructions: true,
    quillSupport: {
      starters: "It’s in the … · They’re on the … · Welcome to … · First, look … · Next to the …",
      bankLabel: "Place word bank",
      bank: "in · on · under · next to · behind · between",
    },
    par: parTimes,
    tasks: chapterTwoStageEightTasks,
  },
};
