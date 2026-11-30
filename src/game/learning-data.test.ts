import { describe, expect, it } from "vitest";
import { bossMood } from "./illustrations";
import { filterVocabulary, vocabulary } from "./vocabulary";
import { freshApp, parseBackup, projectState, updateGame } from "./profiles";

describe("Illustrated learning reference", () => {
  it("provides all eight subjects and fourteen supplies with three difficulty meanings", () => {
    expect(vocabulary).toHaveLength(22);
    expect(filterVocabulary("", "School Subjects")).toHaveLength(8);
    expect(filterVocabulary("", "Class Supplies")).toHaveLength(14);
    expect(new Set(vocabulary.map((item) => item.image)).size).toBe(22);
    for (const item of vocabulary) {
      expect(item.meanings.easy.length).toBeGreaterThan(5);
      expect(item.meanings.core.length).toBeGreaterThan(5);
      expect(item.meanings.challenging.length).toBeGreaterThan(5);
    }
  });
  it("searches case-insensitively while respecting the selected category", () => {
    expect(filterVocabulary("  CALCULATOR ", "Class Supplies").map((v) => v.id)).toEqual([
      "calculator",
    ]);
    expect(filterVocabulary("Gym", "School Subjects").map((v) => v.id)).toEqual(["gym"]);
    expect(filterVocabulary("notebook", "School Subjects")).toEqual([]);
    expect(filterVocabulary("not-a-classroom-word", "All")).toEqual([]);
  });
  it("shows full health, rage, and low health at successive boss gears", () => {
    expect(bossMood(0)).toBe("full");
    expect(bossMood(1)).toBe("rage");
    expect(bossMood(2)).toBe("low");
  });
  it("round-trips voice settings without mixing them into student progress", () => {
    const app = updateGame(freshApp(), (s) => ({
      ...s,
      voiceURI: "english-system-voice",
      speechVolume: 60,
    }));
    const restored = parseBackup(JSON.stringify(app));
    expect(projectState(restored).voiceURI).toBe("english-system-voice");
    expect(projectState(restored).speechVolume).toBe(60);
    expect(restored.profiles[0]?.progress.core).not.toHaveProperty("voiceURI");
    expect(restored.profiles[0]?.progress.core).not.toHaveProperty("speechVolume");
  });
  it("accepts older version-two backups without pronunciation settings", () => {
    const app = freshApp();
    const restored = parseBackup(
      JSON.stringify({ ...app, settings: { difficulty: "core", music: false, volume: 35 } }),
    );
    expect(restored.settings.voiceURI).toBe("");
    expect(restored.settings.speechVolume).toBe(80);
  });
});
