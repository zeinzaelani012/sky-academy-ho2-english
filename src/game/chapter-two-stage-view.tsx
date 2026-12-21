import { useState } from "react";
import { Sparkles } from "lucide-react";
import type { Difficulty } from "./content";
import { StoryPanel } from "./shared";
import { StageEngine } from "./stage-engine";
import { chapterTwoAside } from "./chapter-two-visuals";
import { chapterTwo, chapterTwoAsset, type ChapterTwoStage } from "./chapter-content/chapter-two";
import { chapterTwoStageDefinitions } from "./chapter-content/chapter-two-stages";
import {
  completeChapterTwoStage,
  saveChapterTwoDraft,
  saveChapterTwoSession,
  startChapterTwoAttempt,
  type ChapterTwoProgress,
} from "./chapter-two-progress";
import {
  awardOpenWriting,
  completeChapterTwoStageRewards,
  openWritingSubmissions,
  recordRecovery,
  type PowerUpId,
  type RewardState,
} from "./rewards";

export function ChapterTwoStageView({
  stage,
  progress,
  difficulty,
  levelLabel,
  studentName,
  teacherMode,
  rewards,
  rewardPreview,
  voiceURI,
  speechVolume,
  container,
  onProgress,
  onRewards,
  onSpendPower,
  onDirty,
  onExit,
  onNextStage,
  onRequestTeacher,
}: {
  stage: ChapterTwoStage;
  progress: ChapterTwoProgress;
  difficulty: Difficulty;
  levelLabel: string;
  studentName: string;
  teacherMode: boolean;
  rewards: RewardState;
  rewardPreview: boolean;
  voiceURI: string;
  speechVolume: number;
  container: HTMLElement | null;
  onProgress: (update: (progress: ChapterTwoProgress) => ChapterTwoProgress) => void;
  onRewards: (update: (rewards: RewardState) => RewardState) => void;
  onSpendPower: (id: PowerUpId, source: string) => void;
  onDirty: (dirty: boolean) => void;
  onExit: () => void;
  onNextStage: (order: number) => void;
  onRequestTeacher: () => void;
}) {
  const [beat, setBeat] = useState(false);
  const definition = chapterTwoStageDefinitions[stage.order];
  const order = stage.order;
  const transition = chapterTwo.transitions[order];
  const next = chapterTwo.stages.find((s) => s.order === order + 1);
  const aside = chapterTwoAside(order);
  if (!definition) return null;

  if (beat && transition)
    return (
      <StoryPanel
        art={chapterTwoAsset(transition.assetId)}
        eyebrow={`STAGE 0${order} COMPLETE · ${transition.title.toUpperCase()}`}
        title={transition.title}
        action={next ? `Go to Stage ${next.order}: ${next.title}` : "Back to map"}
        onAction={() => onNextStage(order + 1)}
        onBack={onExit}
      >
        <p>{transition.text[difficulty]}</p>
        <div className="story-callout">
          <Sparkles size={22} />
          <span>Story scenes can be replayed any time. They never add extra rewards.</span>
        </div>
      </StoryPanel>
    );

  return (
    <StageEngine
      stage={definition}
      title={stage.title}
      place={stage.place}
      art={chapterTwoAsset(stage.assetId)}
      difficulty={difficulty}
      levelLabel={levelLabel}
      studentName={studentName}
      teacherMode={teacherMode}
      rewards={rewards}
      rewardPreview={rewardPreview}
      firstCompletion={!progress.scores[String(order)]}
      bestScore={progress.stages[String(order)]?.bestScore ?? 0}
      voiceURI={voiceURI}
      speechVolume={speechVolume}
      session={progress.sessions[String(order)]}
      container={container}
      onStartAttempt={() => onProgress((p) => startChapterTwoAttempt(p, order))}
      onComplete={(points, total, elapsed, outcomes) => {
        const first = !progress.scores[String(order)];
        onProgress((p) => completeChapterTwoStage(p, order, points, total, elapsed));
        onRewards((r) =>
          completeChapterTwoStageRewards(r, order, outcomes, difficulty, Date.now(), first),
        );
      }}
      onSession={(session) => onProgress((p) => saveChapterTwoSession(p, order, session))}
      onSaveDraft={(activityId, draft) => {
        onProgress((p) => saveChapterTwoDraft(p, activityId, draft));
        const drafts = { ...progress.sessions["8"]?.drafts, [activityId]: draft };
        onRewards((r) =>
          awardOpenWriting(
            r,
            draft.submittedAt ?? draft.savedAt,
            openWritingSubmissions(drafts),
            3,
          ),
        );
      }}
      onSpendPower={onSpendPower}
      onRecovery={(activityId) =>
        onRewards((r) => recordRecovery(r, activityId, difficulty, Date.now()))
      }
      onDirty={onDirty}
      onExit={onExit}
      onNext={() => setBeat(true)}
      nextLabel="Continue the story"
      onRequestTeacher={onRequestTeacher}
      {...(aside ? { renderAside: aside } : {})}
    />
  );
}
