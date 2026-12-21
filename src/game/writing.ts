import type { WritingSpec } from "./stages";
import { normalizeAnswer } from "./stages";

const subjects = ["english", "math", "science", "art", "music", "geography", "computers", "gym"];
const supplies = [
  "pencil",
  "pen",
  "ruler",
  "eraser",
  "notebook",
  "bag",
  "folder",
  "calculator",
  "tablet",
  "glue",
  "paintbrush",
  "scissors",
  "colored pencils",
  "sports shoes",
];
const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

export interface WritingCheck {
  id: string;
  label: string;
  met: boolean;
  hint: string;
}
export interface WritingAnalysis {
  words: number;
  sentences: number;
  checks: WritingCheck[];
  genuine: boolean;
}

function containsWord(text: string, word: string): boolean {
  return new RegExp(`\\b${word.replace(" ", "\\s+")}(?:s|es)?\\b`, "i").test(text);
}
function distinctMatches(text: string, words: string[]): number {
  return words.filter((word) => containsWord(text, word)).length;
}
/** Structured answers are exact apart from case, spacing, apostrophe style, and terminal punctuation. */
export function normalizeWritingAnswer(text: string): string {
  return normalizeAnswer(text)
    .replace(/\s+([,.!?;:])/g, "$1")
    .replace(/[.!?]+$/, "")
    .trim();
}
export function isCorrectWritingAnswer(
  answer: string,
  accepted: readonly string[] = [],
  response: string,
): boolean {
  const normalized = normalizeWritingAnswer(response);
  return [answer, ...accepted].some((value) => normalizeWritingAnswer(value) === normalized);
}

/** Transparent surface-feature checks only: these never assign a grammar score or a right/wrong grade. */
export function analyzeWriting(text: string, spec: WritingSpec): WritingAnalysis {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  const sentences = trimmed
    ? trimmed.split(/[.!?]+|\n+/).filter((part) => part.trim().length > 0).length
    : 0;
  const checks: WritingCheck[] = [];
  const minSentences = spec.minSentences ?? 0;
  const maxSentences = spec.maxSentences ?? 0;
  if (minSentences)
    checks.push({
      id: "sentences",
      label: maxSentences
        ? `Aim for ${minSentences}–${maxSentences} sentences (${sentences} found)`
        : `Write at least ${minSentences} sentences (${sentences} found)`,
      met: sentences >= minSentences && (!maxSentences || sentences <= maxSentences),
      hint:
        sentences < minSentences
          ? "Try adding one more complete sentence."
          : "You can combine or shorten a sentence if you want to follow the suggested length.",
    });
  const minWords = spec.minWords ?? 0;
  const maxWords = spec.maxWords ?? 0;
  if (minWords)
    checks.push({
      id: "words",
      label: `Aim for about ${minWords}–${maxWords || minWords} words (${words} found)`,
      met: words >= minWords && (!maxWords || words <= maxWords),
      hint:
        words < minWords
          ? "Add a useful detail about your classes or supplies."
          : "This is only a length guide; keep the ideas that matter to you.",
    });
  const requiredSubjects = spec.subjects ?? 0;
  if (requiredSubjects) {
    const found = distinctMatches(trimmed, subjects);
    checks.push({
      id: "subjects",
      label: `Include ${requiredSubjects} school subjects (${Math.min(found, requiredSubjects)} found)`,
      met: found >= requiredSubjects,
      hint: "Try adding one more school subject.",
    });
  }
  const requiredSupplies = spec.supplies ?? 0;
  if (requiredSupplies) {
    const found = distinctMatches(trimmed, supplies);
    checks.push({
      id: "supplies",
      label: `Include ${requiredSupplies} class supplies (${Math.min(found, requiredSupplies)} found)`,
      met: found >= requiredSupplies,
      hint: "Try naming another supply you use in class.",
    });
  }
  const requiredDays = spec.days ?? 0;
  if (requiredDays) {
    const found = distinctMatches(trimmed, days);
    checks.push({
      id: "days",
      label: `Include ${requiredDays} day${requiredDays > 1 ? "s" : ""} (${Math.min(found, requiredDays)} found)`,
      met: found >= requiredDays,
      hint: "Try adding a day from your real or fictional timetable.",
    });
  }
  for (const phrase of spec.phrases ?? []) {
    const met = normalizeAnswer(trimmed).includes(normalizeAnswer(phrase));
    checks.push({
      id: `phrase-${phrase}`,
      label: `Try using “${phrase}”`,
      met,
      hint: `You could add a sentence with “${phrase}”.`,
    });
  }
  if (spec.because) {
    const met = containsWord(trimmed, "because");
    checks.push({
      id: "because",
      label: "Give one reason using because",
      met,
      hint: "Try explaining one choice with because.",
    });
  }
  const questionMarks = (trimmed.match(/\?/g) ?? []).length;
  const requiredQuestions = spec.questions ?? 0;
  if (requiredQuestions)
    checks.push({
      id: "questions",
      label: `Include ${requiredQuestions} question${requiredQuestions > 1 ? "s" : ""} (${questionMarks} found)`,
      met: questionMarks >= requiredQuestions,
      hint: "Try asking your classmate a question.",
    });
  const doDoesQuestions = spec.doDoesHaveQuestions ?? 0;
  if (doDoesQuestions) {
    const found = (trimmed.match(/\b(?:do|does)\s+[^.!?]{0,60}\bhave\b[^.!?]*\?/gi) ?? []).length;
    checks.push({
      id: "do-does-have",
      label: `Use ${doDoesQuestions} Do/Does … have …? question${doDoesQuestions > 1 ? "s" : ""}`,
      met: found >= doDoesQuestions,
      hint: "Try a question such as “Do you have a pen?”",
    });
  }
  if (spec.findingChecks) {
    checks.push(
      {
        id: "its-theyre",
        label: "Used It’s or They’re?",
        met: /\b(?:it['’]s|it is|they['’]re|they are)\b/i.test(trimmed),
        hint: "Try “It’s on the …” for one thing or “They’re in the …” for two or more.",
      },
      {
        id: "place-word",
        label: "Used in / on / under / next to?",
        met: /\b(?:in|on|under|next to|behind|between)\b/i.test(trimmed),
        hint: "Say where something is with a place word.",
      },
      {
        id: "capital-stop",
        label: "Capital letter and full stop?",
        met: /^[A-Z]/.test(trimmed) && /[.!?]$/.test(trimmed),
        hint: "Start with a capital letter and end with a full stop.",
      },
    );
  }
  return { words, sentences, checks, genuine: words >= 3 };
}
