import {
  ArrowRight,
  BookOpen,
  Check,
  ClipboardCheck,
  Compass,
  Download,
  Leaf,
  LockKeyhole,
  Plus,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Telescope,
  Trophy,
  Upload,
  Users,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { chapterMap } from "./illustrations";
import { ArtImage } from "./art-image";
import classmates from "@/assets/classmates.jpg";
import type { Difficulty } from "./content";
import { chapterOne, chapterLessons as lessons } from "./chapter-content/manifest";
const { difficulties } = chapterOne;
import { activeProfile, type AppState, type AvatarId } from "./profiles";
import { bossUnlocked, isUnlocked, totalStars, type GameState } from "./state";
import { achievements as achievementCatalog, inventoryTotal, powerUps } from "./rewards";
import { PowerIcon } from "./reward-views";
import { continueDestination, epilogueStatus, latestReflection } from "./chapter";
import { chapterTwoStars, freshChapterTwo, type ChapterId } from "./chapter-two-progress";
import { Stars } from "./shared";
export function ProfileAvatar({ avatar, small = false }: { avatar: AvatarId; small?: boolean }) {
  return (
    <span className={`profile-avatar avatar-${avatar} ${small ? "small-avatar" : ""}`}>
      {avatar === "team" ? <Users /> : <img src={classmates} width={1536} height={1024} alt="" />}
    </span>
  );
}
export type ManagementPanel =
  | "profiles"
  | "pin"
  | "change-pin"
  | "recovery"
  | "reset-difficulty"
  | "reset-student"
  | "reset-all"
  | "import"
  | "rewards"
  | null;
export function TeacherDashboard({
  app,
  state,
  teacherMode,
  onPanel,
  onStart,
  onLesson,
  onBoss,
  onDifficulty,
  onLearning,
  onSettings,
  onAssessment,
  onExport,
  onTeacherAction,
  onInventory,
  onAchievements,
  onEpilogue,
  onPreviewEpilogue,
  onPreviewAssessment,
  onContentAudit,
  onClassOverview,
  onTeacherGuide,
}: {
  app: AppState;
  state: GameState;
  teacherMode: boolean;
  onPanel: (p: ManagementPanel) => void;
  onStart: () => void;
  onLesson: (id: number) => void;
  onBoss: () => void;
  onDifficulty: (d: Difficulty) => void;
  onLearning: (tab?: string) => void;
  onSettings: () => void;
  onAssessment: () => void;
  onExport: () => void;
  onTeacherAction: (action: "stages" | "boss" | "powers" | "exit", chapter?: ChapterId) => void;
  onInventory: () => void;
  onAchievements: () => void;
  onEpilogue: () => void;
  onPreviewEpilogue: () => void;
  onPreviewAssessment: () => void;
  onContentAudit: () => void;
  onClassOverview: () => void;
  onTeacherGuide: () => void;
}) {
  const student = activeProfile(app);
  const ch2 = student.chapters?.ch2[state.difficulty] ?? freshChapterTwo();
  const complete = Object.keys(state.scores).length;
  const reflection = latestReflection(state.chapter);
  const confidence = state.chapter.draft.filter(v => v !== null);
  const destination = continueDestination(state);
  const nextLabel = destination.stageId ? lessons.find(l => l.id === destination.stageId)?.place : ({ prologue: 'Prologue', map: 'Chapter map', bossStory: 'Muddle Observatory', bossBattle: 'Resume observatory', epilogue: 'Epilogue', assessment: 'Can-Do reflection', chapterComplete: 'Chapter Complete' } as Record<string, string>)[destination.view] ?? 'Chapter map';
  return (
    <section className={`teacher-dashboard ${teacherMode ? 'teacher-enabled' : ''}`}>
      <aside className="teacher-left">
        <span className="eyebrow">YOUR CLASSROOM</span>
        <h1>Teacher dashboard</h1>
        <Button
          variant="sky"
          className="active-profile-button"
          onClick={() => onPanel("profiles")}
          title="Select or manage students"
        >
          <ProfileAvatar avatar={student.avatar} />
          <span>
            <strong>{student.name}</strong>
            <small>Active profile · {app.profiles.length} in class</small>
          </span>
          <Users size={16} />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="manage-profiles"
          onClick={() => onPanel("profiles")}
        >
          <Plus size={14} />
          Manage students
        </Button>
        <div className="section-label">
          <span>CHOOSE YOUR CHALLENGE</span>
          <Sparkles size={14} />
        </div>
        <div className="difficulty-options">
          {difficulties.map((d) => (
            <Button
              variant="difficulty"
              key={d.id}
              aria-pressed={state.difficulty === d.id}
              className={`difficulty-option ${state.difficulty === d.id ? "selected" : ""}`}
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
        <Button className="dashboard-continue" variant="adventure" onClick={onStart}>
          Continue Adventure
          <ArrowRight />
        </Button>
        <div className="overall-progress">
          <div className="progress-ring">
            <svg viewBox="0 0 80 80" aria-hidden="true">
              <circle cx="40" cy="40" r="33" className="ring-track" />
              <circle
                cx="40"
                cy="40"
                r="33"
                className="ring-value"
                pathLength="100"
                strokeDasharray={`${(complete / 8) * 100} 100`}
              />
            </svg>
            <strong>
              {complete}
              <small>/ 8</small>
            </strong>
          </div>
          <div>
            <strong>Chapter 1 progress</strong>
            <span>{totalStars(state)} / 24 stars</span>
            <small>
              Next: {nextLabel}
            </small>
            <small>Chapter 2: {Object.keys(ch2.scores).length}/8 stages · {chapterTwoStars(ch2)} / 24 stars</small>
          </div>
        </div>
        <div className="dashboard-left-nav">
          <Button variant="ghost" onClick={() => onLearning()}>
            <BookOpen />
            Learning menu
            <ArrowRight />
          </Button>
          <Button variant="ghost" onClick={onSettings}>
            <Settings />
            Settings
            <ArrowRight />
          </Button>
        </div>
        <div className="teacher-mode-box">
          <Button
            variant={teacherMode ? "teacher" : "outline"}
            onClick={() => (teacherMode ? onTeacherAction("exit") : onPanel("pin"))}
          >
            <ShieldCheck />
            {teacherMode ? "Exit Teacher Mode" : "Teacher Mode"}
          </Button>
          <small>
            {teacherMode ? "Classroom overrides are available" : "Quick PIN · teacher controls"}
          </small>
        </div>
      </aside>
      <div className="dashboard-center">
        <div className="dashboard-map-banner">
          <ArtImage art={chapterMap} eager decorative />
          <div>
            <span className="chapter-pill">CHAPTER 01</span>
            <h2>My Classes</h2>
            <p>Eight islands. One great adventure.</p>
          </div>
          <Button
            variant="sky"
            size="icon"
            aria-label="Open chapter map"
            title="Open chapter map"
            onClick={onStart}
          >
            <Compass />
          </Button>
        </div>
        <div className="stage-grid-heading">
          <strong>Learning islands</strong>
          <span>
            10 activities per island · {difficulties.find((d) => d.id === state.difficulty)?.level}
          </span>
        </div>
        {(state.unlockAll || state.unlockBoss) && (
          <div className="override-notice">
            <ShieldCheck size={13} />
            Teacher unlocks applied · {state.unlockAll ? "all islands" : ""}
            {state.unlockAll && state.unlockBoss ? " + " : ""}
            {state.unlockBoss ? "boss" : ""}
          </div>
        )}
        <div className="dashboard-stage-grid">
          {lessons.map((l) => {
            const unlocked = isUnlocked(l.id, state);
            const stats = state.stages[l.id];
            return (
              <Button
                variant="sky"
                key={l.id}
                className={`dashboard-stage-card ${state.scores[l.id] ? "stage-completed" : ""} ${unlocked ? "" : "stage-locked"}`}
                onClick={() => onLesson(l.id)}
                aria-label={`Stage ${l.id}: ${l.title}${unlocked ? "" : " — locked"}`}
              >
                <span className="stage-card-number">
                  {state.scores[l.id] ? (
                    <Check size={15} />
                  ) : unlocked ? (
                    `0${l.id}`
                  ) : (
                    <LockKeyhole size={15} />
                  )}
                </span>
                <div className="stage-card-copy">
                  <strong>{l.title}</strong>
                  <small>
                    {l.word} · {l.place}
                  </small>
                  <span className="stage-card-bottom">
                    <Stars count={state.scores[l.id] ?? 0} />
                    <span>
                      {stats?.bestTime !== null && stats?.bestTime !== undefined
                        ? `${Math.round(stats.bestTime / 1000)}s`
                        : "—"}{" "}
                      · {stats?.bestScore ?? 0}% · {stats?.attempts ?? 0} tries
                    </span>
                  </span>
                </div>
              </Button>
            );
          })}
        </div>
        <Button variant="sky" className="dashboard-boss" disabled={!bossUnlocked(state)} onClick={onBoss}>
          <span className="dashboard-boss-icon">
            <Telescope size={27} />
          </span>
          <span>
            <strong>Muddle Observatory</strong>
            <small>
              {state.bossComplete
                ? "Timetable restored · Replay battle"
                : state.bossSession
                  ? `In progress · Item ${state.bossSession.current + 1}/18 · ${state.bossSession.hp} HP`
                  : bossUnlocked(state)
                    ? "Available · 18 items · 225 HP"
                    : "Complete Writing Workshop to unlock"}
            </small>
          </span>
          {state.bossComplete ? <Check /> : <LockKeyhole />}
        </Button>
        <Button variant="outline" className="dashboard-epilogue" disabled={!state.bossComplete} onClick={onEpilogue}><BookOpen /> Epilogue · {epilogueStatus(state)}</Button>
        {teacherMode && (
          <div className="teacher-tools">
            <span className="teacher-badge">
              <ShieldCheck size={13} />
              Teacher controls active
            </span>
            <div>
              <Button variant="teacher" size="sm" onClick={onTeacherGuide}><BookOpen size={13} /> Teacher Guide</Button>
              <Button variant="teacher" size="sm" onClick={onClassOverview}><Users size={13} /> Class Overview</Button>
              <Button variant="teacher" size="sm" onClick={onContentAudit}><ClipboardCheck size={13} /> Content Audit</Button>
              <Button variant="teacher" size="sm" onClick={onPreviewEpilogue}>Preview Epilogue</Button>
              <Button variant="teacher" size="sm" onClick={onPreviewAssessment}>Demonstrate Can-Do</Button>
              <Button variant="teacher" size="sm" onClick={() => onTeacherAction("stages", "ch1")}>
                Ch 1 · {state.unlockAll ? "Restore stage locks" : "Unlock all stages"}
              </Button>
              <Button variant="teacher" size="sm" onClick={() => onTeacherAction("boss", "ch1")}>
                Ch 1 · {state.unlockBoss ? "Restore boss lock" : "Unlock boss"}
              </Button>
              <Button variant="teacher" size="sm" onClick={() => onTeacherAction("stages", "ch2")}>
                Ch 2 · {ch2.unlockAll ? "Restore stage locks" : "Unlock all stages"}
              </Button>
              <Button variant="teacher" size="sm" onClick={() => onTeacherAction("boss", "ch2")}>
                Ch 2 · {ch2.unlockBoss ? "Restore boss lock" : "Unlock boss"}
              </Button>
              <Button variant="teacher" size="sm" onClick={() => onPanel("rewards")}>
                Rewards controls
              </Button>
              <Button variant="outline" size="sm" onClick={() => onPanel("reset-student")}>
                Reset student
              </Button>
              <Button variant="outline" size="sm" onClick={() => onPanel("reset-all")}>
                Reset all data
              </Button>
            </div>
          </div>
        )}
      </div>
      <aside className="dashboard-right">
        <div className="dashboard-section-heading">
          <h2>Power-up inventory</h2>
          <Button variant="ghost" size="icon" aria-label="Open inventory" title="Open inventory" onClick={onInventory}>
            <ArrowRight size={15} />
          </Button>
          <span><Zap size={15} />{inventoryTotal(state.rewards)}</span>
        </div>
        <div className="power-inventory">
          {powerUps.map((power) => (
            <div className={`power-item ${state.rewards.inventory[power.id] ? "" : "power-empty"}`} key={power.id} title={`${power.name}: ${state.rewards.inventory[power.id]} available`}>
              <PowerIcon id={power.id} size={19} />
              <span>{power.name}</span>
              <strong>{state.rewards.inventory[power.id]}</strong>
            </div>
          ))}
        </div>
        <small className="inventory-note">Free learning supports · Open Inventory for earning help</small>
        <div className="dashboard-section-heading">
          <h2>Recent achievements</h2>
          <Button variant="ghost" size="icon" aria-label="View achievements" title="View achievements" onClick={onAchievements}>
            <ArrowRight size={15} />
          </Button>
        </div>
        <div className="recent-achievements">
          {state.rewards.achievements.length ? (
            state.rewards.achievements.slice(-2).reverse().map((record) => (
              <div key={record.id}>
                <Trophy size={18} />
                <strong>{achievementCatalog.find((item) => item.id === record.id)?.name}</strong>
                <span className={record.teacherGranted ? "teacher-granted" : "learner-earned"}>{record.teacherGranted ? "Teacher" : "Earned"}</span>
              </div>
            ))
          ) : (
            <div className="dashboard-empty"><Star size={20} /><span>Your first milestone awaits.</span></div>
          )}
        </div>
        <div className="confidence-summary">
          <div className="dashboard-section-heading">
            <h2>Can-Do confidence</h2>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open Can-Do reflection"
              title="Open Can-Do reflection"
              onClick={onAssessment}
            >
              <ArrowRight size={15} />
            </Button>
          </div>
          <p>
            {reflection ? "Reflection submitted" : confidence.length ? "Reflection in progress" : "No reflection yet"}
          </p>
          <span>{confidence.length}/5 choices saved for this difficulty</span>
        </div>
        <div className="dashboard-backups">
          <h2>Classroom backup</h2>
          <div>
            <Button variant="outline" onClick={onExport}>
              <Download size={15} />
              Export JSON
            </Button>
            <Button variant="outline" onClick={() => onPanel("import")}>
              <Upload size={15} />
              Import JSON
            </Button>
          </div>
          <small>All students · all three difficulties</small>
        </div>
      </aside>
    </section>
  );
}
