import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Flag,
  LockKeyhole,
  School,
  Star,
  Trophy,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { canDoStatements, difficulties, lessons } from "./content";
import { bossUnlocked, isUnlocked, totalStars, type GameState } from "./state";
import { Stars, StatusMark } from "./shared";
import { ProfileAvatar } from "./dashboard";
import type { AvatarId } from "./profiles";
const tabs = ["Vocabulary", "Language Guide", "Achievements", "Students", "Chapter Progress"];
export function LearningMenu({
  state,
  studentName,
  studentAvatar,
  onManage,
  tab,
  setTab,
  onBack,
  onLesson,
  onBoss,
  onAssessment,
  onPrologue,
  onEpilogue,
}: {
  state: GameState;
  studentName: string;
  studentAvatar: AvatarId;
  onManage: () => void;
  tab: string;
  setTab: (tab: string) => void;
  onBack: () => void;
  onLesson: (id: number) => void;
  onBoss: () => void;
  onAssessment: () => void;
  onPrologue: () => void;
  onEpilogue: () => void;
}) {
  const complete = Object.keys(state.scores).length;
  const achievements = [
    {
      name: "First Steps",
      detail: "Explore your first learning island",
      earned: complete > 0,
      icon: Compass,
    },
    {
      name: "Star Collector",
      detail: "Collect 12 chapter stars",
      earned: totalStars(state) >= 12,
      icon: Star,
    },
    {
      name: "Island Explorer",
      detail: "Explore all 8 learning islands",
      earned: complete === 8,
      icon: Flag,
    },
    {
      name: "Academy Champion",
      detail: "Complete the Clockwork Observatory",
      earned: state.bossComplete,
      icon: Trophy,
    },
  ];
  return (
    <section className="learning-view">
      <div className="view-heading">
        <div>
          <span className="eyebrow">A LITTLE CURIOSITY GOES A LONG WAY</span>
          <h1>Learning menu</h1>
        </div>
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft /> Back to dashboard
        </Button>
      </div>
      <div className="learning-tabs" role="tablist" aria-label="Learning menu">
        {tabs.map((t) => (
          <Button
            key={t}
            role="tab"
            aria-selected={tab === t}
            variant="ghost"
            className={tab === t ? "active" : ""}
            onClick={() => setTab(t)}
          >
            {t}
          </Button>
        ))}
      </div>
      <div className="learning-panel" role="tabpanel" aria-label={tab}>
        {tab === "Vocabulary" && (
          <>
            <div className="panel-heading">
              <h2>Words for your adventure</h2>
              <span className="sample-label">Temporary lesson vocabulary</span>
            </div>
            <div className="vocabulary-grid">
              {lessons.map((l) => (
                <article key={l.id} className="vocabulary-card">
                  <span className="word-number">0{l.id}</span>
                  <div>
                    <h3>{l.word}</h3>
                    <p>{l.meaning}</p>
                    <span className="word-source">{l.place}</span>
                  </div>
                  <BookOpen />
                </article>
              ))}
            </div>
          </>
        )}
        {tab === "Language Guide" && (
          <>
            <div className="panel-heading">
              <h2>Let’s talk about our classes</h2>
              <span className="chapter-pill">
                {difficulties.find((d) => d.id === state.difficulty)?.level} · Sample guide
              </span>
            </div>
            <div className="guide-grid">
              {[
                {
                  title: "Meet a classmate",
                  example: "“Hello! My name is Amina.”",
                  note: "My name + is + your name.",
                },
                {
                  title: "Share a preference",
                  example:
                    state.difficulty === "challenging"
                      ? "“I enjoy science because I like discovering new things.”"
                      : "“My favorite subject is English.”",
                  note: "Use “because” to give a reason.",
                },
                {
                  title: "Ask politely",
                  example: "“Could I borrow your pencil, please?”",
                  note: "“Please” and “thank you” show kindness.",
                },
                {
                  title: "Talk about time",
                  example: "“English starts at nine o’clock.”",
                  note: "Use “at” with a time.",
                },
              ].map((g) => (
                <article className="guide-card" key={g.title}>
                  <h3>{g.title}</h3>
                  <blockquote>{g.example}</blockquote>
                  <p>{g.note}</p>
                </article>
              ))}
            </div>
          </>
        )}
        {tab === "Achievements" && (
          <>
            <div className="panel-heading">
              <h2>Small steps. Wonderful milestones.</h2>
              <span>{achievements.filter((a) => a.earned).length} / 4 earned</span>
            </div>
            <div className="achievement-grid">
              {achievements.map((a) => (
                <article className={`achievement-card ${a.earned ? "earned" : ""}`} key={a.name}>
                  <div className="achievement-icon">
                    <a.icon size={40} />
                  </div>
                  <h3>{a.name}</h3>
                  <p>{a.detail}</p>
                  <span className="achievement-status">
                    {a.earned ? (
                      <>
                        <Check size={14} /> Earned
                      </>
                    ) : (
                      <>
                        <LockKeyhole size={14} /> Not yet earned
                      </>
                    )}
                  </span>
                </article>
              ))}
            </div>
            {complete === 0 && (
              <p className="empty-note">Your first milestone is waiting on Welcome Island.</p>
            )}
          </>
        )}
        {tab === "Students" && (
          <>
            <div className="panel-heading">
              <h2>Our active student</h2>
              <Button variant="outline" onClick={onManage}>
                <Users />
                Manage profiles
              </Button>
            </div>
            <article className="student-profile">
              <ProfileAvatar avatar={studentAvatar} />
              <div>
                <h3>{studentName}</h3>
                <p>
                  Chapter 1 · {difficulties.find((d) => d.id === state.difficulty)?.name}{" "}
                  {difficulties.find((d) => d.id === state.difficulty)?.level}
                </p>
                <div className="profile-stats">
                  <span>
                    <Star size={17} />
                    {totalStars(state)} stars
                  </span>
                  <span>
                    <Compass size={17} />
                    {complete} islands explored
                  </span>
                </div>
              </div>
              <span className="active-team-label">
                <Check size={16} /> Active student
              </span>
            </article>
          </>
        )}
        {tab === "Chapter Progress" && (
          <>
            <div className="panel-heading">
              <h2>My Classes — Chapter 1</h2>
              <div className="progress-actions">
                <Button variant="outline" size="sm" onClick={onPrologue}>
                  Prologue
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!state.bossComplete}
                  onClick={onEpilogue}
                >
                  Epilogue
                </Button>
                <Button variant="adventure" size="sm" onClick={onAssessment}>
                  Can-do reflection
                  <ArrowRight />
                </Button>
              </div>
            </div>
            <div className="progress-list">
              {lessons.map((l) => (
                <div className="progress-row" key={l.id}>
                  <StatusMark complete={Boolean(state.scores[l.id])} />
                  <span className="progress-row-number">0{l.id}</span>
                  <strong>{l.title}</strong>
                  <span>{l.place}</span>
                  <Stars count={state.scores[l.id] ?? 0} />
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!isUnlocked(l.id, state)}
                    onClick={() => onLesson(l.id)}
                  >
                    {state.scores[l.id]
                      ? "Revisit"
                      : isUnlocked(l.id, state)
                        ? "Explore"
                        : "Locked"}
                    <ArrowRight />
                  </Button>
                </div>
              ))}
              <div className="progress-row">
                <Trophy size={20} />
                <strong>Clockwork Observatory</strong>
                <span>Chapter boss</span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!bossUnlocked(state)}
                  onClick={onBoss}
                >
                  {state.bossComplete ? "Revisit" : bossUnlocked(state) ? "Explore" : "Locked"}
                  <ArrowRight />
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
      <div className="learning-footer">
        <span>
          <School size={16} /> Sky Academy · My Classes
        </span>
        <span className="coming-later" aria-disabled="true">
          Chapter 2 — coming later <LockKeyhole size={13} />
        </span>
      </div>
    </section>
  );
}
export function Assessment({
  state,
  onChoose,
  onFinish,
  onBack,
}: {
  state: GameState;
  onChoose: (id: number, value: string) => void;
  onFinish: () => void;
  onBack: () => void;
}) {
  return (
    <section className="assessment-view">
      <div className="view-heading">
        <div>
          <span className="eyebrow">LOOK HOW FAR WE’VE COME</span>
          <h1>What can we do?</h1>
          <p>A moment to reflect together. There are no wrong answers.</p>
        </div>
        <div className="assessment-emblem">
          <Flag size={42} />
        </div>
      </div>
      <div className="assessment-statements">
        {canDoStatements.map((text, i) => (
          <div className="assessment-row" key={text}>
            <span className="assessment-number">0{i + 1}</span>
            <h3>{text}</h3>
            <div className="assessment-choices">
              {["Not yet", "With help", "Confident"].map((value) => (
                <Button
                  key={value}
                  variant={state.assessment[i] === value ? "adventure" : "outline"}
                  aria-pressed={state.assessment[i] === value}
                  onClick={() => onChoose(i, value)}
                >
                  {state.assessment[i] === value && <Check size={16} />}
                  {value}
                </Button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="assessment-bottom">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft /> Back to dashboard
        </Button>
        <span>{Object.keys(state.assessment).length} of 4 reflected on</span>
        <Button
          variant="adventure"
          disabled={Object.keys(state.assessment).length < 4}
          onClick={onFinish}
        >
          Save reflection
          <Check />
        </Button>
      </div>
    </section>
  );
}
