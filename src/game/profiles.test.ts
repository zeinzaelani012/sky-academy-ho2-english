import { describe, expect, it } from "vitest";
import {
  activeProfile,
  addProfile,
  backupFilename,
  freshApp,
  hashPin,
  mergeProfiles,
  nameKey,
  parseBackup,
  projectState,
  readApp,
  recoverSettings,
  removeProfile,
  resetDifficulty,
  resetStudent,
  updateGame,
  validPin,
  validateName,
} from "./profiles";
import {
  bossUnlocked,
  completeStage,
  grantPowers,
  isUnlocked,
  powerTypes,
  startAttempt,
} from "./state";
describe("Student profiles and classroom progress", () => {
  it("starts with Class Team and independent records at all three difficulties", () => {
    const app = freshApp();
    expect(activeProfile(app).name).toBe("Class Team");
    expect(Object.keys(activeProfile(app).progress)).toEqual(["easy", "core", "challenging"]);
    expect(activeProfile(app).progress.easy).not.toBe(activeProfile(app).progress.core);
  });
  it("rejects blank and duplicate class names, including case and surrounding whitespace", () => {
    const app = addProfile(freshApp(), "Amina", "amina");
    expect(validateName("  ", app)).toBeTruthy();
    expect(validateName(" aMINA ", app)).toBeTruthy();
    expect(() => addProfile(app, "Class Team", "team")).toThrow("already");
    expect(validateName("Amina", app, app.activeProfileId)).toBeNull();
  });
  it("switches immediately between separate student and difficulty progress", () => {
    let app = updateGame(freshApp(), (s) => completeStage(startAttempt(s, 1), 1, 0, 4000));
    app = addProfile(app, "Amina", "amina");
    expect(projectState(app).scores).toEqual({});
    app = updateGame(app, (s) => completeStage(startAttempt(s, 1), 1, 1, 9000));
    expect(projectState(app).scores[1]).toBe(2);
    app = updateGame(app, (s) => ({ ...s, difficulty: "easy" }));
    expect(projectState(app).scores).toEqual({});
    app = {
      ...app,
      activeProfileId: "profile-1",
      settings: { ...app.settings, difficulty: "core" },
    };
    expect(projectState(app).scores[1]).toBe(3);
    expect(projectState(app).stages[1]).toEqual({ attempts: 1, bestTime: 4000, bestScore: 100 });
  });
  it("counts every started attempt and retains best stars, score, and time independently", () => {
    let state = completeStage(startAttempt(projectState(freshApp()), 1), 1, 1, 6000);
    state = completeStage(startAttempt(state, 1), 1, 0, 9000);
    expect(state.scores[1]).toBe(3);
    expect(state.stages[1]).toEqual({ bestScore: 100, bestTime: 6000, attempts: 2 });
    expect(state.earnedPowerUps).toBe(1);
  });
  it("teacher overrides unlock stages and boss without completing them and can be reversed", () => {
    const initial = projectState(freshApp());
    const override = { ...initial, unlockAll: true, unlockBoss: true };
    expect(isUnlocked(8, initial)).toBe(false);
    expect(isUnlocked(8, override)).toBe(true);
    expect(bossUnlocked(override)).toBe(true);
    expect(override.scores).toEqual({});
    expect(override.bossComplete).toBe(false);
    expect(isUnlocked(8, { ...override, unlockAll: false })).toBe(false);
    expect(bossUnlocked({ ...override, unlockBoss: false })).toBe(false);
  });
  it("grants all six power-up types without changing earned rewards", () => {
    const state = grantPowers(projectState(freshApp()));
    expect(powerTypes).toHaveLength(6);
    for (const p of powerTypes) expect(state.inventory[p.id]).toBeGreaterThanOrEqual(1);
    expect(state.earnedPowerUps).toBe(0);
    expect(grantPowers(state)).toEqual(state);
  });
  it("avatars and renaming never change scores", () => {
    const app = updateGame(freshApp(), (s) => completeStage(s, 1, 0, 6000));
    const profile = activeProfile(app);
    const renamed = { ...profile, name: "Blue Team", avatar: "amina" as const };
    expect(renamed.progress).toEqual(profile.progress);
  });
  it("removes only the selected profile and never leaves the class empty", () => {
    const app = addProfile(freshApp(), "Amina", "amina");
    const removed = removeProfile(app, app.activeProfileId);
    expect(removed.profiles.map((p) => p.name)).toEqual(["Class Team"]);
    expect(removed.activeProfileId).toBe("profile-1");
    expect(() => removeProfile(removed, "profile-1")).toThrow("at least one");
  });
  it("current difficulty reset preserves other students and other difficulties", () => {
    let app = updateGame(freshApp(), (s) => completeStage(s, 1, 0, 5000));
    app = updateGame(app, (s) => ({ ...s, difficulty: "easy" }));
    app = updateGame(app, (s) => completeStage(s, 1, 0, 4000));
    app = addProfile(app, "Amina", "amina");
    app = updateGame(app, (s) => completeStage(s, 1, 0, 3000));
    const reset = resetDifficulty(app);
    expect(projectState(reset).scores).toEqual({});
    expect(reset.profiles[0]?.progress.core.scores[1]).toBe(3);
    expect(reset.profiles[0]?.progress.easy.scores[1]).toBe(3);
  });
  it("current student reset preserves the student name/avatar, settings, and all other students", () => {
    const app = addProfile(
      updateGame(freshApp(), (s) => completeStage(s, 1, 0)),
      "Amina",
      "amina",
    );
    const reset = resetStudent(updateGame(app, (s) => completeStage(s, 1, 0)));
    expect(activeProfile(reset).name).toBe("Amina");
    expect(activeProfile(reset).avatar).toBe("amina");
    expect(projectState(reset).scores).toEqual({});
    expect(reset.profiles[0]?.progress.core.scores[1]).toBe(3);
    expect(reset.settings).toEqual(app.settings);
  });
});
describe("Quick PIN and recovery", () => {
  it("accepts the initial PIN 2580 as a hash and never stores plaintext", () => {
    const app = freshApp();
    expect(app.teacher.pinHash).toBe(hashPin("2580"));
    expect(JSON.stringify(app.teacher)).not.toContain("2580");
    expect(hashPin("2581")).not.toBe(app.teacher.pinHash);
  });
  it("accepts only four through six numeric digits", () => {
    for (const pin of ["2580", "12345", "123456"]) expect(validPin(pin)).toBe(true);
    for (const pin of ["123", "1234567", "abcd", "12 34"]) expect(validPin(pin)).toBe(false);
  });
  it("local PIN recovery resets settings but keeps every student and all their progress", () => {
    const app = addProfile(
      updateGame(freshApp(), (s) => completeStage(s, 1, 0)),
      "Amina",
      "amina",
    );
    const changed = {
      ...app,
      settings: { ...app.settings, difficulty: "easy" as const, music: true, volume: 99 },
      teacher: { pinHash: hashPin("9999") },
    };
    const recovered = recoverSettings(changed);
    expect(recovered.profiles).toEqual(changed.profiles);
    expect(recovered.settings).toEqual(freshApp().settings);
    expect(recovered.teacher.pinHash).toBe(hashPin("2580"));
  });
});
describe("Versioned JSON backup and restore", () => {
  it("round trips all students and their independent difficulty records with readable schema version 2", () => {
    const app = addProfile(
      updateGame(freshApp(), (s) => completeStage(s, 1, 0, 5000)),
      "Amina",
      "amina",
    );
    expect(parseBackup(JSON.stringify(app))).toEqual(app);
    expect(backupFilename(new Date("2026-11-30T15:39:00Z"))).toBe(
      "sky-academy-backup-2026-11-30.json",
    );
  });
  it("rejects malformed, unsupported, duplicate, and wrong-type backups without mutating current data", () => {
    const app = freshApp();
    const before = JSON.stringify(app);
    for (const raw of [
      "{broken",
      "{}",
      JSON.stringify({ ...app, schemaVersion: 99 }),
      JSON.stringify({ ...app, profiles: [...app.profiles, ...app.profiles] }),
      JSON.stringify({ ...app, settings: { ...app.settings, music: "yes" } }),
    ])
      expect(() => parseBackup(raw)).toThrow();
    expect(JSON.stringify(app)).toBe(before);
  });
  it("supplies safe defaults for missing optional fields", () => {
    const app = parseBackup(
      JSON.stringify({ schemaVersion: 2, profiles: [{ id: "one", name: "Amina" }] }),
    );
    expect(projectState(app).powerUps).toBe(3);
    expect(app.teacher.pinHash).toBe(hashPin("2580"));
    expect(projectState(app).stages).toEqual({});
  });
  it("merges unique names, resolves each name conflict, and keeps existing settings and PIN", () => {
    const existing = updateGame(freshApp(), (s) => completeStage(s, 1, 0, 5000));
    const imported = addProfile(
      updateGame(freshApp(), (s) => completeStage(s, 1, 2, 8000)),
      "Amina",
      "amina",
    );
    const keep = mergeProfiles(existing, imported, {});
    expect(keep.profiles).toHaveLength(2);
    expect(keep.profiles[0]?.progress.core.scores[1]).toBe(3);
    const take = mergeProfiles(existing, imported, { [nameKey("Class Team")]: "imported" });
    expect(take.profiles[0]?.progress.core.scores[1]).toBe(1);
    expect(take.settings).toEqual(existing.settings);
    expect(take.teacher).toEqual(existing.teacher);
    expect(new Set(take.profiles.map((p) => p.id)).size).toBe(2);
  });
  it("migrates existing Class Team progress into its original difficulty only", () => {
    const app = readApp(
      JSON.stringify({
        difficulty: "challenging",
        scores: { 1: 3 },
        powerUps: 4,
        volume: 60,
        music: false,
        assessment: { 0: "Confident" },
      }),
    );
    expect(activeProfile(app).progress.challenging.scores[1]).toBe(3);
    expect(activeProfile(app).progress.core.scores).toEqual({});
    expect(app.settings.volume).toBe(60);
  });
});
