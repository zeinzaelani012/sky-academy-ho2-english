import {
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Flag,
  FlaskConical,
  Heart,
  Leaf,
  LockKeyhole,
  Palette,
  School,
  Settings,
  Sparkles,
  Sun,
  Trophy,
  Telescope,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { chapterMap } from "./illustrations";
import { ArtImage } from "./art-image";
import classmates from "@/assets/classmates.jpg";
import type { Difficulty } from "./content";
import { chapterOne, chapterLessons as lessons } from "./chapter-content/manifest";
const { difficulties } = chapterOne;
import { bossUnlocked, isUnlocked, totalStars, type GameState } from "./state";
import { bossMapStatus } from "./boss-progress";
import { epilogueStatus } from "./chapter";
import { Stars } from "./shared";
import { ProfileAvatar } from "./dashboard";
import type { AvatarId } from "./profiles";
const islandIcons = {
  sun: Sun,
  book: BookOpen,
  leaf: Leaf,
  palette: Palette,
  school: School,
  flask: FlaskConical,
  flag: Flag,
  heart: Heart,
};
export function ClassroomMap({
  state,
  dashboard,
  studentName,
  studentAvatar,
  onProfiles,
  onStart,
  onLesson,
  onBoss,
  onDifficulty,
  onLearning,
  onSettings,
  onAssessment,
  onEpilogue,
}: {
  state: GameState;
  dashboard: boolean;
  studentName: string;
  studentAvatar: AvatarId;
  onProfiles: () => void;
  onStart: () => void;
  onLesson: (id: number) => void;
  onBoss: () => void;
  onDifficulty: (id: Difficulty) => void;
  onLearning: (tab?: string) => void;
  onSettings: () => void;
  onAssessment: () => void;
  onEpilogue: () => void;
}) {
  const complete = Object.keys(state.scores).length;
  return (
    <div className="classroom-layout">
      <aside className="classroom-sidebar">
        <div className="sidebar-heading">
          <span className="eyebrow">YOUR CLASSROOM</span>
          <h2>{dashboard ? "Teacher dashboard" : "Chapter map"}</h2>
          <p>{dashboard ? "A little learning. A big adventure." : "One island at a time."}</p>
        </div>
        <Button variant="sky" className="team-card map-team-button" onClick={onProfiles}>
          <ProfileAvatar avatar={studentAvatar} />
          <div>
            <strong>{studentName}</strong>
            <span>Active student · select to switch</span>
          </div>
          <span className="team-active" title="Active student">
            <Check size={14} />
          </span>
        </Button>
        <div className="difficulty-section">
          <div className="section-label">
            <span>CHOOSE YOUR CHALLENGE</span>
            <Sparkles size={15} />
          </div>
          <div className="difficulty-options">
            {difficulties.map((d) => (
              <Button
                key={d.id}
                variant="difficulty"
                className={`difficulty-option ${state.difficulty === d.id ? "selected" : ""}`}
                aria-pressed={state.difficulty === d.id}
                onClick={() => onDifficulty(d.id)}
              >
                <span className="difficulty-glyph">
                  {d.id === "easy" ? <Leaf /> : d.id === "core" ? <Compass /> : <Trophy />}
                </span>
                <span className="difficulty-name">
                  {d.name}
                  <small>{d.description}</small>
                </span>
                <span className="level-tag">{d.level}</span>
                {state.difficulty === d.id && <Check className="difficulty-check" />}
              </Button>
            ))}
          </div>
        </div>
        <div className="class-progress">
          <div className="section-label">
            <span>CHAPTER PROGRESS</span>
            <strong>{complete}/8</strong>
          </div>
          <progress max={8} value={complete} />
          <div className="progress-caption">
            <span>{complete ? `${complete} islands explored` : "Your story starts here"}</span>
            <span className="reward-text">{totalStars(state)} / 24 ★</span>
          </div>
        </div>
        <nav className="sidebar-links" aria-label="Classroom">
          <Button variant="ghost" onClick={() => onLearning("Vocabulary")}>
            <BookOpen /> Learning menu
            <ArrowRight />
          </Button>
          <Button variant="ghost" onClick={() => onLearning("Achievements")}>
            <Trophy /> Achievements
            <ArrowRight />
          </Button>
          <Button variant="ghost" onClick={onAssessment}>
            <Check /> Can-do reflection
            <ArrowRight />
          </Button>
        </nav>
        <div className="sidebar-bottom">
          <span>
            <Users size={15} /> Together is better
          </span>
          <Button
            size="icon"
            variant="ghost"
            aria-label="Classroom settings"
            title="Classroom settings"
            onClick={onSettings}
          >
            <Settings />
          </Button>
        </div>
      </aside>
      <section
        className={`map-scene ${dashboard ? "dashboard-scene" : ""}`}
        aria-label="Floating academy chapter map"
      >
        <ArtImage art={chapterMap} eager className="academy-map-art" />
        <div className="map-heading">
          <span className="chapter-pill">
            <span /> CHAPTER 01
          </span>
          <h1>My Classes</h1>
          <p>A sky full of possibilities.</p>
        </div>
        <span className="map-world-label">
          <Compass size={15} /> SKY ACADEMY
        </span>
        <div className="island-nodes">
          {lessons.map((lesson) => {
            const unlocked = isUnlocked(lesson.id, state);
            const Icon = islandIcons[lesson.icon as keyof typeof islandIcons] ?? School;
            return (
              <div
                key={lesson.id}
                className={`island-marker marker-${lesson.id} ${unlocked ? "unlocked" : "locked"} ${state.scores[lesson.id] ? "explored" : ""}`}
                style={{ left: `${lesson.x}%`, top: `${lesson.y}%` }}
              >
                <Button
                  variant="sky"
                  className="island-node"
                  aria-label={`${lesson.id}. ${lesson.title}${unlocked ? "" : " — locked"}`}
                  title={unlocked ? lesson.place : `Complete island ${lesson.id - 1} to unlock`}
                  onClick={() => onLesson(lesson.id)}
                >
                  {state.scores[lesson.id] ? (
                    <Check />
                  ) : unlocked ? (
                    <Icon />
                  ) : (
                    <LockKeyhole size={16} />
                  )}
                  <span className="node-number">{lesson.id}</span>
                </Button>
                {!dashboard && (
                  <span className="island-label">
                    {lesson.place}
                    {state.scores[lesson.id] && <Stars count={state.scores[lesson.id] ?? 0} />}
                  </span>
                )}
              </div>
            );
          })}
          {(() => {
            const unlocked = bossUnlocked(state);
            const status = bossMapStatus(unlocked, state.bossComplete, state.bossSession);
            const level = difficulties.find((item) => item.id === state.difficulty)?.level;
            return (
              <div className={`island-marker boss-marker ${unlocked ? "unlocked" : "locked"} boss-${status.toLowerCase().replace(" ", "-")}`}>
                <Button
                  variant="sky"
                  className="island-node"
                  aria-label={`Muddle Observatory — ${status}${state.bossSession?.status === "in-progress" ? `, ${state.bossSession.hp} HP` : ""}, ${level}`}
                  title={unlocked ? `${status} · ${level}` : "Complete Writing Workshop to unlock"}
                  disabled={!unlocked}
                  onClick={onBoss}
                >
                  {status === "Defeated" ? <Check /> : unlocked ? <Telescope /> : <LockKeyhole />}
                </Button>
                {!dashboard && (
                  <span className="island-label">
                    <strong>Muddle Observatory · {status}</strong>
                    <small>{level}{state.bossSession?.status === "in-progress" ? ` · ${status === "Defeated" ? "Replay " : ""}${state.bossSession.hp}/225 HP` : ""}</small>
                  </span>
                )}
              </div>
            );
          })()}
        </div>
        {dashboard ? (
          <div className="chapter-entry">
            <div className="chapter-entry-icon">
              <School size={33} />
            </div>
            <div className="chapter-entry-copy">
              <span className="eyebrow">YOUR NEXT ADVENTURE</span>
              <h2>
                {complete === 8
                  ? "Chapter 1 learning complete!"
                  : state.prologueSeen
                    ? "Welcome back, explorers!"
                    : "Welcome to Sky Academy"}
              </h2>
              <p>
                8 learning islands <span>·</span> 1 team <span>·</span> Endless curiosity
              </p>
            </div>
            <Button variant="adventure" size="lg" onClick={onStart}>
              {state.prologueSeen ? "Continue adventure" : "Begin adventure"}
              <ArrowRight />
            </Button>
          </div>
        ) : (
          <div className="map-note">
            <span className="map-legend">
              <span className="legend-dot" />{" "}
              {complete === 8
                ? "All learning islands explored — celebration saved!"
                : `Island ${Math.min(complete + 1, 8)} is ready to explore`}
            </span>
<Button variant="outline" size="sm" disabled={!state.bossComplete} onClick={onEpilogue}><BookOpen /> Epilogue · {epilogueStatus(state)} <ArrowRight /></Button>
          </div>
        )}
      </section>
    </div>
  );
}
