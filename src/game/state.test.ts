import { describe, expect, it } from "vitest";
import { difficulties, lessons } from "./content";
import { chapterOne } from './chapter-content/manifest';
import {
  bossUnlocked,
  completeStage,
  initialState,
  isUnlocked,
  readSavedState,
  totalStars,
} from "./state";
describe("Sky Academy classroom rules", () => {
  it("makes Easy A1, Core A2, and Challenging B1 available by default", () => {
    expect(difficulties.map((d) => `${d.name} ${d.level}`)).toEqual([
      "Easy A1",
      "Core A2",
      "Challenging B1",
    ]);
  });
  it("has exactly eight learning islands with playable content at every difficulty", () => {
    expect(lessons).toHaveLength(8);
    for (const stage of chapterOne.stages)
      for (const difficulty of difficulties) {
        const tasks = stage.definition.tasks[difficulty.id];
        expect(tasks).toHaveLength(10);
        expect(tasks.every(task => task.answer.trim().length > 0)).toBe(true);
      }
  });
  it("starts with only island one available and unlocks the next island after completion", () => {
    expect(isUnlocked(1, initialState)).toBe(true);
    expect(isUnlocked(2, initialState)).toBe(false);
    expect(isUnlocked(2, completeStage(initialState, 1, 0))).toBe(true);
  });
  it("keeps the observatory locked until Stage 8 is completed at the selected difficulty", () => {
    let state = initialState;
    for (let id = 1; id < 8; id++) state = completeStage(state, id, 0);
    expect(bossUnlocked(state)).toBe(false);
    expect(bossUnlocked(completeStage(state, 8, 0))).toBe(true);
    expect(bossUnlocked(completeStage(initialState, 8, 0))).toBe(true);
  });
  it("awards three stars and one power-up on a first correct completion, without replay farming", () => {
    const state = completeStage(initialState, 1, 0);
    expect(totalStars(state)).toBe(3);
    expect(state.powerUps).toBe(4);
    const replay = completeStage(state, 1, 2);
    expect(totalStars(replay)).toBe(3);
    expect(replay.powerUps).toBe(4);
  });
  it("retains difficulty, volume, music, progress, and reflection on reload", () => {
    const state = {
      ...completeStage(initialState, 1, 0),
      difficulty: "challenging" as const,
      volume: 72,
      music: true,
      assessment: { 0: "Confident" },
    };
    const loaded = readSavedState(JSON.stringify(state));
    expect(loaded.difficulty).toBe("challenging");
    expect(loaded.volume).toBe(72);
    expect(loaded.music).toBe(true);
    expect(loaded.scores).toEqual({ 1: 3 });
    expect(loaded.assessment).toEqual({ 0: "Confident" });
  });
  it("handles broken browser saves without crashing", () => {
    expect(readSavedState("{broken")).toEqual(initialState);
    expect(readSavedState('{"volume":200,"scores":{"1":9}}').volume).toBe(100);
    expect(readSavedState('{"scores":{"1":9}}').scores).toEqual({});
  });
});
