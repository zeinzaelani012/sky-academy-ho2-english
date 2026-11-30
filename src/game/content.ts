export type Difficulty = 'easy' | 'core' | 'challenging';
export const difficulties: { id: Difficulty; name: string; level: string; description: string }[] = [
  { id: 'easy', name: 'Easy', level: 'A1', description: 'Words & simple sentences' },
  { id: 'core', name: 'Core', level: 'A2', description: 'Sentences & everyday language' },
  { id: 'challenging', name: 'Challenging', level: 'B1', description: 'Ideas & confident expression' },
];
export interface Question { prompt: string; options: string[]; answer: number; hint: string; }
export interface Lesson { id: number; title: string; place: string; icon: string; x: number; y: number; story: string; word: string; meaning: string; questions: Record<Difficulty, Question>; }
export const lessons: Lesson[] = [
  { id: 1, title: 'A Warm Welcome', place: 'Welcome Hall', icon: 'sun', x: 58, y: 42, story: 'The academy gates are open! Amina, Leo, Mei, and Yusuf are ready to meet their new classmates. “Hello! We’re happy you’re here,” says Amina. Let’s introduce ourselves.', word: 'classmate', meaning: 'Someone who learns in the same class as you.', questions: {
    easy: { prompt: 'Choose a friendly greeting.', options: ['Hello!', 'A pencil', 'Tuesday'], answer: 0, hint: 'What do you say when you meet someone?' },
    core: { prompt: 'Complete: “Hello! My name ___ Amina.”', options: ['are', 'is', 'am'], answer: 1, hint: 'We use “is” with “my name”.' },
    challenging: { prompt: 'Which introduction is most appropriate for a new classmate?', options: ['You must leave now.', 'I never talk to people.', 'Hi, I’m Amina. It’s nice to meet you.'], answer: 2, hint: 'A good introduction gives your name and welcomes someone.' },
  } },
  { id: 2, title: 'Our School Things', place: 'Discovery Library', icon: 'book', x: 43, y: 20, story: 'Mei opens her school bag in the library. There is a notebook, a pencil, and a book inside. A classmate needs something to write with. Can your team help?', word: 'notebook', meaning: 'A book with pages for writing notes.', questions: {
    easy: { prompt: 'What can you write with?', options: ['A chair', 'A pencil', 'A bag'], answer: 1, hint: 'It has a point and you can hold it in your hand.' },
    core: { prompt: 'Complete: “There ___ three books in my bag.”', options: ['is', 'am', 'are'], answer: 2, hint: 'Three books is plural.' },
    challenging: { prompt: 'Politely ask to borrow a pencil.', options: ['Could I borrow your pencil, please?', 'Give me that now.', 'I am pencil.'], answer: 0, hint: 'Use “could” and “please” to be polite.' },
  } },
  { id: 3, title: 'Growing Together', place: 'Garden Island', icon: 'leaf', x: 66, y: 16, story: 'Yusuf shows everyone the academy garden. The class waters the plants together. Each person has a job, and everyone’s help matters.', word: 'together', meaning: 'With other people, as a group.', questions: {
    easy: { prompt: 'Complete: “The leaves are ___.”', options: ['green', 'a notebook', 'Monday'], answer: 0, hint: 'Think of a color in the garden.' },
    core: { prompt: 'Complete: “We ___ the plants every morning.”', options: ['waters', 'water', 'watering'], answer: 1, hint: 'With “we”, use the base form of the verb.' },
    challenging: { prompt: 'Choose the sentence that shows teamwork.', options: ['Only my work matters.', 'Nobody can help.', 'We share the jobs so everyone can contribute.'], answer: 2, hint: 'Teamwork gives everyone a part to play.' },
  } },
  { id: 4, title: 'Creative Classmates', place: 'Art Studio', icon: 'palette', x: 84, y: 33, story: 'Leo is drawing a picture of the academy. Mei is painting the clouds. They like different things, but their pictures look wonderful together.', word: 'creative', meaning: 'Having new ideas and making things.', questions: {
    easy: { prompt: 'Which activity happens in art class?', options: ['Sleeping', 'Painting', 'Eating lunch'], answer: 1, hint: 'You use colors and a brush.' },
    core: { prompt: 'Complete: “Mei ___ painting the clouds.”', options: ['are', 'am', 'is'], answer: 2, hint: 'Mei is one person.' },
    challenging: { prompt: 'Which sentence expresses a preference?', options: ['I prefer drawing to painting.', 'The door is open.', 'It is three o’clock.'], answer: 0, hint: 'A preference tells us what someone likes more.' },
  } },
  { id: 5, title: 'My Favorite Class', place: 'Learning Pavilion', icon: 'school', x: 84, y: 58, story: 'The classmates sit down to talk about their favorite subjects. Amina enjoys science. Yusuf likes English. What does your class enjoy learning?', word: 'subject', meaning: 'An area you learn about at school, such as English or science.', questions: {
    easy: { prompt: 'Which is a school subject?', options: ['A sandwich', 'A window', 'Science'], answer: 2, hint: 'It is something you study in class.' },
    core: { prompt: 'Complete: “My favorite subject ___ English.”', options: ['is', 'are', 'am'], answer: 0, hint: 'One subject takes “is”.' },
    challenging: { prompt: 'Choose a preference with a reason.', options: ['Science is a subject.', 'I enjoy science because I like discovering how things work.', 'We have a classroom.'], answer: 1, hint: 'Look for a sentence with “because”.' },
  } },
  { id: 6, title: 'Little Discoveries', place: 'Science Greenhouse', icon: 'flask', x: 37, y: 62, story: 'A seed has begun to grow! The classmates observe it carefully and ask questions. Small discoveries start with a curious mind.', word: 'discover', meaning: 'To find or learn something new.', questions: {
    easy: { prompt: 'What does a plant need?', options: ['Water', 'A school bag', 'A notebook'], answer: 0, hint: 'It is something you can pour.' },
    core: { prompt: 'Complete: “___ does a plant need water?”', options: ['Who', 'Why', 'Where'], answer: 1, hint: 'We use this word to ask for a reason.' },
    challenging: { prompt: 'Which sentence makes a prediction?', options: ['The seed is small.', 'We planted it yesterday.', 'If we water the seed, it will grow.'], answer: 2, hint: 'A prediction tells us what might happen next.' },
  } },
  { id: 7, title: 'Time to Team Up', place: 'Sports Courtyard', icon: 'flag', x: 54, y: 80, story: 'It’s time for a team game in the courtyard. The classmates take turns and cheer each other on. A good team makes room for everyone.', word: 'turn', meaning: 'Your chance to do something in a group.', questions: {
    easy: { prompt: 'Choose something kind to say to your team.', options: ['Go away!', 'Well done!', 'You cannot play.'], answer: 1, hint: 'Encourage your teammates.' },
    core: { prompt: 'Complete: “Let’s ___ turns.”', options: ['taking', 'takes', 'take'], answer: 2, hint: 'After “let’s”, use the base verb.' },
    challenging: { prompt: 'Someone hasn’t had a turn. What should you say?', options: ['Let’s give everyone a chance to join in.', 'We should ignore them.', 'Only I can play.'], answer: 0, hint: 'Think about including every teammate.' },
  } },
  { id: 8, title: 'A Moment of Calm', place: 'Quiet Room', icon: 'heart', x: 77, y: 80, story: 'After a busy day, the class takes a quiet break. The academy has a clean, peaceful room for quiet reflection and prayer. Everyone’s needs are respected. Amina checks the timetable for their next class.', word: 'timetable', meaning: 'A plan showing when classes and activities happen.', questions: {
    easy: { prompt: 'What shows the time?', options: ['A pencil', 'A plant', 'A clock'], answer: 2, hint: 'It has numbers and hands.' },
    core: { prompt: 'Complete: “English starts ___ nine o’clock.”', options: ['at', 'on', 'in'], answer: 0, hint: 'We use “at” with an exact time.' },
    challenging: { prompt: 'The timetable says science follows English. What does that mean?', options: ['Science comes before English.', 'Science comes after English.', 'Both classes are canceled.'], answer: 1, hint: '“Follows” means comes after.' },
  } },
];
export const bossQuestions: Record<Difficulty, Question[]> = {
  easy: [lessons[0]?.questions.easy, lessons[4]?.questions.easy, lessons[7]?.questions.easy].filter((q): q is Question => Boolean(q)),
  core: [lessons[0]?.questions.core, lessons[4]?.questions.core, lessons[7]?.questions.core].filter((q): q is Question => Boolean(q)),
  challenging: [lessons[0]?.questions.challenging, lessons[4]?.questions.challenging, lessons[7]?.questions.challenging].filter((q): q is Question => Boolean(q)),
};
export const canDoStatements = ['I can introduce myself and greet a classmate.', 'I can name school things and subjects.', 'I can talk about a class I enjoy.', 'I can understand a simple class timetable.'];