import { defaultAudioSettings, type AudioSettings } from "./audio-settings";
import { freshChapter, type ChapterProgress } from "./chapter";
import type { Difficulty } from "./content";
import type { BossSession } from "./boss-progress";
import {
  awardOpenWriting,
  completeStageRewards,
  freshRewards,
  openWritingSubmissions,
  type RewardState,
} from "./rewards";
export const STORAGE_KEY = "sky-academy-chapter-1";
export const powerTypes = [
  { id: "compass", name: "Clue Compass", symbol: "compass" },
  { id: "lens", name: "Word Lens", symbol: "search" },
  { id: "spark", name: "Team Spark", symbol: "sparkles" },
  { id: "time", name: "Think Time", symbol: "clock" },
  { id: "look", name: "Second Look", symbol: "eye" },
  { id: "focus", name: "Focus Flag", symbol: "flag" },
] as const;
export type PowerId = (typeof powerTypes)[number]["id"];
export interface StageRecord {
  bestScore: number;
  bestTime: number | null;
  attempts: number;
}
export type TaskOutcome = "first" | "retry" | "revealed";
export type WritingReviewStatus = "not-reviewed" | "needs-revision" | "reviewed";
export interface WritingRubric {
  taskCompletion: number;
  grammarUse: number;
  organization: number;
  capitalizationPunctuation: number;
}
export interface WritingDraft {
  text: string;
  savedAt: number;
  submittedText: string;
  submittedAt: number | null;
  reviewStatus: WritingReviewStatus;
  teacherComment: string;
  rubric: WritingRubric;
}
export interface StageSession {
  current: number;
  completed: string[];
  outcomes: TaskOutcome[];
  elapsed: number;
  drafts: Record<string, WritingDraft>;
  trail?: TrailCheckpoint | undefined;
}
export interface TrailCheckpoint {
  active: number;
  placed: (string | null)[][];
  locks: (TaskOutcome | null)[][];
  checks: number[];
}
export const emptyStageSession = (): StageSession => ({
  current: 0,
  completed: [],
  outcomes: [],
  elapsed: 0,
  drafts: {},
});
export interface Progress {
  scores: Record<number, number>;
  stages: Record<number, StageRecord>;
  sessions: Record<number, StageSession>;
  powerUps: number;
  inventory: Record<PowerId, number>;
  earnedPowerUps: number;
  achievements: string[];
  prologueSeen: boolean;
  bossComplete: boolean;
  bossRecord: StageRecord;
  bossSession: BossSession | null;
  chapter: ChapterProgress;
  epilogueSeen: boolean;
  assessment: Record<number, string>;
  unlockAll: boolean;
  unlockBoss: boolean;
  rewards: RewardState;
}
export interface GameState extends Progress, AudioSettings {
  difficulty: Difficulty;
}
export function freshProgress(): Progress {
  return {
    scores: {},
    stages: {},
    sessions: {},
    powerUps: 3,
    inventory: { compass: 3, lens: 0, spark: 0, time: 0, look: 0, focus: 0 },
    earnedPowerUps: 0,
    achievements: [],
    prologueSeen: false,
    bossComplete: false,
    bossRecord: { bestScore: 0, bestTime: null, attempts: 0 },
    bossSession: null,
    chapter: freshChapter(),
    epilogueSeen: false,
    assessment: {},
    unlockAll: false,
    unlockBoss: false,
    rewards: freshRewards(),
  };
}
export const initialState: GameState = {
  ...freshProgress(),
  difficulty: "core",
  ...defaultAudioSettings(),
};
export function totalStars(state: Progress): number {
  return Object.values(state.scores).reduce((sum, n) => sum + n, 0);
}
export function isUnlocked(id: number, state: Progress): boolean {
  return id >= 1 && id <= 8 && (state.unlockAll || id === 1 || Boolean(state.scores[id - 1]));
}
export function bossUnlocked(state: Progress): boolean {
  return state.unlockBoss || state.bossComplete || Boolean(state.scores[8]);
}
export function earnedAchievements(state: Progress): string[] {
  return [
    Object.keys(state.scores).length > 0 ? "First Steps" : "",
    totalStars(state) >= 12 ? "Star Collector" : "",
    Object.keys(state.scores).length === 8 ? "Island Explorer" : "",
    state.bossComplete ? "Academy Champion" : "",
  ].filter(Boolean);
}
export function startAttempt<T extends Progress>(state: T, id: number | "boss"): T {
  const prior =
    id === "boss"
      ? state.bossRecord
      : (state.stages[id] ?? { bestScore: 0, bestTime: null, attempts: 0 });
  const record = { ...prior, attempts: prior.attempts + 1 };
  return id === "boss"
    ? { ...state, bossRecord: record }
    : { ...state, stages: { ...state.stages, [id]: record } };
}
export function completeStage<T extends Progress>(
  state: T,
  id: number,
  mistakes: number,
  elapsed = 0,
): T {
  const earned = Math.max(1, 3 - mistakes);
  const first = !state.scores[id];
  const prior = state.stages[id] ?? { bestScore: 0, bestTime: null, attempts: 1 };
  const powerId = powerTypes[(id - 1) % powerTypes.length]?.id ?? "compass";
  const next = {
    ...state,
    scores: { ...state.scores, [id]: Math.max(state.scores[id] ?? 0, earned) },
    stages: {
      ...state.stages,
      [id]: {
        ...prior,
        bestScore: Math.max(prior.bestScore, Math.max(25, 100 - mistakes * 25)),
        bestTime: prior.bestTime === null ? elapsed : Math.min(prior.bestTime, elapsed),
      },
    },
    powerUps: state.powerUps + (first ? 1 : 0),
    inventory: { ...state.inventory, [powerId]: state.inventory[powerId] + (first ? 1 : 0) },
    earnedPowerUps: state.earnedPowerUps + (first ? 1 : 0),
  };
  return { ...next, achievements: earnedAchievements(next) };
}
export function completeBoss<T extends Progress>(state: T, mistakes: number, elapsed: number): T {
  const next = {
    ...state,
    bossComplete: true,
    bossRecord: {
      ...state.bossRecord,
      bestScore: Math.max(state.bossRecord.bestScore, Math.max(25, 100 - mistakes * 15)),
      bestTime:
        state.bossRecord.bestTime === null ? elapsed : Math.min(state.bossRecord.bestTime, elapsed),
    },
  };
  return { ...next, achievements: earnedAchievements(next) };
}
export function consumePower<T extends Progress>(state: T): T {
  const available = powerTypes.find((p) => state.inventory[p.id] > 0);
  if (!available) return state;
  return {
    ...state,
    inventory: { ...state.inventory, [available.id]: state.inventory[available.id] - 1 },
    powerUps: Math.max(0, state.powerUps - 1),
  };
}
export function grantPowers<T extends Progress>(state: T): T {
  const inventory = { ...state.inventory };
  let granted = 0;
  for (const p of powerTypes)
    if (inventory[p.id] < 1) {
      inventory[p.id] = 1;
      granted++;
    }
  return { ...state, inventory, powerUps: state.powerUps + granted };
}
// Legacy reader preserves Chapter 1 saves made before student profiles were introduced.
export function readSavedState(raw: string | null): GameState {
  if (!raw) return { ...initialState, ...freshProgress() };
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return { ...initialState, ...freshProgress() };
    const obj = value as Record<string, unknown>;
    const scores: Record<number, number> = {};
    if (obj["scores"] && typeof obj["scores"] === "object")
      for (const [key, score] of Object.entries(obj["scores"])) {
        const id = Number(key);
        if (
          id >= 1 &&
          id <= 8 &&
          Number.isInteger(id) &&
          typeof score === "number" &&
          score >= 1 &&
          score <= 3 &&
          Number.isInteger(score)
        )
          scores[id] = score;
      }
    const assessment: Record<number, string> = {};
    if (obj["assessment"] && typeof obj["assessment"] === "object")
      for (const [key, choice] of Object.entries(obj["assessment"])) {
        if (
          Number(key) >= 0 &&
          Number(key) < 4 &&
          ["Not yet", "With help", "Confident"].includes(String(choice))
        )
          assessment[Number(key)] = String(choice);
      }
    const powerUps =
      typeof obj["powerUps"] === "number" && Number.isFinite(obj["powerUps"])
        ? Math.max(0, Math.floor(obj["powerUps"]))
        : 3;
    const next: GameState = {
      ...initialState,
      ...freshProgress(),
      difficulty: ["easy", "core", "challenging"].includes(String(obj["difficulty"]))
        ? (obj["difficulty"] as Difficulty)
        : "core",
      music: obj["music"] === true,
      volume: typeof obj["volume"] === "number" ? Math.max(0, Math.min(100, obj["volume"])) : 35,
      scores,
      powerUps,
      inventory: { ...freshProgress().inventory, compass: powerUps },
      prologueSeen: obj["prologueSeen"] === true,
      bossComplete: obj["bossComplete"] === true && Object.keys(scores).length === 8,
      assessment,
    };
    next.achievements = earnedAchievements(next);
    return next;
  } catch {
    return { ...initialState, ...freshProgress() };
  }
}
export const outcomePoints: Record<TaskOutcome, number> = { first: 1, retry: 0.5, revealed: 0 };
export function scorePoints(outcomes: TaskOutcome[]): number {
  return outcomes.reduce((sum, o) => sum + outcomePoints[o], 0);
}
export function starsForPercent(percent: number): number {
  return percent >= 90 ? 3 : percent >= 70 ? 2 : 1;
}
/** Saves a scored stage result; best stars, score, and time never decrease. */
export function completeScoredStage<T extends Progress>(
  state: T,
  id: number,
  points: number,
  total: number,
  elapsed: number,
): T {
  const percent = total > 0 ? Math.round((points / total) * 1000) / 10 : 0;
  const first = !state.scores[id];
  const prior = state.stages[id] ?? { bestScore: 0, bestTime: null, attempts: 1 };
  const powerId = powerTypes[(id - 1) % powerTypes.length]?.id ?? "compass";
  const next = {
    ...state,
    scores: { ...state.scores, [id]: Math.max(state.scores[id] ?? 0, starsForPercent(percent)) },
    stages: {
      ...state.stages,
      [id]: {
        ...prior,
        bestScore: Math.max(prior.bestScore, percent),
        bestTime: prior.bestTime === null ? elapsed : Math.min(prior.bestTime, elapsed),
      },
    },
    powerUps: state.powerUps + (first ? 1 : 0),
    inventory: { ...state.inventory, [powerId]: state.inventory[powerId] + (first ? 1 : 0) },
    earnedPowerUps: state.earnedPowerUps + (first ? 1 : 0),
  };
  return { ...next, achievements: earnedAchievements(next) };
}
/** Shared scored completion plus the idempotent Phase 8 reward transaction service. */
export function completeLearningStage<T extends Progress>(
  state: T,
  id: number,
  points: number,
  total: number,
  elapsed: number,
  outcomes: TaskOutcome[],
  timestamp: number,
  difficulty: Difficulty,
): T {
  const next = completeScoredStage(state, id, points, total, elapsed);
  const openSubmissions = openWritingSubmissions(next.sessions[8]?.drafts);
  return {
    ...next,
    rewards: completeStageRewards(
      next.rewards,
      id,
      outcomes,
      next.scores,
      difficulty,
      timestamp,
      openSubmissions,
      2,
      !state.scores[id],
    ),
  };
}
export function saveStageSession<T extends Progress>(
  state: T,
  id: number,
  session: StageSession,
): T {
  const previousDrafts = state.sessions[id]?.drafts ?? {};
  const drafts = { ...session.drafts };
  for (const [activityId, previous] of Object.entries(previousDrafts)) {
    const incoming = session.drafts[activityId];
    // A session rendered before submission can contain an older copy of the same draft.
    // Explicit draft writes use saveWritingDraft below and are always authoritative.
    drafts[activityId] = !incoming || previous.savedAt >= incoming.savedAt ? previous : incoming;
  }
  return {
    ...state,
    sessions: { ...state.sessions, [id]: { ...session, drafts } },
  };
}
export function saveWritingDraft<T extends Progress>(
  state: T,
  activityId: string,
  draft: WritingDraft,
): T {
  const session = state.sessions[8] ?? emptyStageSession();
  const drafts = { ...session.drafts, [activityId]: draft };
  const submissions = openWritingSubmissions(drafts);
  return {
    ...state,
    rewards: awardOpenWriting(state.rewards, draft.submittedAt ?? draft.savedAt, submissions, 2),
    sessions: {
      ...state.sessions,
      8: { ...session, drafts },
    },
  };
}
