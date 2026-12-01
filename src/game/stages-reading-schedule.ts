import type { Difficulty } from "./content";
import type { StageDefinition, StageTask, TrailPath } from "./stages";

const par: Record<Difficulty, number> = { easy: 360, core: 480, challenging: 600 };

type EvidenceRow = [string, string, [string, string, string], number[], string, string];
const evidenceTask = ([
  prompt,
  answer,
  distractors,
  evidence,
  hint,
  explain,
]: EvidenceRow): StageTask => ({
  kind: "evidence",
  prompt,
  answer,
  distractors,
  evidence,
  hint,
  explain,
  skill: "Finding evidence in a letter",
});
type NoteRow = [string, string, [string, string, string], string, string, string[]?];
const noteTask = ([
  sentence,
  answer,
  distractors,
  hint,
  explain,
  accepted,
]: NoteRow): StageTask => ({
  kind: "note",
  prompt: "Complete the class note",
  sentence,
  answer,
  distractors,
  hint,
  explain,
  skill: "Writing structured class notes",
  ...(accepted ? { accepted } : {}),
});

export const readingLibrary: StageDefinition = {
  id: 3,
  mechanic: "evidence-explorer",
  mechanicName: "Evidence Explorer",
  skillFocus: "Reading comprehension and structured short writing",
  opening: [
    "A letter from a new student has arrived at the Reading Library! Mei unfolds it carefully on the big reading table.",
    "Use the evidence scanner: click the sentences in the letter that prove each answer, then complete the class welcome notes.",
  ],
  closing: [
    "The welcome notes are finished and pinned to the library board. The new student will feel right at home!",
    "Tucked inside the envelope, the class finds the next glowing timetable piece — and a map to Schedule Gardens.",
  ],
  par,
  letters: {
    easy: {
      title: "Welcome, Maryam!",
      sentences: [
        "Hello, Class 4!",
        "My name is Maryam.",
        "On Monday, I have English at nine and art at ten.",
        "I have a notebook and six colored pencils in my backpack.",
        "I do not have a ruler.",
        "On Friday, I have science after a short break.",
        "Can I borrow a ruler for geography?",
        "Thank you! — Maryam",
      ],
    },
    core: {
      title: "Adam’s First Week",
      sentences: [
        "Dear Class 4,",
        "I’m Adam, your new classmate.",
        "On Tuesday, I have math at nine and computers at half past ten.",
        "My tablet and notebook are in my backpack, but I don’t have a calculator.",
        "Could I borrow one for math?",
        "My favorite class is art because I like making posters.",
        "On Friday, we have a short prayer break at half past eleven, and then science begins at twelve.",
        "Please bring your notebook.",
        "See you soon! — Adam",
      ],
    },
    challenging: {
      title: "A Schedule That Works",
      sentences: [
        "Dear Sky Academy Team,",
        "Thank you for welcoming me.",
        "My old school had geography before lunch, but here I have it on Thursday afternoon,",
        "so I’ll need to change the times in my notebook.",
        "I’ve packed a tablet for computers and colored pencils for art, although I haven’t got a ruler yet.",
        "Could someone lend me one for Thursday?",
        "I also noticed that Friday science follows the short prayer break.",
        "I think that schedule will work well because everyone can return calmly before the lesson.",
        "Finally, I’d like to join the poster club after English on Monday.",
        "Could you tell me where it meets?",
        "Best wishes, Layla",
      ],
    },
  },
  tasks: {
    easy: [
      ...(
        [
          [
            "Who is the letter from?",
            "Maryam",
            ["Class 4", "The teacher", "Adam"],
            [1],
            "Look for “My name is…”.",
            "She writes “My name is Maryam.”",
          ],
          [
            "What class is at ten on Monday?",
            "Art",
            ["English", "Science", "Geography"],
            [2],
            "Find the Monday sentence and read the word before “at ten”.",
            "“English at nine and art at ten” — art is at ten.",
          ],
          [
            "How many colored pencils does Maryam have?",
            "Six",
            ["Two", "Four", "Ten"],
            [3],
            "Find the sentence about her backpack.",
            "She has “six colored pencils” in her backpack.",
          ],
          [
            "What does she not have?",
            "A ruler",
            ["A notebook", "Colored pencils", "A backpack"],
            [4],
            "Look for “do not have”.",
            "“I do not have a ruler.”",
          ],
          [
            "When does she have science?",
            "On Friday, after a short break",
            ["Monday at nine", "Monday at ten", "Friday before the break"],
            [5],
            "Find the sentence with “science”.",
            "“On Friday, I have science after a short break.”",
          ],
        ] as EvidenceRow[]
      ).map(evidenceTask),
      ...(
        [
          [
            "Name: ___",
            "Maryam",
            ["Adam", "Layla", "Mei"],
            "Who wrote the letter?",
            "The letter is from Maryam.",
          ],
          [
            "Monday at ten: ___",
            "art",
            ["English", "science", "music"],
            "English is at nine. What comes at ten?",
            "On Monday she has art at ten.",
          ],
          [
            "She has a ___ and colored pencils.",
            "notebook",
            ["ruler", "tablet", "calculator"],
            "What else is in her backpack?",
            "She has a notebook and six colored pencils.",
          ],
          [
            "She needs a ___ for geography.",
            "ruler",
            ["notebook", "pencil", "backpack"],
            "What does she ask to borrow?",
            "She asks to borrow a ruler for geography.",
          ],
          [
            "Friday class after the break: ___",
            "science",
            ["art", "English", "gym"],
            "Read the Friday sentence.",
            "On Friday she has science after a short break.",
          ],
        ] as NoteRow[]
      ).map(noteTask),
    ],
    core: [
      ...(
        [
          [
            "Who is Adam?",
            "The new classmate",
            ["The science teacher", "The librarian", "Maryam’s brother"],
            [1],
            "Read how Adam introduces himself.",
            "“I’m Adam, your new classmate.”",
          ],
          [
            "What does Adam have at half past ten on Tuesday?",
            "Computers",
            ["Math", "Art", "Science"],
            [2],
            "Find the Tuesday sentence.",
            "“Math at nine and computers at half past ten.”",
          ],
          [
            "Which two things are already in his backpack?",
            "A tablet and a notebook",
            [
              "A tablet and a calculator",
              "A notebook and a calculator",
              "A calculator and colored pencils",
            ],
            [3],
            "He does not have one item. Which two does he have?",
            "“My tablet and notebook are in my backpack, but I don’t have a calculator.”",
          ],
          [
            "Why does he like art?",
            "Because he likes making posters",
            [
              "Because he likes computers",
              "Because he likes math",
              "Because he wants a new notebook",
            ],
            [5],
            "Look for the word “because”.",
            "“My favorite class is art because I like making posters.”",
          ],
          [
            "What happens just before Friday science?",
            "A short prayer break",
            ["Art", "Math", "Computers"],
            [6],
            "Read the Friday sentence — what is at half past eleven?",
            "A short prayer break at half past eleven, “and then science begins”.",
          ],
        ] as EvidenceRow[]
      ).map(evidenceTask),
      ...(
        [
          [
            "Tuesday at nine: ___",
            "math",
            ["computers", "art", "science"],
            "Computers is at half past ten. What is at nine?",
            "On Tuesday Adam has math at nine.",
          ],
          [
            "Adam needs to borrow a ___.",
            "calculator",
            ["tablet", "notebook", "ruler"],
            "What does he not have?",
            "He doesn’t have a calculator and asks to borrow one.",
          ],
          [
            "His favorite class is ___.",
            "art",
            ["math", "computers", "science"],
            "Find “My favorite class is…”.",
            "His favorite class is art.",
          ],
          [
            "Friday science starts at ___.",
            "twelve",
            ["half past eleven", "nine", "half past ten"],
            "The break is at half past eleven. Science begins after it.",
            "Science begins at twelve.",
            ["12", "twelve o’clock", "12 o’clock", "12:00"],
          ],
          [
            "Bring your ___ on Friday.",
            "notebook",
            ["calculator", "tablet", "posters"],
            "Read “Please bring your…”.",
            "Adam asks everyone to bring their notebook.",
          ],
        ] as NoteRow[]
      ).map(noteTask),
    ],
    challenging: [
      ...(
        [
          [
            "What is different from Layla’s old school?",
            "Geography was before lunch there, but here it is on Thursday afternoon",
            [
              "She has no geography now",
              "Geography is before lunch at both schools",
              "Geography has moved to Friday morning",
            ],
            [2],
            "Compare “my old school” with “here”.",
            "“My old school had geography before lunch, but here I have it on Thursday afternoon.”",
          ],
          [
            "Why must she update her notebook?",
            "Because the class times are different",
            [
              "Because she lost her notebook",
              "Because she needs a new tablet",
              "Because art was canceled",
            ],
            [3],
            "Look for the word “so” — it shows a result.",
            "“So I’ll need to change the times in my notebook.”",
          ],
          [
            "What has she already prepared for computers and art?",
            "A tablet and colored pencils",
            ["A tablet and a ruler", "Colored pencils and a ruler", "A calculator and a notebook"],
            [4],
            "Find “I’ve packed…”. Which item hasn’t she got yet?",
            "“I’ve packed a tablet for computers and colored pencils for art.”",
          ],
          [
            "Why does she think Friday’s schedule will work well?",
            "Because everyone can return calmly before science",
            [
              "Because science is canceled",
              "Because Friday is shorter",
              "Because she dislikes geography",
            ],
            [7],
            "Look for her reason with “because”.",
            "“Everyone can return calmly before the lesson.”",
          ],
          [
            "What information does she still need?",
            "Where the Monday poster club meets",
            [
              "When Thursday geography begins",
              "Whether she has a ruler",
              "What time Friday science ends",
            ],
            [9],
            "Find her question near the end of the letter.",
            "“Could you tell me where it meets?”",
          ],
        ] as EvidenceRow[]
      ).map(evidenceTask),
      ...(
        [
          [
            "Geography here is on ___ afternoon.",
            "Thursday",
            ["Friday", "Monday", "Tuesday"],
            "Read “here I have it on…”.",
            "Geography is on Thursday afternoon.",
          ],
          [
            "She needs to borrow a ___.",
            "ruler",
            ["tablet", "notebook", "calculator"],
            "What hasn’t she got yet?",
            "She hasn’t got a ruler and asks someone to lend one.",
          ],
          [
            "Friday science comes ___ the short prayer break.",
            "after",
            ["before", "during", "instead of"],
            "“Follows” means comes later.",
            "Science follows — comes after — the prayer break.",
          ],
          [
            "The poster club is after ___ on Monday.",
            "English",
            ["science", "art", "geography"],
            "Find the poster club sentence.",
            "She wants to join the poster club after English on Monday.",
          ],
          [
            "She asks for the club’s ___.",
            "location",
            ["time", "teacher", "name"],
            "Her last question asks “where”.",
            "She asks where the club meets — its location.",
            ["meeting place", "where it meets"],
          ],
        ] as NoteRow[]
      ).map(noteTask),
    ],
  },
};

const BREAK = "Prayer-and-quiet break";
const trailPaths: Record<Difficulty, [TrailPath, TrailPath]> = {
  easy: [
    {
      id: "A",
      title: "Monday Classes",
      clues: [
        "English is first.",
        "Math is immediately after English.",
        "Science is immediately after math.",
        "Computers is immediately before art.",
        "Art is last.",
      ],
      answers: ["English", "Math", "Science", "Computers", "Art"],
      slotHints: [
        "English must be first.",
        "Math must be immediately after English.",
        "Science must be immediately after math.",
        "Computers must be immediately before art.",
        "Art must be last.",
      ],
      rules: [
        ["at", "English", 0],
        ["next", "English", "Math"],
        ["next", "Math", "Science"],
        ["next", "Computers", "Art"],
        ["at", "Art", 4],
      ],
    },
    {
      id: "B",
      title: "Pack for Each Class",
      clues: ["Place the right supply beneath each class."],
      slotLabels: ["Gym", "Art", "Math", "Computers", "English"],
      answers: ["Sports shoes", "Colored pencils", "Calculator", "Tablet", "Notebook"],
      slotHints: [
        "Gym needs something you wear on your feet.",
        "Art needs something for colouring.",
        "Math needs something that does sums.",
        "Computers needs a screen you can touch.",
        "English needs pages for writing.",
      ],
      rules: [
        ["at", "Sports shoes", 0],
        ["at", "Colored pencils", 1],
        ["at", "Calculator", 2],
        ["at", "Tablet", 3],
        ["at", "Notebook", 4],
      ],
    },
  ],
  core: [
    {
      id: "A",
      title: "Tuesday Classes",
      clues: [
        "Computers is first.",
        "Science is immediately after computers.",
        "Geography is after science.",
        "English is immediately after geography.",
        "Math is last.",
      ],
      answers: ["Computers", "Science", "Geography", "English", "Math"],
      slotHints: [
        "Computers must be first.",
        "Science must be immediately after computers.",
        "Geography must be after science and immediately before English.",
        "English must be immediately after geography.",
        "Math must be last.",
      ],
      rules: [
        ["at", "Computers", 0],
        ["next", "Computers", "Science"],
        ["before", "Science", "Geography"],
        ["next", "Geography", "English"],
        ["at", "Math", 4],
      ],
    },
    {
      id: "B",
      title: "Friday Classes",
      clues: [
        "Art is first.",
        "Music is immediately after art.",
        "The prayer-and-quiet break is after music.",
        "Science is immediately after the break.",
        "English is last.",
      ],
      answers: ["Art", "Music", BREAK, "Science", "English"],
      slotHints: [
        "Art must be first.",
        "Music must be immediately after art.",
        "The break must be after music and immediately before science.",
        "Science must be immediately after the break.",
        "English must be last.",
      ],
      rules: [
        ["at", "Art", 0],
        ["next", "Art", "Music"],
        ["before", "Music", BREAK],
        ["next", BREAK, "Science"],
        ["at", "English", 4],
      ],
    },
  ],
  challenging: [
    {
      id: "A",
      title: "Layla’s Thursday",
      clues: [
        "Computers is first.",
        "Math is immediately before geography.",
        "Art is immediately after geography.",
        "English is last.",
        "Layla needs her ruler for geography.",
      ],
      answers: ["Computers", "Math", "Geography", "Art", "English"],
      slotHints: [
        "Computers must be first.",
        "Math must be immediately before geography.",
        "Geography sits between math and art.",
        "Art must be immediately after geography.",
        "English must be last.",
      ],
      rules: [
        ["at", "Computers", 0],
        ["next", "Math", "Geography"],
        ["next", "Geography", "Art"],
        ["at", "English", 4],
      ],
      reminder: "Layla should pack her ruler for geography.",
    },
    {
      id: "B",
      title: "A Balanced Friday",
      clues: [
        "English is first.",
        "Art is last.",
        "Music is before computers.",
        "Computers is immediately before the prayer break.",
        "Science is immediately after the prayer break.",
      ],
      answers: ["English", "Music", "Computers", "Science", "Art"],
      marker: { afterSlot: 2, label: BREAK },
      slotHints: [
        "English must be first.",
        "Music must be before computers.",
        "Computers must be immediately before the prayer break.",
        "Science must be immediately after the prayer break.",
        "Art must be last.",
      ],
      rules: [
        ["at", "English", 0],
        ["at", "Art", 4],
        ["before", "Music", "Computers"],
        ["at", "Computers", 2],
        ["at", "Science", 3],
      ],
    },
  ],
};

const trailTasks = (d: Difficulty): StageTask[] =>
  trailPaths[d].flatMap((path) =>
    path.answers.map((answer, i) => {
      const others = path.answers.filter((a) => a !== answer);
      return {
        prompt: `Path ${path.id} · ${path.title} · ${path.slotLabels?.[i] ?? `Position ${i + 1}`}`,
        answer,
        distractors: [others[0] ?? "", others[1] ?? "", others[2] ?? ""] as [
          string,
          string,
          string,
        ],
        hint: path.slotHints[i] ?? "",
        explain: path.slotHints[i] ?? "",
        skill: path.slotLabels ? "Matching supplies to classes" : "Reading timetable order clues",
      };
    }),
  );

export const scheduleGardens: StageDefinition = {
  id: 4,
  mechanic: "timetable-trails",
  mechanicName: "Timetable Trails",
  skillFocus: "Days, time order, class schedules, and reading constraints",
  opening: [
    "The Schedule Gardens have two damaged timetable paths. Their stepping stones are scattered across the lawn!",
    "Read the clues and place every chip on the right stone. When a path looks ready, press “Check Path” to test it.",
  ],
  closing: [
    "Both garden paths glow and reopen. Amina’s balanced timetable is complete, with time for classes and calm breaks.",
    "A new timetable piece rises from the fountain and points the way to Listening Lake.",
  ],
  par,
  paths: trailPaths,
  tasks: {
    easy: trailTasks("easy"),
    core: trailTasks("core"),
    challenging: trailTasks("challenging"),
  },
};
