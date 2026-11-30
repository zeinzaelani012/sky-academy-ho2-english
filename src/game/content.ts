export type Difficulty = "easy" | "core" | "challenging";
export const difficulties: { id: Difficulty; name: string; level: string; description: string }[] =
  [
    { id: "easy", name: "Easy", level: "A1", description: "Words & simple sentences" },
    { id: "core", name: "Core", level: "A2", description: "Sentences & everyday language" },
    {
      id: "challenging",
      name: "Challenging",
      level: "B1",
      description: "Ideas & confident expression",
    },
  ];
export interface Question {
  prompt: string;
  options: string[];
  answer: number;
  hint: string;
}
export interface Lesson {
  id: number;
  title: string;
  place: string;
  icon: string;
  x: number;
  y: number;
  story: string;
  word: string;
  meaning: string;
  questions: Record<Difficulty, Question>;
}
export const lessons: Lesson[] = [
  {
    id: 1,
    title: "Supplies on the Shore",
    place: "Supply Beach",
    icon: "sun",
    x: 38,
    y: 64,
    story:
      "The timetable pieces have landed on Supply Beach! Amina and her classmates find mixed-up backpacks and supplies on the sand. They sort notebooks, pencils, and rulers together. What do you have in your backpack?",
    word: "backpack",
    meaning: "A bag you carry on your back for school supplies.",
    questions: {
      easy: {
        prompt: "What can you carry your school supplies in?",
        options: ["A backpack", "A window", "A clock"],
        answer: 0,
        hint: "A bag with shoulder straps carries school things.",
      },
      core: {
        prompt: "Complete: “She ___ a notebook in her backpack.”",
        options: ["have", "has", "having"],
        answer: 1,
        hint: "Use has with she.",
      },
      challenging: {
        prompt: "Which sentence correctly describes a classmate’s supplies?",
        options: ["She have a ruler.", "She doesn’t has a ruler.", "She doesn’t have a ruler."],
        answer: 2,
        hint: "After doesn’t, use have, not has.",
      },
    },
  },
  {
    id: 2,
    title: "Subjects in the Woods",
    place: "Word Woods",
    icon: "book",
    x: 40,
    y: 32,
    story:
      "Subject pictures drift through Word Woods. Yusuf helps match a globe, a microscope, and an art palette to the right classrooms. The team discovers which classes belong in the academy timetable.",
    word: "subject",
    meaning: "An area you learn about at school, such as English or science.",
    questions: {
      easy: {
        prompt: "Which subject uses a globe and a map?",
        options: ["Music", "Geography", "Gym"],
        answer: 1,
        hint: "This subject teaches us about places.",
      },
      core: {
        prompt: "Complete: “We ___ science on Monday.”",
        options: ["has", "having", "have"],
        answer: 2,
        hint: "Use have with we.",
      },
      challenging: {
        prompt: "Which question correctly asks about a classmate’s subjects?",
        options: ["Does she have art today?", "Does she has art today?", "Do she have art today?"],
        answer: 0,
        hint: "Use Does with she, followed by have.",
      },
    },
  },
  {
    id: 3,
    title: "A Letter from a Classmate",
    place: "Reading Library",
    icon: "leaf",
    x: 58,
    y: 18,
    story:
      "In Reading Library, Mei finds an illustrated schedule letter from a new classmate. The team reads it together and looks for clues about the new student’s school day.",
    word: "class schedule",
    meaning: "A plan showing the days and times of your classes.",
    questions: {
      easy: {
        prompt: "The letter says: “First English, then art.” Which class is first?",
        options: ["English", "Art", "Gym"],
        answer: 0,
        hint: "Read the word after first.",
      },
      core: {
        prompt: "The letter says: “She has music after math.” Which class comes later?",
        options: ["Math", "Music", "Computers"],
        answer: 1,
        hint: "After means later.",
      },
      challenging: {
        prompt: "The new classmate writes: “I have English before science.” What is true?",
        options: [
          "Science starts first.",
          "Both classes happen together.",
          "English comes earlier than science.",
        ],
        answer: 2,
        hint: "Before means earlier.",
      },
    },
  },
  {
    id: 4,
    title: "Our Class Timetable",
    place: "Schedule Gardens",
    icon: "palette",
    x: 79,
    y: 30,
    story:
      "The garden paths show the order of the school day. Amina plans a balanced timetable with classes and breaks. A clean prayer-and-quiet room nearby welcomes anyone who needs a peaceful moment.",
    word: "after",
    meaning: "Later than something else.",
    questions: {
      easy: {
        prompt: "Complete: “We have science ___ Monday.”",
        options: ["at", "on", "in"],
        answer: 1,
        hint: "Use on with days of the week.",
      },
      core: {
        prompt: "Complete: “English starts ___ nine o’clock.”",
        options: ["in", "on", "at"],
        answer: 2,
        hint: "Use at with an exact time.",
      },
      challenging: {
        prompt: "Our schedule is English, then math, then art. Which sentence is correct?",
        options: ["Art is after math.", "Art is before English.", "Math is after art."],
        answer: 0,
        hint: "Follow the classes in order.",
      },
    },
  },
  {
    id: 5,
    title: "Listen by the Lake",
    place: "Listening Lake",
    icon: "school",
    x: 58,
    y: 48,
    story:
      "At Listening Lake, a friendly audio-guide robot shares a message about the school day. The classmates listen closely and compare what they hear with their timetable pieces.",
    word: "music",
    meaning: "A class where we sing and play instruments.",
    questions: {
      easy: {
        prompt: "The audio guide says: “We have music today.” Which class do we have?",
        options: ["Gym", "Math", "Music"],
        answer: 2,
        hint: "Music is about sounds, songs, and instruments.",
      },
      core: {
        prompt: "The guide says: “He has computers after English.” Which class comes later?",
        options: ["Computers", "English", "Art"],
        answer: 0,
        hint: "After means later.",
      },
      challenging: {
        prompt: "The guide asks: “Does she have music today?” Choose a short answer.",
        options: ["Yes, she do.", "Yes, she does.", "Yes, she has music does."],
        answer: 1,
        hint: "A Does question uses does in its short answer.",
      },
    },
  },
  {
    id: 6,
    title: "A Polite Request",
    place: "Speaking Amphitheater",
    icon: "flask",
    x: 85,
    y: 52,
    story:
      "The team meets in Speaking Amphitheater to practise asking for supplies politely. “Can I borrow your pencil?” asks Yusuf. “Here you are,” says Amina. A kind reply makes everyone feel welcome.",
    word: "borrow",
    meaning: "To use something belonging to someone else and then return it.",
    questions: {
      easy: {
        prompt: "Choose a kind way to ask for a pencil.",
        options: ["Can I borrow your pencil?", "Give me that!", "Go away."],
        answer: 0,
        hint: "Ask politely with Can I borrow.",
      },
      core: {
        prompt: "A classmate says: “Could I borrow your ruler, please?” Choose a helpful reply.",
        options: ["I am a ruler.", "Here you are.", "No speaking!"],
        answer: 1,
        hint: "Here you are is a friendly way to offer something.",
      },
      challenging: {
        prompt: "You need your paintbrush right now. Choose a polite reply.",
        options: [
          "Go away.",
          "You can never use it.",
          "I’m sorry, I need it right now. You can borrow my pencil instead.",
        ],
        answer: 2,
        hint: "A polite reply explains and offers an alternative.",
      },
    },
  },
  {
    id: 7,
    title: "Sounds on the Cliffs",
    place: "Phonics Cliffs",
    icon: "flag",
    x: 66,
    y: 77,
    story:
      "Shell-shaped and sun-shaped sound stones line the safe path at Phonics Cliffs. The class listens for /sh/ and /s/ at the start of words, then practises saying the words together.",
    word: "shoes",
    meaning: "Something you wear on your feet.",
    questions: {
      easy: {
        prompt: "Which word begins with /sh/?",
        options: ["Sun", "Shoes", "Six"],
        answer: 1,
        hint: "Shoes starts with the same sound as she.",
      },
      core: {
        prompt: "Which word begins with /s/?",
        options: ["Shell", "Shop", "Science"],
        answer: 2,
        hint: "Science begins with a gentle hiss, like sun.",
      },
      challenging: {
        prompt: "Which group contains only words beginning with /sh/?",
        options: ["She, shell, shirt", "Sun, shell, six", "Science, scissors, shop"],
        answer: 0,
        hint: "Listen to the beginning of each word.",
      },
    },
  },
  {
    id: 8,
    title: "Write Our School Day",
    place: "Writing Workshop",
    icon: "heart",
    x: 88,
    y: 78,
    story:
      "At Writing Workshop, the classmates make postcards and put their timetable pieces in order. They write clear sentences with have and has, capital letters, and punctuation. The final schedule is almost ready.",
    word: "notebook",
    meaning: "A book with pages for writing notes.",
    questions: {
      easy: {
        prompt: "Choose a correct class sentence.",
        options: ["We has art.", "We have art", "We have art."],
        answer: 2,
        hint: "Start with a capital and finish with a full stop.",
      },
      core: {
        prompt: "Complete the postcard: “The class ___ English on Monday.”",
        options: ["has", "have", "having"],
        answer: 0,
        hint: "The class is one group, so use has.",
      },
      challenging: {
        prompt: "Choose a clear, correctly written short schedule.",
        options: [
          "first we has english then gym",
          "First, we have English. Then, we have gym.",
          "First, we have English then we has gym",
        ],
        answer: 1,
        hint: "Check capitals, have/has, and punctuation.",
      },
    },
  },
];
export const bossQuestions: Record<Difficulty, Question[]> = {
  easy: [lessons[0]?.questions.easy, lessons[4]?.questions.easy, lessons[7]?.questions.easy].filter(
    (q): q is Question => Boolean(q),
  ),
  core: [lessons[0]?.questions.core, lessons[4]?.questions.core, lessons[7]?.questions.core].filter(
    (q): q is Question => Boolean(q),
  ),
  challenging: [
    lessons[0]?.questions.challenging,
    lessons[4]?.questions.challenging,
    lessons[7]?.questions.challenging,
  ].filter((q): q is Question => Boolean(q)),
};
export const canDoStatements = [
  "I can introduce myself and greet a classmate.",
  "I can name school things and subjects.",
  "I can talk about a class I enjoy.",
  "I can understand a simple class timetable.",
];
