import { describe, expect, it } from "vitest";
import {
  activeChapterId,
  addProfile,
  freshApp,
  mergeProfiles,
  parseBackup,
  projectState,
  resetDifficulty,
  setActiveChapter,
  updateChapterTwo,
  updateGame,
  chapterTwoProgress,
} from "./profiles";
import {
  chapterTwo,
  chapterTwoBossTaskId,
  chapterTwoTaskId,
  chapterTwoStagePlayable,
} from "./chapter-content/chapter-two";
import { chapterTwoStageUnlocked, chapterTwoStars, freshChapterTwo } from "./chapter-two-progress";

function withChapterOneProgress() {
  return updateGame(freshApp(), (s) => ({
    ...s,
    prologueSeen: true,
    scores: { 1: 3, 2: 2 },
    bossComplete: false,
  }));
}

describe("Chapter 2 manifest", () => {
  it("registers eight ordered stages and the 225 HP Clutter Magpie with 18 slots per difficulty", () => {
    expect(chapterTwo.id).toBe("ch2");
    expect(chapterTwo.stages.map((s) => s.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(chapterTwo.stages.map((s) => s.skill)).toEqual([
      "Vocabulary",
      "Grammar",
      "Reading",
      "Science & Spatial Logic",
      "Listening",
      "Speaking",
      "Phonics",
      "Writing",
    ]);
    expect(chapterTwo.boss.maxHP).toBe(225);
    expect(chapterTwo.boss.name).toBe("The Clutter Magpie");
    for (const d of ["easy", "core", "challenging"] as const)
      expect(chapterTwo.boss.taskSlots[d]).toHaveLength(18);
  });

  it("uses stable ID patterns", () => {
    expect(chapterTwoTaskId("easy", 1, 0)).toBe("ch2-a1-s1-task01");
    expect(chapterTwoBossTaskId("easy", 0)).toBe("ch2-boss-a1-01");
    expect(chapterTwo.prologue.map((s) => s.id)).toEqual([
      "ch2-scene-01",
      "ch2-scene-02",
      "ch2-scene-03",
    ]);
    expect(chapterTwo.boss.taskSlots.challenging[17]).toBe("ch2-boss-b1-18");
  });

  it("levels every prologue beat for A1, A2 and B1", () => {
    for (const beat of chapterTwo.prologue)
      for (const d of ["easy", "core", "challenging"] as const)
        expect(beat.text[d].length).toBeGreaterThan(20);
  });

  it("has 8 + 8 core words and 10 extra words with leveled examples", () => {
    const count = (g: string) => chapterTwo.vocabulary.filter((w) => w.group === g).length;
    expect([count("washroom"), count("courtyard"), count("extra")]).toEqual([8, 8, 10]);
    for (const w of chapterTwo.vocabulary) {
      expect(w.image || w.diagram).toBeTruthy();
      expect(new Set(Object.values(w.examples)).size).toBe(w.group === "extra" ? 2 : 3);
    }
  });

  it("makes Stages 1-4 playable and keeps Stages 5-8 as placeholders", () => {
    for (const s of chapterTwo.stages)
      for (const d of ["easy", "core", "challenging"] as const) {
        expect(chapterTwoStagePlayable(s, d)).toBe(s.order <= 4);
        expect(s.tasks[d]).toHaveLength(s.order <= 4 ? 10 : 0);
      }
  });
});

describe("multi-chapter saves", () => {
  it("migrates a backup without chapter records with Chapter 1 progress unchanged", () => {
    const app = parseBackup(JSON.stringify(withChapterOneProgress()));
    const legacy = JSON.parse(JSON.stringify(app));
    delete legacy.activeChapterId;
    for (const p of legacy.profiles) delete p.chapters;
    const loaded = parseBackup(JSON.stringify(legacy));
    expect(activeChapterId(loaded)).toBe("ch1");
    expect(loaded.profiles[0]?.progress).toEqual(app.profiles[0]?.progress);
    expect(loaded.profiles[0]?.chapters?.ch2.core).toEqual(freshChapterTwo());
    expect(loaded.teacher).toEqual(app.teacher);
    expect(loaded.settings).toEqual(app.settings);
  });

  it("stores Chapter 2 progress per student and difficulty without touching Chapter 1", () => {
    let app = addProfile(withChapterOneProgress(), "Bilal", "yusuf");
    const before = projectState(app);
    app = setActiveChapter(app, "ch2");
    app = updateChapterTwo(app, (p) => ({ ...p, prologueSeen: true, scores: { "1": 3 } }));
    expect(chapterTwoProgress(app).scores).toEqual({ "1": 3 });
    expect(projectState(app).scores).toEqual(before.scores);
    expect(projectState(app).rewards).toEqual(before.rewards);
    const profile = app.profiles.find((p) => p.id === app.activeProfileId);
    expect(profile?.chapters?.ch2.easy.prologueSeen).toBe(false);
    const other = app.profiles.find((p) => p.id !== app.activeProfileId);
    expect(other?.chapters?.ch2.core.prologueSeen ?? false).toBe(false);
  });

  it("resets only the active chapter at the current difficulty", () => {
    let app = setActiveChapter(withChapterOneProgress(), "ch2");
    app = updateChapterTwo(app, (p) => ({ ...p, scores: { "1": 2 } }));
    const reset = resetDifficulty(app);
    expect(chapterTwoProgress(reset).scores).toEqual({});
    expect(projectState(reset).scores).toEqual(projectState(app).scores);
  });

  it("merges Chapter 2 records keeping the best stars and completed flags", () => {
    const base = updateChapterTwo(freshApp(), (p) => ({ ...p, scores: { "1": 1 } }));
    const imported = updateChapterTwo(freshApp(), (p) => ({
      ...p,
      scores: { "1": 3, "2": 2 },
      bossComplete: true,
    }));
    const merged = mergeProfiles(base, imported, {});
    const progress = chapterTwoProgress(merged);
    expect(progress.scores).toEqual({ "1": 3, "2": 2 });
    expect(progress.bossComplete).toBe(true);
  });

  it("unlocks stages in order and counts stars", () => {
    const progress = { ...freshChapterTwo(), scores: { "1": 3, "2": 2 } };
    expect(chapterTwoStageUnlocked(3, progress)).toBe(true);
    expect(chapterTwoStageUnlocked(4, progress)).toBe(false);
    expect(chapterTwoStars(progress)).toBe(5);
  });
});
