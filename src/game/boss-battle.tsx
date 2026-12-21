import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  Eye,
  FileText,
  KeyRound,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  SkipForward,
  Sparkles,
  Square,
  Telescope,
  Trophy,
  Volume2,
  X,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Difficulty } from "./content";
import { difficulties } from "./content";
import type { BossTask } from "./boss-tasks";
import { chapterBossTasks } from "./chapter-content/manifest";
import {
  advanceBoss,
  answerBossItem,
  applyBossPower,
  bossMoodFor,
  bossPartCorrect,
  bossPowerUnavailable,
  bossSortCorrect,
  bossStructuredAnswerCorrect,
  currentBossItem,
  newBossSession,
  removedBossOptions,
  revealBossAnswer,
  setBossAttack,
  setBossPaused,
  successfulCounters,
  teacherResolveBoss,
  visibleBossOptions,
  type BossItemProgress,
  type BossSession,
} from "./boss-progress";
import { bossArt, narrativeArt, type BossMood, type Illustration } from "./illustrations";
import { ArtImage } from "./art-image";
import { AcademyModal, StoryPanel } from "./shared";
import { classroomAudio } from "./audio-manager";
import { openListeningScript, type ScriptMeta } from "./listening-script";
import { PronounceButton, useSpeech } from "./speech";
import { powerUps, type PowerUpId, type RewardState } from "./rewards";
import { PowerIcon } from "./reward-views";

/** Chapter-specific names, art, and story copy; the battle rules stay shared. */
export interface BossTheme {
  tasks: Record<Difficulty, BossTask[]>;
  art: Record<BossMood, Illustration>;
  approachArt: Illustration;
  name: string;
  place: string;
  moodFor: (hp: number, currentItemIndex: number) => BossMood;
  briefingTitle: string;
  briefingIntro: string;
  goal: string;
  sealName: string;
  sealBadge: string;
  sealHelp?: string;
  scriptMeta?: ScriptMeta;
  missLine: string;
  rageLine: string | null;
  attackTelegraph: string;
  attackName: string;
  regroupEyebrow: string;
  regroupTitle: string;
  victoryTitle: string;
  victoryBody: string;
  victoryChips: string[];
  victoryChipsLabel: string;
}
export const chapterOneBossTheme: BossTheme = {
  tasks: chapterBossTasks,
  art: bossArt,
  approachArt: narrativeArt.approach,
  name: "Muddle Master",
  place: "Muddle Observatory",
  moodFor: bossMoodFor,
  briefingTitle: "Restore the final timetable.",
  briefingIntro: "The Muddle Master has scattered the academy’s timetable gears. Work together through all eight skill areas and help him put every class back in its proper place.",
  goal: "restore the timetable",
  sealName: "Final Timetable Seal",
  sealBadge: "Final Timetable Seal active through Item 12",
  missLine: "Oh! That gear slipped.",
  rageLine: null,
  attackTelegraph: "Muddle Attack incoming…",
  attackName: "Paper Shuffle!",
  regroupEyebrow: "BATTLE COMPLETE · TIME TO REGROUP",
  regroupTitle: "Good learning, team.",
  victoryTitle: "The Chapter 1 timetable is restored!",
  victoryBody: "Every gear is glowing in the right order. The Muddle Master retreats with a grateful wave, ready to organise his satchel.",
  victoryChips: ["9:00 · English", "12:00 · Friday break", "1:00 · Art"],
  victoryChipsLabel: "Timetable repairing itself",
};

export function BossBriefing({
  difficulty,
  session,
  complete,
  onStart,
  onBack,
  theme = chapterOneBossTheme,
}: {
  difficulty: Difficulty;
  session: BossSession | null;
  complete: boolean;
  onStart: () => void;
  onBack: () => void;
  theme?: BossTheme;
}) {
  const level = difficulties.find((item) => item.id === difficulty);
  const action = session?.status === "in-progress" ? "Resume Battle" : session?.status === "regroup" ? "View Regroup" : session?.status === "victory" ? "View Victory" : complete ? "Replay Battle" : "Start Battle";
  return (
    <StoryPanel
      art={theme.approachArt}
      eyebrow={`CHAPTER BOSS · ${theme.place.toUpperCase()} · ${level?.level}`}
      title={theme.briefingTitle}
      action={action}
      onAction={onStart}
      onBack={onBack}
    >
      <p>{theme.briefingIntro}</p>
      <div className="boss-brief-rules" aria-label="Battle rules">
        <span><strong>225 HP</strong> starting health</span>
        <span><strong>18 items</strong> at {level?.name} {level?.level}</span>
        <span><strong>15 damage</strong> per successful counter</span>
        <span><strong>15 successes</strong> {theme.goal}</span>
      </div>
      <p>One incorrect answer brings a hint and one retry. After a second miss, the answer is explained without damage. The {theme.sealName} keeps HP at 15 or more until Item 12 is complete.{theme.sealHelp ? ` ${theme.sealHelp}` : ""}</p>
      {session && <div className="story-callout"><Telescope size={22} /><span>Saved battle: Item {session.current + 1} of 18 · {session.hp} HP · {successfulCounters(session)} successful counters</span></div>}
    </StoryPanel>
  );
}

function BossListening({
  task,
  item,
  teacherMode,
  speech,
  onReveal,
  difficulty,
  place,
  scriptMeta,
}: {
  task: BossTask;
  item: BossItemProgress;
  teacherMode: boolean;
  speech: ReturnType<typeof useSpeech>;
  onReveal: () => void;
  difficulty: Difficulty;
  place: string;
  scriptMeta: ScriptMeta | undefined;
}) {
  const [scriptOpen, setScriptOpen] = useState(false);
  const [tabBlocked, setTabBlocked] = useState(false);
  if (!task.script) return null;
  return (
    <div className="boss-listening" role="group" aria-label="Listening controls">
      <Button variant="adventure" size="sm" disabled={!speech.available} onClick={() => speech.speak(task.script ?? "", 0.85)}><Play /> Play audio</Button>
      <Button variant="outline" size="sm" disabled={!speech.available} onClick={() => speech.speak(task.script ?? "", 0.58)}><Volume2 /> Slow replay</Button>
      <Button variant="outline" size="sm" disabled={!speech.speaking} onClick={speech.stop}><Square /> Stop</Button>
      {teacherMode && <Button variant="outline" size="sm" aria-expanded={scriptOpen || item.answerRevealed} onClick={() => { setScriptOpen((value) => !value); onReveal(); }}><FileText /> {scriptOpen || item.answerRevealed ? "Hide script" : "Teacher script"}</Button>}
      {teacherMode && <Button variant="outline" size="sm" onClick={() => { if (!openListeningScript(place, Number(task.id.match(/\d+$/)?.[0] ?? 1), task.script ?? "", difficulties.find(level => level.id === difficulty)?.level ?? "Selected classroom difficulty", scriptMeta ? { ...scriptMeta, label: task.id } : undefined)) setTabBlocked(true); }}><FileText /> Open Listening Script</Button>}
      {tabBlocked && <p role="status">The new tab was blocked. Use Teacher script to read the announcement here.</p>}
      <span role="status">{!speech.available ? "Audio unavailable — the teacher can open and read the hidden script." : speech.error || (speech.speaking ? "Playing…" : "Audio starts only when you press a button.")}</span>
      {(scriptOpen || item.answerRevealed) && teacherMode && <blockquote className="boss-script">{task.script}</blockquote>}
    </div>
  );
}

function BossTaskInput({
  task,
  item,
  speech,
  teacherMode,
  disabled,
  onSubmit,
  onRate,
  onReveal,
}: {
  task: BossTask;
  item: BossItemProgress;
  speech: ReturnType<typeof useSpeech>;
  teacherMode: boolean;
  disabled: boolean;
  onSubmit: (values: string[]) => void;
  onRate: (points: 0 | 2 | 3) => void;
  onReveal: () => void;
}) {
  const [textValues, setTextValues] = useState<string[]>(task.answers.map(() => ""));
  const [choice, setChoice] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [arranged, setArranged] = useState<string[]>([]);
  const [sort, setSort] = useState<Record<string, string>>({});
  const options = visibleBossOptions(item);
  if (task.kind === "speaking") {
    return (
      <div className="boss-speaking">
        <p>{task.requirement}</p>
        {(item.answerRevealed || item.attempts > 0) && <div className="boss-model"><strong>Speaking model</strong>{(task.model ?? "").split("\n").map((line) => <p key={line}>{line}</p>)}</div>}
        {teacherMode && !item.answerRevealed && <Button variant="outline" size="sm" onClick={onReveal}><Eye /> Reveal speaking model</Button>}
        <div className="boss-speaking-ratings" role="group" aria-label="Teacher speaking rating">
          <Button variant="adventure" disabled={disabled} onClick={() => onRate(3)}><Check /> Nailed it <small>3 points · counter</small></Button>
          <Button variant="sky" disabled={disabled} onClick={() => onRate(2)}><Check /> Good <small>2 points · counter</small></Button>
          <Button variant="outline" disabled={disabled} onClick={() => onRate(0)}><RotateCcw /> Try Again <small>0 points · no damage</small></Button>
        </div>
        <small>No microphone, recording, or automatic pronunciation assessment.</small>
      </div>
    );
  }
  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    if (disabled) return;
    if (task.kind === "choice" && choice) onSubmit([choice]);
    else if (task.kind === "multi-select" && selected.length) onSubmit(selected);
    else if (task.kind === "arrange" && arranged.length === (task.tokens ?? []).length) onSubmit([arranged.join(" ")]);
    else if (task.kind === "sort" && (task.options ?? []).every((option) => sort[option])) onSubmit((task.options ?? []).map((option) => sort[option] ?? ""));
    else if (task.kind === "text" && textValues.every((value) => value.trim())) onSubmit(textValues);
  };
  return (
    <form className={`boss-input boss-input-${task.kind}`} onSubmit={submit}>
      {task.kind === "choice" && <div className="boss-choice-grid" role="group" aria-label="Answer choices">{options.map((option) => <Button key={option} type="button" variant="sky" aria-pressed={choice === option} disabled={disabled} onClick={() => { setChoice(option); onSubmit([option]); }}>{option}</Button>)}</div>}
      {task.kind === "text" && <div className="boss-text-fields">{task.answers.map((_, index) => <label key={task.fields?.[index] ?? index}>{task.fields?.[index] ?? `Answer part ${index + 1}`}<input value={textValues[index] ?? ""} disabled={disabled} autoComplete="off" onChange={(event) => setTextValues((values) => values.map((value, part) => part === index ? event.target.value : value))} /></label>)}</div>}
      {task.kind === "arrange" && <>
        <div className="boss-arranged" aria-label="Your sentence">{arranged.length ? arranged.map((word, index) => <button type="button" key={`${word}-${index}`} disabled={disabled} onClick={() => setArranged((words) => words.filter((_, part) => part !== index))}>{word}<X size={13} /></button>) : <span>Choose the word tiles in order.</span>}</div>
        <div className="boss-word-tiles" role="group" aria-label="Available word tiles">{options.map((word, index) => <Button type="button" variant="sky" key={`${word}-${index}`} disabled={disabled || arranged.filter((itemWord) => itemWord === word).length >= (task.tokens ?? []).filter((token) => token === word).length} onClick={() => setArranged((words) => [...words, word])}>{word}</Button>)}</div>
      </>}
      {task.kind === "multi-select" && <div className="boss-choice-grid" role="group" aria-label="Select every correct answer">{options.map((option) => <Button type="button" key={option} variant="sky" aria-pressed={selected.includes(option)} disabled={disabled} onClick={() => setSelected((values) => values.includes(option) ? values.filter((value) => value !== option) : [...values, option])}>{selected.includes(option) && <Check />}{option}</Button>)}</div>}
      {task.kind === "sort" && <div className="boss-sort-grid">{options.map((option) => <div key={option}><strong>{option}</strong><span role="group" aria-label={`Final sound for ${option}`}>{(task.groups ?? []).map((group) => <Button type="button" size="sm" key={group} variant={sort[option] === group ? "adventure" : "outline"} aria-pressed={sort[option] === group} disabled={disabled} onClick={() => setSort((values) => ({ ...values, [option]: group }))}>{group}</Button>)}</span></div>)}</div>}
      {task.kind !== "choice" && <Button type="submit" variant="adventure" disabled={disabled || (task.kind === "text" ? !textValues.every((value) => value.trim()) : task.kind === "arrange" ? arranged.length !== (task.tokens ?? []).length : task.kind === "multi-select" ? !selected.length : !(task.options ?? []).every((option) => sort[option]))}><Check /> Check answer</Button>}
    </form>
  );
}

export function BossBattle({
  difficulty,
  session,
  rewards,
  teacherMode,
  rewardPreview,
  voiceURI,
  speechVolume,
  musicVolume,
  container,
  onUpdate,
  onPower,
  onRetry,
  onExit,
  onRequestTeacher,
  onEpilogue,
  theme = chapterOneBossTheme,
}: {
  difficulty: Difficulty;
  session: BossSession;
  rewards: RewardState;
  teacherMode: boolean;
  rewardPreview: boolean;
  voiceURI: string;
  speechVolume: number;
  musicVolume: number;
  container: HTMLElement | null;
  onUpdate: (update: BossSession | ((session: BossSession) => BossSession)) => void;
  onPower: (id: PowerUpId) => void;
  onRetry: () => void;
  onExit: () => void;
  onRequestTeacher: () => void;
  onEpilogue: () => void;
  theme?: BossTheme;
}) {
  const bossTasks = theme.tasks;
  const bossArt = theme.art;
  const task = bossTasks[difficulty][session.current] ?? bossTasks[difficulty][0]!;
  const item = currentBossItem(session);
  const speech = useSpeech(voiceURI, speechVolume);
  const [teacherOpen, setTeacherOpen] = useState(teacherMode);
  const [powerOpen, setPowerOpen] = useState(false);
  const [pendingPower, setPendingPower] = useState<PowerUpId | null>(null);
  const [powerMessage, setPowerMessage] = useState("");
  const [resetOpen, setResetOpen] = useState(false);
  const level = difficulties.find((entry) => entry.id === difficulty);
  const mood = theme.moodFor(session.hp, session.current);
  const counters = successfulCounters(session);
  const attacking = mood === "rage" && (session.attack === "telegraph" || session.attack === "attack");
  const locked = session.paused || attacking || item.resolved || item.exhausted;
  const removed = removedBossOptions(item);
  const answerText = task.kind === "sort" ? task.explanation : task.kind === "speaking" ? (task.model ?? task.answers.join(" ")) : task.answers.join(" · ");

  useEffect(() => {
    speech.stop();
    setPowerMessage("");
    setPendingPower(null);
    // Task transitions and attempts always cancel previous speech.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.battleId, session.current, item.attempts, session.paused, session.status]);
  useEffect(() => {
    if (session.attack === "telegraph") {
      const timer = window.setTimeout(() => onUpdate((old) => setBossAttack(old, "attack")), 800);
      return () => window.clearTimeout(timer);
    }
    if (session.attack === "attack") {
      const timer = window.setTimeout(() => onUpdate((old) => setBossAttack(old, "done")), 850);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [session.attack, session.battleId, onUpdate]);

  const updateWithSound = (next: BossSession) => {
    if (next !== session && next.hp === session.hp && next.items[session.current]?.attempts !== item.attempts) classroomAudio.effect("incorrect");
    onUpdate(next);
  };
  const submit = (values: string[]) => {
    const correct = task.kind === "sort"
      ? bossSortCorrect(task, Object.fromEntries((task.options ?? []).map((option, index) => [option, values[index] ?? ""])))
      : bossStructuredAnswerCorrect(task, values);
    const next = answerBossItem(session, correct, rewards.inventory["star-shield"] > 0 || rewardPreview);
    updateWithSound(next);
  };
  const rate = (points: 0 | 2 | 3) => updateWithSound(answerBossItem(session, points >= 2, rewards.inventory["star-shield"] > 0 || rewardPreview, points));
  const usePower = () => {
    if (!pendingPower) return;
    const reason = bossPowerUnavailable(session, task, pendingPower, rewards, rewardPreview && teacherMode);
    if (reason) { setPowerMessage(reason); return; }
    onPower(pendingPower);
    const name = powerUps.find((power) => power.id === pendingPower)?.name;
    setPowerMessage(pendingPower === "star-shield" ? "Star Shield is ready. It will be spent only if the first answer is wrong." : `${name} applied${rewardPreview && teacherMode ? " as a teacher preview; inventory unchanged" : " and saved"}.`);
    setPendingPower(null);
    setPowerOpen(false);
  };
  const teacherSuccess = () => updateWithSound(teacherResolveBoss(session, true));

  if (session.status === "regroup") return (
    <section className="boss-end boss-regroup">
      <div className="boss-end-art"><ArtImage art={bossArt[mood]} eager /><span>We can regroup and try a new route.</span></div>
      <div className="boss-end-copy"><span className="eyebrow">{theme.regroupEyebrow}</span><Trophy size={48} /><h1>{theme.regroupTitle}</h1><p>You finished all 18 items with {counters} successful counters. You need <strong>15 successful counters</strong> to {theme.goal}.</p><p>Your eight stage completions, writing drafts, achievements, and inventory are safe. Try the battle again whenever your class is ready.</p><div className="boss-result-stats"><span><strong>{counters} / 15</strong> successful counters</span><span><strong>{session.hp} HP</strong> remaining</span></div><div className="result-actions"><Button variant="outline" onClick={onExit}><ArrowLeft /> Return to Map</Button><Button variant="adventure" onClick={onRetry}><RotateCcw /> Retry Battle</Button></div></div>
    </section>
  );
  if (session.status === "victory") return (
    <section className="boss-end boss-victory">
      <div className="boss-end-art"><ArtImage art={bossArt.low} eager className="boss-retreat" /><div className="repair-timetable" aria-label={theme.victoryChipsLabel}>{theme.victoryChips.map((chip) => <span key={chip}>{chip}</span>)}</div></div>
      <div className="boss-end-copy"><span className="eyebrow">{theme.place.toUpperCase()} · VICTORY</span><Trophy size={52} /><h1>{theme.victoryTitle}</h1><p>{theme.victoryBody}</p><div className="boss-result-stats"><span><strong>0 HP</strong> {theme.name} defeated</span><span><strong>{counters}</strong> successful counters</span><span><strong>{level?.level}</strong> completed</span></div><p className="boss-saved-note"><Check /> Victory is saved for this student and difficulty.</p><div className="result-actions"><Button variant="outline" onClick={onExit}><ArrowLeft /> Return to Map</Button><Button variant="outline" onClick={onRetry}><RotateCcw /> Replay Battle</Button><Button variant="adventure" onClick={onEpilogue}>Continue to Epilogue <ArrowRight /></Button></div></div>
    </section>
  );

  return (
    <section className={`boss-battle boss-mood-${mood} ${attacking ? "boss-attacking" : ""}`} aria-label={`${theme.name} boss battle`}>
      <div className="boss-toolbar">
        <Button variant="outline" size="sm" onClick={onExit}><ArrowLeft /> Map</Button>
        <span className="eyebrow">ITEM {session.current + 1} / 18 · {task.skill.toUpperCase()}</span>
        <span className="activity-level">{level?.name} {level?.level}</span>
        <span className="boss-counter-count"><Zap /> {counters} / 15 counters</span>
        <Button variant="sky" size="sm" onClick={() => { setPendingPower(null); setPowerOpen(true); }} disabled={session.paused}><Zap /> Power-ups{rewardPreview && teacherMode ? " · Preview" : ""}</Button>
        <Button variant={teacherMode ? "teacher" : "outline"} size="sm" onClick={() => { if (!teacherMode) onRequestTeacher(); else setTeacherOpen((value) => !value); }}><ShieldCheck /> Teacher Mode</Button>
      </div>
      <div className="boss-item-pips" aria-label={`Item ${session.current + 1} of 18`}>{bossTasks[difficulty].map((entry, index) => <span key={entry.id} className={`${index === session.current ? "current" : ""} ${session.items[index]?.success ? "success" : session.items[index]?.resolved ? "missed" : ""}`} />)}</div>
      {teacherMode && teacherOpen && <div className="boss-teacher-controls" aria-label="Teacher battle controls"><strong><KeyRound /> Teacher controls</strong><Button size="sm" variant="outline" disabled={item.resolved} onClick={() => onUpdate(revealBossAnswer(session))}><Eye /> Reveal answer</Button><Button size="sm" variant="outline" disabled={item.resolved} onClick={teacherSuccess}><Check /> Mark successful · 15 damage</Button><Button size="sm" variant="outline" disabled={item.resolved} onClick={() => onUpdate(teacherResolveBoss(session, false))}><SkipForward /> Skip without damage</Button><Button size="sm" variant="outline" onClick={() => onUpdate(setBossPaused(session, true))}><Pause /> Pause</Button><Button size="sm" variant="outline" onClick={() => setResetOpen(true)}><RotateCcw /> Reset battle</Button><span>Teacher-assisted items are recorded and excluded from independent recovery credit.</span></div>}
      <div className="boss-play-grid">
        <div className="boss-question-panel">
          <div className="boss-task-heading"><span>{task.kind === "speaking" ? "Teacher-rated speaking" : task.script ? "Listen, then answer" : task.kind === "arrange" ? "Build the sentence" : task.kind === "multi-select" ? "Select every correct answer" : task.kind === "sort" ? "Sort every word" : "Your counter"}</span>{session.current < 11 && <small title={theme.sealHelp ?? theme.sealBadge}><KeyRound /> {theme.sealBadge}</small>}</div>
          {task.display && <article className="boss-display"><h2>{task.display.title}</h2>{task.display.lines.map((line) => <p key={line}>{line}</p>)}</article>}
          <h1>{task.prompt}</h1>{!task.script && <div className="boss-prompt-audio"><PronounceButton text={task.prompt} label="boss prompt" speech={speech} />{speech.speaking && <span role="status">Playing…</span>}</div>}
          {task.script && <BossListening difficulty={difficulty} place={theme.place} scriptMeta={theme.scriptMeta} task={task} item={item} teacherMode={teacherMode} speech={speech} onReveal={() => onUpdate(revealBossAnswer(session))} />}
          {item.powerUps.includes("golden-quill") && <div className="boss-quill-support"><Sparkles /><span><strong>Golden Quill organisation support</strong>Plan the subject first, then the verb and details. Check each required part before submitting. No words are written for you.</span></div>}
          {item.answerRevealed && <div className="boss-answer-key"><Eye /><span><strong>Teacher answer key</strong>{answerText}</span></div>}
          <BossTaskInput key={`${session.battleId}-${session.current}-${item.attempts}-${item.powerUps.includes("second-chance-feather")}`} task={task} item={item} speech={speech} teacherMode={teacherMode} disabled={locked} onSubmit={submit} onRate={rate} onReveal={() => onUpdate(revealBossAnswer(session))} />
          {powerMessage && <div className="boss-power-message" role="status"><Zap />{powerMessage}</div>}
          <div className={`boss-feedback ${item.resolved && item.success ? "success" : item.exhausted || item.attempts > 0 ? "wrong" : ""}`} aria-live="polite">
            {!item.attempts && !item.resolved && <><Lightbulb /><p>{item.powerUps.includes("hint-lantern") ? task.hint : item.shieldArmed ? "Star Shield is ready. Choose your answer carefully." : "Work together. You have one retry if your first answer is not correct."}</p></>}
            {item.attempts === 1 && !item.resolved && !item.exhausted && <><Lightbulb /><p><strong>{theme.name}: “{theme.missLine}”</strong> {item.powerUps.includes("star-shield") ? "Star Shield softened the attack. " : ""}{task.hint} Try once more.</p></>}
            {item.exhausted && !item.resolved && <><Eye /><p><strong>Answer: {answerText}.</strong> {task.explanation} Advance without damage, or use a Second Chance Feather if available.</p></>}
            {item.resolved && item.success && <><Check /><p><strong>Successful counter! Exactly 15 damage.</strong> {item.teacherAssisted ? "Teacher-assisted item recorded. " : ""}{task.explanation}</p></>}
            {item.resolved && !item.success && <><Eye /><p><strong>No damage on this item.</strong> {item.teacherAssisted ? "Teacher skip recorded. " : ""}{task.explanation}</p></>}
          </div>
          <div className="boss-question-actions"><span>{removed.length ? `Word Compass removed: ${removed.join(", ")}` : item.powerUps.length ? `Supports used: ${item.powerUps.map((id) => powerUps.find((power) => power.id === id)?.name).join(" · ")}` : "No fast reactions required."}</span>{(item.resolved || item.exhausted) && <Button variant="adventure" onClick={() => onUpdate(advanceBoss(session, theme.moodFor))}>{session.current === 17 ? "See battle result" : item.exhausted ? "Advance without damage" : "Next item"}<ArrowRight /></Button>}</div>
        </div>
        <aside className="boss-status-panel">
          <div className="boss-portrait"><ArtImage art={bossArt[mood]} eager /><span className={`boss-mood-label mood-${mood}`}>{mood === "full" ? "Full health" : mood === "rage" ? "Rage · comically flustered" : "Low health · hopeful"}</span>{mood === "rage" && theme.rageLine && !attacking && <p className="boss-rage-line" role="status">“{theme.rageLine}”</p>}{theme.sealHelp && session.hp <= 15 && session.current < 11 && <p className="boss-seal-hold" role="status"><KeyRound /> {theme.sealHelp}</p>}{attacking && <div className={`boss-attack ${session.attack}`} role="status"><strong>{session.attack === "telegraph" ? theme.attackTelegraph : theme.attackName}</strong><span>{session.attack === "telegraph" ? "Watch the warning. Answer positions will stay fixed." : "A visual story event only — no progress is lost."}</span></div>}</div>
          <div className="boss-hp-card"><div><strong>{theme.name}</strong><span>{session.hp} / 225 HP</span></div><progress max={225} value={session.hp} aria-label={`${theme.name} health: ${session.hp} of 225`} /><div className="boss-hp-scale"><span>225</span><span>Seal 15</span><span>0</span></div></div>
          <div className="boss-battle-notes"><span><Check /> Correct on either attempt: 15 damage</span><span><Lightbulb /> First miss: useful hint + one retry</span><span><ShieldCheck /> Attacks never hurt student progress</span></div>
        </aside>
      </div>
      <AcademyModal title="Power-ups for this item" description="Choose a compatible learning support. Nothing is spent before you confirm its effect." open={powerOpen} onClose={() => { setPowerOpen(false); setPendingPower(null); }} container={container}>
        <div className="power-panel-list boss-power-list">{powerUps.map((power) => { const reason = bossPowerUnavailable(session, task, power.id, rewards, rewardPreview && teacherMode); return <article key={power.id} className={!reason ? "available" : ""}><PowerIcon id={power.id} /><div><strong>{power.name} <span>× {rewards.inventory[power.id]}</span></strong><p>{reason || power.bossEffect}</p></div><Button size="sm" variant={pendingPower === power.id ? "adventure" : "outline"} disabled={Boolean(reason)} onClick={() => setPendingPower(power.id)}>{pendingPower === power.id ? "Selected" : "Choose"}</Button></article>; })}</div>
        {pendingPower && <div className="power-confirm"><PowerIcon id={pendingPower} size={34} /><strong>Apply {powerUps.find((power) => power.id === pendingPower)?.name}?</strong><p>{powerUps.find((power) => power.id === pendingPower)?.bossEffect}</p><small>{pendingPower === "star-shield" ? "It is consumed only if it prevents a wrong first attempt." : rewardPreview && teacherMode ? "Teacher preview: no inventory is consumed." : "One inventory item will be consumed when the effect is applied."}</small><div><Button variant="outline" onClick={() => setPendingPower(null)}>Cancel</Button><Button variant="adventure" onClick={usePower}>Apply power-up</Button></div></div>}
      </AcademyModal>
      <AcademyModal title={session.reviewing ? "Time Bell review" : "Battle paused"} description="There is no countdown. Your exact item, HP, attempts, and power-ups are saved." open={session.paused} onClose={() => onUpdate(setBossPaused(session, false))} container={container}>
        <div className="time-review"><Bell size={34} /><h3>{task.prompt}</h3>{task.display?.lines.map((line) => <p key={line}>{line}</p>)}<p>Review the instructions and talk together. The answer key is not shown here.</p><Button variant="adventure" onClick={() => onUpdate(setBossPaused(session, false))}><Play /> Resume battle</Button><Button variant="outline" onClick={onExit}><ArrowLeft /> Save and return to map</Button></div>
      </AcademyModal>
      <AcademyModal title="Reset the current battle?" description="This resets boss HP and item progress only. Stage completions, drafts, achievements, and inventory stay safe." open={resetOpen} onClose={() => setResetOpen(false)} container={container}>
        <div className="confirmation-actions"><Button variant="outline" onClick={() => setResetOpen(false)}>Keep saved battle</Button><Button variant="destructive" onClick={() => { setResetOpen(false); onRetry(); }}><RotateCcw /> Reset battle</Button></div>
      </AcademyModal>
    </section>
  );
}

export function createBossBattle(
  difficulty: Difficulty,
  battleId: string,
  startedAt: number,
  tasks: Record<Difficulty, BossTask[]> = chapterBossTasks,
): BossSession {
  return newBossSession(difficulty, tasks[difficulty], battleId, startedAt);
}
