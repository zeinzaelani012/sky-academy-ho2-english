import { z } from "zod";
import { audioSettingsSchema, defaultAudioSettings, type AudioSettings } from "./audio-settings";
import type { Difficulty } from "./content";
import {
  earnedAchievements,
  freshProgress,
  readSavedState,
  type GameState,
  type Progress,
} from "./state";
import { freshRewards, mergeRewards } from "./rewards";
import { chapterSchema, mergeChapter } from "./chapter";
import {
  chapterIds,
  chapterRecordsSchema,
  freshChapterRecords,
  freshChapterTwo,
  mergeChapterRecords,
  bossSessionSchema,
  type ChapterId,
  type ChapterRecords,
  type ChapterTwoProgress,
  writingDraftSchema as draftSchema,
} from "./chapter-two-progress";
export const SCHEMA_VERSION = 2;
export const avatarIds = ["team", "amina", "yusuf", "mei", "leo"] as const;
export type AvatarId = (typeof avatarIds)[number];
export interface StudentProfile {
  id: string;
  name: string;
  avatar: AvatarId;
  progress: Record<Difficulty, Progress>;
  /** Chapter 1 stays in `progress`; later chapters live here so older saves load unchanged. */
  chapters?: ChapterRecords;
}
export interface AppState {
  schemaVersion: 2;
  exportedAt?: number | undefined;
  settings: AudioSettings & { difficulty: Difficulty };
  teacher: { pinHash: string };
  activeProfileId: string;
  activeChapterId?: ChapterId;
  profiles: StudentProfile[];
}
export function hashPin(pin: string): string {
  let h = 2166136261;
  for (const c of `sky-academy:${pin}`) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return `fnv1a-${(h >>> 0).toString(16).padStart(8, "0")}`;
}
export function validPin(pin: string): boolean {
  return /^\d{4,6}$/.test(pin);
}
export const defaultTeacher = { pinHash: hashPin("2580") };
export function newProfile(id: string, name: string, avatar: AvatarId = "team"): StudentProfile {
  return {
    id,
    name,
    avatar,
    progress: { easy: freshProgress(), core: freshProgress(), challenging: freshProgress() },
    chapters: freshChapterRecords(),
  };
}
export function freshApp(): AppState {
  return {
    schemaVersion: 2,
    settings: { difficulty: "core", ...defaultAudioSettings() },
    teacher: { ...defaultTeacher },
    activeProfileId: "profile-1",
    activeChapterId: "ch1",
    profiles: [newProfile("profile-1", "Class Team")],
  };
}
export function activeChapterId(app: AppState): ChapterId {
  return app.activeChapterId ?? "ch1";
}
export function setActiveChapter(app: AppState, id: ChapterId): AppState {
  return activeChapterId(app) === id ? app : { ...app, activeChapterId: id };
}
export function chapterTwoProgress(app: AppState): ChapterTwoProgress {
  return activeProfile(app).chapters?.ch2[app.settings.difficulty] ?? freshChapterTwo();
}
export function updateChapterTwo(
  app: AppState,
  update: (progress: ChapterTwoProgress) => ChapterTwoProgress,
): AppState {
  const difficulty = app.settings.difficulty;
  return {
    ...app,
    profiles: app.profiles.map((p) => {
      if (p.id !== app.activeProfileId) return p;
      const chapters = p.chapters ?? freshChapterRecords();
      return {
        ...p,
        chapters: {
          ...chapters,
          ch2: { ...chapters.ch2, [difficulty]: update(chapters.ch2[difficulty]) },
        },
      };
    }),
  };
}
export function activeProfile(app: AppState): StudentProfile {
  return (
    app.profiles.find((p) => p.id === app.activeProfileId) ??
    app.profiles[0] ??
    newProfile("profile-1", "Class Team")
  );
}
export function projectState(app: AppState): GameState {
  return { ...activeProfile(app).progress[app.settings.difficulty], ...app.settings };
}
export function updateGame(
  app: AppState,
  update: GameState | ((s: GameState) => GameState),
): AppState {
  const oldDifficulty = app.settings.difficulty;
  const next = typeof update === "function" ? update(projectState(app)) : update;
  const {
    difficulty,
    music,
    volume,
    voiceURI,
    speechVolume,
    masterSound,
    narration,
    soundEffects,
    effectsVolume,
    speechRate,
    ...progress
  } = next;
  return {
    ...app,
    settings: {
      difficulty,
      music,
      volume,
      voiceURI,
      speechVolume,
      masterSound,
      narration,
      soundEffects,
      effectsVolume,
      speechRate,
    },
    profiles: app.profiles.map((p) =>
      p.id === app.activeProfileId
        ? { ...p, progress: { ...p.progress, [oldDifficulty]: progress } }
        : p,
    ),
  };
}
export const nameKey = (name: string) => name.trim().normalize("NFKC").toLocaleLowerCase("en");
export function validateName(name: string, app: AppState, excludingId?: string): string | null {
  if (!name.trim()) return "Enter a first name or class nickname.";
  if (name.trim().length > 30) return "Use a name of 30 characters or fewer.";
  if (app.profiles.some((p) => p.id !== excludingId && nameKey(p.name) === nameKey(name)))
    return "That name is already in this class. Choose a different nickname.";
  return null;
}
export function nextProfileId(profiles: StudentProfile[]): string {
  let number = 1;
  while (profiles.some((p) => p.id === `profile-${number}`)) number++;
  return `profile-${number}`;
}
export function addProfile(app: AppState, name: string, avatar: AvatarId): AppState {
  const error = validateName(name, app);
  if (error) throw new Error(error);
  if (app.profiles.length >= 100) throw new Error("This classroom already has 100 profiles.");
  const id = nextProfileId(app.profiles);
  return {
    ...app,
    profiles: [...app.profiles, newProfile(id, name.trim(), avatar)],
    activeProfileId: id,
  };
}
export function removeProfile(app: AppState, id: string): AppState {
  if (app.profiles.length <= 1)
    throw new Error("Keep at least one classroom profile. Add another before removing this one.");
  const profiles = app.profiles.filter((p) => p.id !== id);
  return {
    ...app,
    profiles,
    activeProfileId: app.activeProfileId === id ? (profiles[0]?.id ?? "") : app.activeProfileId,
  };
}
export function resetDifficulty(app: AppState): AppState {
  if (activeChapterId(app) === "ch2") return updateChapterTwo(app, freshChapterTwo);
  return {
    ...app,
    profiles: app.profiles.map((p) =>
      p.id === app.activeProfileId
        ? { ...p, progress: { ...p.progress, [app.settings.difficulty]: freshProgress() } }
        : p,
    ),
  };
}
export function resetStudent(app: AppState): AppState {
  return {
    ...app,
    profiles: app.profiles.map((p) =>
      p.id === app.activeProfileId ? newProfile(p.id, p.name, p.avatar) : p,
    ),
  };
}
export function recoverSettings(app: AppState): AppState {
  return { ...app, settings: { ...freshApp().settings }, teacher: { ...defaultTeacher } };
}
const count = z.number().int().min(0).max(100000);
const recordSchema = z.object({
  bestScore: z.number().min(0).max(100).default(0),
  bestTime: z.number().min(0).max(31536000000).nullable().default(null),
  attempts: count.default(0),
});
const scoreKey = z.string().regex(/^[1-8]$/);
const sessionKey = z.string().regex(/^[1-8]$/);
const activityKey = z.string().regex(/^[1-8]-(?:[1-9]|10)$/);
const timestamp = z.number().int().min(0).max(4102444800000);
const sessionSchema = z.object({
  current: z.number().int().min(0).max(9).default(0),
  completed: z
    .array(activityKey)
    .max(10)
    .refine((items) => new Set(items).size === items.length)
    .default([]),
  outcomes: z
    .array(z.enum(["first", "retry", "revealed"]))
    .max(10)
    .default([]),
  elapsed: z.number().min(0).max(31536000000).default(0),
  drafts: z.record(z.string().regex(/^8-(?:[1-9]|10)$/), draftSchema).default({}),
  trail: z
    .object({
      active: z.number().int().min(0).max(1),
      placed: z.array(z.array(z.string().max(100).nullable()).length(5)).length(2),
      locks: z
        .array(z.array(z.enum(["first", "retry", "revealed"]).nullable()).length(5))
        .length(2),
      checks: z.array(z.number().int().min(0).max(100000)).length(2),
    })
    .optional(),
});
const inventorySchema = z.object({
  compass: count.default(3),
  lens: count.default(0),
  spark: count.default(0),
  time: count.default(0),
  look: count.default(0),
  focus: count.default(0),
});
const powerUpIdSchema = z.enum([
  "star-shield",
  "hint-lantern",
  "second-chance-feather",
  "time-bell",
  "word-compass",
  "golden-quill",
]);
const achievementIdSchema = z.enum([
  "first-steps",
  "supply-specialist",
  "grammar-gardener",
  "library-lantern",
  "schedule-solver",
  "lake-listener",
  "confident-speaker",
  "sound-builder",
  "academy-author",
  "perfect-path",
  "kind-comeback",
  "three-skill-scholar",
  "chapter-ready",
  "helpful-team-member",
]);
const rewardTransactionSchema = z.object({
  id: z.string().min(1).max(180),
  itemType: z.enum(["power-up", "achievement"]),
  itemId: z.union([powerUpIdSchema, achievementIdSchema]),
  quantity: z.number().int().min(-100000).max(100000),
  source: z.string().min(1).max(300),
  timestamp,
  teacherGranted: z.boolean(),
});
const rewardSchema = z.object({
  inventory: z
    .object({
      "star-shield": count.default(0),
      "hint-lantern": count.default(0),
      "second-chance-feather": count.default(0),
      "time-bell": count.default(0),
      "word-compass": count.default(0),
      "golden-quill": count.default(0),
    })
    .prefault({}),
  achievements: z
    .array(
      z.object({
        id: achievementIdSchema,
        difficulty: z.union([z.enum(["easy", "core", "challenging"]), z.literal("any")]),
        earnedAt: timestamp,
        source: z.string().min(1).max(300),
        teacherGranted: z.boolean(),
      }),
    )
    .max(14)
    .default([]),
  recoveredActivities: z.array(z.string().min(1).max(100)).max(1000).default([]),
  transactions: z.array(rewardTransactionSchema).max(10000).default([]),
  checklistViewed: z.boolean().default(false),
  stageOutcomes: z
    .record(scoreKey, z.array(z.enum(["first", "retry", "revealed"])).max(10))
    .default({}),
});
const progressSchema = z
  .object({
    scores: z.record(scoreKey, z.number().int().min(1).max(3)).default({}),
    stages: z.record(scoreKey, recordSchema).default({}),
    sessions: z.record(sessionKey, sessionSchema).default({}),
    powerUps: count.optional(),
    inventory: inventorySchema.prefault({}),
    earnedPowerUps: count.default(0),
    achievements: z
      .array(z.enum(["First Steps", "Star Collector", "Island Explorer", "Academy Champion"]))
      .max(4)
      .default([]),
    prologueSeen: z.boolean().default(false),
    bossComplete: z.boolean().default(false),
    bossRecord: recordSchema.prefault({}),
    bossSession: bossSessionSchema.nullable().default(null),
    chapter: chapterSchema.prefault({}),
    epilogueSeen: z.boolean().default(false),
    assessment: z
      .record(z.string().regex(/^[0-3]$/), z.enum(["Not yet", "With help", "Confident"]))
      .default({}),
    unlockAll: z.boolean().default(false),
    unlockBoss: z.boolean().default(false),
    rewards: rewardSchema.prefault(freshRewards()),
  })
  .superRefine((p, ctx) => {
    if (
      !p.bossComplete &&
      (p.chapter.viewedAt !== null || p.chapter.history.length || p.chapter.resume !== null)
    )
      ctx.addIssue({ code: "custom", message: "Chapter progress requires a saved boss victory." });
    if (p.chapter.resume === "assessment" && p.chapter.viewedAt === null)
      ctx.addIssue({ code: "custom", message: "Reflection requires a viewed epilogue." });
    if (p.chapter.resume === "chapterComplete" && p.chapter.completedAt === null)
      ctx.addIssue({
        code: "custom",
        message: "Chapter complete requires a submitted reflection.",
      });
  })
  .transform((p) => ({
    ...p,
    powerUps: Object.values(p.inventory).reduce((sum, n) => sum + n, 0),
    achievements: earnedAchievements(p as Progress),
  }));
const profileSchema = z
  .object({
    id: z
      .string()
      .min(1)
      .max(80)
      .regex(/^[a-zA-Z0-9_-]+$/),
    name: z.string().trim().min(1).max(30),
    avatar: z.enum(avatarIds).default("team"),
    progress: z
      .object({
        easy: progressSchema.prefault({}),
        core: progressSchema.prefault({}),
        challenging: progressSchema.prefault({}),
      })
      .prefault({}),
    chapters: chapterRecordsSchema,
  })
  .superRefine((profile, ctx) => {
    for (const difficulty of ["easy", "core", "challenging"] as const) {
      for (const response of profile.progress[difficulty].chapter.history) {
        if (response.studentId !== profile.id || response.difficulty !== difficulty)
          ctx.addIssue({
            code: "custom",
            message: "Reflection belongs to a different student or difficulty.",
          });
      }
    }
  });
const appSchema = z
  .object({
    schemaVersion: z.literal(2),
    exportedAt: timestamp.optional(),
    settings: audioSettingsSchema
      .extend({ difficulty: z.enum(["easy", "core", "challenging"]).default("core") })
      .prefault({}),
    teacher: z
      .object({
        pinHash: z
          .string()
          .regex(/^fnv1a-[a-f0-9]{8}$/)
          .default(defaultTeacher.pinHash),
      })
      .prefault({}),
    activeProfileId: z.string().optional(),
    activeChapterId: z.enum(chapterIds).default("ch1"),
    profiles: z.array(profileSchema).min(1).max(100),
  })
  .superRefine((app, ctx) => {
    const ids = new Set<string>();
    const names = new Set<string>();
    for (const p of app.profiles) {
      if (ids.has(p.id)) ctx.addIssue({ code: "custom", message: "Duplicate profile IDs." });
      if (names.has(nameKey(p.name)))
        ctx.addIssue({ code: "custom", message: `Duplicate profile name: ${p.name}.` });
      ids.add(p.id);
      names.add(nameKey(p.name));
    }
    if (app.activeProfileId && !ids.has(app.activeProfileId))
      ctx.addIssue({ code: "custom", message: "The active profile is missing." });
  });
export function parseBackup(raw: string): AppState {
  if (raw.length > 5_000_000)
    throw new Error("This file is too large. Choose a Sky Academy backup smaller than 5 MB.");
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error("This file is not valid JSON. Choose an exported Sky Academy backup.");
  }
  if (!value || typeof value !== "object" || !("schemaVersion" in value))
    throw new Error("This is not a versioned Sky Academy backup.");
  if (value.schemaVersion !== SCHEMA_VERSION)
    throw new Error(`Unsupported backup version. This app supports version ${SCHEMA_VERSION}.`);
  const parsed = appSchema.safeParse(value);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const path = issue?.path ?? [];
    const student =
      path[0] === "profiles" && typeof path[1] === "number" ? `student ${path[1] + 1}` : null;
    const area =
      issue?.code === "custom"
        ? issue.message
        : path.includes("chapters")
          ? "Chapter 2 progress"
          : path.includes("progress")
            ? "Chapter 1 progress"
            : path[0] === "teacher"
              ? "Teacher PIN"
              : path[0] === "settings"
                ? "audio settings"
                : "student list";
    throw new Error(
      `Invalid backup: part of this file is damaged or was edited by hand (${[student, area].filter(Boolean).join(" · ")}). Nothing in this classroom was changed.`,
    );
  }
  return {
    ...parsed.data,
    schemaVersion: 2,
    activeProfileId: parsed.data.activeProfileId ?? parsed.data.profiles[0]?.id ?? "",
  };
}
/** A valid backup made before Chapter 2 existed; its Chapter 2 slots load empty. */
export function chapterOneOnlyBackup(raw: string): boolean {
  const value: unknown = JSON.parse(raw);
  if (
    !value ||
    typeof value !== "object" ||
    !("profiles" in value) ||
    !Array.isArray(value.profiles)
  )
    return false;
  return value.profiles.every((p: unknown) => !p || typeof p !== "object" || !("chapters" in p));
}
export function readApp(raw: string | null): AppState {
  if (!raw) return freshApp();
  const value: unknown = JSON.parse(raw);
  if (value && typeof value === "object" && "schemaVersion" in value) return parseBackup(raw);
  const legacy = readSavedState(raw);
  const app = freshApp();
  app.settings = {
    ...app.settings,
    difficulty: legacy.difficulty,
    music: legacy.music,
    volume: legacy.volume,
  };
  const {
    difficulty,
    music,
    volume,
    voiceURI,
    speechVolume,
    masterSound,
    narration,
    soundEffects,
    effectsVolume,
    speechRate,
    ...progress
  } = legacy;
  const profile = app.profiles[0];
  if (profile) profile.progress[difficulty] = progress;
  return app;
}
export function mergeProfiles(
  existing: AppState,
  imported: AppState,
  choices: Record<string, "existing" | "imported">,
): AppState {
  let profiles = [...existing.profiles];
  for (const p of imported.profiles) {
    const conflict = profiles.find((old) => nameKey(old.name) === nameKey(p.name));
    if (conflict) {
      profiles = profiles.map((old) => {
        if (old.id !== conflict.id) return old;
        const useImported = choices[nameKey(p.name)] === "imported";
        const base = useImported ? p : old;
        return {
          ...base,
          id: old.id,
          chapters: mergeChapterRecords(old.chapters, p.chapters),
          progress: {
            easy: {
              ...base.progress.easy,
              bossComplete: old.progress.easy.bossComplete || p.progress.easy.bossComplete,
              epilogueSeen: old.progress.easy.epilogueSeen || p.progress.easy.epilogueSeen,
              chapter: mergeChapter(
                old.progress.easy.chapter,
                p.progress.easy.chapter,
                old.id,
                "easy",
              ),
              rewards: mergeRewards(old.progress.easy.rewards, p.progress.easy.rewards),
            },
            core: {
              ...base.progress.core,
              bossComplete: old.progress.core.bossComplete || p.progress.core.bossComplete,
              epilogueSeen: old.progress.core.epilogueSeen || p.progress.core.epilogueSeen,
              chapter: mergeChapter(
                old.progress.core.chapter,
                p.progress.core.chapter,
                old.id,
                "core",
              ),
              rewards: mergeRewards(old.progress.core.rewards, p.progress.core.rewards),
            },
            challenging: {
              ...base.progress.challenging,
              bossComplete:
                old.progress.challenging.bossComplete || p.progress.challenging.bossComplete,
              epilogueSeen:
                old.progress.challenging.epilogueSeen || p.progress.challenging.epilogueSeen,
              chapter: mergeChapter(
                old.progress.challenging.chapter,
                p.progress.challenging.chapter,
                old.id,
                "challenging",
              ),
              rewards: mergeRewards(
                old.progress.challenging.rewards,
                p.progress.challenging.rewards,
              ),
            },
          },
        };
      });
    } else {
      const id = nextProfileId(profiles);
      profiles.push({
        ...p,
        id,
        progress: Object.fromEntries(
          Object.entries(p.progress).map(([difficulty, progress]) => [
            difficulty,
            {
              ...progress,
              chapter: {
                ...progress.chapter,
                history: progress.chapter.history.map((r) => ({ ...r, studentId: id })),
              },
            },
          ]),
        ) as StudentProfile["progress"],
      });
    }
  }
  if (profiles.length > 100)
    throw new Error(
      "Merging would exceed 100 profiles. Use Replace all data or remove unused profiles first.",
    );
  return { ...existing, profiles };
}
export function backupFilename(now = new Date()): string {
  return `sky-academy-backup-${now.toISOString().slice(0, 10)}.json`;
}
export function exportBackup(app: AppState): void {
  const payload: AppState = { ...app, schemaVersion: 2, exportedAt: Date.now() };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = backupFilename();
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}
