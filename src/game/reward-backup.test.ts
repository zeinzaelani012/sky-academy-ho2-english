import { describe, expect, it } from "vitest";
import {
  addProfile,
  freshApp,
  mergeProfiles,
  nameKey,
  parseBackup,
  projectState,
  updateGame,
} from "./profiles";
import { grantPowerUp, markMapEntered, unlockAchievement } from "./rewards";

const grantedApp = () => updateGame(freshApp(), (state) => ({
  ...state,
  rewards: grantPowerUp(
    markMapEntered(state.rewards, state.difficulty, 100),
    "star-shield",
    "Teacher test",
    101,
    true,
    2,
    "grant-shield-2",
  ),
}));

describe("reward backup and isolation", () => {
  it("keeps inventory and achievements independent per student and difficulty", () => {
    let app = grantedApp();
    app = updateGame(app, (state) => ({ ...state, difficulty: "easy" }));
    expect(projectState(app).rewards.inventory["star-shield"]).toBe(0);
    app = addProfile(app, "Amina", "amina");
    expect(projectState(app).rewards.inventory["star-shield"]).toBe(0);
    app = updateGame(app, (state) => ({
      ...state,
      rewards: unlockAchievement(state.rewards, "first-steps", "core", "Amina map", 102),
    }));
    expect(projectState(app).rewards.achievements[0]?.difficulty).toBe("core");
    const original = app.profiles.find((profile) => profile.name === "Class Team");
    expect(original?.progress.core.rewards.inventory["star-shield"]).toBe(2);
    expect(original?.progress.easy.rewards.inventory["star-shield"]).toBe(0);
  });
  it("round trips every reward field, export timestamp, and teacher-granted status", () => {
    const app = { ...grantedApp(), exportedAt: 103 };
    const restored = parseBackup(JSON.stringify(app));
    expect(restored.exportedAt).toBe(103);
    expect(projectState(restored).rewards).toEqual(projectState(app).rewards);
    expect(projectState(restored).rewards.transactions.some((item) => item.teacherGranted)).toBe(true);
  });
  it("rejects malformed reward IDs and quantities without changing existing data", () => {
    const app = grantedApp();
    const before = JSON.stringify(app);
    const badId = JSON.parse(before);
    badId.profiles[0].progress.core.rewards.inventory["star-shield"] = -1;
    expect(() => parseBackup(JSON.stringify(badId))).toThrow(/Invalid backup/);
    const badPower = JSON.parse(before);
    badPower.profiles[0].progress.core.rewards.transactions[0].itemId = "unknown-power";
    expect(() => parseBackup(JSON.stringify(badPower))).toThrow(/Invalid backup/);
    expect(JSON.stringify(app)).toBe(before);
  });
  it("merges unique reward transactions without duplicating one-time inventory or achievements", () => {
    const existing = grantedApp();
    const imported = grantedApp();
    const merged = mergeProfiles(existing, imported, { [nameKey("Class Team")]: "imported" });
    expect(merged.profiles[0]?.progress.core.rewards.inventory["star-shield"]).toBe(2);
    expect(merged.profiles[0]?.progress.core.rewards.achievements).toHaveLength(1);
    expect(merged.profiles[0]?.progress.core.rewards.transactions).toHaveLength(2);
  });
});
