import type { Difficulty } from "../content";
import type { BossTask } from "../boss-tasks";

const codes: Record<Difficulty, string> = { easy: "a1", core: "a2", challenging: "b1" };
const task = (difficulty: Difficulty, number: number, value: Omit<BossTask, "id">): BossTask => ({
  ...value,
  id: `ch2-boss-${codes[difficulty]}-${String(number).padStart(2, "0")}`,
});
const speakRule = "The learner speaks aloud. The teacher chooses Nailed it, Good, or Try Again.";

const easy: BossTask[] = [
  task("easy", 1, {
    skill: "Vocabulary", kind: "choice",
    prompt: "You dry your hands with this. What is it?", options: ["towel", "soap", "shovel"], answers: ["towel"],
    hint: "It is soft and hangs on a hook.", explanation: "A towel dries your hands.",
  }),
  task("easy", 2, {
    skill: "Grammar", kind: "choice",
    display: { title: "Magpie clue", lines: ["The soap is ___ the bucket. (It is inside.)"] },
    prompt: "Choose the missing word.", options: ["in", "on", "under"], answers: ["in"],
    hint: "Inside means in.", explanation: "The soap is inside, so we say: The soap is in the bucket.",
  }),
  task("easy", 3, {
    skill: "Reading", kind: "choice",
    display: { title: "A note on the porch", lines: ["Hi team!", "The comb is on the sink.", "From Sofia"] },
    prompt: "Where is the comb?", options: ["on the sink", "in the bucket", "under the bush"], answers: ["on the sink"],
    hint: "Find the word comb in the note.", explanation: "The note says: The comb is on the sink.",
  }),
  task("easy", 4, {
    skill: "Science & Spatial Logic", kind: "choice",
    prompt: "True or false? Ants live in tunnels under the ground.", options: ["True", "False"], answers: ["True"],
    hint: "Think about the Ant Observatory.", explanation: "True. Ants dig tunnels and rooms under the ground.",
  }),
  task("easy", 5, {
    skill: "Listening", kind: "choice", script: "The ball is under the bush.",
    prompt: "Listen. Where is the ball?", options: ["under the bush", "on the porch", "in the sink"], answers: ["under the bush"],
    hint: "Listen for the word after ball is.", explanation: "You hear: The ball is under the bush.",
  }),
  task("easy", 6, {
    skill: "Speaking", kind: "speaking",
    prompt: "Look at the picture clue: a towel on a hook. Say where the towel is.",
    model: "The towel is on the hook.", answers: ["The towel is on the hook."],
    requirement: speakRule, hint: "Begin with The towel is…", explanation: "A clear location sentence earns a hit through the teacher rating.",
  }),
  task("easy", 7, {
    skill: "Phonics", kind: "choice", script: "rake",
    prompt: "Listen. Which word do you hear?", options: ["rake", "lake"], answers: ["rake"],
    hint: "Listen to the first sound: /r/ or /l/?", explanation: "Rake begins with /r/. Lake begins with /l/.",
  }),
  task("easy", 8, {
    skill: "Writing", kind: "text",
    prompt: "Complete: The shovels are on the porch. ___ on the porch.", fields: ["Missing words"],
    answers: ["They're"], accepted: [["They are", "Theyre"]],
    hint: "Shovels are more than one thing.", explanation: "Use They're (They are) for more than one thing.",
  }),
  task("easy", 9, {
    skill: "Vocabulary", kind: "multi-select",
    prompt: "Select the three yard things.", options: ["bush", "sink", "swing set", "shovel", "toothbrush"],
    answers: ["bush", "swing set", "shovel"],
    hint: "Which things are outside?", explanation: "A bush, a swing set, and a shovel are in the yard.",
  }),
  task("easy", 10, {
    skill: "Grammar", kind: "choice",
    prompt: "The toothbrushes are in the cup. Choose the sentence.", options: ["It's in the cup.", "They're in the cup."],
    answers: ["They're in the cup."],
    hint: "Toothbrushes means more than one.", explanation: "Use They're for two or more things.",
  }),
  task("easy", 11, {
    skill: "Science & Spatial Logic", kind: "choice",
    display: { title: "Ant hill picture", lines: ["Top: ant hill", "Middle: tunnels", "Bottom: queen’s room"] },
    prompt: "Where is the queen’s room?", options: ["at the top", "in the middle", "at the bottom"], answers: ["at the bottom"],
    hint: "Read the last line.", explanation: "The queen’s room is at the bottom, deep under the ant hill.",
  }),
  task("easy", 12, {
    skill: "Listening", kind: "choice", script: "The rope is on the swing set.",
    prompt: "Listen. What is on the swing set?", options: ["the rope", "the bucket", "the soap"], answers: ["the rope"],
    hint: "Listen for the first thing you hear.", explanation: "You hear: The rope is on the swing set.",
  }),
  task("easy", 13, {
    skill: "Phonics", kind: "sort", options: ["rope", "light", "right", "lake"], groups: ["/r/ start", "/l/ start"],
    prompt: "Sort each word by its first sound.", answers: ["/r/ start", "/l/ start", "/r/ start", "/l/ start"],
    hint: "Say each word slowly.", explanation: "/r/: rope, right. /l/: light, lake.",
  }),
  task("easy", 14, {
    skill: "Grammar", kind: "choice",
    display: { title: "Picture clue", lines: ["The bucket is below the sink."] },
    prompt: "The bucket is ___ the sink.", options: ["on", "under", "in"], answers: ["under"],
    hint: "Below means under.", explanation: "Below means under: The bucket is under the sink.",
  }),
  task("easy", 15, {
    skill: "Writing", kind: "arrange", tokens: ["is", "The", "on", "soap", "counter", "the"],
    prompt: "Arrange the words to make a sentence.", answers: ["The soap is on the counter"],
    hint: "Begin with The soap.", explanation: "The correct order is: The soap is on the counter.",
  }),
  task("easy", 16, {
    skill: "Vocabulary", kind: "choice",
    prompt: "You dig in the yard with this.", options: ["comb", "shovel", "towel"], answers: ["shovel"],
    hint: "It has a long handle.", explanation: "You dig with a shovel.",
  }),
  task("easy", 17, {
    skill: "Speaking", kind: "speaking",
    prompt: "Say where the ball is. Use: The ball is under the ___.",
    model: "The ball is under the bush.", answers: ["The ball is under the bush."],
    requirement: speakRule, hint: "Choose a yard word, like bush.", explanation: "A complete sentence with under earns a hit.",
  }),
  task("easy", 18, {
    skill: "Reading", kind: "choice",
    display: { title: "Magpie’s last clue", lines: ["The buckets are not on the porch.", "They are under the swing set."] },
    prompt: "Where are the buckets?", options: ["on the porch", "under the swing set", "in the sink"], answers: ["under the swing set"],
    hint: "Read the second line.", explanation: "They are under the swing set.",
  }),
];

const core: BossTask[] = [
  task("core", 1, {
    skill: "Vocabulary", kind: "sort", options: ["sink", "porch", "toothbrush", "swing set"], groups: ["Washroom", "Courtyard"],
    prompt: "Sort each item into the right place.", answers: ["Washroom", "Courtyard", "Washroom", "Courtyard"],
    hint: "Where do you wash? Where do you play?", explanation: "Washroom: sink, toothbrush. Courtyard: porch, swing set.",
  }),
  task("core", 2, {
    skill: "Grammar", kind: "choice",
    prompt: "Choose the correct question.", options: ["Where is the towels?", "Where are the towels?", "Where the towels are?"],
    answers: ["Where are the towels?"],
    hint: "Towels is plural.", explanation: "Use Where are…? with plural nouns.",
  }),
  task("core", 3, {
    skill: "Reading", kind: "choice",
    display: { title: "Guest Cottage chat", lines: ["Chen: Is the soap on the counter?", "Amina: No, it isn’t. It’s in the cabinet.", "Chen: Thanks!"] },
    prompt: "Where is the soap?", options: ["on the counter", "in the cabinet", "under the sink"], answers: ["in the cabinet"],
    hint: "Read Amina’s answer.", explanation: "Amina says: It’s in the cabinet.",
  }),
  task("core", 4, {
    skill: "Science & Spatial Logic", kind: "choice",
    prompt: "Which one is a glass box where people can watch ants?", options: ["an ant hill", "an ant farm", "a tunnel"],
    answers: ["an ant farm"],
    hint: "People make it so they can see inside.", explanation: "An ant farm is a glass box. An ant hill is made by ants outside.",
  }),
  task("core", 5, {
    skill: "Listening", kind: "choice",
    script: "Bilal: Where are the buckets? Sofia: Are they on the porch? Bilal: No, they aren't. They're next to the swing set.",
    prompt: "Listen. Where are the buckets?", options: ["on the porch", "next to the swing set", "under the bush"],
    answers: ["next to the swing set"],
    hint: "Listen to Bilal’s last line.", explanation: "Bilal says: They’re next to the swing set.",
  }),
  task("core", 6, {
    skill: "Speaking", kind: "speaking",
    prompt: "Partner time: ask your partner where the comb is, then give an answer.",
    model: "Where is the comb? It's on the sink.", answers: ["Where is the comb? It's on the sink."],
    requirement: speakRule, hint: "Ask with Where is…? and answer with It’s…", explanation: "A clear question and answer earns a hit.",
  }),
  task("core", 7, {
    skill: "Phonics", kind: "choice",
    prompt: "Which word begins with the /l/ sound?", options: ["right", "lights", "rope"], answers: ["lights"],
    hint: "Say each word slowly.", explanation: "Lights begins with /l/. Right and rope begin with /r/.",
  }),
  task("core", 8, {
    skill: "Writing", kind: "text",
    prompt: "Fix the sentence: The towels is in the cabinet.", fields: ["Correct sentence"],
    answers: ["The towels are in the cabinet."],
    hint: "Towels is plural.", explanation: "Plural nouns use are: The towels are in the cabinet.",
  }),
  task("core", 9, {
    skill: "Grammar", kind: "text",
    prompt: "Is the ball under the bush? (No.) Write the short answer.", fields: ["Short answer"],
    answers: ["No, it isn't"], accepted: [["No it isn't", "No, it is not", "No it is not", "No, it's not", "No its not", "No, isnt", "No, it isnt", "No it isnt"]],
    hint: "Use No, it…", explanation: "The short answer is: No, it isn’t.",
  }),
  task("core", 10, {
    skill: "Vocabulary", kind: "choice",
    prompt: "Guests sit outside the front door on the ___.", options: ["porch", "shower", "cabinet"], answers: ["porch"],
    hint: "It is in front of the cottage.", explanation: "A porch is outside the front door.",
  }),
  task("core", 11, {
    skill: "Science & Spatial Logic", kind: "multi-select",
    prompt: "Select two facts about an ant hill.",
    options: ["Ants build it.", "It is made of glass.", "It is outside.", "It is in a classroom."],
    answers: ["Ants build it.", "It is outside."],
    hint: "Ant hills are natural.", explanation: "Ants build ant hills outside. Ant farms are glass and indoors.",
  }),
  task("core", 12, {
    skill: "Listening", kind: "text", script: "Are the toothbrushes in the cup? Yes, they are.",
    prompt: "Listen. Write the short answer you hear.", fields: ["Short answer"],
    answers: ["Yes, they are"], accepted: [["Yes they are"]],
    hint: "It begins with Yes.", explanation: "You hear: Yes, they are.",
  }),
  task("core", 13, {
    skill: "Phonics", kind: "sort", options: ["fries", "fly", "rake", "lake"], groups: ["/r/ sound", "/l/ sound"],
    prompt: "Sort the words by the /r/ or /l/ sound.", answers: ["/r/ sound", "/l/ sound", "/r/ sound", "/l/ sound"],
    hint: "Fr or fl? R or l?", explanation: "/r/: fries, rake. /l/: fly, lake.",
  }),
  task("core", 14, {
    skill: "Grammar", kind: "choice",
    prompt: "___ the shovel behind the porch?", options: ["Is", "Are", "Where"], answers: ["Is"],
    hint: "One shovel, yes/no question.", explanation: "Use Is for one thing: Is the shovel behind the porch?",
  }),
  task("core", 15, {
    skill: "Writing", kind: "arrange", tokens: ["are", "Where", "ropes", "the"],
    prompt: "Arrange the words to make a question.", answers: ["Where are the ropes"],
    hint: "Begin with Where.", explanation: "The question is: Where are the ropes?",
  }),
  task("core", 16, {
    skill: "Reading", kind: "choice",
    display: { title: "Clue card", lines: ["The bucket isn’t in the yard.", "It’s on the porch, next to the door."] },
    prompt: "Is the bucket in the yard?", options: ["Yes, it is.", "No, it isn’t."], answers: ["No, it isn’t."],
    hint: "Read the first line.", explanation: "The bucket isn’t in the yard. It’s on the porch.",
  }),
  task("core", 17, {
    skill: "Speaking", kind: "speaking",
    prompt: "Ask: Are the towels on the hooks? Your partner answers Yes or No with a full short answer.",
    model: "Are the towels on the hooks? Yes, they are.", answers: ["Are the towels on the hooks? Yes, they are."],
    requirement: speakRule, hint: "Answer with Yes, they are or No, they aren’t.", explanation: "A full short answer earns a hit.",
  }),
  task("core", 18, {
    skill: "Science & Spatial Logic", kind: "choice",
    prompt: "In an ant farm, where do the ants dig tunnels?", options: ["in the sand", "on the glass lid", "under the table"],
    answers: ["in the sand"],
    hint: "Ants dig in soft ground.", explanation: "Ants dig tunnels in the sand between the glass walls.",
  }),
];

const challenging: BossTask[] = [
  task("challenging", 1, {
    skill: "Vocabulary", kind: "choice",
    prompt: "Which item would you store on a shelf inside a washroom cabinet?", options: ["a bucket", "a bar of soap", "a swing set"],
    answers: ["a bar of soap"],
    hint: "It must be small and used for washing.", explanation: "Soap is small and belongs in the washroom cabinet.",
  }),
  task("challenging", 2, {
    skill: "Grammar", kind: "choice",
    display: { title: "Porch line-up", lines: ["bucket — shovel — rope"] },
    prompt: "Choose the correct sentence.",
    options: ["The shovel is between the bucket and the rope.", "The rope is between the bucket and the shovel.", "The bucket is between the shovel and the rope."],
    answers: ["The shovel is between the bucket and the rope."],
    hint: "Which thing is in the middle?", explanation: "The shovel is in the middle, so it is between the bucket and the rope.",
  }),
  task("challenging", 3, {
    skill: "Reading", kind: "choice",
    display: { title: "Guest Cottage note", lines: ["Dear team, I tidied the washroom before I left.", "I put every towel somewhere dry, away from the shower.", "— Teacher Farah"] },
    prompt: "Where are the towels most likely?", options: ["in the shower", "in the cabinet", "under the sink, next to the bucket of water"],
    answers: ["in the cabinet"],
    hint: "Somewhere dry, away from the shower.", explanation: "The cabinet is dry and away from the shower, so the towels are most likely there.",
  }),
  task("challenging", 4, {
    skill: "Science & Spatial Logic", kind: "choice",
    display: { title: "Colony cross-section", lines: ["Room A is next to the entrance.", "Room B is between Room A and Room C.", "Room C is the deepest room."] },
    prompt: "Ants protect the queen in the deepest, safest room. Which room is hers?", options: ["Room A", "Room B", "Room C"],
    answers: ["Room C"],
    hint: "Find the deepest room.", explanation: "Room C is the deepest, so the queen is there.",
  }),
  task("challenging", 5, {
    skill: "Listening", kind: "choice",
    script: "Sofia: The rope is behind the porch. Chen: Hmm, I don't think so. Sofia: Oh, you're right. It's next to the swing set, behind the bush.",
    prompt: "Listen. Where is the rope really?", options: ["behind the porch", "behind the bush, next to the swing set", "in front of the bush"],
    answers: ["behind the bush, next to the swing set"],
    hint: "Sofia corrects herself.", explanation: "Sofia’s correction: It’s next to the swing set, behind the bush.",
  }),
  task("challenging", 6, {
    skill: "Speaking", kind: "speaking",
    prompt: "Mini-presentation: describe three things in our classroom and where they are. Use next to, behind, or between.",
    model: "The bin is next to the door. The map is behind the desk. My bag is between the chairs.",
    answers: ["The bin is next to the door. The map is behind the desk. My bag is between the chairs."],
    requirement: speakRule, hint: "Give three sentences with three different location words.", explanation: "Three clear location sentences earn a hit.",
  }),
  task("challenging", 7, {
    skill: "Phonics", kind: "multi-select",
    prompt: "Select every word that has BOTH an /r/ and an /l/ sound.", options: ["ruler", "library", "classroom", "lake", "rope"],
    answers: ["ruler", "library", "classroom"],
    hint: "Say each word slowly and listen for both sounds.", explanation: "Ruler, library, and classroom each have /r/ and /l/.",
  }),
  task("challenging", 8, {
    skill: "Writing", kind: "text",
    prompt: "Join the clues in one sentence: The bucket is under the sink. The bucket is next to the cabinet.",
    fields: ["One sentence"],
    answers: ["The bucket is under the sink, next to the cabinet."],
    accepted: [["The bucket is under the sink next to the cabinet", "The bucket is under the sink and next to the cabinet", "It's under the sink, next to the cabinet", "It's under the sink next to the cabinet", "The bucket's under the sink, next to the cabinet", "The bucket is next to the cabinet, under the sink", "The bucket is next to the cabinet under the sink", "The bucket is next to the cabinet and under the sink"]],
    hint: "Keep one subject and use two location phrases.", explanation: "One clear sentence: The bucket is under the sink, next to the cabinet.",
  }),
  task("challenging", 9, {
    skill: "Grammar", kind: "text",
    prompt: "Are the shovels between the bushes? (No — behind the porch.) Write the short answer only.", fields: ["Short answer"],
    answers: ["No, they aren't"], accepted: [["No they aren't", "No, they are not", "No they are not", "No, they're not", "No theyre not", "No, they arent", "No they arent"]],
    hint: "Plural answer with No.", explanation: "The short answer is: No, they aren’t.",
  }),
  task("challenging", 10, {
    skill: "Reading", kind: "choice",
    display: { title: "Two notes", lines: ["Bilal: The comb isn’t on the counter.", "Amina: It isn’t in the cabinet either.", "Chen: Look behind the sink!"] },
    prompt: "Which place is still possible for the comb?", options: ["on the counter", "in the cabinet", "behind the sink"],
    answers: ["behind the sink"],
    hint: "Cross out the places the notes rule out.", explanation: "The counter and cabinet are ruled out, so the comb is behind the sink.",
  }),
  task("challenging", 11, {
    skill: "Science & Spatial Logic", kind: "sort",
    options: ["made by ants outside", "glass walls", "built by people", "found in a garden"], groups: ["Ant hill", "Ant farm"],
    prompt: "Sort each fact: ant hill or ant farm?", answers: ["Ant hill", "Ant farm", "Ant farm", "Ant hill"],
    hint: "Which one is natural?", explanation: "Ant hill: made by ants outside, found in a garden. Ant farm: glass walls, built by people.",
  }),
  task("challenging", 12, {
    skill: "Listening", kind: "multi-select",
    script: "First, the towels are on the porch. No wait — they're in the cabinet. And the soap? It's next to the sink, not in the shower.",
    prompt: "Listen. Select the two FINAL correct locations.", options: ["towels on the porch", "towels in the cabinet", "soap next to the sink", "soap in the shower"],
    answers: ["towels in the cabinet", "soap next to the sink"],
    hint: "Listen for the corrections.", explanation: "The towels are in the cabinet and the soap is next to the sink.",
  }),
  task("challenging", 13, {
    skill: "Phonics", kind: "text",
    prompt: "Fix the sign: “Please put the lope on the lack.”", fields: ["Correct sign"],
    answers: ["Please put the rope on the rack."],
    hint: "Two words need /r/.", explanation: "The sign should say: Please put the rope on the rack.",
  }),
  task("challenging", 14, {
    skill: "Grammar", kind: "choice",
    display: { title: "Swing-set clue", lines: ["The ball is not in front of the bush.", "You can’t see it from the swing set."] },
    prompt: "Where is the ball?", options: ["behind the bush", "in front of the bush", "on the swing set"], answers: ["behind the bush"],
    hint: "If you can’t see it, it is hidden.", explanation: "The ball is hidden behind the bush.",
  }),
  task("challenging", 15, {
    skill: "Writing", kind: "text",
    prompt: "Complete the chart row with a full sentence. Item: toothbrushes · Place: in the cup · Next to: the soap",
    fields: ["Sentence"],
    answers: ["The toothbrushes are in the cup next to the soap."],
    accepted: [["The toothbrushes are in the cup, next to the soap", "They're in the cup next to the soap", "They're in the cup, next to the soap", "They are in the cup next to the soap", "They are in the cup, next to the soap", "The toothbrushes are in the cup and next to the soap"]],
    hint: "Toothbrushes is plural, so use are.", explanation: "The toothbrushes are in the cup, next to the soap.",
  }),
  task("challenging", 16, {
    skill: "Vocabulary", kind: "choice",
    prompt: "Which word names the whole group of ants that live together?", options: ["tunnel", "colony", "queen"], answers: ["colony"],
    hint: "It means all the ants together.", explanation: "A colony is the whole group of ants.",
  }),
  task("challenging", 17, {
    skill: "Speaking", kind: "speaking",
    prompt: "Explain to a guest where the Ant Observatory is and one thing they can see inside.",
    model: "The Ant Observatory is next to the courtyard. Inside, you can see tunnels behind the glass.",
    answers: ["The Ant Observatory is next to the courtyard. Inside, you can see tunnels behind the glass."],
    requirement: speakRule, hint: "One location sentence and one description sentence.", explanation: "A clear two-sentence explanation earns a hit.",
  }),
  task("challenging", 18, {
    skill: "Science & Spatial Logic", kind: "choice",
    display: { title: "Final satchel riddle", lines: ["It is under the ground.", "It is between two rooms.", "Ants walk through it."] },
    prompt: "What is it?", options: ["a tunnel", "an ant hill", "a shelf"], answers: ["a tunnel"],
    hint: "Ants walk through it from room to room.", explanation: "A tunnel is under the ground and connects rooms.",
  }),
];

export const chapterTwoBossTasks: Record<Difficulty, BossTask[]> = { easy, core, challenging };
