import type { Difficulty } from "./content";
import type { PowerUpId, RewardState } from "./rewards";
import { powerUps } from "./rewards";
import { normalizeAnswer, shuffled } from "./stages";
import type { BossMood } from "./illustrations";
import type { BossTask } from "./boss-tasks";

export const BOSS_MAX_HP = 225;
export const BOSS_DAMAGE = 15;
export const BOSS_TASK_COUNT = 18;
export const FINAL_SEAL_ITEM = 12;

export interface BossItemProgress {
  attempts: number;
  resolved: boolean;
  success: boolean;
  exhausted: boolean;
  teacherAssisted: boolean;
  answerRevealed: boolean;
  shieldArmed: boolean;
  speakingPoints: 0 | 2 | 3 | null;
  powerUps: PowerUpId[];
  optionOrder: string[];
}
export type BossBattleStatus = "in-progress" | "regroup" | "victory";
export type BossAttackState = "none" | "telegraph" | "attack" | "done";
export interface BossSession {
  version: 1;
  battleId: string;
  difficulty: Difficulty;
  hp: number;
  current: number;
  status: BossBattleStatus;
  paused: boolean;
  reviewing: boolean;
  attack: BossAttackState;
  startedAt: number;
  items: BossItemProgress[];
}

export function newBossItem(task: BossTask, random: () => number = Math.random): BossItemProgress {
  return {
    attempts: 0,
    resolved: false,
    success: false,
    exhausted: false,
    teacherAssisted: false,
    answerRevealed: false,
    shieldArmed: false,
    speakingPoints: null,
    powerUps: [],
    optionOrder: shuffled(task.options ?? task.tokens ?? [], random),
  };
}
export function newBossSession(
  difficulty: Difficulty,
  tasks: BossTask[],
  battleId: string,
  startedAt: number,
  random: () => number = Math.random,
): BossSession {
  return {
    version: 1,
    battleId,
    difficulty,
    hp: BOSS_MAX_HP,
    current: 0,
    status: "in-progress",
    paused: false,
    reviewing: false,
    attack: "done",
    startedAt,
    items: tasks.map((item) => newBossItem(item, random)),
  };
}
export function currentBossItem(session: BossSession): BossItemProgress {
  return session.items[session.current] ?? session.items[0]!;
}
export function successfulCounters(session: BossSession): number {
  return session.items.filter((item) => item.success).length;
}
export function completedBossItems(session: BossSession): number {
  return session.items.filter((item) => item.resolved).length;
}
export function bossMoodFor(hp: number, currentItemIndex: number): BossMood {
  if (hp <= 60) return "low";
  if (currentItemIndex >= 6 || hp <= 120) return "rage";
  return "full";
}
export function chapterTwoBossMood(hp: number): BossMood {
  if (hp <= 45) return "low";
  if (hp <= 120) return "rage";
  return "full";
}
/** Item numbers are one-based. Item 12 itself may break the seal after it is completed. */
export function bossHpAfterSuccess(hp: number, itemNumber: number): number {
  const sealFloor = itemNumber < FINAL_SEAL_ITEM ? 15 : 0;
  return Math.max(sealFloor, Math.max(0, hp) - BOSS_DAMAGE);
}
export function normalizeBossAnswer(value: string): string {
  return normalizeAnswer(value).replace(/[.!?]+$/g, "").trim();
}
export function bossPartCorrect(task: BossTask, value: string, part: number): boolean {
  const accepted = [task.answers[part] ?? "", ...(task.accepted?.[part] ?? [])];
  const normalized = normalizeBossAnswer(value);
  return normalized.length > 0 && accepted.some((answer) => normalizeBossAnswer(answer) === normalized);
}
export function bossStructuredAnswerCorrect(task: BossTask, values: string[]): boolean {
  if (task.kind === "multi-select") {
    const selected = [...values].map(normalizeBossAnswer).sort();
    const answers = [...task.answers].map(normalizeBossAnswer).sort();
    return selected.length === answers.length && selected.every((value, index) => value === answers[index]);
  }
  return task.answers.every((_, index) => bossPartCorrect(task, values[index] ?? "", index));
}
/** UI-independent grader for sort values keyed by the original option word. */
export function bossSortCorrect(task: BossTask, groupsByOption: Record<string, string>): boolean {
  return (task.options ?? []).every((option, index) =>
    normalizeBossAnswer(groupsByOption[option] ?? "") === normalizeBossAnswer(task.answers[index] ?? ""),
  );
}

function resolveSuccess(session: BossSession, item: BossItemProgress): BossSession {
  const itemNumber = session.current + 1;
  const hp = bossHpAfterSuccess(session.hp, itemNumber);
  const items = session.items.map((old, index) =>
    index === session.current ? { ...item, resolved: true, success: true, exhausted: false } : old,
  );
  return {
    ...session,
    hp,
    items,
    status: hp === 0 ? "victory" : "in-progress",
    paused: hp === 0 ? false : session.paused,
    reviewing: hp === 0 ? false : session.reviewing,
  };
}
/** Idempotent: resolved or exhausted items cannot apply another attempt or another 15 damage. */
export function answerBossItem(
  session: BossSession,
  correct: boolean,
  shieldAvailable = false,
  speakingPoints: 0 | 2 | 3 | null = null,
): BossSession {
  if (session.status !== "in-progress" || session.paused) return session;
  const item = currentBossItem(session);
  if (!item || item.resolved || item.exhausted) return session;
  const attempts = item.attempts + 1;
  let nextItem: BossItemProgress = {
    ...item,
    attempts,
    speakingPoints: speakingPoints ?? item.speakingPoints,
  };
  if (correct) return resolveSuccess(session, nextItem);
  if (item.attempts === 0 && item.shieldArmed && shieldAvailable) {
    nextItem = {
      ...nextItem,
      shieldArmed: false,
      powerUps: item.powerUps.includes("star-shield") ? item.powerUps : [...item.powerUps, "star-shield"],
    };
  }
  if (attempts >= 2) nextItem = { ...nextItem, exhausted: true };
  return {
    ...session,
    items: session.items.map((old, index) => (index === session.current ? nextItem : old)),
  };
}
export function advanceBoss(
  session: BossSession,
  moodFor: (hp: number, currentItemIndex: number) => BossMood = bossMoodFor,
): BossSession {
  if (session.status !== "in-progress" || session.paused) return session;
  const old = currentBossItem(session);
  if (!old || (!old.resolved && !old.exhausted)) return session;
  const items = session.items.map((item, index) =>
    index === session.current && !item.resolved ? { ...item, resolved: true, success: false } : item,
  );
  if (session.current >= BOSS_TASK_COUNT - 1) {
    return { ...session, items, status: session.hp > 0 ? "regroup" : "victory" };
  }
  const current = session.current + 1;
  const mood = moodFor(session.hp, current);
  return {
    ...session,
    items,
    current,
    attack: mood === "rage" ? "telegraph" : "done",
  };
}
export function setBossAttack(session: BossSession, attack: BossAttackState): BossSession {
  if (session.status !== "in-progress") return session;
  return { ...session, attack };
}
export function setBossPaused(session: BossSession, paused: boolean, reviewing = false): BossSession {
  if (session.status !== "in-progress") return session;
  return { ...session, paused, reviewing: paused ? reviewing : false };
}
export function revealBossAnswer(session: BossSession): BossSession {
  const current = currentBossItem(session);
  if (!current || current.resolved) return session;
  return {
    ...session,
    items: session.items.map((item, index) =>
      index === session.current ? { ...item, answerRevealed: true, teacherAssisted: true } : item,
    ),
  };
}
export function teacherResolveBoss(session: BossSession, success: boolean): BossSession {
  if (session.status !== "in-progress") return session;
  const item = currentBossItem(session);
  if (!item || item.resolved) return session;
  const assisted = { ...item, teacherAssisted: true, answerRevealed: true, exhausted: false };
  if (success) return resolveSuccess(session, assisted);
  return {
    ...session,
    items: session.items.map((old, index) =>
      index === session.current ? { ...assisted, resolved: true, success: false } : old,
    ),
  };
}

export function bossPowerUnavailable(
  session: BossSession,
  task: BossTask,
  id: PowerUpId,
  rewards: RewardState,
  preview = false,
): string {
  const item = currentBossItem(session);
  const definition = powerUps.find((power) => power.id === id);
  if (!definition) return "Unknown power-up.";
  if (session.status !== "in-progress" || session.paused || item.resolved) return "This item is not accepting power-ups.";
  if (item.powerUps.includes(id)) return `${definition.name} has already been used on this item.`;
  if (id === "star-shield") {
    if (task.kind === "speaking") return "Star Shield is for structured answers, not teacher-rated speaking.";
    if (item.attempts > 0 || item.exhausted) return "Activate Star Shield before the first answer.";
    if (item.shieldArmed) return "Star Shield is already ready; it will be spent only if the first answer is wrong.";
  }
  if (id === "hint-lantern" && (item.attempts > 0 || item.answerRevealed))
    return "The free retry hint is already showing, so no Lantern is needed.";
  if (id === "second-chance-feather" && (task.kind === "speaking" || !item.exhausted))
    return "Use the Feather after a structured item’s second incorrect answer.";
  if (id === "time-bell" && item.exhausted) return "Review this item before its second incorrect answer.";
  if (id === "word-compass") {
    if (!["choice", "multi-select"].includes(task.kind)) return "Word Compass needs a choice-based item.";
    const removed = removedBossOptions(item);
    const remainingWrong = (task.options ?? []).filter(
      (option) => !task.answers.includes(option) && !removed.includes(option),
    );
    if (remainingWrong.length < 2) return "Fewer than two incorrect choices remain.";
  }
  if (id === "golden-quill" && task.skill !== "Writing")
    return "Golden Quill supports structured writing items only.";
  if (!preview && rewards.inventory[id] < 1)
    return `No ${definition.name} is available. ${definition.earning}`;
  return "";
}
/** Applies only a compatible effect. Star Shield is reserved here and consumed on a wrong first answer. */
export function applyBossPower(session: BossSession, task: BossTask, id: PowerUpId): BossSession {
  const item = currentBossItem(session);
  if (!item) return session;
  if (id === "star-shield") {
    return {
      ...session,
      items: session.items.map((old, index) => index === session.current ? { ...old, shieldArmed: true } : old),
    };
  }
  const powerUps = [...item.powerUps, id];
  if (id === "second-chance-feather") {
    return {
      ...session,
      items: session.items.map((old, index) => index === session.current ? {
        ...old, attempts: 0, exhausted: false, resolved: false, powerUps,
      } : old),
    };
  }
  if (id === "time-bell") return { ...session, paused: true, reviewing: true, items: session.items.map((old, index) => index === session.current ? { ...old, powerUps } : old) };
  if (id === "word-compass") {
    const removed = new Set(item.optionOrder.filter((option) => option.startsWith("removed:")).map((option) => option.slice(8)));
    const wrong = (task.options ?? []).find((option) => !task.answers.includes(option) && !removed.has(option));
    if (!wrong) return session;
    return {
      ...session,
      items: session.items.map((old, index) => index === session.current ? {
        ...old, powerUps, optionOrder: [...old.optionOrder, `removed:${wrong}`],
      } : old),
    };
  }
  return {
    ...session,
    items: session.items.map((old, index) => index === session.current ? { ...old, powerUps } : old),
  };
}
export function removedBossOptions(item: BossItemProgress): string[] {
  return item.optionOrder.filter((option) => option.startsWith("removed:")).map((option) => option.slice(8));
}
export function visibleBossOptions(item: BossItemProgress): string[] {
  const removed = removedBossOptions(item);
  return item.optionOrder.filter((option) => !option.startsWith("removed:") && !removed.includes(option));
}
export function newlyUsedBossPowers(before: BossSession, after: BossSession): { taskIndex: number; id: PowerUpId }[] {
  return after.items.flatMap((item, taskIndex) => {
    const old = before.items[taskIndex];
    return item.powerUps.filter((id) => !old?.powerUps.includes(id)).map((id) => ({ taskIndex, id }));
  });
}
export function bossRecoveredIndependently(before: BossSession, after: BossSession): boolean {
  const old = currentBossItem(before);
  const next = currentBossItem(after);
  return Boolean(old && next && !old.resolved && next.resolved && next.success && old.attempts > 0 && !next.teacherAssisted);
}
export type BossMapStatus = "Locked" | "Available" | "In Progress" | "Defeated";
export function bossMapStatus(unlocked: boolean, complete: boolean, session: BossSession | null): BossMapStatus {
  if (complete) return "Defeated";
  if (!unlocked) return "Locked";
  if (session) return "In Progress";
  return "Available";
}
