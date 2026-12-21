import type { Difficulty } from "./content";
import type { TaskOutcome } from "./state";

export const powerUps = [
  {
    id: "star-shield",
    name: "Star Shield",
    icon: "shield",
    earning: "Finish a learning stage with at least 8 of 10 activities right first time.",
    use: "Protect one activity from a wrong first attempt, then try it again.",
    bossEffect: "Prevent one damage event or preserve one combo.",
  },
  {
    id: "hint-lantern",
    name: "Hint Lantern",
    icon: "lantern",
    earning: "Complete Supply Beach, Reading Library, or Listening Lake for the first time.",
    use: "Show this activity’s authored hint without showing the complete answer.",
    bossEffect: "Reveal a clue or remove one implausible option.",
  },
  {
    id: "second-chance-feather",
    name: "Second Chance Feather",
    icon: "feather",
    earning: "Correct three different activities after an initial mistake.",
    use: "Reset one failed structured activity and keep first-attempt credit after you correct it.",
    bossEffect: "Retry one missed boss task without ending the turn.",
  },
  {
    id: "time-bell",
    name: "Time Bell",
    icon: "bell",
    earning: "Complete Schedule Gardens for the first time at this difficulty.",
    use: "Pause for an untimed review of the instructions without losing your work.",
    bossEffect: "Add optional time or cancel a timer effect; never require fast reactions.",
  },
  {
    id: "word-compass",
    name: "Word Compass",
    icon: "compass",
    earning: "Complete Word Woods or Phonics Cliffs for the first time at this difficulty.",
    use: "Remove one wrong choice, or correctly place one item in a compatible activity.",
    bossEffect: "Remove one wrong option or correctly place one compatible item.",
  },
  {
    id: "golden-quill",
    name: "Golden Quill",
    icon: "quill",
    earning: "Submit every open-writing activity at this difficulty, or receive teacher approval after genuine drafts.",
    use: "Unlock extra sentence starters, linking words, subject words, and a polishing checklist.",
    bossEffect: "Add one organization hint to a written response; never write the response.",
  },
] as const;
export type PowerUpId = (typeof powerUps)[number]["id"];
export type Inventory = Record<PowerUpId, number>;

export const achievements = [
  { id: "first-steps", name: "First Steps", description: "Select a student and enter the chapter map for the first time." },
  { id: "supply-specialist", name: "Supply Specialist", description: "Complete Supply Beach at any difficulty.", stage: 1 },
  { id: "grammar-gardener", name: "Grammar Gardener", description: "Complete Word Woods at any difficulty.", stage: 2 },
  { id: "library-lantern", name: "Library Lantern", description: "Complete Reading Library at any difficulty.", stage: 3 },
  { id: "schedule-solver", name: "Schedule Solver", description: "Complete Schedule Gardens at any difficulty.", stage: 4 },
  { id: "lake-listener", name: "Lake Listener", description: "Complete Listening Lake at any difficulty.", stage: 5 },
  { id: "confident-speaker", name: "Confident Speaker", description: "Complete Speaking Amphitheater at any difficulty.", stage: 6 },
  { id: "sound-builder", name: "Sound Builder", description: "Complete Phonics Cliffs at any difficulty.", stage: 7 },
  { id: "academy-author", name: "Academy Author", description: "Complete Writing Workshop at any difficulty.", stage: 8 },
  { id: "perfect-path", name: "Perfect Path", description: "Complete a learning stage with all 10 activities right first time." },
  { id: "kind-comeback", name: "Kind Comeback", description: "Correct three different activities after an initial mistake." },
  { id: "three-skill-scholar", name: "Three-Skill Scholar", description: "Complete Supply Beach, Reading Library, and Listening Lake at the same difficulty." },
  { id: "chapter-ready", name: "Chapter Ready", description: "Complete all eight learning stages at the same difficulty." },
  { id: "helpful-team-member", name: "Helpful Team Member", description: "Submit every open-writing activity and view the Can-Do preparation screen." },
] as const;
export type AchievementId = (typeof achievements)[number]["id"];

export interface AchievementRecord {
  id: AchievementId;
  difficulty: Difficulty | "any";
  earnedAt: number;
  source: string;
  teacherGranted: boolean;
}
export interface RewardTransaction {
  id: string;
  itemType: "power-up" | "achievement";
  itemId: PowerUpId | AchievementId;
  quantity: number;
  source: string;
  timestamp: number;
  teacherGranted: boolean;
}
export interface RewardState {
  inventory: Inventory;
  achievements: AchievementRecord[];
  recoveredActivities: string[];
  transactions: RewardTransaction[];
  checklistViewed: boolean;
  stageOutcomes: Record<number, TaskOutcome[]>;
}
export const emptyInventory = (): Inventory => ({
  "star-shield": 0,
  "hint-lantern": 0,
  "second-chance-feather": 0,
  "time-bell": 0,
  "word-compass": 0,
  "golden-quill": 0,
});
export const freshRewards = (): RewardState => ({
  inventory: emptyInventory(),
  achievements: [],
  recoveredActivities: [],
  transactions: [],
  checklistViewed: false,
  stageOutcomes: {},
});
export const inventoryTotal = (rewards: RewardState) =>
  powerUps.reduce((sum, power) => sum + rewards.inventory[power.id], 0);
export const hasAchievement = (rewards: RewardState, id: AchievementId) =>
  rewards.achievements.some((record) => record.id === id);
export const recoveryProgress = (rewards: RewardState) => rewards.recoveredActivities.length % 3;
export const openWritingSubmissions = (drafts: Record<string, { submittedAt: number | null }> = {}) =>
  Object.values(drafts).filter((draft) => draft.submittedAt !== null).length;

function transaction(
  id: string,
  itemType: RewardTransaction["itemType"],
  itemId: RewardTransaction["itemId"],
  quantity: number,
  source: string,
  timestamp: number,
  teacherGranted: boolean,
): RewardTransaction {
  return { id, itemType, itemId, quantity, source, timestamp, teacherGranted };
}
function appendUnique(rewards: RewardState, next: RewardTransaction): RewardState | null {
  if (rewards.transactions.some((item) => item.id === next.id)) return null;
  return { ...rewards, transactions: [...rewards.transactions, next] };
}
export function unlockAchievement(
  rewards: RewardState,
  id: AchievementId,
  difficulty: Difficulty,
  source: string,
  timestamp: number,
  teacherGranted = false,
): RewardState {
  if (hasAchievement(rewards, id)) return rewards;
  const definition = achievements.find((item) => item.id === id);
  const record: AchievementRecord = {
    id,
    difficulty: definition && "stage" in definition ? "any" : difficulty,
    earnedAt: timestamp,
    source,
    teacherGranted,
  };
  const withTransaction = appendUnique(
    rewards,
    transaction(`achievement:${id}`, "achievement", id, 1, source, timestamp, teacherGranted),
  );
  if (!withTransaction) return rewards;
  return { ...withTransaction, achievements: [...withTransaction.achievements, record] };
}
export function grantPowerUp(
  rewards: RewardState,
  id: PowerUpId,
  source: string,
  timestamp: number,
  teacherGranted = true,
  quantity = 1,
  transactionId = `teacher-grant:${id}:${timestamp}`,
): RewardState {
  if (!Number.isInteger(quantity) || quantity < 1) return rewards;
  const withTransaction = appendUnique(
    rewards,
    transaction(transactionId, "power-up", id, quantity, source, timestamp, teacherGranted),
  );
  if (!withTransaction) return rewards;
  return {
    ...withTransaction,
    inventory: { ...rewards.inventory, [id]: rewards.inventory[id] + quantity },
  };
}
export function spendPowerUp(
  rewards: RewardState,
  id: PowerUpId,
  source: string,
  timestamp: number,
  transactionId: string,
  teacherGranted = false,
): RewardState {
  if (rewards.inventory[id] < 1) return rewards;
  const withTransaction = appendUnique(
    rewards,
    transaction(transactionId, "power-up", id, -1, source, timestamp, teacherGranted),
  );
  if (!withTransaction) return rewards;
  return {
    ...withTransaction,
    inventory: { ...rewards.inventory, [id]: rewards.inventory[id] - 1 },
  };
}
export function revokePowerUp(
  rewards: RewardState,
  id: PowerUpId,
  timestamp: number,
  transactionId: string,
): RewardState {
  return spendPowerUp(rewards, id, "Teacher Mode: revoked unspent power-up", timestamp, transactionId, true);
}

function earnedPower(
  rewards: RewardState,
  id: PowerUpId,
  key: string,
  source: string,
  timestamp: number,
  quantity = 1,
): RewardState {
  return grantPowerUp(rewards, id, source, timestamp, false, quantity, `earned:${id}:${key}`);
}

export function recordRecovery(
  rewards: RewardState,
  activityId: string,
  difficulty: Difficulty,
  timestamp: number,
): RewardState {
  if (rewards.recoveredActivities.includes(activityId)) return rewards;
  let next: RewardState = {
    ...rewards,
    recoveredActivities: [...rewards.recoveredActivities, activityId],
  };
  const count = next.recoveredActivities.length;
  if (count % 3 === 0) {
    next = earnedPower(
      next,
      "second-chance-feather",
      `recoveries:${count}`,
      `${count} unique activity recoveries`,
      timestamp,
    );
  }
  if (count >= 3)
    next = unlockAchievement(next, "kind-comeback", difficulty, "Three activity recoveries", timestamp);
  return next;
}

const stageAchievementIds: Record<number, AchievementId> = {
  1: "supply-specialist",
  2: "grammar-gardener",
  3: "library-lantern",
  4: "schedule-solver",
  5: "lake-listener",
  6: "confident-speaker",
  7: "sound-builder",
  8: "academy-author",
};

export function completeStageRewards(
  rewards: RewardState,
  stageId: number,
  outcomes: TaskOutcome[],
  completedStages: Record<number, number>,
  difficulty: Difficulty,
  timestamp: number,
  openSubmissions = 0,
  openTotal = 2,
  firstCompletionOverride?: boolean,
): RewardState {
  const firstCompletion = firstCompletionOverride ?? !rewards.stageOutcomes[stageId]?.length;
  let next: RewardState = {
    ...rewards,
    stageOutcomes: { ...rewards.stageOutcomes, [stageId]: [...outcomes] },
  };
  const firstCount = outcomes.filter((outcome) => outcome === "first").length;
  if (firstCount >= 8)
    next = earnedPower(next, "star-shield", `stage:${stageId}`, `Stage ${stageId}: ${firstCount} first-try answers`, timestamp);
  if (outcomes.length === 10 && firstCount === 10)
    next = unlockAchievement(next, "perfect-path", difficulty, `Stage ${stageId}`, timestamp);
  if (firstCompletion && [1, 3, 5].includes(stageId))
    next = earnedPower(next, "hint-lantern", `stage:${stageId}`, `Stage ${stageId} first completion`, timestamp);
  if (firstCompletion && stageId === 4)
    next = earnedPower(next, "time-bell", `stage:${stageId}`, "Schedule Gardens first completion", timestamp, 2);
  if (firstCompletion && [2, 7].includes(stageId))
    next = earnedPower(next, "word-compass", `stage:${stageId}`, `Stage ${stageId} first completion`, timestamp);
  const achievementId = stageAchievementIds[stageId];
  if (achievementId)
    next = unlockAchievement(next, achievementId, difficulty, `Stage ${stageId}`, timestamp);
  if ([1, 3, 5].every((id) => Boolean(completedStages[id])))
    next = unlockAchievement(next, "three-skill-scholar", difficulty, "Stages 1, 3, and 5", timestamp);
  if (Array.from({ length: 8 }, (_, index) => index + 1).every((id) => Boolean(completedStages[id])))
    next = unlockAchievement(next, "chapter-ready", difficulty, "All eight learning stages", timestamp);
  if (openTotal > 0 && openSubmissions >= openTotal)
    next = earnedPower(next, "golden-quill", "open-writing", "All open-writing activities submitted", timestamp);
  return next;
}

const chapterTwoFirstClearPower: Record<number, [PowerUpId, number]> = {
  1: ["hint-lantern", 1],
  2: ["word-compass", 1],
  3: ["hint-lantern", 1],
  4: ["time-bell", 2],
  5: ["word-compass", 1],
  6: ["second-chance-feather", 1],
  7: ["word-compass", 1],
  8: ["hint-lantern", 1],
};
/** Chapter 2 keys are namespaced so they can never satisfy or duplicate a Chapter 1 reward. */
export function completeChapterTwoStageRewards(
  rewards: RewardState,
  order: number,
  outcomes: TaskOutcome[],
  difficulty: Difficulty,
  timestamp: number,
  firstCompletion: boolean,
): RewardState {
  let next = rewards;
  const key = `ch2-stage:${order}`;
  const firstCount = outcomes.filter((outcome) => outcome === "first").length;
  if (firstCount >= 8)
    next = earnedPower(next, "star-shield", key, `Chapter 2 Stage ${order}: ${firstCount} first-try answers`, timestamp);
  if (outcomes.length === 10 && firstCount === 10)
    next = unlockAchievement(next, "perfect-path", difficulty, `Chapter 2 Stage ${order}`, timestamp);
  const power = chapterTwoFirstClearPower[order];
  if (firstCompletion && power)
    next = earnedPower(next, power[0], key, `Chapter 2 Stage ${order} first completion`, timestamp, power[1]);
  return next;
}

export function markMapEntered(
  rewards: RewardState,
  difficulty: Difficulty,
  timestamp: number,
): RewardState {
  return unlockAchievement(rewards, "first-steps", difficulty, "Entered the chapter map", timestamp);
}
export function markChecklistViewed(
  rewards: RewardState,
  difficulty: Difficulty,
  timestamp: number,
  openSubmissions: number,
  openTotal = 2,
): RewardState {
  let next: RewardState = { ...rewards, checklistViewed: true };
  if (openTotal > 0 && openSubmissions >= openTotal) {
    next = earnedPower(next, "golden-quill", "open-writing", "All open-writing activities submitted", timestamp);
    next = unlockAchievement(next, "helpful-team-member", difficulty, "Writing submitted and Can-Do screen viewed", timestamp);
  }
  return next;
}
export function awardOpenWriting(
  rewards: RewardState,
  timestamp: number,
  openSubmissions: number,
  openTotal = 2,
  teacherApproved = false,
): RewardState {
  if (openTotal < 1 || openSubmissions < openTotal) return rewards;
  return earnedPower(
    rewards,
    "golden-quill",
    "open-writing",
    teacherApproved ? "Teacher approved genuine writing drafts" : "All open-writing activities submitted",
    timestamp,
  );
}
export function approveOutstandingWriting(
  rewards: RewardState,
  timestamp: number,
  genuineDrafts: number,
  openTotal = 2,
): RewardState {
  return awardOpenWriting(rewards, timestamp, genuineDrafts, openTotal, true);
}

export function mergeRewards(existing: RewardState, imported: RewardState): RewardState {
  const transactions = [...existing.transactions];
  const ids = new Set(transactions.map((item) => item.id));
  for (const item of imported.transactions) if (!ids.has(item.id)) {
    transactions.push(item);
    ids.add(item.id);
  }
  const achievementIds = new Set(existing.achievements.map((item) => item.id));
  const achievementRecords = [
    ...existing.achievements,
    ...imported.achievements.filter((item) => !achievementIds.has(item.id)),
  ];
  let inventory = emptyInventory();
  if (transactions.length) {
    for (const item of transactions) {
      if (item.itemType !== "power-up") continue;
      const id = item.itemId as PowerUpId;
      inventory[id] = Math.max(0, inventory[id] + item.quantity);
    }
  } else {
    inventory = Object.fromEntries(
      powerUps.map((power) => [power.id, Math.max(existing.inventory[power.id], imported.inventory[power.id])]),
    ) as Inventory;
  }
  return {
    inventory,
    achievements: achievementRecords,
    recoveredActivities: [...new Set([...existing.recoveredActivities, ...imported.recoveredActivities])],
    transactions,
    checklistViewed: existing.checklistViewed || imported.checklistViewed,
    stageOutcomes: { ...imported.stageOutcomes, ...existing.stageOutcomes },
  };
}

/** Shared catalogue descriptions; boss rules and state live in boss-progress.ts. */
export function preparedBossEffect(id: PowerUpId): string {
  return powerUps.find((power) => power.id === id)?.bossEffect ?? "No boss effect.";
}
