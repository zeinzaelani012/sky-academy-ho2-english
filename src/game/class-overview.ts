import type { Difficulty } from "./content";
import { bossUnlocked, totalStars, type Progress, type WritingDraft } from "./state";
import { latestReflection, writingExcerpt } from "./chapter";
import {
  chapterTwoBossUnlocked,
  chapterTwoStars,
  freshChapterTwo,
  type ChapterId,
} from "./chapter-two-progress";
import type { BossSession } from "./boss-progress";
import type { AppState } from "./profiles";

export interface ChapterSnapshot {
  chapter: ChapterId;
  stagesDone: number;
  stars: number;
  boss: string;
  bossDefeated: boolean;
  canDoStars: number;
  canDoRated: number;
  canDoSubmitted: boolean;
}
export interface StudentOverview {
  id: string;
  name: string;
  chapters: Record<ChapterId, ChapterSnapshot>;
}
export interface WritingSubmission {
  key: string;
  studentName: string;
  chapter: ChapterId;
  taskId: string;
  submittedAt: number;
  text: string;
  excerpt: string;
  reviewStatus: WritingDraft["reviewStatus"];
  teacherComment: string;
}

function bossStatus(
  name: string,
  complete: boolean,
  session: BossSession | null,
  unlocked: boolean,
): string {
  if (complete) return `${name} defeated`;
  if (session?.status === "in-progress" || session?.status === "regroup")
    return `${name} in progress · item ${session.current + 1}/18 · ${session.hp} HP`;
  return unlocked ? `${name} unlocked` : `${name} locked`;
}

const sum = (values: (number | null)[]) => values.reduce<number>((n, v) => n + (v ?? 0), 0);

function chapterOneSnapshot(progress: Progress): ChapterSnapshot {
  const reflection = latestReflection(progress.chapter);
  const ratings = reflection ? reflection.ratings : progress.chapter.draft;
  return {
    chapter: "ch1",
    stagesDone: Object.keys(progress.scores).length,
    stars: totalStars(progress),
    boss: bossStatus(
      "Muddle Master",
      progress.bossComplete,
      progress.bossSession,
      bossUnlocked(progress),
    ),
    bossDefeated: progress.bossComplete,
    canDoStars: sum(ratings),
    canDoRated: ratings.filter((r) => r !== null).length,
    canDoSubmitted: Boolean(reflection),
  };
}

function chapterTwoSnapshot(progress = freshChapterTwo()): ChapterSnapshot {
  return {
    chapter: "ch2",
    stagesDone: Object.keys(progress.scores).length,
    stars: chapterTwoStars(progress),
    boss: bossStatus(
      "Clutter Magpie",
      progress.bossComplete,
      progress.bossSession,
      chapterTwoBossUnlocked(progress),
    ),
    bossDefeated: progress.bossComplete,
    canDoStars: sum(progress.canDo),
    canDoRated: progress.canDo.filter((r) => r !== null).length,
    canDoSubmitted: progress.canDoSubmittedAt !== null,
  };
}

export function classOverview(app: AppState, difficulty: Difficulty): StudentOverview[] {
  return app.profiles.map((p) => ({
    id: p.id,
    name: p.name,
    chapters: {
      ch1: chapterOneSnapshot(p.progress[difficulty]),
      ch2: chapterTwoSnapshot(p.chapters?.ch2[difficulty]),
    },
  }));
}

function submissions(
  studentId: string,
  studentName: string,
  chapter: ChapterId,
  drafts: Record<string, WritingDraft> = {},
): WritingSubmission[] {
  return Object.entries(drafts).flatMap(([taskId, draft]) =>
    draft.submittedAt === null || !draft.submittedText.trim()
      ? []
      : [
          {
            key: `${studentId}:${chapter}:${taskId}`,
            studentName,
            chapter,
            taskId,
            submittedAt: draft.submittedAt,
            text: draft.submittedText,
            excerpt: writingExcerpt(draft.submittedText),
            reviewStatus: draft.reviewStatus,
            teacherComment: draft.teacherComment,
          },
        ],
  );
}

export function classWritingSubmissions(
  app: AppState,
  difficulty: Difficulty,
): WritingSubmission[] {
  return app.profiles
    .flatMap((p) => [
      ...submissions(p.id, p.name, "ch1", p.progress[difficulty].sessions[8]?.drafts),
      ...submissions(p.id, p.name, "ch2", p.chapters?.ch2[difficulty].sessions["8"]?.drafts),
    ])
    .sort((a, b) => b.submittedAt - a.submittedAt || a.key.localeCompare(b.key));
}
