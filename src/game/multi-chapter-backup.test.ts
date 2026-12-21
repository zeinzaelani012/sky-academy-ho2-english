import { describe, expect, it } from "vitest";
import {
  addProfile,
  chapterOneOnlyBackup,
  chapterTwoProgress,
  freshApp,
  hashPin,
  mergeProfiles,
  parseBackup,
  projectState,
  readApp,
  updateChapterTwo,
  updateGame,
  type AppState,
} from "./profiles";
import { freshChapterTwo } from "./chapter-two-progress";

const ch1Progress = (app: AppState) =>
  updateGame(app, (s) => ({ ...s, scores: { 1: 3, 2: 2 }, bossComplete: false }));
const legacyFile = (app: AppState) => {
  const value = JSON.parse(JSON.stringify(app)) as { profiles: Record<string, unknown>[] };
  for (const p of value.profiles) delete p["chapters"];
  return JSON.stringify(value);
};

describe("multi-chapter backups", () => {
  it("imports a Chapter 1-only backup with Chapter 1 intact and empty Chapter 2 slots", () => {
    let app = ch1Progress(freshApp());
    app = {
      ...app,
      teacher: { pinHash: hashPin("1357") },
      settings: { ...app.settings, volume: 0.3 },
    };
    const raw = legacyFile(app);
    expect(chapterOneOnlyBackup(raw)).toBe(true);
    const restored = parseBackup(raw);
    expect(projectState(restored).scores).toEqual({ 1: 3, 2: 2 });
    expect(restored.teacher.pinHash).toBe(hashPin("1357"));
    expect(restored.settings.volume).toBe(0.3);
    for (const d of ["easy", "core", "challenging"] as const)
      expect(restored.profiles[0]?.chapters?.ch2[d]).toEqual(freshChapterTwo());
    expect(chapterOneOnlyBackup(JSON.stringify(restored))).toBe(false);
  });

  it("round-trips Chapter 1 and Chapter 2 progress side by side", () => {
    let app = ch1Progress(freshApp());
    app = updateChapterTwo(app, (p) => ({
      ...p,
      prologueSeen: true,
      scores: { 1: 3 },
      canDo: [3, 2, 1, 3, 2],
    }));
    const restored = readApp(JSON.stringify(app));
    expect(projectState(restored).scores).toEqual({ 1: 3, 2: 2 });
    expect(chapterTwoProgress(restored).scores).toEqual({ 1: 3 });
    expect(chapterTwoProgress(restored).canDo).toEqual([3, 2, 1, 3, 2]);
    expect(
      chapterTwoProgress({ ...restored, settings: { ...restored.settings, difficulty: "easy" } }),
    ).toEqual(freshChapterTwo());
  });

  it("merges without losing either side's Chapter 2 progress or duplicating students", () => {
    let existing = updateChapterTwo(ch1Progress(freshApp()), (p) => ({
      ...p,
      scores: { 1: 2, 3: 3 },
    }));
    existing = { ...addProfile(existing, "Amina", "amina"), activeProfileId: "profile-1" };
    const imported = updateChapterTwo(freshApp(), (p) => ({
      ...p,
      scores: { 1: 3, 2: 1 },
      bossComplete: true,
    }));
    const merged = mergeProfiles(existing, parseBackup(JSON.stringify(imported)), {});
    expect(merged.profiles).toHaveLength(2);
    expect(new Set(merged.profiles.map((p) => p.id)).size).toBe(2);
    expect(projectState(merged).scores).toEqual({ 1: 3, 2: 2 });
    const ch2 = chapterTwoProgress(merged);
    expect(ch2.scores).toEqual({ 1: 3, 2: 1, 3: 3 });
    expect(ch2.bossComplete).toBe(true);
    const again = mergeProfiles(merged, parseBackup(JSON.stringify(imported)), {});
    expect(JSON.stringify(again.profiles)).toBe(JSON.stringify(merged.profiles));
  });

  it("rejects damaged files in plain English before anything is replaced", () => {
    const app = freshApp();
    const broken = JSON.parse(JSON.stringify(app)) as {
      profiles: { chapters: { ch2: { core: { scores: unknown } } } }[];
    };
    const first = broken.profiles[0];
    if (!first) throw new Error("Missing profile");
    first.chapters.ch2.core.scores = { 9: 7 };
    expect(() => parseBackup(JSON.stringify(broken))).toThrow(
      /Invalid backup: .*student 1 · Chapter 2 progress.*Nothing in this classroom was changed/,
    );
    expect(() => parseBackup("{not json")).toThrow(/not valid JSON/);
    expect(() => parseBackup(JSON.stringify({ hello: 1 }))).toThrow(
      /not a versioned Sky Academy backup/,
    );
    expect(() => parseBackup(JSON.stringify({ ...app, schemaVersion: 9 }))).toThrow(
      /Unsupported backup version/,
    );
  });
});
