import { describe, expect, it } from "vitest";
import { bossSkills, bossTasks, type BossTask } from "./boss-tasks";
import {
  advanceBoss,
  answerBossItem,
  applyBossPower,
  bossHpAfterSuccess,
  bossMoodFor,
  bossPartCorrect,
  bossPowerUnavailable,
  bossRecoveredIndependently,
  bossSortCorrect,
  bossStructuredAnswerCorrect,
  currentBossItem,
  newBossSession,
  newlyUsedBossPowers,
  revealBossAnswer,
  successfulCounters,
  teacherResolveBoss,
  visibleBossOptions,
} from "./boss-progress";
import { freshRewards, spendPowerUp, type Inventory } from "./rewards";
import { addProfile, freshApp, parseBackup, projectState, updateGame } from "./profiles";
import type { Difficulty } from "./content";

const sessionFor = (difficulty: Difficulty = "easy") =>
  newBossSession(difficulty, bossTasks[difficulty], `test-${difficulty}`, 1000, () => 0.5);
const withInventory = (id: keyof Inventory, quantity = 1) => ({
  ...freshRewards(),
  inventory: { ...freshRewards().inventory, [id]: quantity },
});
const correct = (task: BossTask, session: ReturnType<typeof sessionFor>) => {
  if (task.kind === "sort") {
    return bossSortCorrect(task, Object.fromEntries((task.options ?? []).map((option, index) => [option, task.answers[index] ?? ""])));
  }
  return bossStructuredAnswerCorrect(task, task.answers);
};

describe("Complete Muddle Master task bank", () => {
  it("has exactly 18 ordered tasks at every difficulty", () => {
    for (const difficulty of ["easy", "core", "challenging"] as const) {
      expect(bossTasks[difficulty]).toHaveLength(18);
      expect(bossTasks[difficulty].map((task) => task.id)).toEqual(
        Array.from({ length: 18 }, (_, index) => `boss-${difficulty}-${index + 1}`),
      );
    }
  });
  it("includes all eight skill areas by Item 12 at every difficulty", () => {
    for (const difficulty of ["easy", "core", "challenging"] as const) {
      const skills = new Set(bossTasks[difficulty].slice(0, 12).map((task) => task.skill));
      expect([...skills].sort()).toEqual([...bossSkills].sort());
    }
  });
  it("provides valid options and a passing model answer for every objective task", () => {
    for (const difficulty of ["easy", "core", "challenging"] as const) {
      const session = sessionFor(difficulty);
      for (const task of bossTasks[difficulty]) {
        if (task.kind === "speaking") {
          expect(task.model).toBeTruthy();
          expect(task.requirement?.toLowerCase()).toContain("teacher");
          continue;
        }
        expect(correct(task, session)).toBe(true);
        if (["choice", "multi-select", "sort"].includes(task.kind)) {
          for (const answer of task.kind === "sort" ? task.options ?? [] : task.answers)
            expect(task.options).toContain(answer);
        }
      }
    }
  });
  it("accepts explicit contractions, capitalization, whitespace, and final punctuation variants", () => {
    const core16 = bossTasks.core[15]!;
    expect(bossPartCorrect(core16, "  SHE DOES NOT HAVE A NOTEBOOK.  ", 0)).toBe(true);
    expect(bossPartCorrect(core16, "She have a notebook", 0)).toBe(false);
    const final = bossTasks.challenging[17]!;
    expect(bossPartCorrect(final, "Bilal has English and art but he does not have math.", 0)).toBe(true);
    expect(bossPartCorrect(final, "Does Bilal have math?", 1)).toBe(true);
    expect(bossPartCorrect(final, "No, he does not.", 2)).toBe(true);
  });
});

describe("Boss HP, seal, attempts, and moods", () => {
  it("starts at 225 HP, removes exactly 15, and wins after 15 counters", () => {
    let session = sessionFor();
    expect(session.hp).toBe(225);
    for (let index = 0; index < 15; index++) {
      session = answerBossItem(session, true);
      expect(session.hp).toBe(225 - (index + 1) * 15);
      if (index < 14) session = advanceBoss(session);
    }
    expect(successfulCounters(session)).toBe(15);
    expect(session.current).toBe(14);
    expect(session.hp).toBe(0);
    expect(session.status).toBe("victory");
    expect(answerBossItem(session, true)).toBe(session);
  });
  it("never reduces HP below zero and enforces the Final Timetable Seal through Item 11", () => {
    expect(bossHpAfterSuccess(15, 11)).toBe(15);
    expect(bossHpAfterSuccess(15, 12)).toBe(0);
    expect(bossHpAfterSuccess(0, 18)).toBe(0);
    expect(bossHpAfterSuccess(20, 18)).toBe(5);
  });
  it("gives one hinted retry, then explains and advances without damage", () => {
    let session = sessionFor();
    session = answerBossItem(session, false);
    expect(session.hp).toBe(225);
    expect(currentBossItem(session).attempts).toBe(1);
    expect(currentBossItem(session).exhausted).toBe(false);
    session = answerBossItem(session, false);
    expect(session.hp).toBe(225);
    expect(currentBossItem(session).attempts).toBe(2);
    expect(currentBossItem(session).exhausted).toBe(true);
    expect(answerBossItem(session, true)).toBe(session);
    session = advanceBoss(session);
    expect(session.current).toBe(1);
    expect(session.items[0]?.resolved).toBe(true);
    expect(session.items[0]?.success).toBe(false);
    expect(successfulCounters(session)).toBe(0);
  });
  it("counts an independent retry recovery once and excludes teacher-assisted success", () => {
    const first = answerBossItem(sessionFor(), false);
    const recovered = answerBossItem(first, true);
    expect(bossRecoveredIndependently(first, recovered)).toBe(true);
    expect(bossRecoveredIndependently(recovered, answerBossItem(recovered, true))).toBe(false);
    const assisted = teacherResolveBoss(sessionFor(), true);
    expect(currentBossItem(assisted).teacherAssisted).toBe(true);
    expect(bossRecoveredIndependently(sessionFor(), assisted)).toBe(false);
  });
  it("uses rage at Item 7 or 120 HP and low health at 60 HP", () => {
    expect(bossMoodFor(225, 0)).toBe("full");
    expect(bossMoodFor(225, 6)).toBe("rage");
    expect(bossMoodFor(120, 0)).toBe("rage");
    expect(bossMoodFor(60, 0)).toBe("low");
    expect(bossMoodFor(15, 11)).toBe("low");
  });
  it("regroups after all 18 items when HP remains above zero", () => {
    let session = sessionFor();
    for (let index = 0; index < 18; index++) {
      session = answerBossItem(session, false);
      session = answerBossItem(session, false);
      session = advanceBoss(session);
    }
    expect(session.status).toBe("regroup");
    expect(session.hp).toBe(225);
    expect(session.items).toHaveLength(18);
    expect(session.items.every((item) => item.resolved && !item.success)).toBe(true);
  });
});

describe("Teacher controls and existing power-up integration", () => {
  it("marks success for exactly 15 damage or skips without damage, always recording assistance", () => {
    const success = teacherResolveBoss(sessionFor(), true);
    expect(success.hp).toBe(210);
    expect(currentBossItem(success).teacherAssisted).toBe(true);
    const skipped = teacherResolveBoss(sessionFor(), false);
    expect(skipped.hp).toBe(225);
    expect(currentBossItem(skipped).resolved).toBe(true);
    expect(currentBossItem(skipped).teacherAssisted).toBe(true);
    expect(currentBossItem(revealBossAnswer(sessionFor())).answerRevealed).toBe(true);
  });
  it("keeps speaking teacher-rated with two Try Again attempts and no automatic completion", () => {
    let session = { ...sessionFor(), current: 8 };
    session = answerBossItem(session, false, false, 0);
    expect(currentBossItem(session).speakingPoints).toBe(0);
    expect(session.hp).toBe(225);
    session = answerBossItem(session, true, false, 2);
    expect(session.hp).toBe(210);
    expect(currentBossItem(session).speakingPoints).toBe(2);
    expect(currentBossItem(session).teacherAssisted).toBe(false);
  });
  it("reserves Star Shield for free and consumes it only on a wrong first answer", () => {
    const task = bossTasks.easy[0]!;
    const rewards = withInventory("star-shield");
    const armed = applyBossPower(sessionFor(), task, "star-shield");
    expect(currentBossItem(armed).shieldArmed).toBe(true);
    expect(currentBossItem(armed).powerUps).toEqual([]);
    expect(newlyUsedBossPowers(sessionFor(), armed)).toEqual([]);
    const wrong = answerBossItem(armed, false, true);
    expect(currentBossItem(wrong).powerUps).toEqual(["star-shield"]);
    expect(currentBossItem(wrong).attempts).toBe(1);
    expect(newlyUsedBossPowers(armed, wrong)).toEqual([{ taskIndex: 0, id: "star-shield" }]);
    const unavailable = answerBossItem(armed, false, false);
    expect(currentBossItem(unavailable).powerUps).toEqual([]);
  });
  it("applies Word Compass only with a valid incorrect option and records one spend", () => {
    const task = bossTasks.easy[0]!;
    let session = sessionFor();
    const rewards = withInventory("word-compass");
    expect(bossPowerUnavailable(session, task, "word-compass", rewards)).toBe("");
    const applied = applyBossPower(session, task, "word-compass");
    expect(visibleBossOptions(currentBossItem(applied))).toHaveLength(2);
    const used = newlyUsedBossPowers(session, applied);
    expect(used).toEqual([{ taskIndex: 0, id: "word-compass" }]);
    const spent = spendPowerUp(rewards, "word-compass", "boss", 10, "boss:test-easy:boss-easy-1:word-compass");
    expect(spent.inventory["word-compass"]).toBe(0);
    expect(spendPowerUp(spent, "word-compass", "boss", 10, "boss:test-easy:boss-easy-1:word-compass")).toBe(spent);
    session = { ...sessionFor("core"), current: 2 };
    expect(bossPowerUnavailable(session, bossTasks.core[2]!, "word-compass", withInventory("word-compass"))).toContain("Fewer than two");
  });
  it("uses the Feather only after a failed structured item and resets its attempts", () => {
    const task = bossTasks.easy[0]!;
    let session = answerBossItem(answerBossItem(sessionFor(), false), false);
    expect(bossPowerUnavailable(session, task, "second-chance-feather", withInventory("second-chance-feather"))).toBe("");
    session = applyBossPower(session, task, "second-chance-feather");
    expect(currentBossItem(session).attempts).toBe(0);
    expect(currentBossItem(session).exhausted).toBe(false);
    expect(currentBossItem(session).powerUps).toContain("second-chance-feather");
    session = answerBossItem(session, true);
    expect(session.hp).toBe(210);
  });
  it("opens an untimed Time Bell review without answering the item", () => {
    const session = applyBossPower(sessionFor(), bossTasks.easy[0]!, "time-bell");
    expect(session.paused).toBe(true);
    expect(session.reviewing).toBe(true);
    expect(currentBossItem(session).attempts).toBe(0);
    expect(session.hp).toBe(225);
  });
});

describe("Boss save and profile isolation", () => {
  it("round trips the exact item, HP, attempts, boss state, and used power-ups", () => {
    let session = sessionFor();
    session = applyBossPower(session, bossTasks.easy[0]!, "hint-lantern");
    session = answerBossItem(session, false);
    const app = updateGame(freshApp(), (state) => ({ ...state, bossSession: session }));
    const restored = projectState(parseBackup(JSON.stringify(app))).bossSession;
    expect(restored).toEqual(session);
    expect(restored?.current).toBe(0);
    expect(restored?.hp).toBe(225);
    expect(restored?.items[0]?.attempts).toBe(1);
    expect(restored?.items[0]?.powerUps).toEqual(["hint-lantern"]);
  });
  it("never transfers boss progress between students or difficulties", () => {
    const session = answerBossItem(sessionFor(), true);
    let app = updateGame(freshApp(), (state) => ({ ...state, bossSession: session }));
    app = updateGame(app, (state) => ({ ...state, difficulty: "easy" }));
    expect(projectState(app).bossSession).toBeNull();
    app = addProfile(app, "Amina", "amina");
    expect(projectState(app).bossSession).toBeNull();
    const original = app.profiles.find((profile) => profile.name === "Class Team");
    expect(original?.progress.core.bossSession?.hp).toBe(210);
    expect(original?.progress.easy.bossSession).toBeNull();
  });
  it("creates a fresh retry without changing the old battle record", () => {
    const old = answerBossItem(sessionFor(), true);
    const retry = sessionFor();
    expect(old.hp).toBe(210);
    expect(retry.hp).toBe(225);
    expect(retry.current).toBe(0);
    expect(retry.items.every((item) => !item.resolved && item.attempts === 0)).toBe(true);
  });
});
