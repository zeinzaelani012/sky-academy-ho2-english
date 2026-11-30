import { describe, expect, it } from "vitest";
import { difficulties } from "./content";
import { engineStages, isCorrectAnswer, shuffled, taskOptions } from "./stages";
import { vocabulary } from "./vocabulary";
import {
  completeScoredStage,
  initialState,
  isUnlocked,
  scorePoints,
  starsForPercent,
} from "./state";

describe("Stage engine content", () => {
  it("gives stages 1 and 2 exactly ten tasks at every difficulty (60 variants)", () => {
    let count = 0;
    for (const id of [1, 2])
      for (const d of difficulties) {
        expect(engineStages[id]?.tasks[d.id]).toHaveLength(10);
        count += engineStages[id]?.tasks[d.id].length ?? 0;
      }
    expect(count).toBe(60);
  });
  it("has four distinct answer cards with one correct answer per task", () => {
    for (const id of [1, 2])
      for (const d of difficulties)
        for (const t of engineStages[id]?.tasks[d.id] ?? []) {
          const opts = taskOptions(t);
          expect(new Set(opts).size).toBe(4);
          expect(opts.filter((o) => isCorrectAnswer(t, o))).toHaveLength(1);
        }
  });
  it("uses real vocabulary pictures for every Picture Pack card", () => {
    for (const d of difficulties)
      for (const t of engineStages[1]?.tasks[d.id] ?? [])
        for (const o of taskOptions(t)) expect(vocabulary.some((v) => v.id === o)).toBe(true);
  });
  it("matches the brief's answers", () => {
    expect(engineStages[1]?.tasks.core[1]?.answer).toBe("sports-shoes");
    expect(engineStages[1]?.tasks.challenging[9]?.answer).toBe("scissors");
    expect(engineStages[2]?.tasks.easy[6]?.answer).toBe("has");
    expect(engineStages[2]?.tasks.core[9]?.answer).toBe("Does");
  });
  it("accepts straight and curly apostrophes", () => {
    const t = engineStages[2]?.tasks.core[2];
    expect(t && isCorrectAnswer(t, "don't have")).toBe(true);
    expect(t && isCorrectAnswer(t, "don’t have")).toBe(true);
  });
  it("shuffles a copy and leaves the source untouched", () => {
    const src = ["a", "b", "c", "d"];
    const out = shuffled(src, () => 0);
    expect(src).toEqual(["a", "b", "c", "d"]);
    expect([...out].sort()).toEqual(src);
  });
});

describe("Stage scoring", () => {
  it("scores 1 for first try, 0.5 for retry, 0 for reveal", () => {
    expect(scorePoints(["first", "retry", "revealed"])).toBe(1.5);
  });
  it("awards 1 star on completion, 2 at 70%, 3 at 90%", () => {
    expect(starsForPercent(10)).toBe(1);
    expect(starsForPercent(69.9)).toBe(1);
    expect(starsForPercent(70)).toBe(2);
    expect(starsForPercent(90)).toBe(3);
  });
  it("unlocks the next stage even with one star", () => {
    expect(isUnlocked(2, completeScoredStage(initialState, 1, 2, 10, 1000))).toBe(true);
  });
  it("never lowers best stars, score or time after a weaker replay", () => {
    const strong = completeScoredStage(initialState, 1, 9.5, 10, 100000);
    const weak = completeScoredStage(strong, 1, 4, 10, 200000);
    expect(weak.scores[1]).toBe(3);
    expect(weak.stages[1]?.bestScore).toBe(95);
    expect(weak.stages[1]?.bestTime).toBe(100000);
    expect(weak.powerUps).toBe(strong.powerUps);
  });
});
