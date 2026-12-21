import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bug,
  Check,
  Droplets,
  Ear,
  Layers,
  LockKeyhole,
  Mail,
  MapPin,
  Mic,
  PenLine,
  Sparkles,
  Users,
  Waves,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ArtImage } from "./art-image";
import { difficulties, type Difficulty } from "./content";
import { ProfileAvatar } from "./dashboard";
import type { AvatarId } from "./profiles";
import { Stars } from "./shared";
import { PronounceButton, useSpeech } from "./speech";
import {
  chapterTwo,
  chapterTwoAsset,
  type ChapterTwoIcon,
  type ChapterTwoStage,
} from "./chapter-content/chapter-two";
import { chapterTwoMap } from "./chapter-content/chapter-two-art";
import {
  chapterTwoBossUnlocked,
  chapterTwoStageUnlocked,
  chapterTwoStars,
  type ChapterTwoProgress,
} from "./chapter-two-progress";

const stageIcons: Record<ChapterTwoIcon, typeof Droplets> = {
  droplets: Droplets,
  "map-pin": MapPin,
  mail: Mail,
  bug: Bug,
  ear: Ear,
  mic: Mic,
  waves: Waves,
  pen: PenLine,
};

export function ChapterTwoMap({
  progress,
  difficulty,
  studentName,
  studentAvatar,
  onProfiles,
  onStage,
  onBoss,
  onLearning,
  onPrologue,
  onHub,
}: {
  progress: ChapterTwoProgress;
  difficulty: Difficulty;
  studentName: string;
  studentAvatar: AvatarId;
  onProfiles: () => void;
  onStage: (stage: ChapterTwoStage) => void;
  onBoss: () => void;
  onLearning: (tab?: string) => void;
  onPrologue: () => void;
  onHub: () => void;
}) {
  const complete = Object.keys(progress.scores).length;
  const level = difficulties.find((d) => d.id === difficulty);
  const bossOpen = chapterTwoBossUnlocked(progress);
  return (
    <div className="classroom-layout">
      <aside className="classroom-sidebar">
        <div className="sidebar-heading">
          <span className="eyebrow">CHAPTER 2 · {chapterTwo.unit.toUpperCase()}</span>
          <h2>Chapter map</h2>
          <p>Find every missing thing before Guest Day.</p>
        </div>
        <Button variant="sky" className="team-card map-team-button" onClick={onProfiles}>
          <ProfileAvatar avatar={studentAvatar} />
          <div>
            <strong>{studentName}</strong>
            <span>
              {level?.name} {level?.level} · select to switch student
            </span>
          </div>
        </Button>
        <div className="class-progress">
          <div className="section-label">
            <span>CHAPTER PROGRESS</span>
            <strong>{complete}/8</strong>
          </div>
          <progress max={8} value={complete} />
          <div className="progress-caption">
            <span>{complete ? `${complete} stages explored` : "Your search starts here"}</span>
            <span className="reward-text">{chapterTwoStars(progress)} / 24 ★</span>
          </div>
        </div>
        <nav className="sidebar-links" aria-label="Chapter 2">
          <Button variant="ghost" onClick={() => onLearning("Vocabulary")}>
            <BookOpen /> Learning menu
            <ArrowRight />
          </Button>
          <Button variant="ghost" onClick={() => onLearning("Language Guide")}>
            <Sparkles /> Language guide
            <ArrowRight />
          </Button>
          <Button variant="ghost" onClick={onPrologue}>
            <Users /> Replay prologue
            <ArrowRight />
          </Button>
          <Button variant="ghost" onClick={onHub}>
            <Layers /> Chapter selector
            <ArrowRight />
          </Button>
        </nav>
      </aside>
      <section className="map-scene ch2-map-scene" aria-label="Chapter 2 Guest Day map">
        <ArtImage art={chapterTwoMap} eager className="academy-map-art" />
        <div className="map-heading">
          <span className="chapter-pill">
            <span /> CHAPTER 02
          </span>
          <h1>{chapterTwo.title}</h1>
          <p>Everything has a place.</p>
        </div>
        <div className="island-nodes">
          {chapterTwo.stages.map((stage) => {
            const unlocked = chapterTwoStageUnlocked(stage.order, progress);
            const stars = progress.scores[String(stage.order)];
            const Icon = stageIcons[stage.icon];
            return (
              <div
                key={stage.id}
                className={`island-marker ch2-marker ${unlocked ? "unlocked" : "locked"} ${stars ? "explored" : ""}`}
                style={{ left: `${stage.x}%`, top: `${stage.y}%` }}
              >
                <Button
                  variant="sky"
                  className="island-node"
                  aria-label={`${stage.order}. ${stage.title} · ${stage.skill}${unlocked ? "" : " — locked"}`}
                  title={`${stage.place} · ${stage.skill}`}
                  onClick={() => onStage(stage)}
                >
                  {stars ? <Check /> : unlocked ? <Icon /> : <LockKeyhole size={16} />}
                  <span className="node-number">{stage.order}</span>
                </Button>
                <span className="island-label">
                  {stage.title}
                  <small>{stage.skill}</small>
                  {stars && <Stars count={stars} />}
                </span>
              </div>
            );
          })}
          <div
            className={`island-marker ch2-marker ch2-boss-marker ${bossOpen ? "unlocked" : "locked"}`}
            style={{ left: "88%", top: "18%" }}
          >
            <Button
              variant="sky"
              className="island-node"
              aria-label={`${chapterTwo.boss.name} at the ${chapterTwo.boss.place}${progress.bossComplete ? " — defeated" : ""}`}
              title={`${chapterTwo.boss.place} · ${chapterTwo.boss.maxHP} HP`}
              onClick={onBoss}
            >
              {progress.bossComplete ? (
                <Check />
              ) : bossOpen ? (
                <Sparkles />
              ) : (
                <LockKeyhole size={16} />
              )}
            </Button>
            <span className="island-label">
              <strong>{chapterTwo.boss.name}</strong>
              <small>
                {chapterTwo.boss.place} · {level?.level}
              </small>
            </span>
          </div>
        </div>
        <div className="map-note">
          <span className="map-legend">
            <span className="legend-dot" /> Stage {Math.min(complete + 1, 8)} is next on the search
            trail
          </span>
          <Button variant="outline" size="sm" onClick={() => onLearning("Vocabulary")}>
            <BookOpen /> Chapter 2 words <ArrowRight />
          </Button>
        </div>
      </section>
    </div>
  );
}

export function ChapterTwoPrologue({
  difficulty,
  voiceURI,
  speechVolume,
  onFinish,
  onBack,
}: {
  difficulty: Difficulty;
  voiceURI: string;
  speechVolume: number;
  onFinish: () => void;
  onBack: () => void;
}) {
  const [beat, setBeat] = useState(0);
  const speech = useSpeech(voiceURI, speechVolume);
  const scenes = chapterTwo.prologue;
  const scene = scenes[beat] ?? scenes[0];
  if (!scene) return null;
  const last = beat === scenes.length - 1;
  const text = scene.text[difficulty];
  return (
    <section className="story-view ch2-prologue">
      <div className="story-illustration">
        <ArtImage key={scene.id} art={chapterTwoAsset(scene.assetId)} eager />
        <span className="illustration-caption">Guest Day starts soon!</span>
      </div>
      <div className="story-copy">
        <span className="eyebrow">
          PROLOGUE · BEAT {beat + 1} OF {scenes.length} ·{" "}
          {difficulties.find((d) => d.id === difficulty)?.level}
        </span>
        <h1>{scene.title}</h1>
        <div className="story-text">
          <p>{text}</p>
          <div className="ch2-story-listen">
            <PronounceButton text={text} label={`${scene.title} narration`} speech={speech} />
            <span>Listen to this part of the story</span>
          </div>
        </div>
        <div className="ch2-beat-dots" aria-hidden="true">
          {scenes.map((s, i) => (
            <span key={s.id} className={i === beat ? "active" : i < beat ? "seen" : ""} />
          ))}
        </div>
        <div className="story-actions">
          <Button
            variant="outline"
            onClick={() => {
              speech.stop();
              if (beat === 0) onBack();
              else setBeat(beat - 1);
            }}
          >
            <ArrowLeft /> {beat === 0 ? "Back to map" : "Previous"}
          </Button>
          <Button
            variant="adventure"
            onClick={() => {
              speech.stop();
              if (last) onFinish();
              else setBeat(beat + 1);
            }}
          >
            {last ? "Let’s find everything" : "Next"}
            <ArrowRight />
          </Button>
        </div>
      </div>
    </section>
  );
}
