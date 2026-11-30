import type { Difficulty } from "./content";
import gym from "@/assets/vocabulary/gym.jpg";
import computers from "@/assets/vocabulary/computers.jpg";
import music from "@/assets/vocabulary/music.jpg";
import science from "@/assets/vocabulary/science.jpg";
import geography from "@/assets/vocabulary/geography.jpg";
import math from "@/assets/vocabulary/math.jpg";
import english from "@/assets/vocabulary/english.jpg";
import art from "@/assets/vocabulary/art.jpg";
import backpack from "@/assets/vocabulary/backpack.jpg";
import notebook from "@/assets/vocabulary/notebook.jpg";
import pencil from "@/assets/vocabulary/pencil.jpg";
import pen from "@/assets/vocabulary/pen.jpg";
import eraser from "@/assets/vocabulary/eraser.jpg";
import ruler from "@/assets/vocabulary/ruler.jpg";
import coloredPencils from "@/assets/vocabulary/colored-pencils.jpg";
import glue from "@/assets/vocabulary/glue.jpg";
import scissors from "@/assets/vocabulary/scissors.jpg";
import calculator from "@/assets/vocabulary/calculator.jpg";
import sportsShoes from "@/assets/vocabulary/sports-shoes.jpg";
import paintbrush from "@/assets/vocabulary/paintbrush.jpg";
import tablet from "@/assets/vocabulary/tablet.jpg";
import schedule from "@/assets/vocabulary/class-schedule.jpg";
export type VocabularyCategory = "School Subjects" | "Class Supplies";
export interface VocabularyItem {
  id: string;
  word: string;
  category: VocabularyCategory;
  image: string;
  alt: string;
  meanings: Record<Difficulty, string>;
  example: string;
}
const rows: [string, string, VocabularyCategory, string, string, string, string, string, string][] =
  [
    [
      "gym",
      "Gym",
      "School Subjects",
      gym,
      "Sports shoes and a football.",
      "A class for sports.",
      "A class where we exercise and play sports.",
      "Physical education: a subject that develops fitness, movement, and teamwork.",
      "We have gym on Tuesday.",
    ],
    [
      "computers",
      "Computers",
      "School Subjects",
      computers,
      "A desktop computer, keyboard, and mouse.",
      "A class about computers.",
      "A class where we learn to use computers.",
      "A subject where we use digital tools and learn computing skills.",
      "We have computers after English.",
    ],
    [
      "music",
      "Music",
      "School Subjects",
      music,
      "An acoustic guitar and a tambourine.",
      "A class about sounds and songs.",
      "A class where we sing and play instruments.",
      "A subject where we explore rhythm, melody, and musical instruments.",
      "She has music on Wednesday.",
    ],
    [
      "science",
      "Science",
      "School Subjects",
      science,
      "A microscope and three safely colored flasks.",
      "A class about how things work.",
      "A class where we explore plants, materials, and the world.",
      "A subject that uses observation and experiments to explain the natural world.",
      "We have science on Monday.",
    ],
    [
      "geography",
      "Geography",
      "School Subjects",
      geography,
      "A globe and a folded map without written labels.",
      "A class about places.",
      "A class where we learn about countries, land, and maps.",
      "A subject about places, environments, and the people who live in them.",
      "He has geography before art.",
    ],
    [
      "math",
      "Math",
      "School Subjects",
      math,
      "A calculator and geometric shapes.",
      "A class about numbers and shapes.",
      "A class where we work with numbers, shapes, and problems.",
      "A subject that explores quantities, patterns, shapes, and logical problem-solving.",
      "The class has math first.",
    ],
    [
      "english",
      "English",
      "School Subjects",
      english,
      "An open book and an empty speech bubble.",
      "A class for learning English.",
      "A class where we read, write, listen, and speak in English.",
      "A subject that develops communication through English reading, writing, listening, and speaking.",
      "Do you have English today?",
    ],
    [
      "art",
      "Art",
      "School Subjects",
      art,
      "A paint palette, paintbrush, and colored pencils.",
      "A class for drawing and painting.",
      "A class where we make pictures and other creative work.",
      "A subject where we express ideas through drawing, painting, and other creative forms.",
      "On Friday, we have art, a short prayer break, and then science.",
    ],
    [
      "backpack",
      "Backpack",
      "Class Supplies",
      backpack,
      "A teal backpack with pockets and shoulder straps.",
      "A bag for school things.",
      "A bag you carry on your back for your school supplies.",
      "A bag with shoulder straps used to carry books, supplies, and other belongings.",
      "I have a notebook in my backpack.",
    ],
    [
      "notebook",
      "Notebook",
      "Class Supplies",
      notebook,
      "A blue spiral notebook with a plain cover.",
      "A book for writing.",
      "A book with pages for writing notes.",
      "A book of blank or lined pages for recording notes, ideas, and classwork.",
      "She has a notebook for science.",
    ],
    [
      "pencil",
      "Pencil",
      "Class Supplies",
      pencil,
      "A sharpened yellow wooden pencil.",
      "Something for writing or drawing.",
      "A writing tool with a point that you can erase.",
      "A writing and drawing tool with an erasable graphite core.",
      "Can I borrow your pencil?",
    ],
    [
      "pen",
      "Pen",
      "Class Supplies",
      pen,
      "A blue ink pen with a brass tip.",
      "Something for writing in ink.",
      "A tool that writes with ink.",
      "A writing tool that applies ink, usually leaving a permanent mark.",
      "He has a blue pen.",
    ],
    [
      "eraser",
      "Eraser",
      "Class Supplies",
      eraser,
      "A coral rectangular eraser.",
      "Something to rub out pencil marks.",
      "A small tool that removes pencil marks.",
      "A rubber tool used to remove graphite marks from paper.",
      "I don’t have an eraser.",
    ],
    [
      "ruler",
      "Ruler",
      "Class Supplies",
      ruler,
      "A wooden ruler with measurement tick marks.",
      "Something for straight lines.",
      "A straight tool for measuring and drawing lines.",
      "A straight-edged instrument used to measure length and draw precise lines.",
      "We have a ruler for math.",
    ],
    [
      "colored-pencils",
      "Colored pencils",
      "Class Supplies",
      coloredPencils,
      "A bundle of pencils in different colors.",
      "Pencils in many colors.",
      "Pencils we use to color and draw pictures.",
      "Drawing tools with colored cores used for illustrations and creative work.",
      "The class has colored pencils for art.",
    ],
    [
      "glue",
      "Glue",
      "Class Supplies",
      glue,
      "A white glue bottle with a teal cap.",
      "Something to stick things together.",
      "A sticky material that joins paper or other things.",
      "An adhesive used to attach materials such as paper and card.",
      "Could I borrow your glue, please?",
    ],
    [
      "scissors",
      "Scissors",
      "Class Supplies",
      scissors,
      "Safe round-tip scissors with teal handles.",
      "A tool for cutting paper.",
      "A tool with two blades for cutting paper safely.",
      "A two-bladed cutting tool; classroom scissors have rounded tips for safe use.",
      "She doesn’t have scissors in her backpack.",
    ],
    [
      "calculator",
      "Calculator",
      "Class Supplies",
      calculator,
      "A teal calculator with blank buttons and display.",
      "Something that helps with numbers.",
      "A small device that helps us work out number problems.",
      "An electronic device used to perform mathematical calculations.",
      "Does he have a calculator?",
    ],
    [
      "sports-shoes",
      "Sports shoes",
      "Class Supplies",
      sportsShoes,
      "A pair of teal sports shoes.",
      "Shoes for running and games.",
      "Comfortable shoes we wear for sports and exercise.",
      "Footwear designed to support movement during physical activity.",
      "I have sports shoes for gym.",
    ],
    [
      "paintbrush",
      "Paintbrush",
      "Class Supplies",
      paintbrush,
      "A paintbrush with a teal handle and brass ferrule.",
      "A brush for painting.",
      "A tool with soft bristles that puts paint on paper.",
      "A handled brush used to apply paint to paper or another surface.",
      "You can borrow my paintbrush instead.",
    ],
    [
      "tablet",
      "Tablet",
      "Class Supplies",
      tablet,
      "A tablet computer with a blank teal screen.",
      "A small computer with a screen.",
      "A flat computer that you use by touching its screen.",
      "A portable touchscreen computer used for reading, drawing, and other digital tasks.",
      "We have a tablet in computers class.",
    ],
    [
      "class-schedule",
      "Class schedule",
      "Class Supplies",
      schedule,
      "A colorful timetable grid and a clock without numbers.",
      "A plan of our classes.",
      "A plan showing the days and times of our classes.",
      "A timetable that organizes class subjects, times, and breaks throughout the week.",
      "What class do we have after English?",
    ],
  ];
export const vocabulary: VocabularyItem[] = rows.map(
  ([id, word, category, image, alt, easy, core, challenging, example]) => ({
    id,
    word,
    category,
    image,
    alt,
    meanings: { easy, core, challenging },
    example,
  }),
);
export function filterVocabulary(
  query: string,
  category: VocabularyCategory | "All",
): VocabularyItem[] {
  const search = query.trim().toLocaleLowerCase("en");
  return vocabulary.filter(
    (v) =>
      (category === "All" || v.category === category) &&
      (!search ||
        `${v.word} ${v.example} ${v.meanings.core}`.toLocaleLowerCase("en").includes(search)),
  );
}
export const stageVocabulary: Record<number, string[]> = {
  1: ["backpack", "notebook", "pencil"],
  2: ["science", "math", "english"],
  3: ["class-schedule", "geography", "art"],
  4: ["class-schedule", "science"],
  5: ["music", "computers"],
  6: ["pencil", "glue", "paintbrush"],
  7: ["sports-shoes", "scissors"],
  8: ["notebook", "pen", "class-schedule"],
};
