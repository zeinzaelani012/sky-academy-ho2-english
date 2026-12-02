import { describe, expect, it } from "vitest";
import { difficulties } from "./content";
import { engineStages, isCorrectAnswer, stageActivityId } from "./stages";
import { analyzeWriting, isCorrectWritingAnswer, normalizeWritingAnswer } from "./writing";
import {
  completeScoredStage,
  emptyStageSession,
  initialState,
  isUnlocked,
  saveStageSession,
  saveWritingDraft,
  type WritingDraft,
} from "./state";
import { activeProfile, addProfile, freshApp, readApp, updateGame } from "./profiles";

const levels = ["easy", "core", "challenging"] as const;
const expectedPhonicsAnswers = {
  easy: [
    "sh sound",
    "s sound",
    "sh sound",
    "s sound",
    "sh",
    "s",
    "sh",
    "shell",
    "ship",
    "sh: shirt, brush; s: seven, bus",
  ],
  core: [
    "end",
    "beginning",
    "end",
    "end",
    "sh",
    "s",
    "brush",
    "six",
    "bus",
    "She, sees, six, ship",
  ],
  challenging: [
    "sh: English, wash; s: this, yes",
    "She can wash her sock.",
    "4 letters and 3 sounds: f + i + sh",
    "In ship, sh is two letters representing one sound.",
    "shop",
    "this",
    "She washes six shirts.",
    "She washes six shirts.",
    "My shirt is on the shelf beside seven books.",
    "shop, sun, fish",
  ],
} as const;
const expectedWritingAnswers = {
  easy: [
    "have",
    "has",
    "Do",
    "Does",
    "Yes, I do.",
    "No, he doesn’t.",
    "I have English on Monday.",
    "She has a book.",
    "Original response",
    "Original response",
  ],
  core: [
    "have",
    "has",
    "Does",
    "doesn’t",
    "She doesn’t have a notebook.",
    "Do you have art on Wednesday?",
    "No, she doesn’t.",
    "Does he have a pencil?",
    "Original response",
    "Original response",
  ],
  challenging: [
    "Does Amina have a notebook?",
    "Bilal doesn’t have a ruler.",
    "Does Sofia have English on Monday?",
    "She doesn’t have a pen, but I have one.",
    "I have math, but I don’t have science.",
    "Does Bilal have English on Friday?",
    "have, has, has, Do",
    "I have English on Monday. My friend has math. Does she have science? No, she doesn’t.",
    "Original response",
    "Original response",
  ],
} as const;

describe("Stages 7 and 8 authored content", () => {
  it("contains exactly 60 distinct activities: 10 per stage and difficulty", () => {
    let total = 0;
    for (const id of [7, 8]) {
      const activities = new Set<string>();
      for (const difficulty of levels) {
        const tasks = engineStages[id]?.tasks[difficulty] ?? [];
        expect(tasks).toHaveLength(10);
        total += tasks.length;
        tasks.forEach((task) => activities.add(`${task.prompt}|${task.answer}`));
      }
      expect(activities.size).toBe(30);
    }
    expect(total).toBe(60);
  });
  it("matches every supplied Stage 7 answer", () => {
    for (const difficulty of levels)
      expect(engineStages[7]?.tasks[difficulty].map((task) => task.answer)).toEqual(
        expectedPhonicsAnswers[difficulty],
      );
  });
  it("matches every supplied Stage 8 answer", () => {
    for (const difficulty of levels)
      expect(engineStages[8]?.tasks[difficulty].map((task) => task.answer)).toEqual(
        expectedWritingAnswers[difficulty],
      );
  });
  it("uses only controlled phonics targets and never the excluded examples", () => {
    const controlled = new Set([
      "she",
      "ship",
      "shop",
      "shell",
      "sheep",
      "shirt",
      "shoes",
      "shorts",
      "fish",
      "dish",
      "wash",
      "brush",
      "english",
      "sun",
      "sock",
      "sing",
      "six",
      "seven",
      "subject",
      "see",
      "bus",
      "yes",
      "this",
      "near",
      "the",
      "sees",
      "washes",
      "shirts",
    ]);
    for (const difficulty of levels)
      for (const task of engineStages[7]?.tasks[difficulty] ?? []) {
        const targets = [...(task.phonics?.words ?? []), ...(task.phonics?.audio ?? [])];
        for (const target of targets) {
          if (!target.includes(" ")) expect(controlled.has(target.toLowerCase())).toBe(true);
          expect(["has", "classes", "pencils", "science", "schedule"]).not.toContain(
            target.toLowerCase(),
          );
        }
      }
  });
  it("has eight structured and two guided/open writing activities at each level", () => {
    for (const difficulty of levels) {
      const tasks = engineStages[8]?.tasks[difficulty] ?? [];
      expect(tasks.slice(0, 8).every((task) => !task.writing?.open)).toBe(true);
      expect(tasks.slice(8).every((task) => task.writing?.open && task.model)).toBe(true);
    }
  });
});

describe("Structured writing acceptance", () => {
  it("trims extra whitespace, ignores capitalization, and accepts terminal punctuation", () => {
    expect(normalizeWritingAnswer("  DOES   AMINA HAVE A NOTEBOOK? ")).toBe(
      "does amina have a notebook",
    );
    const task = engineStages[8]?.tasks.challenging[0];
    expect(
      task &&
        isCorrectWritingAnswer(task.answer, task.accepted ?? [], "  does   amina have a notebook "),
    ).toBe(true);
  });
  it("accepts every specified contraction and full-form alternative", () => {
    const alternatives: [(typeof levels)[number], number, string, string][] = [
      ["easy", 5, "No, he does not", "No, he doesn't."],
      ["core", 4, "She does not have a notebook", "She doesn't have a notebook."],
      ["core", 6, "No, she does not", "No, she doesn't."],
    ];
    for (const [level, index, full, contracted] of alternatives) {
      const task = engineStages[8]?.tasks[level][index];
      expect(task && isCorrectWritingAnswer(task.answer, task.accepted ?? [], full)).toBe(true);
      expect(task && isCorrectWritingAnswer(task.answer, task.accepted ?? [], contracted)).toBe(
        true,
      );
    }
    const easy = engineStages[8]?.tasks.easy[5];
    expect(
      easy && isCorrectWritingAnswer(easy.answer, easy.accepted ?? [], "No, he does not."),
    ).toBe(true);
  });
  it("accepts all Challenging full-form alternatives without accepting changed grammar", () => {
    const examples: [number, string][] = [
      [1, "Bilal does not have a ruler."],
      [3, "She does not have a pen, but I have one."],
      [4, "I have math, but I do not have science."],
      [7, "I have English on Monday. My friend has math. Does she have science? No, she does not."],
    ];
    for (const [index, response] of examples) {
      const task = engineStages[8]?.tasks.challenging[index];
      expect(task && isCorrectWritingAnswer(task.answer, task.accepted ?? [], response)).toBe(true);
      expect(
        task &&
          isCorrectWritingAnswer(task.answer, task.accepted ?? [], response.replace("have", "has")),
      ).toBe(false);
    }
  });
  it("keeps unrelated legacy typed answers unchanged", () => {
    const task = engineStages[3]?.tasks.core[8];
    expect(task && isCorrectAnswer(task, " 12 o’clock ")).toBe(true);
  });
});

describe("Advisory open-writing checks", () => {
  it("reports surface guidance without a right/wrong or grammar score", () => {
    const task = engineStages[8]?.tasks.challenging[8];
    if (!task?.writing) throw new Error("Missing open-writing specification");
    const analysis = analyzeWriting("I have art. I like art because I paint.", task.writing);
    expect(analysis.genuine).toBe(true);
    expect(analysis.words).toBeGreaterThan(0);
    expect(analysis.checks.some((check) => !check.met && check.hint.length > 0)).toBe(true);
    expect(analysis).not.toHaveProperty("correct");
    expect(analysis).not.toHaveProperty("score");
  });
  it("does not reject an empty or short composition as wrong", () => {
    const task = engineStages[8]?.tasks.easy[8];
    if (!task?.writing) throw new Error("Missing open-writing specification");
    expect(analyzeWriting("I like pens.", task.writing).genuine).toBe(true);
    expect(analyzeWriting("", task.writing).genuine).toBe(false);
    expect(analyzeWriting("My unusual bag dances.", task.writing)).not.toHaveProperty("correct");
  });
});

describe("Per-student and per-difficulty sessions, drafts, and reviews", () => {
  const draft: WritingDraft = {
    text: "I have a pen and a notebook. I have English on Monday. I like my bag.",
    savedAt: 1000,
    submittedText: "I have a pen and a notebook. I have English on Monday. I like my bag.",
    submittedAt: 1200,
    reviewStatus: "reviewed",
    teacherComment: "Clear class-book page.",
    rubric: { taskCompletion: 3, grammarUse: 2, organization: 3, capitalizationPunctuation: 2 },
  };
  it("round-trips the original submission, timestamp, rubric, comment, and current activity", () => {
    let state = saveWritingDraft(initialState, "8-9", draft);
    state = saveStageSession(state, 8, {
      ...state.sessions[8],
      current: 8,
      completed: ["8-1"],
      outcomes: ["first"],
      elapsed: 5000,
      drafts: state.sessions[8]?.drafts ?? {},
    });
    const app = readApp(JSON.stringify(updateGame(freshApp(), state)));
    const session = activeProfile(app).progress.core.sessions[8];
    expect(session?.current).toBe(8);
    expect(session?.completed).toEqual(["8-1"]);
    expect(session?.drafts["8-9"]).toEqual(draft);
  });
  it("does not let a stale activity-completion snapshot erase a just-submitted draft", () => {
    const original = { ...draft, savedAt: 100, submittedText: "", submittedAt: null };
    const beforeSubmit = saveWritingDraft(initialState, "8-9", original);
    const staleSession = beforeSubmit.sessions[8] ?? emptyStageSession();
    const submitted = saveWritingDraft(beforeSubmit, "8-9", draft);
    const completed = saveStageSession(submitted, 8, {
      ...staleSession,
      current: 8,
      completed: ["8-9"],
      outcomes: ["first"],
    });
    expect(completed.sessions[8]?.drafts["8-9"]).toEqual(draft);
    expect(completed.sessions[8]?.completed).toEqual(["8-9"]);
    const reviewed = saveWritingDraft(completed, "8-9", { ...draft, teacherComment: "New review" });
    expect(reviewed.sessions[8]?.drafts["8-9"]?.teacherComment).toBe("New review");
  });
  it("never leaks drafts or completed IDs between students or difficulties", () => {
    let app = updateGame(freshApp(), (state) => saveWritingDraft(state, "8-9", draft));
    app = updateGame(app, (state) =>
      saveStageSession(state, 7, {
        ...emptyStageSession(),
        current: 4,
        completed: ["7-1", "7-2", "7-3", "7-4"],
        outcomes: ["first", "retry", "first", "revealed"],
      }),
    );
    const originalId = app.activeProfileId;
    app = addProfile(app, "Writing Team", "team");
    expect(activeProfile(app).progress.core.sessions).toEqual({});
    app = updateGame(app, (state) => ({ ...state, difficulty: "challenging" }));
    expect(activeProfile(app).progress.challenging.sessions).toEqual({});
    app = {
      ...app,
      activeProfileId: originalId,
      settings: { ...app.settings, difficulty: "core" },
    };
    expect(activeProfile(app).progress.core.sessions[8]?.drafts["8-9"]).toEqual(draft);
    expect(activeProfile(app).progress.core.sessions[7]?.current).toBe(4);
    expect(activeProfile(app).progress.easy.sessions).toEqual({});
  });
  it("generates stable, distinct activity IDs", () => {
    expect(Array.from({ length: 10 }, (_, index) => stageActivityId(8, index))).toEqual([
      "8-1",
      "8-2",
      "8-3",
      "8-4",
      "8-5",
      "8-6",
      "8-7",
      "8-8",
      "8-9",
      "8-10",
    ]);
  });
});

describe("Stage completion and locks", () => {
  it("Stage 7 completion unlocks Stage 8 independently", () => {
    const state = completeScoredStage(initialState, 7, 0, 10, 1000);
    expect(isUnlocked(8, state)).toBe(true);
    expect(state.scores[8]).toBeUndefined();
    expect(state.bossComplete).toBe(false);
  });
  it("Stage 8 records completion without implementing the boss", () => {
    const state = completeScoredStage(initialState, 8, 10, 10, 1000);
    expect(state.scores[8]).toBe(3);
    expect(state.bossComplete).toBe(false);
    expect(engineStages[8]?.closing.join(" ")).toContain("Muddle Observatory is now available");
  });
});
