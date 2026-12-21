import type { Difficulty } from "../content";
import type { StageTask } from "../stages";

export const chapterTwoStageFiveTasks: Record<Difficulty, StageTask[]> = {
  easy: [
    {
      id: "ch2-a1-s5-task01",
      scriptId: "ch2-a1-s5-script01",
      prompt: "Listen. What is on the counter?",
      script: "Look, Amina! The towel is on the counter.",
      answer: "Towel",
      distractors: ["Soap", "Comb", "Toothbrush"],
      hint: "Listen for the thing before the words “on the counter”.",
      explain: "The speaker says “The towel is on the counter.” So the answer is the towel.",
      skill: "Listening for items",
    },
    {
      id: "ch2-a1-s5-task02",
      scriptId: "ch2-a1-s5-script02",
      prompt: "Where is the soap?",
      script: "Bilal, the soap is in the sink.",
      answer: "In the sink",
      distractors: ["On the counter", "Under the sink", "In the shower"],
      hint: "Listen for the small word before the place: in, on, or under.",
      explain: "The speaker says “The soap is in the sink.” The soap is inside the sink.",
      skill: "Listening for locations",
    },
    {
      id: "ch2-a1-s5-task03",
      scriptId: "ch2-a1-s5-script03",
      prompt: "Listen. What is in the cabinet?",
      script: "The soap is on the counter. The comb is in the cabinet.",
      answer: "Comb",
      distractors: ["Soap", "Towel", "Toothbrush"],
      hint: "Two things are named. Listen for the one with “in the cabinet”.",
      explain:
        "The speaker says “The comb is in the cabinet.” The soap is on the counter, not in the cabinet.",
      skill: "Listening for items",
    },
    {
      id: "ch2-a1-s5-task04",
      scriptId: "ch2-a1-s5-script04",
      prompt: "Where is the toothbrush?",
      script: "Sofia says: Oh no! My toothbrush is under the sink.",
      answer: "Under the sink",
      distractors: ["In the sink", "On the sink", "In the cabinet"],
      hint: "Sofia found it low down. Listen for in, on, or under.",
      explain: "Sofia says “My toothbrush is under the sink.” It is below the sink.",
      skill: "Listening for locations",
    },
    {
      id: "ch2-a1-s5-task05",
      scriptId: "ch2-a1-s5-script05",
      prompt: "Which sentence is true?",
      script: "The towel is in the shower. It is a big blue towel.",
      answer: "The towel is in the shower.",
      distractors: [
        "The towel is on the sink.",
        "The soap is in the shower.",
        "The towel is under the counter.",
      ],
      hint: "Listen for the thing and the place. Both must match.",
      explain:
        "The speaker says “The towel is in the shower.” The other sentences change the thing or the place.",
      skill: "Listening for true sentences",
    },
    {
      id: "ch2-a1-s5-task06",
      scriptId: "ch2-a1-s5-script06",
      prompt: "Listen. What is on the porch?",
      script: "Teacher Farah says: The ball is on the porch.",
      answer: "Ball",
      distractors: ["Rope", "Bucket", "Shovel"],
      hint: "Listen for the courtyard thing before “on the porch”.",
      explain: "Teacher Farah says “The ball is on the porch.” So the answer is the ball.",
      skill: "Listening for items",
    },
    {
      id: "ch2-a1-s5-task07",
      scriptId: "ch2-a1-s5-script07",
      prompt: "Where is the shovel?",
      script: "Bilal looks and smiles. The shovel is in the bush!",
      answer: "In the bush",
      distractors: ["On the porch", "Under the swing set", "In the yard"],
      hint: "Listen for the courtyard place at the end of the sentence.",
      explain: "Bilal finds it: “The shovel is in the bush.”",
      skill: "Listening for locations",
    },
    {
      id: "ch2-a1-s5-task08",
      scriptId: "ch2-a1-s5-script08",
      prompt: "Listen. What is under the swing set?",
      script: "The ball is in the yard. The bucket is under the swing set.",
      answer: "Bucket",
      distractors: ["Ball", "Rope", "Shovel"],
      hint: "Two things are named. Listen for the one with “under the swing set”.",
      explain: "The speaker says “The bucket is under the swing set.” The ball is in the yard.",
      skill: "Listening for items",
    },
    {
      id: "ch2-a1-s5-task09",
      scriptId: "ch2-a1-s5-script09",
      prompt: "Where is the rope?",
      script: "Amina, the rope is on the porch. Please bring it here.",
      answer: "On the porch",
      distractors: ["In the bush", "In the yard", "Under the porch"],
      hint: "Listen for the place and the small word before it.",
      explain: "The speaker says “The rope is on the porch.” It is on top of the porch.",
      skill: "Listening for locations",
    },
    {
      id: "ch2-a1-s5-task10",
      scriptId: "ch2-a1-s5-script10",
      prompt: "Listen to the courtyard. Which sentence is true?",
      script: "The rope is on the porch. The shovel is in the yard.",
      answer: "The shovel is in the yard.",
      distractors: [
        "The shovel is on the porch.",
        "The rope is in the yard.",
        "The bucket is in the yard.",
      ],
      hint: "Listen to both sentences. Match the thing with its place.",
      explain:
        "The speaker says “The shovel is in the yard.” The rope is on the porch, so the other sentences mix things up.",
      skill: "Listening for true sentences",
    },
  ],
  core: [
    {
      id: "ch2-a2-s5-task01",
      scriptId: "ch2-a2-s5-script01",
      prompt: "It’s the morning rush. Where does Sofia find her toothbrush?",
      script:
        "Sofia: Hurry! Class starts soon. Where’s my toothbrush?\nAmina: Is it in the cabinet?\nSofia: No, it isn’t. Oh, look! It’s next to the soap on the counter.\nAmina: Great! Let’s go!",
      answer: "On the counter",
      distractors: ["In the cabinet", "In the sink", "Under the counter"],
      hint: "Amina makes a guess first. Listen for where Sofia actually finds it.",
      explain:
        "Amina guesses the cabinet, but Sofia says “No, it isn’t… It’s next to the soap on the counter.”",
      skill: "Listening for locations",
    },
    {
      id: "ch2-a2-s5-task02",
      scriptId: "ch2-a2-s5-script02",
      prompt: "Bilal needs a towel before class. Where are the towels?",
      script:
        "Bilal: Chen, I can’t find a towel!\nChen: Are the towels in the shower?\nBilal: No, they aren’t.\nChen: Then look on the shelf next to the shower.\nBilal: Yes! They’re there. Thanks!",
      answer: "On the shelf",
      distractors: ["In the shower", "Under the sink", "In the cabinet"],
      hint: "The first idea is wrong. Listen for where Bilal says “Yes!”",
      explain:
        "The towels aren’t in the shower. Chen says “look on the shelf next to the shower,” and Bilal finds them there.",
      skill: "Listening for locations",
    },
    {
      id: "ch2-a2-s5-task03",
      scriptId: "ch2-a2-s5-script03",
      prompt: "Courtyard cleanup: Is the shovel under the porch?",
      script:
        "Teacher Farah: Bilal, is the shovel under the porch?\nBilal: No, it isn’t. It’s in the bush.\nTeacher Farah: Thank you. Please put it in the bucket.",
      answer: "No, it isn’t.",
      distractors: ["Yes, it is.", "Yes, they are.", "No, they aren’t."],
      hint: "Listen to Bilal’s first words after the question.",
      explain: "Bilal answers “No, it isn’t. It’s in the bush.” The shovel is not under the porch.",
      skill: "Listening for yes/no answers",
    },
    {
      id: "ch2-a2-s5-task04",
      scriptId: "ch2-a2-s5-script04",
      prompt: "Courtyard cleanup: Are the balls in the yard?",
      script:
        "Chen: Sofia, are the balls in the yard?\nSofia: Yes, they are. There are three balls next to the swing set.\nChen: Good. I’ll get the bucket for them.",
      answer: "Yes, they are.",
      distractors: ["No, they aren’t.", "Yes, it is.", "No, it isn’t."],
      hint: "The question is about more than one thing. Listen to Sofia’s short answer.",
      explain:
        "Sofia says “Yes, they are. There are three balls next to the swing set” — and the swing set is in the yard.",
      skill: "Listening for yes/no answers",
    },
    {
      id: "ch2-a2-s5-task05",
      scriptId: "ch2-a2-s5-script05",
      prompt: "Which item is on the porch?",
      script:
        "Amina: Let’s check the courtyard.\nBilal: The bucket is under the swing set.\nAmina: And the shovel is in the bush.\nBilal: The rope is on the porch. That’s everything!",
      answer: "The rope",
      distractors: ["The bucket", "The shovel", "The ball"],
      hint: "Three things are named. Match each one to its place.",
      explain:
        "Bilal says “The rope is on the porch.” The bucket is under the swing set and the shovel is in the bush.",
      skill: "Listening for multiple items",
    },
    {
      id: "ch2-a2-s5-task06",
      scriptId: "ch2-a2-s5-script06",
      prompt: "Is the comb in the sink?",
      script:
        "Sofia: Amina, is the comb in the sink?\nAmina: Yes, it is. Someone left it there.\nSofia: Oops! I’ll put it back in the cabinet.",
      answer: "Yes, it is.",
      distractors: ["No, it isn’t.", "Yes, they are.", "No, they aren’t."],
      hint: "Listen to the first words of Amina’s reply.",
      explain:
        "Amina answers “Yes, it is. Someone left it there.” The comb is in the sink for now.",
      skill: "Listening for yes/no answers",
    },
    {
      id: "ch2-a2-s5-task07",
      scriptId: "ch2-a2-s5-script07",
      prompt: "Listen to the chant. Where is the bucket hiding?",
      script:
        "Clap, clap, look and see!\nThe ball is on the porch, one, two, three!\nThe rope is in the bush, hiding from me!\nThe bucket is under the swing set — whee!",
      answer: "Under the swing set",
      distractors: ["On the porch", "In the bush", "Next to the swing set"],
      hint: "Each line of the chant hides one thing. Wait for the last line.",
      explain: "The last line says “The bucket is under the swing set.”",
      skill: "Listening for rhythm clues",
    },
    {
      id: "ch2-a2-s5-task08",
      scriptId: "ch2-a2-s5-script08",
      prompt: "Listen to the washroom chant. Which item is in the shower?",
      script:
        "Tap, tap, one, two, three!\nThe soap is on the counter, clean as can be!\nThe comb is in the cabinet, can you see?\nThe towel is in the shower, waiting for me!",
      answer: "The towel",
      distractors: ["The soap", "The comb", "The toothbrush"],
      hint: "Three things are hidden. Listen for the line that ends in the shower.",
      explain:
        "The chant says “The towel is in the shower.” The soap is on the counter and the comb is in the cabinet.",
      skill: "Listening for rhythm clues",
    },
    {
      id: "ch2-a2-s5-task09",
      scriptId: "ch2-a2-s5-script09",
      prompt: "Ant Observatory audio note: Where is the queen’s room?",
      script:
        "Teacher Farah: Welcome to the Ant Observatory.\nTeacher Farah: This is an ant colony. The nursery is under the ground.\nTeacher Farah: The queen’s room is deep under the ground, under the nursery.\nChen: Wow! She’s very safe down there.",
      answer: "Under the nursery",
      distractors: ["Next to the nursery", "On the ant hill", "In the food room"],
      hint: "Listen for the room that is deep down, and what it is below.",
      explain: "Teacher Farah says “The queen’s room is deep under the ground, under the nursery.”",
      skill: "Listening for science facts",
    },
    {
      id: "ch2-a2-s5-task10",
      scriptId: "ch2-a2-s5-script10",
      prompt: "Ant Observatory audio note: Are the tunnels under the ground?",
      script:
        "Sofia: Teacher Farah, are the tunnels under the ground?\nTeacher Farah: Yes, they are. The ants dig long tunnels.\nTeacher Farah: The tunnels go to the food room and the nursery.",
      answer: "Yes, they are.",
      distractors: ["No, they aren’t.", "Yes, it is.", "No, it isn’t."],
      hint: "Sofia asks about more than one tunnel. Listen to the teacher’s short answer.",
      explain: "Teacher Farah answers “Yes, they are. The ants dig long tunnels.”",
      skill: "Listening for yes/no answers",
    },
  ],
  challenging: [
    {
      id: "ch2-b1-s5-task01",
      scriptId: "ch2-b1-s5-script01",
      prompt: "Clutter Magpie sighting: Where are the ropes really?",
      script:
        "Bilal: The Clutter Magpie was here again! It took the ropes.\nSofia: I thought the ropes were under the porch.\nBilal: So did I, but I checked, and there’s nothing there.\nChen: Look! They’re actually behind the bush, next to the swing set!\nSofia: That cheeky clockwork bird!\nBilal: Let’s grab them before it comes back.",
      answer: "Behind the bush",
      distractors: ["Under the porch", "On the swing set", "In the bush"],
      hint: "Sofia’s first idea is wrong. Listen for the word “actually”.",
      explain:
        "Sofia thought they were under the porch, but Chen says “They’re actually behind the bush, next to the swing set!”",
      skill: "Listening for corrected information",
    },
    {
      id: "ch2-b1-s5-task02",
      scriptId: "ch2-b1-s5-script02",
      prompt: "The magpie moved the bucket twice. Where is it in the end?",
      script:
        "Amina: I saw the Clutter Magpie carry the bucket onto the porch.\nChen: Then it must still be on the porch.\nAmina: Wait, no — it flew off with it a second time.\nChen: Where did it drop it?\nAmina: Between the two bushes by the gate. I can see the handle from here.\nChen: Great, let’s fetch it.",
      answer: "Between the bushes",
      distractors: ["On the porch", "Next to the gate", "Under the swing set"],
      hint: "The bucket goes to two places. Only the final place counts.",
      explain:
        "The bucket was on the porch first, but the magpie moved it again. Amina says it is “between the two bushes by the gate.”",
      skill: "Listening for corrected information",
    },
    {
      id: "ch2-b1-s5-task03",
      scriptId: "ch2-b1-s5-script03",
      prompt: "Why does Sofia think the Clutter Magpie took the comb?",
      script:
        "Sofia: My comb isn’t in the cabinet anymore.\nBilal: Maybe you left it in the sink?\nSofia: No, I checked. But I found a shiny little bolt on the counter.\nBilal: A bolt? That’s from the magpie’s clockwork wing!\nSofia: Exactly. It must have been here.\nBilal: Let’s look behind the shower curtain — it loves hiding things there.",
      answer: "A bolt was left behind",
      distractors: ["Bilal saw the bird", "The comb was in the sink", "The cabinet was open"],
      hint: "Sofia doesn’t see the bird. Listen for the clue she finds.",
      explain:
        "Sofia finds “a shiny little bolt on the counter,” and Bilal says it is from the magpie’s clockwork wing. That clue suggests the magpie was there.",
      skill: "Listening for inference",
    },
    {
      id: "ch2-b1-s5-task04",
      scriptId: "ch2-b1-s5-script04",
      prompt: "After the correction, where are the shovels?",
      script:
        "Chen: Teacher Farah, the Clutter Magpie hid the shovels.\nTeacher Farah: Are they in the bush, like last time?\nChen: I guessed that too, but no.\nAmina: I found them! They’re under the porch, behind the steps.\nTeacher Farah: Well done. Please lean them next to the bucket.\nChen: We will. That magpie is so cheeky!",
      answer: "Under the porch",
      distractors: ["In the bush", "Next to the bucket", "On the steps"],
      hint: "Teacher Farah and Chen both guess wrong. Who finds them?",
      explain:
        "The guess was “in the bush,” but Amina says “They’re under the porch, behind the steps.” Next to the bucket is where they will go later.",
      skill: "Listening for corrected information",
    },
    {
      id: "ch2-b1-s5-task05",
      scriptId: "ch2-b1-s5-script05",
      prompt: "Guest Cottage briefing: Where should the clean towels go?",
      script:
        "Teacher Farah: Listen, everyone. Our guests arrive at noon.\nTeacher Farah: First, put the new soap on the counter, next to the sink.\nTeacher Farah: The clean towels go on the shelf between the shower and the cabinet.\nTeacher Farah: Put the spare toothbrushes in the cabinet.\nTeacher Farah: And please put the bucket under the sink when you finish.\nBilal: Got it!",
      answer: "Between the shower and cabinet",
      distractors: ["Next to the sink", "Under the sink", "Inside the cabinet"],
      hint: "Four supplies are named. Match each supply to its own place.",
      explain:
        "Teacher Farah says “The clean towels go on the shelf between the shower and the cabinet.”",
      skill: "Listening to instructions",
    },
    {
      id: "ch2-b1-s5-task06",
      scriptId: "ch2-b1-s5-script06",
      prompt: "Guest Cottage briefing: Which supply goes under the sink?",
      script:
        "Sofia: Teacher Farah, can you repeat the plan for the guest washroom?\nTeacher Farah: Of course. The soap goes on the counter.\nTeacher Farah: The combs go in the cabinet, behind the mirror door.\nTeacher Farah: The towels go next to the shower.\nTeacher Farah: And the cleaning bucket goes under the sink, out of sight.\nSofia: Thank you!",
      answer: "The cleaning bucket",
      distractors: ["The soap", "The combs", "The towels"],
      hint: "Listen for the supply that should be “out of sight”.",
      explain: "Teacher Farah says “the cleaning bucket goes under the sink, out of sight.”",
      skill: "Listening to instructions",
    },
    {
      id: "ch2-b1-s5-task07",
      scriptId: "ch2-b1-s5-script07",
      prompt: "Match the clues to the map. Where should Chen put the rope?",
      script:
        "Teacher Farah: Chen, I need the rope for the guests’ garden game.\nChen: Where should I put it?\nTeacher Farah: Not on the porch — that’s where the guests will sit.\nTeacher Farah: Put it in the yard, behind the swing set.\nTeacher Farah: The balls will go next to it, between the swing set and the bush.\nChen: Okay, behind the swing set.",
      answer: "Map spot C: behind the swing set",
      distractors: [
        "Map spot A: on the porch",
        "Map spot B: next to the bush",
        "Map spot D: under the porch",
      ],
      hint: "One place is ruled out. Listen for the place Chen repeats at the end.",
      explain:
        "Teacher Farah says “Put it in the yard, behind the swing set,” and Chen repeats it. The porch is for the guests.",
      skill: "Matching clues to a map",
    },
    {
      id: "ch2-b1-s5-task08",
      scriptId: "ch2-b1-s5-script08",
      prompt: "Ant Observatory audio tour: Where do most ant colonies live?",
      script:
        "Guide: Welcome to the Ant Observatory audio tour.\nGuide: Every colony has rooms: a food room, a nursery, and a queen’s room.\nGuide: Some colonies live in trees, high above us.\nGuide: But most colonies are under the ground, in long tunnels.\nAmina: So the tree colonies are less common?\nGuide: Exactly right.",
      answer: "Under the ground",
      distractors: ["In trees", "In glass cases", "On top of ant hills"],
      hint: "Listen for the contrast: “some” and “but most”.",
      explain:
        "The guide says “Some colonies live in trees… But most colonies are under the ground.”",
      skill: "Listening for science facts",
    },
    {
      id: "ch2-b1-s5-task09",
      scriptId: "ch2-b1-s5-script09",
      prompt: "Ant Observatory audio tour: How is an ant hill made?",
      script:
        "Guide: Look at this little mound outside the window.\nBilal: Is it just a pile of sand?\nGuide: Not quite. Ants dig tunnels under the ground.\nGuide: They carry the dirt up and drop it in a pile.\nGuide: That pile is called an ant hill.\nBilal: So the hill shows where the tunnels are!",
      answer: "Ants carry dirt up from tunnels",
      distractors: [
        "Wind blows sand into a pile",
        "People build it for the ants",
        "Ants bring leaves from trees",
      ],
      hint: "Listen for what the ants do with the dirt when they dig.",
      explain:
        "The guide says ants dig tunnels, “carry the dirt up and drop it in a pile. That pile is called an ant hill.”",
      skill: "Listening for science facts",
    },
    {
      id: "ch2-b1-s5-task10",
      scriptId: "ch2-b1-s5-script10",
      prompt: "Ant Observatory audio tour: Why can visitors watch these ants so closely?",
      script:
        "Guide: Now we reach the last room of the tour.\nSofia: What’s inside that big clear box?\nGuide: It’s an ant farm — a glass case filled with sand.\nGuide: The ants dig tunnels against the glass, so we can see them.\nGuide: The glass keeps the ants in and keeps us safe.\nSofia: I can see the nursery!",
      answer: "They live in a glass case",
      distractors: ["They live in a tree", "They live on an ant hill", "They live under the porch"],
      hint: "Listen for what the clear box is made of and what is inside it.",
      explain:
        "The guide explains it is “an ant farm — a glass case filled with sand,” so people can watch the ants safely.",
      skill: "Listening for inference",
    },
  ],
};
