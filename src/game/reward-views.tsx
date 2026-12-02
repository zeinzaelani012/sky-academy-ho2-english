import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import {
  ArrowLeft,
  Bell,
  Check,
  Compass,
  Feather,
  Lightbulb,
  LockKeyhole,
  PenLine,
  RotateCcw,
  Shield,
  ShieldCheck,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { difficulties } from "./content";
import { activeProfile, updateGame, type AppState } from "./profiles";
import type { GameState } from "./state";
import {
  achievements,
  approveOutstandingWriting,
  freshRewards,
  grantPowerUp,
  hasAchievement,
  openWritingSubmissions,
  powerUps,
  recoveryProgress,
  revokePowerUp,
  unlockAchievement,
  type AchievementId,
  type PowerUpId,
  type RewardState,
} from "./rewards";
import { AcademyModal } from "./shared";

const icons = {
  "star-shield": Shield,
  "hint-lantern": Lightbulb,
  "second-chance-feather": Feather,
  "time-bell": Bell,
  "word-compass": Compass,
  "golden-quill": PenLine,
};
export function PowerIcon({ id, size = 24 }: { id: PowerUpId; size?: number }) {
  const Icon = icons[id];
  return <Icon size={size} aria-hidden="true" />;
}
const dateLabel = (timestamp: number) =>
  new Date(timestamp).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
const newTransactionId = (prefix: string) =>
  `${prefix}:${typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`}`;

export function InventoryView({
  state,
  studentName,
  onBack,
  onMap,
}: {
  state: GameState;
  studentName: string;
  onBack: () => void;
  onMap: () => void;
}) {
  const [earning, setEarning] = useState<PowerUpId | null>(null);
  const level = difficulties.find((item) => item.id === state.difficulty);
  const recent = state.rewards.transactions
    .filter((item) => item.quantity > 0)
    .slice(-8)
    .reverse();
  const selected = powerUps.find((item) => item.id === earning);
  return (
    <section className="reward-view" aria-label="Power-up inventory">
      <div className="view-heading">
        <div>
          <span className="eyebrow">FREE LEARNING SUPPORTS</span>
          <h1>Inventory</h1>
          <p>{studentName} · {level?.name} {level?.level}</p>
        </div>
        <div className="reward-heading-actions">
          <Button variant="outline" onClick={onMap}><Compass /> Chapter map</Button>
          <Button variant="outline" onClick={onBack}><ArrowLeft /> Dashboard</Button>
        </div>
      </div>
      <div className="reward-scroll">
        <div className="inventory-card-grid">
          {powerUps.map((power) => (
            <article className={`inventory-card ${state.rewards.inventory[power.id] === 0 ? "empty" : ""}`} key={power.id}>
              <div className="inventory-card-top">
                <span className="inventory-power-icon"><PowerIcon id={power.id} size={30} /></span>
                <span className="inventory-quantity" aria-label={`${state.rewards.inventory[power.id]} available`}>
                  × {state.rewards.inventory[power.id]}
                </span>
              </div>
              <h2>{power.name}</h2>
              <p>{power.use}</p>
              <span className="inventory-availability">
                {state.rewards.inventory[power.id] > 0 ? <><Check /> Ready in a compatible activity</> : <><LockKeyhole /> None available yet</>}
              </span>
              <Button variant="outline" size="sm" onClick={() => setEarning(power.id)}>
                <Sparkles /> How to earn
              </Button>
            </article>
          ))}
        </div>
        <div className="inventory-lower-grid">
          <section className="recent-rewards" aria-label="Recent rewards">
            <h2>Recent rewards</h2>
            {recent.length ? recent.map((item) => {
              const name = item.itemType === "power-up"
                ? powerUps.find((power) => power.id === item.itemId)?.name
                : achievements.find((achievement) => achievement.id === item.itemId)?.name;
              return (
                <div className="recent-reward-row" key={item.id}>
                  {item.itemType === "achievement" ? <Trophy /> : <PowerIcon id={item.itemId as PowerUpId} />}
                  <div><strong>{name}</strong><span>{item.source}</span><small>{dateLabel(item.timestamp)}</small></div>
                  <em className={item.teacherGranted ? "teacher-granted" : "learner-earned"}>
                    {item.teacherGranted ? "Teacher-granted" : "Learner-earned"}
                  </em>
                </div>
              );
            }) : <p className="empty-note">Your first earned reward will appear here.</p>}
          </section>
          <aside className="recovery-card">
            <Feather size={30} />
            <h2>Second Chance Feather</h2>
            <strong>{recoveryProgress(state.rewards)} of 3 recoveries</strong>
            <progress max={3} value={recoveryProgress(state.rewards)} />
            <p>Correct three different activities after an initial mistake. Repeating the same activity does not add progress.</p>
            <span>{state.rewards.recoveredActivities.length} unique recoveries all time at this difficulty</span>
          </aside>
        </div>
      </div>
      <AcademyModal
        open={earning !== null}
        title={`How to earn ${selected?.name ?? "this power-up"}`}
        description="Power-ups are free learning supports. There are no purchases or random rewards."
        onClose={() => setEarning(null)}
        container={document.querySelector(".game-stage")}
      >
        {selected && <div className="how-earn-content"><PowerIcon id={selected.id} size={42} /><p>{selected.earning}</p><strong>Use: {selected.use}</strong><small>Prepared for Phase 9: {selected.bossEffect}</small></div>}
      </AcademyModal>
    </section>
  );
}

type AchievementFilter = "All" | "Earned" | "In Progress" | "Locked";
export function AchievementGallery({ state, onBack }: { state: GameState; onBack: () => void }) {
  const [filter, setFilter] = useState<AchievementFilter>("All");
  const completed = Object.keys(state.scores).length;
  const openSubmitted = openWritingSubmissions(state.sessions[8]?.drafts);
  const progressFor = (id: AchievementId): [number, number] => {
    const definition = achievements.find((item) => item.id === id);
    if (definition && "stage" in definition) return [hasAchievement(state.rewards, id) ? 1 : 0, 1];
    if (id === "first-steps") return [hasAchievement(state.rewards, id) ? 1 : 0, 1];
    if (id === "perfect-path") return [Math.max(0, ...Object.values(state.rewards.stageOutcomes).map((outcomes) => outcomes.filter((item) => item === "first").length)), 10];
    if (id === "kind-comeback") return [Math.min(3, state.rewards.recoveredActivities.length), 3];
    if (id === "three-skill-scholar") return [[1, 3, 5].filter((stage) => state.scores[stage]).length, 3];
    if (id === "chapter-ready") return [completed, 8];
    return [Math.min(2, openSubmitted) + (state.rewards.checklistViewed ? 1 : 0), 3];
  };
  const rows = achievements.map((achievement) => {
    const record = state.rewards.achievements.find((item) => item.id === achievement.id);
    const [value, total] = progressFor(achievement.id);
    const status = record ? "Earned" : value > 0 ? "In Progress" : "Locked";
    return { ...achievement, record, value, total, status };
  });
  const visible = rows.filter((row) => filter === "All" || row.status === filter);
  return (
    <section className="reward-view" aria-label="Achievement gallery">
      <div className="view-heading">
        <div><span className="eyebrow">EVERY STEP COUNTS</span><h1>Achievements</h1><p>{state.rewards.achievements.length} of 14 earned at this difficulty</p></div>
        <Button variant="outline" onClick={onBack}><ArrowLeft /> Dashboard</Button>
      </div>
      <div className="achievement-filters" role="tablist" aria-label="Achievement filters">
        {(["All", "Earned", "In Progress", "Locked"] as const).map((item) => (
          <Button key={item} role="tab" aria-selected={filter === item} variant={filter === item ? "adventure" : "outline"} size="sm" onClick={() => setFilter(item)}>{item}</Button>
        ))}
      </div>
      <div className="reward-scroll achievement-scroll">
        <div className="achievement-gallery-grid">
          {visible.map((item) => (
            <article className={`gallery-achievement ${item.record ? "earned" : "locked"}`} key={item.id}>
              <span className="gallery-achievement-icon">{item.record ? <Trophy /> : <LockKeyhole />}</span>
              <div><h2>{item.name}</h2><p>{item.description}</p></div>
              <div className="achievement-progress-label"><span>{item.status}</span><strong>{item.value} / {item.total}</strong></div>
              <progress max={item.total} value={item.value} aria-label={`${item.name}: ${item.value} of ${item.total}`} />
              {item.record && <small className={item.record.teacherGranted ? "teacher-granted" : "learner-earned"}>{item.record.teacherGranted ? "Teacher-granted demonstration" : "Learner-earned"} · {dateLabel(item.record.earnedAt)}</small>}
            </article>
          ))}
        </div>
        {!visible.length && <p className="empty-note">No achievements in this filter yet. Keep exploring at your own pace.</p>}
      </div>
    </section>
  );
}

export function AchievementCelebration({ record, onSkip }: { record: { id: AchievementId; teacherGranted: boolean }; onSkip: () => void }) {
  const achievement = achievements.find((item) => item.id === record.id);
  useEffect(() => {
    const timer = window.setTimeout(onSkip, 2800);
    return () => window.clearTimeout(timer);
  }, [record.id, onSkip]);
  if (!achievement) return null;
  return (
    <aside className="achievement-celebration" role="status" aria-live="polite">
      <span><Trophy size={28} /></span>
      <div><small>{record.teacherGranted ? "TEACHER DEMONSTRATION" : "ACHIEVEMENT EARNED"}</small><strong>{achievement.name}</strong><p>{achievement.description}</p></div>
      <Button variant="ghost" size="sm" onClick={onSkip}><X /> Skip</Button>
    </aside>
  );
}

function updateRewards(app: AppState, update: (rewards: RewardState) => RewardState): AppState {
  return updateGame(app, (state) => ({ ...state, rewards: update(state.rewards) }));
}

export function TeacherRewardsPanel({
  app,
  setApp,
  notify,
  preview,
  setPreview,
}: {
  app: AppState;
  setApp: Dispatch<SetStateAction<AppState>>;
  notify: (message: string) => void;
  preview: boolean;
  setPreview: (value: boolean) => void;
}) {
  const student = activeProfile(app);
  const rewards = student.progress[app.settings.difficulty].rewards;
  const [power, setPower] = useState<PowerUpId>("star-shield");
  const [achievement, setAchievement] = useState<AchievementId>("first-steps");
  const [resetScope, setResetScope] = useState<"current" | "all" | null>(null);
  const [resetStep, setResetStep] = useState(0);
  const [resetText, setResetText] = useState("");
  const drafts = student.progress[app.settings.difficulty].sessions[8]?.drafts ?? {};
  const genuineSubmissions = Object.values(drafts).filter((draft) => draft.submittedAt && draft.submittedText.trim().length >= 3).length;
  const now = () => Date.now();
  const grant = () => {
    const timestamp = now();
    setApp((current) => updateRewards(current, (old) => grantPowerUp(old, power, "Teacher Rewards panel", timestamp, true, 1, newTransactionId("grant"))));
    notify(`${powerUps.find((item) => item.id === power)?.name} teacher-granted to ${student.name}.`);
  };
  const revoke = () => {
    const timestamp = now();
    if (rewards.inventory[power] < 1) { notify("There is no unspent power-up to revoke."); return; }
    setApp((current) => updateRewards(current, (old) => revokePowerUp(old, power, timestamp, newTransactionId("revoke"))));
    notify(`One unspent ${powerUps.find((item) => item.id === power)?.name} revoked.`);
  };
  const unlock = () => {
    const timestamp = now();
    setApp((current) => updateRewards(current, (old) => unlockAchievement(old, achievement, current.settings.difficulty, "Teacher demonstration", timestamp, true)));
    notify(hasAchievement(rewards, achievement) ? "That achievement is already unlocked." : "Achievement unlocked as a teacher-granted demonstration.");
  };
  const reset = () => {
    if (resetScope === "current") {
      setApp((current) => updateRewards(current, () => freshRewards()));
      notify("Only the current student and difficulty’s rewards were reset. Learning progress and drafts are unchanged.");
    } else {
      if (resetStep === 0) { setResetStep(1); return; }
      if (resetText !== "RESET REWARDS") return;
      setApp((current) => ({
        ...current,
        profiles: current.profiles.map((profile) => ({
          ...profile,
          progress: {
            easy: { ...profile.progress.easy, rewards: freshRewards() },
            core: { ...profile.progress.core, rewards: freshRewards() },
            challenging: { ...profile.progress.challenging, rewards: freshRewards() },
          },
        })),
      }));
      notify("Rewards reset for every student and difficulty. All learning progress and drafts are unchanged.");
    }
    setResetScope(null); setResetStep(0); setResetText("");
  };
  return (
    <div className="teacher-rewards-panel">
      <div className="teacher-reward-summary"><ShieldCheck /><div><strong>Rewards · {student.name}</strong><span>{difficulties.find((item) => item.id === app.settings.difficulty)?.name} · Teacher actions are always labelled</span></div></div>
      <div className="teacher-reward-controls">
        <section><h3>Power-ups</h3><label htmlFor="teacher-power">Choose a power-up</label><select id="teacher-power" value={power} onChange={(event) => setPower(event.target.value as PowerUpId)}>{powerUps.map((item) => <option key={item.id} value={item.id}>{item.name} · {rewards.inventory[item.id]} available</option>)}</select><div><Button variant="teacher" onClick={grant}>Grant 1</Button><Button variant="outline" onClick={revoke}>Revoke 1 unspent</Button></div></section>
        <section><h3>Achievement demonstration</h3><label htmlFor="teacher-achievement">Choose an achievement</label><select id="teacher-achievement" value={achievement} onChange={(event) => setAchievement(event.target.value as AchievementId)}>{achievements.map((item) => <option key={item.id} value={item.id}>{item.name}{hasAchievement(rewards, item.id) ? " · unlocked" : ""}</option>)}</select><Button variant="teacher" onClick={unlock}>Unlock for demonstration</Button></section>
      </div>
      <section className="teacher-preview-row"><div><strong>Power-up preview mode</strong><span>Test effects during activities without changing learner inventory.</span></div><Button variant={preview ? "teacher" : "outline"} aria-pressed={preview} onClick={() => setPreview(!preview)}>{preview ? "Preview on" : "Preview off"}</Button></section>
      <section className="teacher-writing-approval"><div><strong>Outstanding writing approval</strong><span>{genuineSubmissions} of 2 genuine submissions available. Approval never writes or edits a composition.</span></div><Button variant="outline" disabled={genuineSubmissions < 2} onClick={() => { const timestamp = now(); setApp((current) => updateRewards(current, (old) => approveOutstandingWriting(old, timestamp, genuineSubmissions, 2))); notify("Golden Quill awarded for genuine submitted drafts."); }}>Approve Golden Quill</Button></section>
      <section className="teacher-transaction-log"><h3>Reward transaction log</h3><div>{rewards.transactions.length ? rewards.transactions.slice(-20).reverse().map((item) => <div className="transaction-row" key={item.id}><span>{item.itemType === "achievement" ? <Trophy /> : <PowerIcon id={item.itemId as PowerUpId} size={18} />}</span><div><strong>{item.itemId} · {item.quantity > 0 ? "+" : ""}{item.quantity}</strong><small>{item.source} · {dateLabel(item.timestamp)}</small></div><em>{item.teacherGranted ? "Teacher-granted" : "Learner-earned"}</em></div>) : <p>No reward transactions yet.</p>}</div></section>
      <section className="teacher-reward-resets"><h3>Reward-only resets</h3><p>These never reset answers, scores, writing drafts, profiles, or PIN settings.</p><div><Button variant="outline" onClick={() => { setResetScope("current"); setResetStep(0); }}>Reset current rewards</Button><Button variant="destructive" onClick={() => { setResetScope("all"); setResetStep(0); }}>Reset all students’ rewards</Button></div></section>
      <AcademyModal open={resetScope !== null} title={resetScope === "all" && resetStep ? "Final confirmation: reset every reward?" : "Reset reward data only?"} description={resetScope === "all" ? "All students and difficulties lose inventory, achievements, recovery counters, and transactions. Learning progress and drafts stay intact." : `Reset only ${student.name}’s rewards at this difficulty?`} onClose={() => { setResetScope(null); setResetStep(0); setResetText(""); }} container={document.querySelector(".game-stage")}>
        <div className="reward-reset-confirm">{resetScope === "all" && resetStep === 1 && <label>Type RESET REWARDS<input value={resetText} onChange={(event) => setResetText(event.target.value)} autoFocus /></label>}<p>{resetScope === "all" && resetStep === 0 ? "A second explicit confirmation follows this step." : "This cannot be undone without a backup."}</p><div><Button variant="outline" onClick={() => { setResetScope(null); setResetStep(0); setResetText(""); }}>Keep rewards</Button><Button variant="destructive" disabled={resetScope === "all" && resetStep === 1 && resetText !== "RESET REWARDS"} onClick={reset}><RotateCcw /> {resetScope === "all" && resetStep === 0 ? "Continue" : "Reset rewards only"}</Button></div></div>
      </AcademyModal>
    </div>
  );
}
