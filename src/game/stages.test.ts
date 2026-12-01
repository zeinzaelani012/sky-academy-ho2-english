import { describe, expect, it } from "vitest";
import { difficulties } from "./content";
import {
  engineStages,
  isCorrectAnswer,
  isCorrectEvidence,
  satisfiesTrail,
  shuffled,
  taskOptions,
} from "./stages";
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

describe("Stages 3 and 4", () => {
  const perms = (xs: string[]): string[][] =>
    xs.length <= 1
      ? [xs]
      : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p]));
  it("has 30 Evidence Explorer tasks: five evidence + five note tasks per level", () => {
    for (const d of difficulties) {
      const tasks = engineStages[3]?.tasks[d.id] ?? [];
      expect(tasks).toHaveLength(10);
      expect(tasks.filter((t) => t.kind === "evidence")).toHaveLength(5);
      expect(tasks.filter((t) => t.kind === "note")).toHaveLength(5);
    }
  });
  it("points every evidence task at real letter sentences", () => {
    for (const d of difficulties) {
      const letter = engineStages[3]?.letters?.[d.id];
      for (const t of engineStages[3]?.tasks[d.id] ?? [])
        if (t.kind === "evidence")
          for (const i of t.evidence ?? []) expect(letter?.sentences[i]).toBeTruthy();
    }
  });
  it("needs both exact evidence and the right answer", () => {
    const t = engineStages[3]?.tasks.easy[0];
    expect(t && isCorrectEvidence(t, [1])).toBe(true);
    expect(t && isCorrectEvidence(t, [1, 2])).toBe(false);
    expect(t && isCorrectEvidence(t, [])).toBe(false);
  });
  it("accepts only listed note variants, ignoring case, spaces and apostrophe style", () => {
    const t = engineStages[3]?.tasks.core[8];
    for (const ok of ["twelve", " 12 ", "Twelve o'clock", "12 o’clock", "12:00"])
      expect(t && isCorrectAnswer(t, ok)).toBe(true);
    expect(t && isCorrectAnswer(t, "noon")).toBe(false);
    const loc = engineStages[3]?.tasks.challenging[9];
    expect(loc && isCorrectAnswer(loc, "Meeting place")).toBe(true);
    expect(loc && isCorrectAnswer(loc, "place")).toBe(false);
  });
  it("has six timetable paths with 30 placements, each with exactly one solution", () => {
    let placements = 0;
    for (const d of difficulties) {
      const paths = engineStages[4]?.paths?.[d.id] ?? [];
      expect(paths).toHaveLength(2);
      for (const p of paths) {
        placements += p.answers.length;
        const solutions = perms(p.answers).filter((o) => satisfiesTrail(o, p.rules));
        expect(solutions).toEqual([p.answers]);
      }
      expect(engineStages[4]?.tasks[d.id]).toHaveLength(10);
    }
    expect(placements).toBe(30);
  });
  it("does not repeat any Stage 1–2 prompt", () => {
    const early = new Set(
      [1, 2].flatMap((id) =>
        difficulties.flatMap((d) =>
          (engineStages[id]?.tasks[d.id] ?? []).map((t) => t.sentence ?? t.prompt),
        ),
      ),
    );
    for (const id of [3, 4])
      for (const d of difficulties)
        for (const t of engineStages[id]?.tasks[d.id] ?? [])
          expect(early.has(t.sentence ?? t.prompt)).toBe(false);
  });
});
