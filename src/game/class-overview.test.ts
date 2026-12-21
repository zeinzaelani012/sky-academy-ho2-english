import { describe, expect, it } from "vitest";
import { addProfile, freshApp, updateChapterTwo, updateGame } from "./profiles";
import { classOverview, classWritingSubmissions } from "./class-overview";
import type { WritingDraft } from "./state";

const draft = (text: string, submittedAt: number | null): WritingDraft => ({
  text,
  savedAt: 1,
  submittedText: submittedAt === null ? "" : text,
  submittedAt,
  reviewStatus: "not-reviewed",
  teacherComment: "",
  rubric: { taskCompletion: 0, grammarUse: 0, organization: 0, capitalizationPunctuation: 0 },
});

describe("class overview", () => {
  it("summarises each chapter per student and difficulty without mixing records", () => {
    let app = updateGame(freshApp(), (s) => ({ ...s, scores: { 1: 3, 2: 2 }, bossComplete: true }));
    app = updateChapterTwo(app, (p) => ({ ...p, scores: { 1: 2 }, canDo: [3, 3, 2, null, null] }));
    app = { ...addProfile(app, "Bilal", "yusuf"), activeProfileId: "profile-1" };
    const core = classOverview(app, "core");
    expect(core).toHaveLength(2);
    expect(core[0]?.chapters.ch1).toMatchObject({ stagesDone: 2, stars: 5, bossDefeated: true });
    expect(core[0]?.chapters.ch1.boss).toMatch(/Muddle Master defeated/);
    expect(core[0]?.chapters.ch2).toMatchObject({
      stagesDone: 1,
      canDoStars: 8,
      canDoRated: 3,
      bossDefeated: false,
    });
    expect(core[0]?.chapters.ch2.boss).toMatch(/Clutter Magpie locked/);
    expect(core[1]?.chapters.ch1.stagesDone).toBe(0);
    expect(classOverview(app, "easy")[0]?.chapters.ch2.stagesDone).toBe(0);
  });

  it("lists only submitted Stage 8 writing from both chapters at the chosen difficulty", () => {
    let app = updateGame(freshApp(), (s) => ({
      ...s,
      sessions: {
        8: {
          current: 0,
          completed: [],
          outcomes: [],
          elapsed: 0,
          drafts: { "ch1-a2-s8-task10": draft("I have art on Monday.", 20) },
        },
      },
    }));
    app = updateChapterTwo(app, (p) => ({
      ...p,
      sessions: {
        "8": {
          current: 0,
          completed: [],
          outcomes: [],
          elapsed: 0,
          drafts: {
            "ch2-a2-s8-task09": draft("The cat is under the bench.", 30),
            "ch2-a2-s8-task10": draft("Unsent draft", null),
          },
        },
      },
    }));
    const items = classWritingSubmissions(app, "core");
    expect(items.map((i) => [i.chapter, i.taskId])).toEqual([
      ["ch2", "ch2-a2-s8-task09"],
      ["ch1", "ch1-a2-s8-task10"],
    ]);
    expect(classWritingSubmissions(app, "challenging")).toEqual([]);
  });

  it("toggles teacher unlocks only on the chosen chapter and difficulty", () => {
    const app = updateChapterTwo(freshApp(), (p) => ({ ...p, unlockAll: true }));
    const overview = classOverview(app, "core")[0];
    expect(app.profiles[0]?.chapters?.ch2.core.unlockAll).toBe(true);
    expect(app.profiles[0]?.chapters?.ch2.easy.unlockAll).toBe(false);
    expect(app.profiles[0]?.progress.core.unlockAll).toBe(false);
    expect(overview?.chapters.ch2.stagesDone).toBe(0);
    expect(overview?.chapters.ch2.boss).toMatch(/Clutter Magpie unlocked/);
  });
});
