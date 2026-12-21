import { z } from "zod";
import type { Difficulty } from "./content";
import { starsForPercent, type StageSession, type WritingDraft } from "./state";
import { powerUps, type PowerUpId } from "./rewards";
import type { BossSession } from "./boss-progress";

export const chapterIds = ["ch1", "ch2"] as const;
export type ChapterId = (typeof chapterIds)[number];

const rating = z.enum(["Not yet", "With help", "Confident"]);
const stageKey = z.string().regex(/^[1-8]$/);
const outcome = z.enum(["first", "retry", "revealed"]);
const stageRecordSchema = z.object({
  bestScore: z.number().min(0).max(100).default(0),
  bestTime: z.number().min(0).max(31536000000).nullable().default(null),
  attempts: z.number().int().min(0).max(100000).default(0),
});
const timestamp = z.number().int().min(0).max(4102444800000);
const bossItemSchema = z.object({
  attempts: z.number().int().min(0).max(2).default(0),
  resolved: z.boolean().default(false),
  success: z.boolean().default(false),
  exhausted: z.boolean().default(false),
  teacherAssisted: z.boolean().default(false),
  answerRevealed: z.boolean().default(false),
  shieldArmed: z.boolean().default(false),
  speakingPoints: z.union([z.literal(0), z.literal(2), z.literal(3), z.null()]).default(null),
  powerUps: z
    .array(z.enum(powerUps.map((p) => p.id) as [PowerUpId, ...PowerUpId[]]))
    .max(6)
    .refine((items) => new Set(items).size === items.length)
    .default([]),
  optionOrder: z.array(z.string().min(1).max(500)).max(12).default([]),
});
export const bossSessionSchema = z.object({
  version: z.literal(1),
  battleId: z.string().min(1).max(100),
  difficulty: z.enum(["easy", "core", "challenging"]),
  hp: z.number().int().min(0).max(225),
  current: z.number().int().min(0).max(17),
  status: z.enum(["in-progress", "regroup", "victory"]),
  paused: z.boolean(),
  reviewing: z.boolean(),
  attack: z.enum(["none", "telegraph", "attack", "done"]),
  startedAt: timestamp,
  items: z.array(bossItemSchema).length(18),
});
const starRating = z.union([z.literal(1), z.literal(2), z.literal(3)]);
export const CHAPTER_TWO_CAN_DO_COUNT = 5;
export const CHAPTER_TWO_EPILOGUE_BEATS = 3;
const rubricSchema = z.object({
  taskCompletion: z.number().int().min(0).max(3).default(0),
  grammarUse: z.number().int().min(0).max(3).default(0),
  organization: z.number().int().min(0).max(3).default(0),
  capitalizationPunctuation: z.number().int().min(0).max(3).default(0),
});
export const writingDraftSchema = z.object({
  text: z.string().max(20000).default(""),
  savedAt: timestamp.default(0),
  submittedText: z.string().max(20000).default(""),
  submittedAt: timestamp.nullable().default(null),
  reviewStatus: z.enum(["not-reviewed", "needs-revision", "reviewed"]).default("not-reviewed"),
  teacherComment: z.string().max(2000).default(""),
  rubric: rubricSchema.prefault({}),
});
const stageSessionSchema = z.object({
  current: z.number().int().min(0).max(9).default(0),
  completed: z
    .array(z.string().regex(/^ch2-(?:a1|a2|b1)-s[1-8]-task(?:0[1-9]|10)$/))
    .max(10)
    .refine((items) => new Set(items).size === items.length)
    .default([]),
  outcomes: z.array(outcome).max(10).default([]),
  elapsed: z.number().min(0).max(31536000000).default(0),
  drafts: z
    .record(z.string().regex(/^ch2-(?:a1|a2|b1)-s8-task(?:0[1-9]|10)$/), writingDraftSchema)
    .default({}),
});
export const chapterTwoProgressSchema = z.object({
  prologueSeen: z.boolean().default(false),
  scores: z.record(stageKey, z.number().int().min(1).max(3)).default({}),
  stages: z.record(stageKey, stageRecordSchema).default({}),
  sessions: z.record(stageKey, stageSessionSchema).default({}),
  bossComplete: z.boolean().default(false),
  bossSession: bossSessionSchema.nullable().default(null),
  bossRecord: stageRecordSchema.prefault({}),
  epiloguePanel: z.number().int().min(0).max(CHAPTER_TWO_EPILOGUE_BEATS - 1).default(0),
  epilogueViewedAt: timestamp.nullable().default(null),
  canDo: z
    .array(starRating.nullable())
    .length(CHAPTER_TWO_CAN_DO_COUNT)
    .default([null, null, null, null, null]),
  canDoUpdatedAt: timestamp.default(0),
  canDoSubmittedAt: timestamp.nullable().default(null),
  /** Legacy pre-Phase 18 ratings; kept so older saves validate unchanged. */
  assessment: z.record(z.string().regex(/^[0-3]$/), rating).default({}),
  unlockAll: z.boolean().default(false),
  unlockBoss: z.boolean().default(false),
});
export type ChapterTwoProgress = z.infer<typeof chapterTwoProgressSchema>;
export type ChapterTwoRecords = Record<Difficulty, ChapterTwoProgress>;

export const chapterRecordsSchema = z
  .object({
    ch2: z
      .object({
        easy: chapterTwoProgressSchema.prefault({}),
        core: chapterTwoProgressSchema.prefault({}),
        challenging: chapterTwoProgressSchema.prefault({}),
      })
      .prefault({}),
  })
  .prefault({});
export type ChapterRecords = z.infer<typeof chapterRecordsSchema>;

export function freshChapterTwo(): ChapterTwoProgress {
  return {
    prologueSeen: false,
    scores: {},
    stages: {},
    sessions: {},
    bossComplete: false,
    bossSession: null,
    bossRecord: { bestScore: 0, bestTime: null, attempts: 0 },
    epiloguePanel: 0,
    epilogueViewedAt: null,
    canDo: [null, null, null, null, null],
    canDoUpdatedAt: 0,
    canDoSubmittedAt: null,
    assessment: {},
    unlockAll: false,
    unlockBoss: false,
  };
}
export function freshChapterRecords(): ChapterRecords {
  return {
    ch2: { easy: freshChapterTwo(), core: freshChapterTwo(), challenging: freshChapterTwo() },
  };
}

export function chapterTwoStageUnlocked(order: number, progress: ChapterTwoProgress): boolean {
  return order === 1 || progress.unlockAll || Boolean(progress.scores[String(order - 1)]);
}
export function chapterTwoBossUnlocked(progress: ChapterTwoProgress): boolean {
  return progress.unlockAll || progress.unlockBoss || Boolean(progress.scores["8"]);
}
export function chapterTwoStars(progress: ChapterTwoProgress): number {
  return Object.values(progress.scores).reduce((sum, stars) => sum + stars, 0);
}

const noRecord = { bestScore: 0, bestTime: null, attempts: 0 };
type StageRecord = z.infer<typeof stageRecordSchema>;
function mergeRecord(a: StageRecord, b: StageRecord): StageRecord {
  return {
    bestScore: Math.max(a.bestScore, b.bestScore),
    bestTime: a.bestTime === null || b.bestTime === null ? (a.bestTime ?? b.bestTime) : Math.min(a.bestTime, b.bestTime),
    attempts: Math.max(a.attempts, b.attempts),
  };
}

export function startChapterTwoBoss(progress: ChapterTwoProgress, session: BossSession): ChapterTwoProgress {
  return {
    ...progress,
    bossSession: session,
    bossRecord: { ...progress.bossRecord, attempts: progress.bossRecord.attempts + 1 },
  };
}
/** Victory is recorded once per battle; replays only ever improve the best score and time. */
export function saveChapterTwoBoss(
  progress: ChapterTwoProgress,
  session: BossSession,
  mistakes: number,
  elapsed: number,
): ChapterTwoProgress {
  const won = progress.bossSession?.status !== "victory" && session.status === "victory";
  if (!won) return { ...progress, bossSession: session };
  return {
    ...progress,
    bossSession: session,
    bossComplete: true,
    bossRecord: mergeRecord(progress.bossRecord, {
      bestScore: Math.max(25, 100 - mistakes * 15),
      bestTime: elapsed,
      attempts: progress.bossRecord.attempts,
    }),
  };
}
export function viewChapterTwoEpilogue(progress: ChapterTwoProgress, panel: number, now: number): ChapterTwoProgress {
  if (!progress.bossComplete || !Number.isInteger(panel) || panel < 0 || panel >= CHAPTER_TWO_EPILOGUE_BEATS) return progress;
  const last = panel === CHAPTER_TWO_EPILOGUE_BEATS - 1;
  return {
    ...progress,
    epiloguePanel: panel,
    epilogueViewedAt: last ? (progress.epilogueViewedAt ?? now) : progress.epilogueViewedAt,
  };
}
export function rateChapterTwoCanDo(
  progress: ChapterTwoProgress,
  index: number,
  stars: number,
  now: number,
): ChapterTwoProgress {
  if (progress.epilogueViewedAt === null || !Number.isInteger(index) || index < 0 || index >= CHAPTER_TWO_CAN_DO_COUNT || !starRating.safeParse(stars).success)
    return progress;
  const canDo = [...progress.canDo];
  canDo[index] = stars as 1 | 2 | 3;
  return { ...progress, canDo, canDoUpdatedAt: now };
}
export const chapterTwoCanDoReady = (progress: ChapterTwoProgress) => progress.canDo.every((r) => r !== null);
export function submitChapterTwoCanDo(progress: ChapterTwoProgress, now: number): ChapterTwoProgress {
  if (progress.epilogueViewedAt === null || !chapterTwoCanDoReady(progress)) return progress;
  return { ...progress, canDoSubmittedAt: progress.canDoSubmittedAt ?? now };
}
export function chapterTwoFinished(progress: ChapterTwoProgress): boolean {
  return progress.bossComplete && progress.epilogueViewedAt !== null && progress.canDoSubmittedAt !== null;
}
export type ChapterTwoDestination = "bossBattle" | "epilogue" | "assessment" | "chapterComplete" | "map" | "prologue";
export function chapterTwoDestination(progress: ChapterTwoProgress): ChapterTwoDestination {
  if (progress.bossSession?.status === "in-progress") return "bossBattle";
  if (progress.bossComplete) {
    if (progress.epilogueViewedAt === null) return "epilogue";
    if (progress.canDoSubmittedAt === null) return "assessment";
    return "chapterComplete";
  }
  return progress.prologueSeen ? "map" : "prologue";
}
export function startChapterTwoAttempt(
  progress: ChapterTwoProgress,
  order: number,
): ChapterTwoProgress {
  const prior = progress.stages[String(order)] ?? noRecord;
  return {
    ...progress,
    stages: { ...progress.stages, [order]: { ...prior, attempts: prior.attempts + 1 } },
  };
}
/** Best stars, percentage and time only ever improve; unlocking follows from scores. */
export function completeChapterTwoStage(
  progress: ChapterTwoProgress,
  order: number,
  points: number,
  total: number,
  elapsed: number,
): ChapterTwoProgress {
  const key = String(order);
  const percent = total > 0 ? Math.round((points / total) * 1000) / 10 : 0;
  const prior = progress.stages[key] ?? { ...noRecord, attempts: 1 };
  return {
    ...progress,
    scores: {
      ...progress.scores,
      [key]: Math.max(progress.scores[key] ?? 0, starsForPercent(percent)),
    },
    stages: {
      ...progress.stages,
      [key]: {
        ...prior,
        bestScore: Math.max(prior.bestScore, percent),
        bestTime: prior.bestTime === null ? elapsed : Math.min(prior.bestTime, elapsed),
      },
    },
  };
}
export function saveChapterTwoSession(
  progress: ChapterTwoProgress,
  order: number,
  session: StageSession,
): ChapterTwoProgress {
  const { current, completed, outcomes, elapsed } = session;
  const drafts =
    order === 8 ? newestDrafts(progress.sessions["8"]?.drafts ?? {}, session.drafts) : {};
  return {
    ...progress,
    sessions: {
      ...progress.sessions,
      [order]: { current, completed: [...completed], outcomes: [...outcomes], elapsed, drafts },
    },
  };
}
/** Explicit draft writes are authoritative; stale session copies never overwrite them. */
export function saveChapterTwoDraft(
  progress: ChapterTwoProgress,
  activityId: string,
  draft: WritingDraft,
): ChapterTwoProgress {
  const session = progress.sessions["8"] ?? {
    current: 0,
    completed: [],
    outcomes: [],
    elapsed: 0,
    drafts: {},
  };
  return {
    ...progress,
    sessions: {
      ...progress.sessions,
      8: { ...session, drafts: { ...session.drafts, [activityId]: draft } },
    },
  };
}
function newestDrafts(
  a: Record<string, WritingDraft>,
  b: Record<string, WritingDraft>,
): Record<string, WritingDraft> {
  const drafts = { ...b };
  for (const [id, draft] of Object.entries(a)) {
    const other = drafts[id];
    if (!other || draft.savedAt >= other.savedAt) drafts[id] = draft;
  }
  return drafts;
}

function mergeOne(existing: ChapterTwoProgress, imported: ChapterTwoProgress): ChapterTwoProgress {
  const scores = { ...imported.scores };
  for (const [stage, stars] of Object.entries(existing.scores))
    scores[stage] = Math.max(stars, scores[stage] ?? 0);
  const stages = { ...imported.stages };
  for (const [stage, record] of Object.entries(existing.stages)) {
    const other = stages[stage];
    stages[stage] = other ? mergeRecord(record, other) : record;
  }
  const ratings = existing.canDoUpdatedAt >= imported.canDoUpdatedAt ? existing : imported;
  const earliest = (a: number | null, b: number | null) =>
    a === null || b === null ? (a ?? b) : Math.min(a, b);
  return {
    prologueSeen: existing.prologueSeen || imported.prologueSeen,
    scores,
    stages,
    sessions: mergeSessions(existing.sessions, imported.sessions),
    bossComplete: existing.bossComplete || imported.bossComplete,
    bossSession: existing.bossSession ?? imported.bossSession,
    bossRecord: mergeRecord(existing.bossRecord, imported.bossRecord),
    epiloguePanel: existing.epiloguePanel,
    epilogueViewedAt: earliest(existing.epilogueViewedAt, imported.epilogueViewedAt),
    canDo: [...ratings.canDo],
    canDoUpdatedAt: ratings.canDoUpdatedAt,
    canDoSubmittedAt: earliest(existing.canDoSubmittedAt, imported.canDoSubmittedAt),
    assessment: { ...imported.assessment, ...existing.assessment },
    unlockAll: existing.unlockAll,
    unlockBoss: existing.unlockBoss,
  };
}
function mergeSessions(
  existing: ChapterTwoProgress["sessions"],
  imported: ChapterTwoProgress["sessions"],
): ChapterTwoProgress["sessions"] {
  const sessions = { ...imported, ...existing };
  const a = existing["8"];
  const b = imported["8"];
  if (a && b) sessions["8"] = { ...a, drafts: newestDrafts(a.drafts, b.drafts) };
  return sessions;
}
export function mergeChapterRecords(
  existing: ChapterRecords | undefined,
  imported: ChapterRecords | undefined,
): ChapterRecords {
  const a = existing ?? freshChapterRecords();
  const b = imported ?? freshChapterRecords();
  return {
    ch2: {
      easy: mergeOne(a.ch2.easy, b.ch2.easy),
      core: mergeOne(a.ch2.core, b.ch2.core),
      challenging: mergeOne(a.ch2.challenging, b.ch2.challenging),
    },
  };
}
