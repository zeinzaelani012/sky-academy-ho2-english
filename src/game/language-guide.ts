export interface GuideSection {
  id: string;
  title: string;
  imageId: string;
  explanation: string;
  examples: string[];
  note: string;
}
export const languageGuide: GuideSection[] = [
  {
    id: "have",
    title: "Have and Has",
    imageId: "backpack",
    explanation: "I, you, we, and they have. He, she, and it has. The class has.",
    examples: [
      "I have a pencil.",
      "You have a notebook.",
      "We have science on Monday.",
      "They have art after math.",
      "He has a calculator.",
      "She has English today.",
      "It has a blue cover.",
      "The class has a balanced schedule.",
    ],
    note: "Use have with I/you/we/they. Use has with he/she/it and one class.",
  },
  {
    id: "negatives",
    title: "Negatives",
    imageId: "eraser",
    explanation: "I/you/we/they don’t have. He/she/it doesn’t have.",
    examples: [
      "I don’t have a pen.",
      "We don’t have gym today.",
      "She doesn’t have scissors.",
      "He doesn’t have music on Tuesday.",
    ],
    note: "Use have, not has, after don’t or doesn’t: “She doesn’t have a ruler.”",
  },
  {
    id: "questions",
    title: "Questions",
    imageId: "class-schedule",
    explanation: "Do you have …? Do we have …? Does he/she have …?",
    examples: [
      "Do you have a notebook?",
      "Do we have English today?",
      "Does he have a calculator?",
      "Does she have a tablet?",
      "What class do we have on Monday?",
      "What does she have in her backpack?",
    ],
    note: "Start with Do for I/you/we/they; Does for he/she/it. Then use have.",
  },
  {
    id: "answers",
    title: "Short Answers",
    imageId: "english",
    explanation: "Use do or does in a short answer. Match the question’s helper verb.",
    examples: [
      "Yes, I do. / No, I don’t.",
      "Yes, we do. / No, we don’t.",
      "Yes, he does. / No, he doesn’t.",
      "Yes, she does. / No, she doesn’t.",
    ],
    note: "“Does she have art?” → “Yes, she does.”",
  },
  {
    id: "schedule",
    title: "Schedule Language",
    imageId: "class-schedule",
    explanation:
      "Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday. Use on for days and at for class times.",
    examples: [
      "We have science on Monday.",
      "English starts at nine o’clock.",
      "What class do we have after English?",
      "Math is before art. Art is after math.",
      "First, we have English. Next, math. Then, art. After that, gym. Finally, music.",
      "On Friday, we have art, a short prayer break, and then science.",
    ],
    note: "Before means earlier. After means later. A balanced timetable includes classes and breaks.",
  },
  {
    id: "requests",
    title: "Polite Requests",
    imageId: "pencil",
    explanation:
      "Ask kindly when you need a supply. Can is friendly; Could is a little more polite.",
    examples: [
      "Can I borrow your pencil?",
      "Could I borrow your ruler, please?",
      "Here you are.",
      "Thanks.",
      "You’re welcome.",
      "I’m sorry, I need it right now.",
      "You can borrow my pen instead.",
    ],
    note: "A kind reply can offer help or politely say no.",
  },
  {
    id: "phonics",
    title: "Phonics",
    imageId: "sports-shoes",
    explanation:
      "Initial /sh/: she, shoes, shell, shirt, shop. Initial /s/: science, scissors, sun, six, sit.",
    examples: ["she, shoes, shell, shirt, shop", "science, scissors, sun, six, sit"],
    note: "/sh/: round your lips slightly and let air flow gently. /s/: smile slightly, keep your tongue just behind your teeth, and let air hiss. No voice recording is needed.",
  },
  {
    id: "writing",
    title: "Writing",
    imageId: "notebook",
    explanation:
      "Begin with a capital letter. Write a subject + verb + object. Finish with a full stop or question mark.",
    examples: [
      "We have English on Monday.",
      "The class has art after science.",
      "She has a notebook in her backpack.",
      "First, we have math. Then, we have gym.",
      "Could I borrow your pencil, please?",
    ],
    note: "Check capital letters, have/has, and punctuation. Write a short schedule with two or three classes in order.",
  },
];
