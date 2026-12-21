import { ArrowRight, BookOpen, Check, Compass, Leaf, Star, Trophy, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ArtImage } from "./art-image";
import { chapterMap } from "./illustrations";
import { chapterTwoMap } from "./chapter-content/chapter-two-art";
import type { Difficulty } from "./content";
import { difficulties } from "./content";
import { ProfileAvatar } from "./dashboard";
import type { AvatarId } from "./profiles";
import type { ChapterId } from "./chapter-two-progress";

export interface ChapterSummary {
  id: ChapterId;
  number: number;
  title: string;
  subtitle: string;
  boss: string;
  stagesDone: number;
  stars: number;
  bossDefeated: boolean;
  canDo: string;
  started: boolean;
}

export function ChapterHub({
  chapters,
  activeChapterId,
  studentName,
  studentAvatar,
  difficulty,
  onDifficulty,
  onProfiles,
  onEnter,
}: {
  chapters: ChapterSummary[];
  activeChapterId: ChapterId;
  studentName: string;
  studentAvatar: AvatarId;
  difficulty: Difficulty;
  onDifficulty: (id: Difficulty) => void;
  onProfiles: () => void;
  onEnter: (id: ChapterId) => void;
}) {
  const level = difficulties.find((d) => d.id === difficulty);
  return (
    <section className="chapter-hub">
      <div className="chapter-hub-heading">
        <div>
          <span className="eyebrow">CHAPTER SELECTOR</span>
          <h1>Where will your class explore today?</h1>
          <p>
            Choose any chapter. Each one saves its own progress for every student and difficulty.
          </p>
        </div>
        <div className="chapter-hub-context">
          <Button variant="sky" className="team-card" onClick={onProfiles}>
            <ProfileAvatar avatar={studentAvatar} />
            <div>
              <strong>{studentName}</strong>
              <span>Active student · select to switch</span>
            </div>
          </Button>
          <div className="chapter-hub-levels" role="group" aria-label="Class difficulty">
            {difficulties.map((d) => (
              <Button
                key={d.id}
                variant={d.id === difficulty ? "adventure" : "outline"}
                size="sm"
                aria-pressed={d.id === difficulty}
                onClick={() => onDifficulty(d.id)}
              >
                {d.id === "easy" ? <Leaf /> : d.id === "core" ? <Compass /> : <Trophy />}
                {d.name} {d.level}
              </Button>
            ))}
          </div>
        </div>
      </div>
      <div className="chapter-hub-grid">
        {chapters.map((chapter) => (
          <article
            key={chapter.id}
            className={`chapter-card ${chapter.id === activeChapterId ? "active" : ""}`}
            aria-label={`Chapter ${chapter.number}: ${chapter.title}`}
          >
            <div className="chapter-card-art">
              <ArtImage art={chapter.id === "ch1" ? chapterMap : chapterTwoMap} eager />
              <span className="chapter-card-number">
                CHAPTER {String(chapter.number).padStart(2, "0")}
              </span>
              {chapter.id === activeChapterId && (
                <span className="chapter-card-current">
                  <Check size={13} /> Current chapter
                </span>
              )}
            </div>
            <div className="chapter-card-body">
              <h2>{chapter.title}</h2>
              <p>{chapter.subtitle}</p>
              <span className="chapter-card-boss">Boss: {chapter.boss}</span>
              <div className="chapter-card-progress">
                <div className="section-label">
                  <span>
                    {studentName.toUpperCase()} · {level?.level}
                  </span>
                  <strong>{chapter.stagesDone}/8 stages</strong>
                </div>
                <progress max={8} value={chapter.stagesDone} />
                <div className="chapter-card-stats">
                  <span>
                    <Star size={15} /> {chapter.stars} / 24 stars
                  </span>
                  <span className={chapter.bossDefeated ? "boss-badge defeated" : "boss-badge"}>
                    <Trophy size={15} />{" "}
                    {chapter.bossDefeated ? "Boss defeated" : "Boss not yet defeated"}
                  </span>
                  <span>
                    <BookOpen size={15} /> {chapter.canDo}
                  </span>
                </div>
              </div>
              <Button variant="adventure" size="lg" onClick={() => onEnter(chapter.id)}>
                {chapter.started ? "Continue Chapter" : "Start Chapter"}
                <ArrowRight />
              </Button>
            </div>
          </article>
        ))}
      </div>
      <p className="chapter-hub-note">
        <Users size={15} /> Classes can begin with any chapter. Power-ups and achievements travel
        with each student.
      </p>
    </section>
  );
}
