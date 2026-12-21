import { describe, expect, it } from "vitest";
import { chapterTwoStageDefinitions } from "./chapter-content/chapter-two-stages";
import {
  chapterTwoProgressSchema,
  chapterTwoStageUnlocked,
  completeChapterTwoStage,
  freshChapterTwo,
  saveChapterTwoSession,
} from "./chapter-two-progress";
import { completeChapterTwoStageRewards, freshRewards } from "./rewards";
import type { TaskOutcome } from "./state";

const levels = ["easy", "core", "challenging"] as const;
const code = { easy: "a1", core: "a2", challenging: "b1" } as const;

describe("Chapter 2 Stages 1-4 content", () => {
  it("has 120 unique stable task ids", () => {
    const ids: string[] = [];
    for (const order of [1, 2, 3, 4])
      for (const d of levels) {
        const tasks = chapterTwoStageDefinitions[order]!.tasks[d];
        expect(tasks).toHaveLength(10);
        tasks.forEach((t, i) =>
          expect(t.id).toBe(`ch2-${code[d]}-s${order}-task${String(i + 1).padStart(2, "0")}`),
        );
        ids.push(...tasks.map((t) => t.id!));
      }
    expect(new Set(ids).size).toBe(120);
  });

  it("differentiates prompts between difficulties", () => {
    for (const order of [1, 2, 3, 4]) {
      const def = chapterTwoStageDefinitions[order]!;
      const text = (d: (typeof levels)[number]) =>
        def.tasks[d].map((t) => `${t.prompt}|${t.lead ?? ""}|${t.sentence ?? ""}`);
      const a1 = new Set(text("easy"));
      expect(text("core").some((p) => a1.has(p))).toBe(false);
      expect(text("challenging").some((p) => a1.has(p))).toBe(false);
    }
  });

  it("keeps reading evidence inside its passage", () => {
    const def = chapterTwoStageDefinitions[3]!;
    for (const d of levels) {
      expect(def.passages![d]).toHaveLength(3);
      for (const t of def.tasks[d]) {
        const passage = def.passages![d][t.passage ?? 0]!;
        for (const e of t.evidence ?? []) expect(passage.sentences[e]).toBeDefined();
      }
    }
  });

  it("uses only known picture cards in Stage 1", () => {
    const def = chapterTwoStageDefinitions[1]!;
    const ids = new Set(def.pictures!.map((p) => p.id));
    for (const d of levels)
      for (const t of def.tasks[d].filter((t) => t.view !== "tiles"))
        for (const v of [t.answer, ...(t.distractors ?? [])]) expect(ids.has(v)).toBe(true);
  });
});

describe("Chapter 2 progress", () => {
  it("unlocks Stages 2, 3 and 4 in order on A1", () => {
    let p = freshChapterTwo();
    expect(chapterTwoStageUnlocked(1, p)).toBe(true);
    for (const order of [1, 2, 3, 4]) {
      expect(chapterTwoStageUnlocked(order + 1, p)).toBe(false);
      p = completeChapterTwoStage(p, order, 9, 10, 60000);
      expect(chapterTwoStageUnlocked(order + 1, p)).toBe(true);
    }
  });

  it("never lowers a best score", () => {
    let p = completeChapterTwoStage(freshChapterTwo(), 1, 10, 10, 50000);
    p = completeChapterTwoStage(p, 1, 3, 10, 90000);
    expect(p.stages["1"]?.bestScore).toBe(100);
    expect(p.stages["1"]?.bestTime).toBe(50000);
  });

  it("restores a saved mid-stage session after reload", () => {
    const outcomes: TaskOutcome[] = ["first", "retry", "first"];
    const p = saveChapterTwoSession(freshChapterTwo(), 2, {
      current: 3,
      completed: ["ch2-a1-s2-task01", "ch2-a1-s2-task02", "ch2-a1-s2-task03"],
      outcomes,
      elapsed: 42000,
      drafts: {},
    });
    const reloaded = chapterTwoProgressSchema.parse(JSON.parse(JSON.stringify(p)));
    expect(reloaded.sessions["2"]?.current).toBe(3);
    expect(reloaded.sessions["2"]?.outcomes).toEqual(outcomes);
  });
});

describe("Chapter 2 rewards", () => {
  it("are idempotent and leave Chapter 1 reward keys alone", () => {
    const base = freshRewards();
    const outcomes: TaskOutcome[] = Array(10).fill("first");
    const once = completeChapterTwoStageRewards(base, 1, outcomes, "easy", 1, true);
    const twice = completeChapterTwoStageRewards(once, 1, outcomes, "easy", 2, true);
    expect(twice.transactions.length).toBe(once.transactions.length);
    expect(JSON.stringify(once.transactions)).not.toMatch(/"stage:1/);
  });
});
