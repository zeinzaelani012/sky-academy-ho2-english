import { describe, expect, it } from "vitest";
import {
  achievements,
  approveOutstandingWriting,
  completeStageRewards,
  freshRewards,
  grantPowerUp,
  hasAchievement,
  inventoryTotal,
  markChecklistViewed,
  markMapEntered,
  mergeRewards,
  powerUps,
  preparedBossEffect,
  recordRecovery,
  spendPowerUp,
  type RewardState,
} from "./rewards";

const allFirst = Array(10).fill("first") as ("first" | "retry" | "revealed")[];
const eightFirst = ["first", "first", "first", "first", "first", "first", "first", "first", "retry", "revealed"] as ("first" | "retry" | "revealed")[];

describe("exact reward catalogue", () => {
  it("implements exactly six named power-ups and 14 achievements", () => {
    expect(powerUps.map((item) => item.name)).toEqual([
      "Star Shield", "Hint Lantern", "Second Chance Feather", "Time Bell", "Word Compass", "Golden Quill",
    ]);
    expect(achievements).toHaveLength(14);
    expect(new Set(achievements.map((item) => item.id)).size).toBe(14);
  });
  it("prepares all six boss effects without creating a boss encounter", () => {
    for (const power of powerUps) expect(preparedBossEffect(power.id)).toBe(power.bossEffect);
  });
});

describe("idempotent earning", () => {
  it("awards Star Shield for eight first attempts and Perfect Path for ten, never on replay", () => {
    const eight = completeStageRewards(freshRewards(), 1, eightFirst, { 1: 2 }, "core", 100);
    expect(eight.inventory["star-shield"]).toBe(1);
    expect(hasAchievement(eight, "perfect-path")).toBe(false);
    const replay = completeStageRewards(eight, 1, eightFirst, { 1: 2 }, "core", 200);
    expect(replay.inventory["star-shield"]).toBe(1);
    const perfect = completeStageRewards(freshRewards(), 2, allFirst, { 2: 3 }, "core", 100);
    expect(hasAchievement(perfect, "perfect-path")).toBe(true);
    expect(perfect.inventory["word-compass"]).toBe(1);
    expect(completeStageRewards(perfect, 2, allFirst, { 2: 3 }, "core", 200).inventory["word-compass"]).toBe(1);
  });
  it("awards two Time Bells only for the first Stage 4 completion", () => {
    const first = completeStageRewards(freshRewards(), 4, eightFirst, { 4: 2 }, "easy", 100);
    expect(first.inventory["time-bell"]).toBe(2);
    expect(completeStageRewards(first, 4, eightFirst, { 4: 2 }, "easy", 200).inventory["time-bell"]).toBe(2);
  });
  it("awards each third unique recovery and Kind Comeback without repeat farming", () => {
    let state = freshRewards();
    state = recordRecovery(state, "1-1", "core", 100);
    state = recordRecovery(state, "1-1", "core", 101);
    state = recordRecovery(state, "1-2", "core", 102);
    expect(state.inventory["second-chance-feather"]).toBe(0);
    expect(state.recoveredActivities).toHaveLength(2);
    state = recordRecovery(state, "1-3", "core", 103);
    expect(state.inventory["second-chance-feather"]).toBe(1);
    expect(hasAchievement(state, "kind-comeback")).toBe(true);
    state = recordRecovery(state, "1-3", "core", 104);
    expect(state.inventory["second-chance-feather"]).toBe(1);
  });
  it("awards combination achievements only when every required stage is complete", () => {
    let state = completeStageRewards(freshRewards(), 1, allFirst, { 1: 2 }, "core", 100);
    state = completeStageRewards(state, 3, allFirst, { 1: 2, 3: 2 }, "core", 101);
    expect(hasAchievement(state, "three-skill-scholar")).toBe(false);
    state = completeStageRewards(state, 5, allFirst, { 1: 2, 3: 2, 5: 2 }, "core", 102);
    expect(hasAchievement(state, "three-skill-scholar")).toBe(true);
  });
  it("requires every existing open composition plus the Can-Do view for Helpful Team Member", () => {
    const completed = completeStageRewards(freshRewards(), 8, allFirst, { 8: 2 }, "core", 100, 2, 2);
    expect(completed.inventory["golden-quill"]).toBe(1);
    expect(hasAchievement(completed, "helpful-team-member")).toBe(false);
    const viewed = markChecklistViewed(completed, "core", 101, 2, 2);
    expect(hasAchievement(viewed, "helpful-team-member")).toBe(true);
    expect(markChecklistViewed(viewed, "core", 102, 2, 2)).toEqual(viewed);
    expect(approveOutstandingWriting(freshRewards(), 103, 1, 2).inventory["golden-quill"]).toBe(0);
    expect(approveOutstandingWriting(freshRewards(), 103, 2, 2).inventory["golden-quill"]).toBe(1);
  });
  it("unlocks First Steps once on map entry", () => {
    const state = markMapEntered(freshRewards(), "core", 100);
    expect(state.achievements[0]).toMatchObject({ id: "first-steps", difficulty: "core", teacherGranted: false });
    expect(markMapEntered(state, "core", 200)).toEqual(state);
  });
});

describe("every earning condition", () => {
  it("does not award Star Shield below eight first-try answers", () => {
    const seven = completeStageRewards(freshRewards(), 1, ["retry", ...eightFirst.slice(0, 7), "retry", "retry"], { 1: 2 }, "core", 100);
    expect(seven.inventory["star-shield"]).toBe(0);
  });
  it("awards Hint Lantern once for each of Stages 1, 3, and 5", () => {
    let state = freshRewards();
    for (const stage of [1, 3, 5]) {
      state = completeStageRewards(state, stage, eightFirst, { [stage]: 2 }, "core", 100 + stage);
      expect(state.inventory["hint-lantern"]).toBe([1, 3, 5].filter((id) => id <= stage).length);
    }
    expect(state.inventory["hint-lantern"]).toBe(3);
  });
  it("awards Word Compass once for each of Stages 2 and 7", () => {
    let state = completeStageRewards(freshRewards(), 2, eightFirst, { 2: 2 }, "core", 100);
    state = completeStageRewards(state, 7, eightFirst, { 2: 2, 7: 2 }, "core", 101);
    expect(state.inventory["word-compass"]).toBe(2);
  });
  it("awards each stage achievement and Chapter Ready after all eight at one difficulty", () => {
    let state = freshRewards();
    const scores: Record<number, number> = {};
    for (let stage = 1; stage <= 8; stage++) {
      scores[stage] = 2;
      state = completeStageRewards(state, stage, eightFirst, { ...scores }, "core", 100 + stage);
    }
    expect(state.achievements.map((item) => item.id)).toEqual(expect.arrayContaining([
      "supply-specialist", "grammar-gardener", "library-lantern", "schedule-solver",
      "lake-listener", "confident-speaker", "sound-builder", "academy-author", "chapter-ready",
    ]));
  });
  it("awards a Feather after the third and sixth unique recoveries", () => {
    let state = freshRewards();
    for (let index = 1; index <= 6; index++) state = recordRecovery(state, `1-${index}`, "core", 100 + index);
    expect(state.inventory["second-chance-feather"]).toBe(2);
  });
});

describe("transactions and restore", () => {
  it("marks teacher grants and spends only available quantities", () => {
    const granted = grantPowerUp(freshRewards(), "hint-lantern", "Teacher demonstration", 100, true, 2, "grant-1");
    expect(granted.transactions[0]).toMatchObject({ teacherGranted: true, quantity: 2 });
    const spent = spendPowerUp(granted, "hint-lantern", "Stage 1 activity 1", 101, "spend-1");
    expect(spent.inventory["hint-lantern"]).toBe(1);
    expect(spendPowerUp(spent, "hint-lantern", "repeat", 102, "spend-1")).toEqual(spent);
    expect(inventoryTotal(spent)).toBe(1);
  });
  it("merges unique transactions without duplicating one-time rewards", () => {
    const earned = completeStageRewards(freshRewards(), 1, allFirst, { 1: 3 }, "core", 100);
    const imported: RewardState = JSON.parse(JSON.stringify(earned));
    const merged = mergeRewards(earned, imported);
    expect(merged.inventory["star-shield"]).toBe(1);
    expect(merged.inventory["hint-lantern"]).toBe(1);
    expect(merged.achievements).toHaveLength(earned.achievements.length);
    expect(merged.transactions).toHaveLength(earned.transactions.length);
  });
});
