import { chapterTwoBossTasks } from "./chapter-content/chapter-two-boss";
import {
  applyBossPower,
  bossPowerUnavailable,
  bossRecoveredIndependently,
  newlyUsedBossPowers,
  type BossSession,
} from "./boss-progress";
import { saveChapterTwoBoss, startChapterTwoBoss } from "./chapter-two-progress";
import { chapterTwoProgress, projectState, updateChapterTwo, updateGame, type AppState } from "./profiles";
import { recordRecovery, spendPowerUp, type PowerUpId } from "./rewards";

export function startChapterTwoBattle(app: AppState, session: BossSession): AppState {
  return updateChapterTwo(app, (p) => startChapterTwoBoss(p, session));
}

/** One atomic write: power spends and recoveries go to the shared rewards, the battle to ch2 × difficulty. */
export function commitChapterTwoBoss(app: AppState, next: BossSession, preview: boolean, now: number): AppState {
  const before = chapterTwoProgress(app).bossSession;
  if (!before || next === before) return app;
  const state = projectState(app);
  const tasks = chapterTwoBossTasks[state.difficulty];
  let rewards = state.rewards;
  if (!preview) {
    for (const used of newlyUsedBossPowers(before, next)) {
      const taskId = tasks[used.taskIndex]?.id ?? `ch2-item-${used.taskIndex + 1}`;
      rewards = spendPowerUp(rewards, used.id, `Rooftop Perch · item ${used.taskIndex + 1}`, now, `ch2-boss:${before.battleId}:${taskId}:${used.id}`);
    }
  }
  if (bossRecoveredIndependently(before, next)) {
    rewards = recordRecovery(rewards, tasks[before.current]?.id ?? `ch2-item-${before.current + 1}`, state.difficulty, now);
  }
  const mistakes = next.items.filter((item) => item.resolved && !item.success).length;
  const saved = updateChapterTwo(app, (p) => saveChapterTwoBoss(p, next, mistakes, Math.max(0, now - next.startedAt)));
  return rewards === state.rewards ? saved : updateGame(saved, (s) => ({ ...s, rewards }));
}

export function applyChapterTwoBossPower(app: AppState, id: PowerUpId, preview: boolean, now: number): AppState {
  const session = chapterTwoProgress(app).bossSession;
  if (!session) return app;
  const state = projectState(app);
  const task = chapterTwoBossTasks[state.difficulty][session.current];
  if (!task || bossPowerUnavailable(session, task, id, state.rewards, preview)) return app;
  return commitChapterTwoBoss(app, applyBossPower(session, task, id), preview, now);
}
