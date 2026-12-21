import type { Difficulty } from "../content";
import type { StageTask } from "../stages";

/**
 * Chapter 2 “Finding Things” — Stage 8 Finder’s Desk (writing).
 * Tasks 1–7 per level are structured (auto-checked with isCorrectWritingAnswer);
 * tasks 8–10 are open compositions for teacher review.
 * Contraction variants (It’s / It is, They’re / They are, isn’t / is not, aren’t / are not)
 * are listed explicitly in `accepted` because grading does not expand contractions.
 */

const structuredSkill = "Writing where things are with It’s / They’re and place words";
const openSkill = "Original Finder’s Desk writing";

function writing(
  id: string,
  prompt: string,
  answer: string,
  hint: string,
  explain: string,
  spec: NonNullable<StageTask["writing"]>,
  extra: Partial<StageTask> = {},
): StageTask {
  return {
    id,
    prompt,
    answer,
    hint,
    explain,
    skill: spec.open ? openSkill : structuredSkill,
    writing: spec.open ? { ...spec, findingChecks: true } : spec,
    ...extra,
  };
}

const structured = (
  id: string,
  prompt: string,
  answer: string,
  hint: string,
  explain: string,
  wordBank: string[] = [],
  accepted: string[] = [],
) =>
  writing(
    id,
    prompt,
    answer,
    hint,
    explain,
    {
      wordBank,
      support: [
        "Use It’s (It is) for one thing and They’re (They are) for two or more things.",
        "Use in, on, under, next to, behind, or between to say where.",
      ],
    },
    { accepted },
  );

const openReview =
  "Your writing is submitted for teacher review. The checklist gives friendly ideas; it is not a grammar grade.";

const finderTasks: Record<Difficulty, StageTask[]> = {
  easy: [
    structured(
      "ch2-a1-s8-task01",
      "Complete with in, on, or under. Clue: the soap sits on top of the counter. The soap is ___ the counter.",
      "on",
      "On top of something means on.",
      "The soap is on the counter. On means on top of a surface.",
      ["in", "on", "under"],
      ["The soap is on the counter."],
    ),
    structured(
      "ch2-a1-s8-task02",
      "Write the missing thing. Clue: you dry your hands and face with it. The ___ is next to the sink.",
      "towel",
      "Think of the soft cloth in the washroom.",
      "The towel is next to the sink. We dry our hands with a towel.",
      ["towel", "soap", "comb"],
      ["The towel is next to the sink."],
    ),
    structured(
      "ch2-a1-s8-task03",
      "Complete with in, on, or under. Clue: the ball rolled below the bench and is on the ground. The ball is ___ the bench.",
      "under",
      "Below something means under.",
      "The ball is under the bench. Under means below.",
      ["in", "on", "under"],
      ["The ball is under the bench."],
    ),
    structured(
      "ch2-a1-s8-task04",
      "Thing | Where? chart. Thing: textbook (one) | Where?: in the backpack. Write the Where? sentence with It’s or They’re.",
      "It’s in the backpack.",
      "One textbook takes It’s.",
      "It’s in the backpack. It is in the backpack is also correct.",
      ["It’s", "They’re", "in", "the", "backpack"],
      ["It is in the backpack."],
    ),
    structured(
      "ch2-a1-s8-task05",
      "Thing | Where? chart. Thing: pencils (three) | Where?: on the desk. Write the Where? sentence with It’s or They’re.",
      "They’re on the desk.",
      "Three pencils are more than one, so use They’re.",
      "They’re on the desk. They are on the desk is also correct.",
      ["It’s", "They’re", "on", "the", "desk"],
      ["They are on the desk."],
    ),
    structured(
      "ch2-a1-s8-task06",
      "Unscramble the sentence: counter / soap / the / on / is / The",
      "The soap is on the counter.",
      "Start with The soap is, then say where.",
      "The soap is on the counter.",
      ["counter", "soap", "the", "on", "is", "The"],
    ),
    structured(
      "ch2-a1-s8-task07",
      "Unscramble the sentence about the shovels: the / They’re / bucket / in",
      "They’re in the bucket.",
      "Start with They’re, then the place word.",
      "They’re in the bucket. They are in the bucket is also correct.",
      ["the", "They’re", "bucket", "in"],
      ["They are in the bucket."],
    ),
    writing(
      "ch2-a1-s8-task08",
      "Classroom Check: make a 2-row Thing | Where? chart about two real things in your classroom. Write one sentence for each row.",
      "Original response",
      "Look around your classroom. Pick two things and say where they are.",
      openReview,
      {
        open: true,
        wordBank: ["textbook", "notebook", "pencil", "backpack", "desk", "shelf", "bag"],
        support: [
          "Used It’s or They’re?",
          "Used in / on / under / next to?",
          "Capital letter and full stop?",
        ],
        frames: ["Thing: ___ | Where?: ___", "It’s ___ the ___.", "They’re ___ the ___."],
        minSentences: 2,
      },
      {
        model:
          "Thing: notebook | Where?: on the desk. It’s on the desk. Thing: pencils | Where?: in the backpack. They’re in the backpack.",
      },
    ),
    writing(
      "ch2-a1-s8-task09",
      "Picture Caption: the Guest Cottage washroom picture shows a towel and a bar of soap. Write 2 sentences that say where the towel and the soap are.",
      "Original response",
      "Choose a place for each thing: the sink, the counter, the shelf, or the hook.",
      openReview,
      {
        open: true,
        wordBank: ["towel", "soap", "sink", "counter", "shelf", "hook", "next to", "on"],
        support: [
          "Wrote about the towel and the soap?",
          "Used in / on / under / next to?",
          "Capital letter and full stop?",
        ],
        frames: ["The towel is ___ the ___.", "The soap is ___ the ___."],
        minSentences: 2,
        maxSentences: 3,
      },
      { model: "The towel is on the hook. The soap is next to the sink." },
    ),
    writing(
      "ch2-a1-s8-task10",
      "Courtyard Spot: write 2 sentences about where a ball or a shovel is in the academy courtyard.",
      "Original response",
      "Think of the bench, the tree, the bush, or the plant pots.",
      openReview,
      {
        open: true,
        wordBank: ["ball", "shovel", "bench", "tree", "bush", "plant pot", "under", "next to"],
        support: [
          "Used It’s or They’re?",
          "Used in / on / under / next to?",
          "Capital letter and full stop?",
        ],
        frames: ["The ___ is ___ the ___.", "It’s ___ the ___."],
        minSentences: 2,
        maxSentences: 3,
      },
      { model: "The ball is under the bench. The shovel is next to the tree." },
    ),
  ],
  core: [
    structured(
      "ch2-a2-s8-task01",
      "Build a Where question about one thing. Words: comb / the / Where / is",
      "Where is the comb?",
      "Start with Where is and end with a question mark.",
      "Where is the comb? Where’s the comb? is also correct.",
      ["comb", "the", "Where", "is"],
      ["Where’s the comb?"],
    ),
    structured(
      "ch2-a2-s8-task02",
      "Build a Where question about more than one thing. Words: towels / clean / the / Where / are",
      "Where are the clean towels?",
      "Two or more things take Where are.",
      "Where are the clean towels? Towels is plural, so use are.",
      ["towels", "clean", "the", "Where", "are"],
    ),
    structured(
      "ch2-a2-s8-task03",
      "Answer “Is the soap on the sink?” Clue: no — the soap is really under the sink. Write a negative short answer, then a correct sentence with It’s.",
      "No, it isn’t. It’s under the sink.",
      "Say No, it isn’t. Then use It’s to give the right place.",
      "No, it isn’t. It’s under the sink. The full forms is not and It is are also correct.",
      ["No", "it", "isn’t", "It’s", "under", "the sink"],
      [
        "No, it isn’t. It is under the sink.",
        "No, it is not. It’s under the sink.",
        "No, it is not. It is under the sink.",
        "No, it’s not. It’s under the sink.",
        "No, it’s not. It is under the sink.",
      ],
    ),
    structured(
      "ch2-a2-s8-task04",
      "Answer “Are the toothbrushes in the cup?” Clue: no — the toothbrushes are really next to the cup. Write a negative short answer, then a correct sentence with They’re.",
      "No, they aren’t. They’re next to the cup.",
      "Toothbrushes are plural: aren’t and They’re.",
      "No, they aren’t. They’re next to the cup. The full forms are not and They are are also correct.",
      ["No", "they", "aren’t", "They’re", "next to", "the cup"],
      [
        "No, they aren’t. They are next to the cup.",
        "No, they are not. They’re next to the cup.",
        "No, they are not. They are next to the cup.",
        "No, they’re not. They’re next to the cup.",
        "No, they’re not. They are next to the cup.",
      ],
    ),
    structured(
      "ch2-a2-s8-task05",
      "Scene: in the Guest Cottage washroom, the soap is on the shelf, the towels are on the hook, and the comb is in the drawer. Write the three chart sentences in order (soap, towels, comb) with It’s or They’re.",
      "It’s on the shelf. They’re on the hook. It’s in the drawer.",
      "Soap and comb are one thing each (It’s); towels are more than one (They’re).",
      "It’s on the shelf. They’re on the hook. It’s in the drawer.",
      ["It’s", "They’re", "on the shelf", "on the hook", "in the drawer"],
      [
        "It is on the shelf. They’re on the hook. It’s in the drawer.",
        "It’s on the shelf. They are on the hook. It’s in the drawer.",
        "It’s on the shelf. They’re on the hook. It is in the drawer.",
        "It is on the shelf. They are on the hook. It’s in the drawer.",
        "It is on the shelf. They’re on the hook. It is in the drawer.",
        "It’s on the shelf. They are on the hook. It is in the drawer.",
        "It is on the shelf. They are on the hook. It is in the drawer.",
      ],
    ),
    structured(
      "ch2-a2-s8-task06",
      "Fix the singular/plural error in this Guest Cottage note: The towels is on the bed.",
      "The towels are on the bed.",
      "Towels is plural, so the verb changes.",
      "The towels are on the bed. More than one towel takes are.",
      ["The", "towels", "are", "is", "on the bed"],
    ),
    structured(
      "ch2-a2-s8-task07",
      "Fix this Guest Cottage note. There is only ONE spare toothbrush: They’re in the drawer next to the sink.",
      "It’s in the drawer next to the sink.",
      "One toothbrush takes It’s, not They’re.",
      "It’s in the drawer next to the sink. It is in the drawer next to the sink is also correct.",
      ["It’s", "They’re", "in the drawer", "next to", "the sink"],
      ["It is in the drawer next to the sink."],
    ),
    writing(
      "ch2-a2-s8-task08",
      "Classroom Chart: make a 4-row Thing | Where? chart about your classroom. Write an It’s or They’re sentence for each thing.",
      "Original response",
      "Mix one-thing rows (It’s) and more-than-one rows (They’re).",
      openReview,
      {
        open: true,
        wordBank: [
          "textbook",
          "notebooks",
          "pencils",
          "backpack",
          "desk",
          "shelf",
          "board",
          "in",
          "on",
          "under",
          "next to",
        ],
        support: [
          "Four things in the chart?",
          "Used It’s for one thing and They’re for two or more?",
          "Used in / on / under / next to?",
          "Capital letter and full stop?",
        ],
        frames: ["Thing: ___ | Where?: ___", "It’s ___ the ___.", "They’re ___ the ___."],
        minSentences: 4,
      },
      {
        model:
          "Textbook: It’s on the teacher’s desk. Pencils: They’re in the pencil cup. Backpack: It’s under my chair. Notebooks: They’re on the shelf next to the door.",
      },
    ),
    writing(
      "ch2-a2-s8-task09",
      "Guest Cottage Welcome Note: write 3–4 sentences to a visiting friend. Tell them where the washroom, the soap, the clean towels, and the spare toothbrushes are.",
      "Original response",
      "Start with a friendly welcome, then give each place.",
      openReview,
      {
        open: true,
        wordBank: [
          "washroom",
          "soap",
          "clean towels",
          "spare toothbrushes",
          "next to",
          "on",
          "in",
          "under",
        ],
        support: [
          "Said where the washroom, soap, towels, and toothbrushes are?",
          "Used It’s or They’re?",
          "Used in / on / under / next to?",
          "Capital letter and full stop?",
        ],
        frames: [
          "Welcome to the Guest Cottage!",
          "The washroom is ___.",
          "The soap is ___.",
          "The clean towels are ___.",
        ],
        minSentences: 3,
        maxSentences: 4,
      },
      {
        model:
          "Welcome to the Guest Cottage, Sara! The washroom is next to your room, and the soap is on the sink. The clean towels are on the shelf. The spare toothbrushes are in the drawer.",
      },
    ),
    writing(
      "ch2-a2-s8-task10",
      "Ant Facts: write 3 factual sentences about ant colonies, ant hills, or ant farms. Use in, on, or under.",
      "Original response",
      "Think about where ants live and where an ant hill is.",
      openReview,
      {
        open: true,
        wordBank: [
          "ants",
          "colony",
          "ant hill",
          "ant farm",
          "nest",
          "tunnels",
          "in",
          "on",
          "under",
        ],
        support: [
          "Three true facts about ants?",
          "Used in / on / under?",
          "Capital letter and full stop?",
        ],
        frames: ["Ants live ___ the ___.", "An ant hill is ___ the ___.", "In an ant farm, ___."],
        minSentences: 3,
        maxSentences: 4,
      },
      {
        model:
          "Many ants live in a colony under the ground. An ant hill is on top of the nest. In an ant farm, the ants dig tunnels in the sand.",
      },
    ),
  ],
  challenging: [
    structured(
      "ch2-b1-s8-task01",
      "Combine the two clue cards into one sentence with “, and”. Clue 1: The shovel is behind the bush. Clue 2: The buckets are on the porch.",
      "The shovel is behind the bush, and the buckets are on the porch.",
      "Keep both clues; join them with a comma and and.",
      "The shovel is behind the bush, and the buckets are on the porch. The second clue starts with a small t after and.",
      ["The shovel", "behind the bush", "and", "the buckets", "on the porch"],
      ["The shovel is behind the bush and the buckets are on the porch."],
    ),
    structured(
      "ch2-b1-s8-task02",
      "Combine with “, but” using isn’t and it’s. Clue 1: The rope is not in the shed. Clue 2: The rope is between the two trees.",
      "The rope isn’t in the shed, but it’s between the two trees.",
      "Say where it isn’t, then use but and it’s for where it is.",
      "The rope isn’t in the shed, but it’s between the two trees. The full forms is not and it is are also correct.",
      ["The rope", "isn’t", "in the shed", "but", "it’s", "between the two trees"],
      [
        "The rope isn’t in the shed, but it is between the two trees.",
        "The rope is not in the shed, but it’s between the two trees.",
        "The rope is not in the shed, but it is between the two trees.",
        "The rope isn’t in the shed but it’s between the two trees.",
        "The rope isn’t in the shed but it is between the two trees.",
        "The rope is not in the shed but it’s between the two trees.",
        "The rope is not in the shed but it is between the two trees.",
      ],
    ),
    structured(
      "ch2-b1-s8-task03",
      "Rewrite this messy note as one neat sentence starting with It’s (one bar of soap): “soap?? next 2 the towels”",
      "It’s next to the towels.",
      "Change 2 to the word to, and start with a capital letter.",
      "It’s next to the towels. It is next to the towels is also correct.",
      ["It’s", "next to", "the towels"],
      ["It is next to the towels."],
    ),
    structured(
      "ch2-b1-s8-task04",
      "Rewrite this messy note as one neat sentence starting with They’re: “toothbrushes - behind cup!!”",
      "They’re behind the cup.",
      "Add the before cup and finish with one full stop.",
      "They’re behind the cup. They are behind the cup is also correct.",
      ["They’re", "behind", "the cup"],
      ["They are behind the cup."],
    ),
    structured(
      "ch2-b1-s8-task05",
      "Rewrite this messy note as one neat sentence starting with It’s (one comb): “comb = between soap + towel”",
      "It’s between the soap and the towel.",
      "Between joins two places with and; add the before each noun.",
      "It’s between the soap and the towel. It is between the soap and the towel is also correct.",
      ["It’s", "between", "the soap", "and", "the towel"],
      ["It is between the soap and the towel."],
    ),
    structured(
      "ch2-b1-s8-task06",
      "Correct the four mistakes in this Clutter Magpie clue card: the Magpie took the soap. Its behind the towels. The pencils is under the bench. They’re next too the ball.",
      "The Magpie took the soap. It’s behind the towels. The pencils are under the bench. They’re next to the ball.",
      "Check the capital letter, the apostrophe in It’s, is/are, and to/too.",
      "The Magpie took the soap. It’s behind the towels. The pencils are under the bench. They’re next to the ball.",
      ["The", "It’s", "are", "to"],
      [
        "The Magpie took the soap. It is behind the towels. The pencils are under the bench. They’re next to the ball.",
        "The Magpie took the soap. It’s behind the towels. The pencils are under the bench. They are next to the ball.",
        "The Magpie took the soap. It is behind the towels. The pencils are under the bench. They are next to the ball.",
      ],
    ),
    structured(
      "ch2-b1-s8-task07",
      "Courtyard clues: the ball is not on the grass — it rolled under the bench. The buckets are next to the tap. The shovel is between the buckets and the wall. Write the three Where? chart sentences in order (ball, buckets, shovel) with It’s or They’re.",
      "It’s under the bench. They’re next to the tap. It’s between the buckets and the wall.",
      "Ball and shovel take It’s; buckets take They’re. Use the true place for the ball.",
      "It’s under the bench. They’re next to the tap. It’s between the buckets and the wall.",
      ["It’s", "They’re", "under the bench", "next to the tap", "between", "and the wall"],
      [
        "It is under the bench. They’re next to the tap. It’s between the buckets and the wall.",
        "It’s under the bench. They are next to the tap. It’s between the buckets and the wall.",
        "It’s under the bench. They’re next to the tap. It is between the buckets and the wall.",
        "It is under the bench. They are next to the tap. It’s between the buckets and the wall.",
        "It is under the bench. They’re next to the tap. It is between the buckets and the wall.",
        "It’s under the bench. They are next to the tap. It is between the buckets and the wall.",
        "It is under the bench. They are next to the tap. It is between the buckets and the wall.",
      ],
    ),
    writing(
      "ch2-b1-s8-task08",
      "Guest Cottage Welcome Letter: write 5–6 sentences to a guest. Explain how to care for the garden plants and the courtyard cat, and give the places of 4 items they will need.",
      "Original response",
      "Include a greeting, plant and cat care, four item places, and a friendly ending.",
      openReview,
      {
        open: true,
        wordBank: [
          "watering can",
          "plants",
          "cat bowl",
          "cat food",
          "towels",
          "soap",
          "bucket",
          "next to",
          "behind",
          "between",
          "under",
        ],
        support: [
          "Wrote about the plants and the cat?",
          "Gave the places of 4 items?",
          "Used It’s or They’re?",
          "Used next to / behind / between / in / on / under?",
          "Capital letter and full stop?",
        ],
        frames: [
          "Dear ___,",
          "Please water the plants ___.",
          "The cat’s bowl is ___.",
          "The clean towels are ___.",
        ],
        minSentences: 5,
        maxSentences: 6,
      },
      {
        model:
          "Dear Aunt Mariam, welcome to the Guest Cottage! Please water the courtyard plants each morning; the watering can is behind the door. The academy cat eats at noon, and her bowl is next to the bench. The cat food is in the cupboard under the sink. The clean towels are on the shelf between the mirror and the window.",
      },
    ),
    writing(
      "ch2-b1-s8-task09",
      "Clutter Magpie Detective Report: write 4–5 sentences about 3 supplies the Magpie moved. Say where each one was hidden and where it belongs.",
      "Original response",
      "For each supply, give the hiding place and the right place.",
      openReview,
      {
        open: true,
        wordBank: [
          "textbook",
          "notebook",
          "pencil",
          "rope",
          "comb",
          "toothbrush",
          "behind",
          "between",
          "under",
          "belongs",
        ],
        support: [
          "Three supplies with a hiding place and a right place?",
          "Used It’s or They’re?",
          "Used next to / behind / between / in / on / under?",
          "Capital letter and full stop?",
        ],
        frames: [
          "The Magpie hid the ___ ___ the ___.",
          "It belongs ___ the ___.",
          "They belong ___ the ___.",
        ],
        minSentences: 4,
        maxSentences: 5,
      },
      {
        model:
          "The Clutter Magpie hid three supplies today. The textbook was behind the bookshelf, but it belongs on my desk. The pencils were under the rug, and they belong in the pencil cup. The rope was between two plant pots; it belongs in the shed. Now everything is back in its place.",
      },
    ),
    writing(
      "ch2-b1-s8-task10",
      "Two School Areas: make a 4-item Thing | Where? chart (two items from the classroom and two from the courtyard). Then write a 2-sentence summary comparing the two areas.",
      "Original response",
      "Fill the chart first, then compare: which area is tidier or which things are in the same kind of place?",
      openReview,
      {
        open: true,
        wordBank: [
          "classroom",
          "courtyard",
          "textbook",
          "backpack",
          "ball",
          "shovel",
          "buckets",
          "but",
          "and",
        ],
        support: [
          "Four items in the chart?",
          "Two summary sentences that compare the areas?",
          "Used It’s or They’re?",
          "Capital letter and full stop?",
        ],
        frames: [
          "Thing: ___ | Where?: ___",
          "In the classroom, ___, but in the courtyard, ___.",
          "Both areas ___.",
        ],
        minSentences: 6,
      },
      {
        model:
          "Textbook: It’s on the shelf. Backpacks: They’re under the desks. Ball: It’s behind the bench. Buckets: They’re next to the tap. In the classroom, most things are on or under the furniture, but in the courtyard, things are next to or behind other things. Both areas are tidy after the Magpie left.",
      },
    ),
  ],
};

for (const level of Object.keys(finderTasks) as Difficulty[]) {
  if (finderTasks[level].length !== 10)
    throw new Error(`Chapter 2 Stage 8 content error at ${level}`);
}

export const chapterTwoStageEightTasks: Record<Difficulty, StageTask[]> = finderTasks;
