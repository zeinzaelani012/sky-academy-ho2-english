import { z } from "zod";
import type { Difficulty } from "./content";

export const chapterIds = ["ch1", "ch2"] as const;
export type ChapterId = (typeof chapterIds)[number];

const rating = z.enum(["Not yet", "With help", "Confident"]);
export const chapterTwoProgressSchema = z.object({
  prologueSeen: z.boolean().default(false),
  scores: z.record(z.string().regex(/^[1-8]$/), z.number().int().min(1).max(3)).default({}),
  bossComplete: z.boolean().default(false),
  assessment: z.record(z.string().regex(/^[0-3]$/), rating).default({}),
  unlockAll: z.boolean().default(false),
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
  return { prologueSeen: false, scores: {}, bossComplete: false, assessment: {}, unlockAll: false };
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
  return progress.unlockAll || Boolean(progress.scores["8"]);
}
export function chapterTwoStars(progress: ChapterTwoProgress): number {
  return Object.values(progress.scores).reduce((sum, stars) => sum + stars, 0);
}

function mergeOne(existing: ChapterTwoProgress, imported: ChapterTwoProgress): ChapterTwoProgress {
  const scores = { ...imported.scores };
  for (const [stage, stars] of Object.entries(existing.scores))
    scores[stage] = Math.max(stars, scores[stage] ?? 0);
  return {
    prologueSeen: existing.prologueSeen || imported.prologueSeen,
    scores,
    bossComplete: existing.bossComplete || imported.bossComplete,
    assessment: { ...imported.assessment, ...existing.assessment },
    unlockAll: existing.unlockAll,
  };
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
