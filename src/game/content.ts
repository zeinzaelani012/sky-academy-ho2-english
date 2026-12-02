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
  },
];
export const canDoStatements = [
  "I can introduce myself and greet a classmate.",
  "I can name school things and subjects.",
  "I can talk about a class I enjoy.",
  "I can understand a simple class timetable.",
];
