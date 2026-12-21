import { useEffect, useRef, useState, type DragEvent, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Backpack,
  Check,
  Clock,
  Compass,
  Eye,
  KeyRound,
  Lightbulb,
  LogOut,
  Pause,
  Play,
  RotateCcw,
  Star,
  Target,
  Zap,
  Volume2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Difficulty } from "./content";
import { AcademyModal, Stars, StoryPanel } from "./shared";
import { ArtImage } from "./art-image";
import type { Illustration } from "./illustrations";
import { chapterOne } from "./chapter-content/manifest";
const { vocabulary } = chapterOne;
import { TimetablePlay } from "./timetable-trails";
import { SoundSonar } from "./sound-sonar";
import { RolePlaySpotlight } from "./role-play-spotlight";
import { classroomAudio } from "./audio-manager";
import { PronounceButton, useSpeech } from "./speech";
import { speakingPercent } from "./speaking-score";
import { PhonicsCliffs } from "./phonics-cliffs";
import { WritingWorkshop } from "./writing-workshop";
import {
  isCorrectAnswer,
  isCorrectEvidence,
  shuffled,
  stageActivityId,
  taskOptions,
  type StageDefinition,
  type StageTask,
} from "./stages";
import {
  scorePoints,
  starsForPercent,
  type StageSession,
  type TaskOutcome,
  type WritingDraft,
  type TrailCheckpoint,
} from "./state";
import { powerUps as powerUpCatalog, type PowerUpId, type RewardState } from "./rewards";
import { PowerIcon } from "./reward-views";

type Phase = "opening" | "play" | "closing" | "results";
type Status = "idle" | "wrong" | "correct" | "revealed";
type Confirm = "exit" | "restart" | "key" | null;

export function formatTime(ms: number): string {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
const pictureCards = (stage: StageDefinition) =>
  stage.pictures ?? vocabulary.map((v) => ({ id: v.id, word: v.word, image: v.image, alt: v.alt }));
const label = (stage: StageDefinition, value: string) =>
  stage.mechanic === "picture-pack"
    ? (pictureCards(stage).find((v) => v.id === value)?.word ?? value)
    : value;

export function StageEngine({
  stage,
  title,
  place,
  art,
  difficulty,
  levelLabel,
  studentName,
  teacherMode,
  rewards,
  rewardPreview,
  firstCompletion,
  bestScore,
  voiceURI,
  speechVolume,
  session,
  container,
  onStartAttempt,
  onComplete,
  onSession,
  onSaveDraft,
  onSpendPower,
  onRecovery,
  onDirty,
  onExit,
  onNext,
  nextLabel,
  onRequestTeacher,
  renderAside,
}: {
  stage: StageDefinition;
  title: string;
  place: string;
  art: Illustration;
  difficulty: Difficulty;
  levelLabel: string;
  studentName: string;
  teacherMode: boolean;
  rewards: RewardState;
  rewardPreview: boolean;
  firstCompletion: boolean;
  bestScore: number;
  voiceURI: string;
  speechVolume: number;
  session?: StageSession | undefined;
  container: HTMLElement | null;
  onStartAttempt: () => void;
  onComplete: (points: number, total: number, elapsed: number, outcomes: TaskOutcome[]) => void;
  onSession: (session: StageSession) => void;
  onSaveDraft: (activityId: string, draft: WritingDraft) => void;
  onSpendPower: (id: PowerUpId, source: string) => void;
  onRecovery: (activityId: string) => void;
  onDirty: (dirty: boolean) => void;
  onExit: () => void;
  onNext: () => void;
  nextLabel: string;
  onRequestTeacher?: () => void;
  renderAside?: (task: StageTask) => ReactNode;
}) {
  const tasks = stage.tasks[difficulty];
  const par = stage.par[difficulty] * 1000;
  const [phase, setPhase] = useState<Phase>("opening");
  const [index, setIndex] = useState(0);
  const [orders, setOrders] = useState<string[][]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [chosen, setChosen] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const [outcomes, setOutcomes] = useState<TaskOutcome[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [clue, setClue] = useState(false);
  const [paused, setPaused] = useState(false);
  const [timerOn, setTimerOn] = useState(false);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [dragOver, setDragOver] = useState(false);
  const [wasFirst, setWasFirst] = useState(false);
  const [evidence, setEvidence] = useState<number[]>([]);
  const [note, setNote] = useState("");
  const [wrongMsg, setWrongMsg] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [trailScore, setTrailScore] = useState<TaskOutcome[]>([]);
  const [speakingScores, setSpeakingScores] = useState<number[]>([]);
  const [reviewing, setReviewing] = useState(false);
  const [removedOptions, setRemovedOptions] = useState<string[]>([]);
  const [shieldArmed, setShieldArmed] = useState(false);
  const [shieldUsed, setShieldUsed] = useState(false);
  const [featherCredit, setFeatherCredit] = useState(false);
  const [goldenPreviewActive, setGoldenPreviewActive] = useState(false);
  const [powerOpen, setPowerOpen] = useState(false);
  const [pendingPower, setPendingPower] = useState<PowerUpId | null>(null);
  const [powerMessage, setPowerMessage] = useState("");
  const [reviewPause, setReviewPause] = useState(false);
  const [childStatus, setChildStatus] = useState<Status>("idle");
  useEffect(() => { if (childStatus === "wrong") classroomAudio.effect("incorrect"); }, [childStatus]);
  const childCompass = useRef<(() => boolean) | null>(null);
  const childFeather = useRef<(() => void) | null>(null);
  const isListening = stage.mechanic === "sound-sonar";
  const isSpeaking = stage.mechanic === "role-play-spotlight";
  const isPhonics = stage.mechanic === "phonics-cliffs";
  const isWriting = stage.mechanic === "writing-workshop";
  const hasSession = true;
  const trailCheckpoint = useRef<TrailCheckpoint | undefined>(undefined);
  const speech = useSpeech(voiceURI, speechVolume);
  const isEvidence = stage.mechanic === "evidence-explorer";
  const isTrail = stage.mechanic === "timetable-trails";
  const elapsedBefore = useRef(0);
  const runningSince = useRef<number | null>(null);
  const [, setTick] = useState(0);
  const elapsed = () =>
    elapsedBefore.current + (runningSince.current === null ? 0 : Date.now() - runningSince.current);
  const [finalTime, setFinalTime] = useState(0);
  const task: StageTask | undefined = tasks[index];
  const letter = stage.passages?.[difficulty][task?.passage ?? 0] ?? stage.letters?.[difficulty];
  const badge = stage.badge ?? `ISLAND 0${stage.id}`;
  const pack = stage.packLabel ?? "Backpack";
  const cards = pictureCards(stage);
  const showCards = stage.mechanic === "picture-pack" && task?.view !== "tiles";
  const activityId = (i: number) =>
    (stage.keyByTaskId ? tasks[i]?.id : undefined) ?? stageActivityId(stage.id, i);
  const dirty = phase === "play";
  useEffect(() => {
    onDirty(dirty);
  }, [dirty, onDirty]);
  useEffect(() => () => onDirty(false), [onDirty]);
  useEffect(() => {
    speech.stop();
    // Every transition cancels the current utterance, including dialogs and stage pause.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, phase, paused, attempt, confirm]);
  useEffect(() => {
    if (phase !== "play" || paused) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [phase, paused]);

  const resetTask = () => {
    setStatus("idle");
    setChosen(null);
    setTries(0);
    setPicked(null);
    setClue(false);
    setEvidence([]);
    setNote("");
    setWrongMsg("");
    setRemovedOptions([]);
    setShieldArmed(false);
    setShieldUsed(false);
    setFeatherCredit(false);
    setGoldenPreviewActive(false);
    setPowerMessage("");
    setChildStatus("idle");
    childCompass.current = null;
    childFeather.current = null;
  };
  const persist = (current: number, nextOutcomes: TaskOutcome[], elapsedValue = elapsed()) => {
    if (!hasSession) return;
    const locks = isTrail ? trailCheckpoint.current?.locks.flat() : undefined;
    const completed = tasks.flatMap((_, i) => (locks ? locks[i] : nextOutcomes[i]) ? [activityId(i)] : []);
    onSession({
      current,
      completed,
      outcomes: [...nextOutcomes],
      elapsed: Math.max(0, Math.round(elapsedValue)),
      drafts: session?.drafts ?? {},
      ...(trailCheckpoint.current ? { trail: trailCheckpoint.current } : {}),
    });
  };
  const start = (fresh: boolean) => {
    const saved = hasSession && !fresh ? session : undefined;
    const savedCompleted = saved?.completed ?? [];
    const canResume = Boolean(
      saved &&
      (savedCompleted.length < tasks.length || firstCompletion) &&
      (saved.current > 0 ||
        savedCompleted.length > 0 ||
        saved.elapsed > 0 ||
        Object.keys(saved.drafts).length > 0),
    );
    const resumedOutcomes = canResume ? (saved?.outcomes ?? []) : [];
    const firstIncomplete = tasks.findIndex(
      (_, i) => !savedCompleted.includes(activityId(i)),
    );
    const resumedIndex = canResume
      ? firstIncomplete >= 0
        ? firstIncomplete
        : Math.min(saved?.current ?? 0, tasks.length - 1)
      : 0;
    setOrders(tasks.map((t) => shuffled(taskOptions(t))));
    setIndex(resumedIndex);
    setOutcomes(resumedOutcomes);
    setTrailScore([]);
    setSpeakingScores(isSpeaking ? resumedOutcomes.map(o => o === 'first' ? 3 : o === 'retry' ? 2 : 0) : []);
    trailCheckpoint.current = canResume ? saved?.trail : undefined;
    setAttempt((a) => a + 1);
    setReviewing(false);
    resetTask();
    setPaused(false);
    elapsedBefore.current = canResume ? (saved?.elapsed ?? 0) : 0;
    runningSince.current = Date.now();
    setWasFirst(firstCompletion);
    if (!canResume) onStartAttempt();
    if (hasSession)
      onSession({
        current: resumedIndex,
        completed: savedCompleted,
        outcomes: resumedOutcomes,
        elapsed: canResume ? (saved?.elapsed ?? 0) : 0,
        drafts: session?.drafts ?? {},
        ...(trailCheckpoint.current ? { trail: trailCheckpoint.current } : {}),
      });
    if (canResume && savedCompleted.length === tasks.length && firstCompletion) {
      const time = saved?.elapsed ?? 0;
      runningSince.current = null;
      setFinalTime(time);
      const points = isSpeaking ? resumedOutcomes.reduce((sum, o) => sum + (o === 'first' ? 3 : o === 'retry' ? 2 : 0), 0) : scorePoints(resumedOutcomes);
      onComplete(points, isSpeaking ? 30 : tasks.length, time, resumedOutcomes);
      setPhase('closing');
      return;
    }
    setPhase("play");
  };
  const begin = () => start(false);
  const pause = (value: boolean) => {
    if (value && runningSince.current !== null) {
      elapsedBefore.current += Date.now() - runningSince.current;
      runningSince.current = null;
    }
    if (!value && runningSince.current === null) runningSince.current = Date.now();
    setPaused(value);
    persist(index, outcomes, elapsedBefore.current);
  };
  const markCorrect = () => {
    if (outcomes[index]) return;
    const outcome: TaskOutcome = shieldUsed || featherCredit || tries === 0 ? "first" : "retry";
    classroomAudio.effect("correct");
    setStatus("correct");
    const updated = [...outcomes, outcome];
    setOutcomes(updated);
    persist(index, updated);
    if (outcome === "retry") onRecovery(activityId(index));
  };
  const markWrong = (message = "") => {
    classroomAudio.effect("incorrect");
    if (shieldArmed && !shieldUsed) {
      setShieldUsed(true);
      setShieldArmed(false);
      setStatus("idle");
      setChosen(null);
      setWrongMsg("");
      setPowerMessage("Star Shield used — try that activity again.");
      onSpendPower("star-shield", activityId(index));
      return;
    }
    setWrongMsg(message);
    setStatus("wrong");
    setTries((value) => value + 1);
  };
  const choose = (option: string) => {
    if (!task || paused || status === "correct" || status === "revealed" || status === "wrong")
      return;
    setChosen(option);
    setPicked(null);
    if (isCorrectAnswer(task, option)) markCorrect();
    else markWrong();
  };
  /** Evidence Explorer: grade the selected evidence + answer, or the typed note. */
  const check = () => {
    if (!task || paused || status !== "idle") return;
    let ok: boolean;
    let msg = "";
    if (isListening) {
      ok = chosen !== null && isCorrectAnswer(task, chosen);
    } else if (task.kind === "note") {
      ok = isCorrectAnswer(task, note);
      setChosen(note.trim());
      if (!ok) msg = `“${note.trim()}” doesn’t fit this note.`;
    } else {
      const ev = isCorrectEvidence(task, evidence);
      const ans = chosen !== null && isCorrectAnswer(task, chosen);
      ok = ev && ans;
      if (!ok)
        msg =
          !ev && !ans
            ? "Check both your evidence and your answer."
            : !ev
              ? "Your answer is right, but the evidence doesn’t prove it yet — check which sentence(s) you chose."
              : "Your evidence is right, but the answer doesn’t match it.";
    }
    if (ok) markCorrect();
    else markWrong(msg);
  };
  const retry = () => {
    setStatus("idle");
    if (!isEvidence) setChosen(null);
  };
  const reveal = () => {
    if (!task || outcomes[index]) return;
    setChosen(task.answer);
    if (task.evidence) setEvidence(task.evidence);
    if (task.kind === "note") setNote(task.answer);
    setStatus("revealed");
    const updated: TaskOutcome[] = [...outcomes, 'revealed'];
    setOutcomes(updated);
    persist(index, updated);
  };
  const recordOutcome = (outcome: TaskOutcome) => {
    classroomAudio.effect("task");
    if (outcomes[index]) return;
    const nextOutcomes = [...outcomes];
    nextOutcomes[index] = outcome;
    setOutcomes(nextOutcomes);
    persist(index, nextOutcomes);
    if (outcome === "retry") onRecovery(activityId(index));
  };
  const next = () => {
    if (reviewing) {
      setReviewing(false);
      setPhase("results");
      return;
    }
    if (index < tasks.length - 1) {
      const nextIndex = index + 1;
      persist(nextIndex, outcomes);
      setIndex(nextIndex);
      resetTask();
      return;
    }
    finish(outcomes);
  };
  const finish = (list: TaskOutcome[]) => {
    classroomAudio.effect("stage");
    pause(true);
    const time = elapsedBefore.current;
    persist(index, list, time);
    setFinalTime(time);
    setOutcomes(list);
    onComplete(scorePoints(list), tasks.length, time, list);
    setPhase("closing");
  };
  const teacherComplete = () => {
    if (!teacherMode || !(isPhonics || isWriting) || reviewing) return;
    if (!outcomes[index]) {
      const nextOutcomes = [...outcomes];
      nextOutcomes[index] = "revealed";
      setOutcomes(nextOutcomes);
      persist(index, nextOutcomes);
      if (index === tasks.length - 1) {
        finish(nextOutcomes);
        return;
      }
      persist(index + 1, nextOutcomes);
      setIndex((value) => value + 1);
      resetTask();
    }
  };
  const gradeSpeaking = (rating: number) => {
    classroomAudio.effect(rating ? "correct" : "incorrect");
    const scores = [...speakingScores, rating];
    setSpeakingScores(scores);
    const nextOutcomes = scores.map((score): TaskOutcome => score === 3 ? 'first' : score === 2 ? 'retry' : 'revealed');
    setOutcomes(nextOutcomes);
    persist(Math.min(index + 1, tasks.length - 1), nextOutcomes);
    if (index < tasks.length - 1) {
      setIndex((i) => i + 1);
      return;
    }
    if (runningSince.current !== null) {
      elapsedBefore.current += Date.now() - runningSince.current;
      runningSince.current = null;
    }
    setPaused(true);
    const time = elapsedBefore.current;
    persist(index, nextOutcomes, time);
    setFinalTime(time);
    onComplete(
      scores.reduce((sum, n) => sum + n, 0),
      30,
      time,
      scores.map((score): TaskOutcome => score === 3 ? "first" : score === 2 ? "retry" : "revealed"),
    );
    setPhase("closing");
  };
  const requestPower = (id: PowerUpId) => {
    setPendingPower(id);
    setPowerOpen(true);
  };
  const spend = (id: PowerUpId) => onSpendPower(id, activityId(index));
  const goldenUnlocked = rewards.transactions.some((item) => item.itemType === "power-up" && item.itemId === "golden-quill" && item.quantity > 0);
  const unavailableReason = (id: PowerUpId): string => {
    const openWriting = isWriting && task?.writing?.open === true;
    const activeStatus = isPhonics || isWriting ? childStatus : status;
    if (id === "golden-quill") {
      if (!openWriting) return "Golden Quill can only be used for open writing.";
      return goldenUnlocked || rewardPreview ? "" : "Submit every open-writing activity to unlock Golden Quill.";
    }
    if (id === "word-compass" && openWriting) return "Word Compass cannot be used for open writing.";
    if (id === "star-shield" && (isTrail || isSpeaking || openWriting)) return "Star Shield is for individually checked answers, not this activity.";
    if (id === "star-shield" && activeStatus !== "idle") return "Activate Star Shield before submitting an answer.";
    if (id === "star-shield" && shieldUsed) return "Only one shield may protect an activity.";
    if (id === "second-chance-feather" && (isTrail || isSpeaking || openWriting)) return "Second Chance Feather is for a failed structured activity.";
    if (id === "second-chance-feather" && activeStatus !== "wrong") return "Make an attempt first; the Feather becomes available after a mistake.";
    if (id === "hint-lantern" && (clue || activeStatus === "correct" || activeStatus === "revealed")) return "The hint is already shown or this activity is complete.";
    if (id === "word-compass") {
      const phonicsCompatible = isPhonics && ["choice", "audio-choice", "odd", "sort", "arrange"].includes(task?.phonics?.mode ?? "");
      const engineCompatible = ["picture-pack", "sentence-bridge", "evidence-explorer", "sound-sonar", "timetable-trails"].includes(stage.mechanic);
      if (!phonicsCompatible && !engineCompatible) return "Word Compass needs multiple choices, sorting, or sentence building.";
      if (activeStatus !== "idle") return "Use Word Compass before completing this activity.";
    }
    if (!rewardPreview && rewards.inventory[id] < 1) return `No ${powerUpCatalog.find((item) => item.id === id)?.name} is available. ${powerUpCatalog.find((item) => item.id === id)?.earning}`;
    return "";
  };
  const applyPower = () => {
    if (!pendingPower || !task || unavailableReason(pendingPower)) return;
    const id = pendingPower;
    if (id === "star-shield") {
      setShieldArmed(true);
      setPowerMessage("Star Shield ready — it will be used only if this attempt needs protection.");
    } else if (id === "hint-lantern") {
      setClue(true);
      setPowerMessage(`Hint Lantern: ${task.hint}`);
      spend(id);
    } else if (id === "second-chance-feather") {
      if (childFeather.current) childFeather.current();
      else {
        setStatus("idle");
        setChosen(null);
        setWrongMsg("");
      }
      setFeatherCredit(true);
      setPowerMessage("Second Chance Feather used — correct the reset activity to restore first-attempt credit.");
      spend(id);
    } else if (id === "time-bell") {
      pause(true);
      setReviewPause(true);
      setPowerMessage("Time Bell used — review without a countdown. Your entered work is safe.");
      spend(id);
    } else if (id === "word-compass") {
      let applied = false;
      if (childCompass.current) applied = childCompass.current();
      else {
        const remainingWrong = (orders[index] ?? []).filter((option) => !isCorrectAnswer(task, option) && !removedOptions.includes(option));
        if (remainingWrong.length >= 2) {
          const removed = remainingWrong[0];
          if (removed) {
            setRemovedOptions((current) => [...current, removed]);
            applied = true;
            setPowerMessage(`Word Compass removed one incorrect option: ${label(stage, removed)}.`);
          }
        }
      }
      if (!applied) {
        setPowerMessage("Word Compass was not used: fewer than two incorrect choices or no unplaced item remain.");
        setPendingPower(null);
        return;
      }
      if (childCompass.current) setPowerMessage("Word Compass correctly placed one item. Complete the remaining response.");
      spend(id);
    } else if (id === "golden-quill") {
      setGoldenPreviewActive(true);
      setPowerMessage("Golden Quill writing support is open. It offers ideas and checks, never a generated composition.");
    }
    setPendingPower(null);
    setPowerOpen(false);
  };
  const restart = () => {
    setConfirm(null);
    start(true);
  };
  const exit = () => {
    setConfirm(null);
    persist(index, outcomes);
    onExit();
  };

  const points = isSpeaking
    ? speakingScores.reduce((sum, n) => sum + n, 0)
    : scorePoints(isTrail && phase === "play" ? trailScore : outcomes);
  const total = isSpeaking ? 30 : tasks.length;
  const percent = isSpeaking
    ? speakingPercent(speakingScores)
    : Math.round((points / total) * 1000) / 10;
  const stars = starsForPercent(percent);
  const options = (orders[index] ?? (task ? taskOptions(task) : [])).filter(
    (option) => !removedOptions.includes(option),
  );
  const answered = status === "correct" || status === "revealed";
  const timeLeft = par - elapsed();

  if (phase === "opening")
    return (
      <StoryPanel
        art={art}
        eyebrow={`${badge} · ${place.toUpperCase()} · ${stage.mechanicName.toUpperCase()}`}
        title={title}
        action={
          hasSession &&
          session &&
          session.completed.length < tasks.length &&
          (session.completed.length > 0 ||
            session.current > 0 ||
            Object.keys(session.drafts).length > 0)
            ? "Continue stage"
            : "Start the stage"
        }
        onAction={begin}
        onBack={onExit}
      >
        {stage.opening.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <div className="story-callout">
          <Target size={22} />
          <span>
            {tasks.length} tasks · {levelLabel} · Suggested time {formatTime(par)}
          </span>
        </div>
      </StoryPanel>
    );
  if (phase === "closing")
    return (
      <StoryPanel
        art={art}
        eyebrow={`${badge} · STAGE COMPLETE`}
        title="We did it together!"
        action="See our results"
        onAction={() => setPhase("results")}
        onBack={onExit}
      >
        {stage.closing.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </StoryPanel>
    );
  if (phase === "results") {
    const practice = [
      ...new Set(
        tasks
          .filter((_, i) => (isSpeaking ? speakingScores[i] !== 3 : outcomes[i] !== "first"))
          .map((t) => t.skill),
      ),
    ];
    const underPar = finalTime <= par;
    return (
      <section className="se-results" aria-label="Stage results">
        <div className="se-results-summary">
          <span className="eyebrow">
            {badge} · {place.toUpperCase()} · RESULTS
          </span>
          <Stars count={stars} />
          <h1>
            {points} / {total} points
          </h1>
          <p className="se-percent">
            {percent}% · {stars} {stars === 1 ? "star" : "stars"} · Time {formatTime(finalTime)}
          </p>
          <p className="se-best">
            Best saved: {Math.max(bestScore, percent)}%. Replays never lower a best result.
          </p>
          {stage.id === 8 && (
            <div className="ww-chapter-celebration" role="status">
              <Star size={24} />
              <div>
                <strong>{stage.finale?.title ?? "Chapter 1 learning stages complete!"}</strong>
                <span>
                  Wonderful work, {studentName}.{" "}
                  {stage.finale?.body ??
                    "The Muddle Observatory is now ready for this student and difficulty."}
                </span>
              </div>
            </div>
          )}
          <ul className="se-conditions" aria-label="Power-up conditions">
            <li className={wasFirst ? "met" : ""}>
              <Zap size={16} />
              {wasFirst
                ? "First-clear power-ups and achievements checked once"
                : "Replay complete — one-time rewards were not duplicated"}
            </li>
            <li className={percent >= 90 ? "met" : ""}>
              <Star size={16} />
              Score 90% or more {percent >= 90 ? "— achieved" : "— not yet"}
            </li>
            <li className={timerOn && underPar ? "met" : ""}>
              <Clock size={16} />
              {timerOn
                ? `Finish within ${formatTime(par)} ${underPar ? "— time bonus met" : "— not this time"}`
                : "Time bonus: class timer was off"}
            </li>
          </ul>
          <div className="se-practice">
            <strong>Areas to practise</strong>
            <span>
              {practice.length ? practice.join(" · ") : "Nothing — every task right first time!"}
            </span>
          </div>
          {(isListening || isSpeaking) && (
            <div className="se-learning-summary">
              <p>
                <strong>Learning strength:</strong>{" "}
                {isSpeaking
                  ? speakingScores.some((n) => n >= 2)
                    ? "Communicating understandable classroom messages."
                    : "Practising classroom messages together."
                  : outcomes.some((o) => o !== "revealed")
                    ? "Finding important details in announcements."
                    : "Following announcements with script support."}
              </p>
              <p>
                <strong>Next step:</strong>{" "}
                {isSpeaking
                  ? "Practise one complete, polite exchange with a partner."
                  : "Listen again for times, corrected details, and reasons."}
              </p>
            </div>
          )}
          {isWriting && teacherMode && (
            <div className="ww-result-reviews" aria-label="Open writing reviews">
              {tasks.flatMap((taskItem, i) =>
                taskItem.writing?.open
                  ? [
                      <Button
                        key={i}
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setIndex(i);
                          setReviewing(true);
                          setPaused(false);
                          setPhase("play");
                        }}
                      >
                        Review activity {i + 1}
                      </Button>,
                    ]
                  : [],
              )}
            </div>
          )}
          <div className="result-actions">
            <Button variant="outline" onClick={onExit}>
              <Compass /> {stage.id === 8 ? "Return to Map" : "Back to map"}
            </Button>
            <Button variant="outline" onClick={() => start(true)}>
              <RotateCcw /> Replay Stage
            </Button>
            {stage.id !== 8 && (
              <Button variant="adventure" onClick={onNext}>
                {nextLabel} <ArrowRight />
              </Button>
            )}
          </div>
        </div>
        <ol className="se-answer-list" aria-label="Correct answers">
          {tasks.map((t, i) => (
            <li key={i} className={`se-answer-${outcomes[i] ?? "revealed"}`}>
              <span className="se-num">{i + 1}</span>
              <span>
                <small>{t.lead ?? t.sentence ?? t.prompt}</small>
                <strong>{label(stage, t.answer)}</strong>
              </span>
              <em>
                {isSpeaking
                  ? `${speakingScores[i] ?? 0}/3`
                  : outcomes[i] === "first"
                    ? "1"
                    : outcomes[i] === "retry"
                      ? "½"
                      : "0"}
              </em>
            </li>
          ))}
        </ol>
      </section>
    );
  }
  if (!task) return null;
  const aside = renderAside?.(task);

  const feedback =
    status === "idle" ? (
      clue ? (
        <>
          <Lightbulb size={20} /> Clue: {task.hint}
        </>
      ) : (
        <>
          <Lightbulb size={20} />
          {isListening
            ? "Choose a sonar response, then Check Answer."
            : showCards
              ? `Drag a card into the ${pack.toLowerCase()}, or choose a card and then the ${pack.toLowerCase()}.`
              : task.kind === "evidence"
                ? "Select the supporting sentence(s) in the letter, choose an answer, then press Check."
                : task.kind === "note"
                  ? "Type the missing word, or pick one from the word bank, then press Check."
                  : "Choose the tile that repairs the bridge."}
        </>
      )
    ) : status === "wrong" ? (
      <>
        <Lightbulb size={20} />
        <span>
          {isEvidence ? wrongMsg : `“${label(stage, chosen ?? "")}” isn’t the answer here.`} Clue:{" "}
          {task.hint}
        </span>
      </>
    ) : status === "correct" ? (
      <>
        <Check size={22} />
        <span>
          {tries === 0 ? "Correct, first try! " : "Correct on the retry — half a point. "}
          {task.explain}
        </span>
      </>
    ) : (
      <>
        <Eye size={22} />
        <span>
          The answer is “{label(stage, task.answer)}”. {task.explain}
        </span>
      </>
    );

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const id = e.dataTransfer.getData("text/plain");
    if (id) choose(id);
  };

  return (
    <section className={`se-play se-${stage.mechanic}`}>
      <div className="se-toolbar">
        <span className="eyebrow">
          {badge} · {stage.mechanicName.toUpperCase()} ·{" "}
          {isTrail
            ? `${trailScore.length} OF ${tasks.length} PLACED`
            : `TASK ${index + 1} OF ${tasks.length}`}
        </span>
        <span className="activity-level">{levelLabel}</span>
        {!isListening && !isSpeaking && !isPhonics && task && <PronounceButton text={task.prompt} label={isWriting ? "writing instructions" : "activity prompt"} speech={speech} />}
        {speech.speaking && <span className="stage-playing-status" role="status">Playing…</span>}
        {hasSession && (
          <span className="se-student" title="Current student">
            {studentName}
          </span>
        )}
        <span className="se-score" aria-label="Current points">
          {points} pts
        </span>
        <Button variant="sky" size="sm" onClick={() => { setPendingPower(null); setPowerOpen(true); }}>
          <Zap /> Power-ups{rewardPreview ? " · Preview" : ""}
        </Button>
        <Button
          variant={timerOn ? "adventure" : "outline"}
          size="sm"
          aria-pressed={timerOn}
          onClick={() => setTimerOn((v) => !v)}
          title="Optional class timer — never stops the stage"
        >
          <Clock />
          {timerOn
            ? timeLeft >= 0
              ? `${formatTime(timeLeft)} left`
              : `+${formatTime(-timeLeft)} over`
            : "Class timer"}
        </Button>
        <Button variant="outline" size="sm" onClick={() => pause(true)}>
          <Pause /> Pause
        </Button>
        <Button variant="outline" size="sm" onClick={() => setConfirm("restart")}>
          <RotateCcw /> Restart stage
        </Button>
        {teacherMode && (
          <Button variant="outline" size="sm" onClick={() => setConfirm("key")}>
            <KeyRound /> Answer key
          </Button>
        )}
        {teacherMode && (isPhonics || isWriting) && !reviewing && (
          <Button
            variant="teacher"
            size="sm"
            onClick={teacherComplete}
            disabled={Boolean(outcomes[index])}
          >
            <Check /> Complete activity
          </Button>
        )}
        <Button variant="outline" size="sm" onClick={() => setConfirm("exit")}>
          <LogOut /> Exit to map
        </Button>
      </div>
      <div className="se-progress" aria-hidden="true">
        {(isTrail ? [] : tasks).map((_, i) => (
          <span
            key={i}
            className={
              i < index
                ? `done ${isSpeaking ? (speakingScores[i] === 0 ? "revealed" : speakingScores[i] === 2 ? "retry" : "first") : (outcomes[i] ?? "")}`
                : i === index
                  ? "now"
                  : ""
            }
          />
        ))}
      </div>
      {(powerMessage || shieldArmed || featherCredit) && (
        <div className="se-power-feedback" role="status" aria-live="polite">
          <Zap size={17} />
          <span>{powerMessage || (shieldArmed ? "Star Shield is ready." : "Second Chance Feather is ready.")}</span>
        </div>
      )}
      {isPhonics ? (
        <PhonicsCliffs
          key={`${attempt}-${index}`}
          task={task}
          number={index + 1}
          speech={speech}
          clue={clue}
          onUseClue={() => requestPower("hint-lantern")}
          shieldArmed={shieldArmed}
          onShieldUsed={() => {
            setShieldUsed(true);
            setShieldArmed(false);
            setPowerMessage("Star Shield used — try that activity again.");
            spend("star-shield");
          }}
          onStatusChange={setChildStatus}
          registerPowerHandlers={(compass, feather) => {
            childCompass.current = compass;
            childFeather.current = feather;
          }}
          onResult={recordOutcome}
          onNext={next}
          {...(stage.phonicsSounds ? { sounds: stage.phonicsSounds } : {})}
        />
      ) : isWriting ? (
        <WritingWorkshop
          key={`${attempt}-${index}`}
          task={task}
          number={index + 1}
          draft={session?.drafts[activityId(index)]}
          teacherMode={teacherMode}
          clue={clue}
          goldenSupport={goldenUnlocked || (rewardPreview && goldenPreviewActive)}
          {...(stage.quillSupport ? { quill: stage.quillSupport } : {})}
          {...(stage.readInstructions
            ? {
                onReadInstructions: () =>
                  speech.speak([task.prompt, ...(task.writing?.support ?? [])].join(" ")),
                instructionsAvailable: speech.available,
              }
            : {})}
          shieldArmed={shieldArmed}
          onShieldUsed={() => {
            setShieldUsed(true);
            setShieldArmed(false);
            setPowerMessage("Star Shield used — try that activity again.");
            spend("star-shield");
          }}
          onStatusChange={setChildStatus}
          registerPowerHandlers={(compass, feather) => {
            childCompass.current = compass;
            childFeather.current = feather;
          }}
          onSaveDraft={(draft) => onSaveDraft(activityId(index), draft)}
          onResult={recordOutcome}
          onNext={next}
        />
      ) : isSpeaking ? (
        <RolePlaySpotlight
          task={task}
          art={art}
          paused={paused}
          speech={speech}
          lanternClue={clue}
          onGrade={gradeSpeaking}
          pictures={cards}
          visual={renderAside?.(task)}
        />
      ) : isListening ? (
        <SoundSonar
          key={`${attempt}-${index}`}
          task={task}
          number={index + 1}
          art={art}
          speech={speech}
          options={options}
          chosen={chosen}
          status={status}
          onChoose={setChosen}
          onCheck={check}
          container={container}
          easy={difficulty === "easy"}
          teacherMode={teacherMode}
          difficultyLabel={levelLabel}
          pictures={cards}
          {...(stage.scriptHeading
            ? {
                script: {
                  heading: stage.scriptHeading,
                  title: `${place} — ${stage.mechanicName} · Stage ${stage.id}`,
                  label: [task.id, task.scriptId].filter(Boolean).join(" · "),
                  section: `${place} — ${stage.mechanicName}`,
                },
              }
            : {})}
          {...(onRequestTeacher ? { onRequestTeacher } : {})}
        />
      ) : isTrail && stage.paths ? (
        <TimetablePlay
          key={attempt}
          paths={stage.paths[difficulty]}
          speech={speech}
          paused={paused}
          container={container}
          lanternClue={clue}
          registerCompass={(handler) => { childCompass.current = handler; }}
          onScore={setTrailScore}
          onDone={finish}
          checkpoint={trailCheckpoint.current}
          onCheckpoint={(checkpoint) => {
            trailCheckpoint.current = checkpoint;
            const resolved = checkpoint.locks.flat().filter((o): o is TaskOutcome => o !== null);
            setOutcomes(resolved);
            persist(0, resolved);
          }}
        />
      ) : isEvidence && letter ? (
        <div className="se-evidence">
          <article className="se-letter" aria-label={`Letter: ${letter.title}`}>
            <h2>{letter.title}<PronounceButton text={letter.sentences.join(" ")} label="reading passage" speech={speech} /></h2>
            <p>
              {letter.sentences.map((sentence, i) => {
                const show = (clue || answered) && task.evidence?.includes(i);
                const sel = evidence.includes(i);
                return (
                  <button
                    key={i}
                    type="button"
                    className={`se-sentence ${sel ? "selected" : ""} ${show ? "evidence" : ""}`}
                    aria-pressed={sel}
                    disabled={task.kind !== "evidence" || status !== "idle"}
                    onClick={() =>
                      setEvidence((e) => (e.includes(i) ? e.filter((x) => x !== i) : [...e, i]))
                    }
                  >
                    {sentence}
                  </button>
                );
              })}
            </p>
          </article>
          <div className="se-scanner">
            <small className="se-prompt">
              {task.kind === "evidence"
                ? `Evidence scanner · Question ${index + 1}`
                : "Class welcome note"}
            </small>
            {task.kind === "evidence" ? (
              <>
                <h1>{task.prompt}</h1>
                <p className="se-step">
                  1. Select the supporting sentence(s) in the letter ·{" "}
                  <strong>{evidence.length} selected</strong>
                </p>
                <p className="se-step">2. Choose the answer</p>
                <div className="se-choices" role="group" aria-label="Answer choices">
                  {options.map((o) => (
                    <Button
                      key={o}
                      variant="sky"
                      aria-pressed={chosen === o}
                      className={`se-tile ${chosen === o ? (status === "wrong" ? "answer-wrong" : answered ? "answer-correct" : "picked") : ""}`}
                      disabled={status !== "idle"}
                      onClick={() => setChosen(o)}
                    >
                      {o}
                    </Button>
                  ))}
                </div>
              </>
            ) : (
              <form
                className="se-note"
                onSubmit={(e) => {
                  e.preventDefault();
                  check();
                }}
              >
                <label htmlFor="se-note-input">{(task.sentence ?? "___").split("___")[0]}</label>
                <input
                  id="se-note-input"
                  className={`se-note-input ${status === "wrong" ? "wrong" : answered ? "right" : ""}`}
                  value={note}
                  autoComplete="off"
                  aria-label={`Missing word: ${task.sentence ?? ""}`}
                  disabled={status !== "idle"}
                  onChange={(e) => setNote(e.target.value)}
                />
                <span>{(task.sentence ?? "___").split("___")[1]}</span>
                <div className="se-bank" role="group" aria-label="Word bank">
                  <small>Word bank</small>
                  {options.map((o) => (
                    <button
                      key={o}
                      type="button"
                      className="se-bank-word"
                      disabled={status !== "idle"}
                      onClick={() => setNote(o)}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </form>
            )}
          </div>
        </div>
      ) : showCards ? (
        <div className="se-pack">
          <div className="se-request">
            <ArtImage art={art} className="se-request-art" decorative />
            <div>
              <small>Class request</small>
              <h1>{task.prompt}</h1>
            </div>
          </div>
          <div className="se-pack-row">
            <div className="se-cards" role="group" aria-label="Picture cards">
              {options.map((id) => {
                const item = cards.find((v) => v.id === id);
                if (!item) return null;
                const state =
                  chosen === id ? (status === "wrong" ? "wrong" : answered ? "right" : "") : "";
                return (
                  <button
                    key={id}
                    type="button"
                    className={`se-card ${picked === id ? "picked" : ""} ${state}`}
                    draggable={status === "idle"}
                    aria-pressed={picked === id}
                    disabled={status !== "idle"}
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", id);
                      setPicked(id);
                    }}
                    onClick={() => setPicked(id)}
                  >
                    <ArtImage square decorative art={{ src: item.image, alt: item.alt }} />
                    <span>{item.word}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className={`se-backpack ${dragOver ? "over" : ""} ${answered ? "packed" : ""}`}
              aria-label={
                picked
                  ? `Place ${label(stage, picked)} in the ${pack.toLowerCase()}`
                  : `${pack} — choose a card first`
              }
              disabled={status !== "idle"}
              onClick={() => picked && choose(picked)}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
            >
              {answered && chosen ? (
                <ArtImage
                  square
                  art={{
                    src: cards.find((v) => v.id === chosen)?.image ?? "",
                    alt: label(stage, chosen),
                  }}
                />
              ) : (
                <Backpack size={64} />
              )}
              <span>
                {answered
                  ? "Packed!"
                  : picked
                    ? `Pack the ${label(stage, picked).toLowerCase()}`
                    : pack}
              </span>
            </button>
          </div>
        </div>
      ) : (
        <div className={`se-bridge-area${aside ? " se-has-aside" : ""}`}>
          {aside && <aside className="se-aside">{aside}</aside>}
          <div className={aside ? "se-bridge-main" : "se-bridge-plain"}>
          <small className="se-prompt">{task.prompt}</small>
          {task.lead && <p className="se-lead">“{task.lead}”</p>}
          <div className={`se-bridge ${answered ? "repaired" : ""}`}>
            <p>
              {(task.sentence ?? "___").split("___").map((part, i, all) => (
                <span key={i}>
                  {part}
                  {i < all.length - 1 && (
                    <span
                      className={`se-gap ${status === "wrong" ? "wrong" : answered ? "right" : ""}`}
                    >
                      {chosen ?? "?"}
                    </span>
                  )}
                </span>
              ))}
            </p>
          </div>
          <div className="se-tiles" role="group" aria-label="Word tiles">
            {options.map((o) => (
              <Button
                key={o}
                variant="sky"
                className={`se-tile ${chosen === o ? (status === "wrong" ? "answer-wrong" : "answer-correct") : ""}`}
                disabled={status !== "idle"}
                onClick={() => choose(o)}
              >
                {o}
              </Button>
            ))}
          </div>
          </div>
        </div>
      )}
      {!isTrail && !isSpeaking && !isPhonics && !isWriting && (
        <div className="se-footer">
          <div
            className={`se-feedback ${status === "wrong" ? "feedback-wrong" : answered ? "feedback-correct" : ""}`}
            aria-live="polite"
          >
            <p>{feedback}</p>
            {stage.mechanic === "sentence-bridge" && status !== "idle" && task.rule && (
              <small className="se-rule">Rule reminder: {task.rule}</small>
            )}
          </div>
          <div className="se-actions">
            {status === "idle" && (
              <Button variant="outline" onClick={() => requestPower("hint-lantern")} disabled={clue}>
                <Lightbulb /> {clue ? "Hint Lantern shown" : "Use Hint Lantern"}
              </Button>
            )}
            {status === "idle" && isEvidence && (
              <Button
                variant="adventure"
                onClick={check}
                disabled={task.kind === "note" ? !note.trim() : !evidence.length || chosen === null}
              >
                <Check /> Check
              </Button>
            )}
            {status === "wrong" && (
              <>
                <Button variant="outline" onClick={reveal}>
                  <Eye /> Show answer
                </Button>
                <Button variant="adventure" onClick={retry}>
                  <RotateCcw /> Try again
                </Button>
              </>
            )}
            {answered && (
              <Button variant="adventure" onClick={next}>
                {index < tasks.length - 1 ? "Next task" : "Finish stage"} <ArrowRight />
              </Button>
            )}
          </div>
        </div>
      )}
      {paused && (
        <div className="se-paused" role="dialog" aria-modal="true" aria-label="Stage paused">
          <Pause size={48} />
          <h2>Paused</h2>
          <p>Take your time. The timer is stopped.</p>
          <Button variant="adventure" onClick={() => pause(false)}>
            <Play /> Resume
          </Button>
        </div>
      )}
      <AcademyModal
        title={pendingPower ? `Use ${powerUpCatalog.find((item) => item.id === pendingPower)?.name}?` : "Power-ups"}
        description={pendingPower ? "Confirm only when you want to apply this learning support. Your current answer is preserved unless the effect explicitly resets a failed activity." : "Opening or closing this panel never consumes anything. Only compatible, available supports can be activated."}
        open={powerOpen}
        onClose={() => { setPowerOpen(false); setPendingPower(null); }}
        container={container}
      >
        {pendingPower ? (
          <div className="power-confirm">
            {(() => {
              const power = powerUpCatalog.find((item) => item.id === pendingPower);
              if (!power) return null;
              const noConsumption = pendingPower === "star-shield" || pendingPower === "golden-quill";
              return <>
                <PowerIcon id={pendingPower} size={38} />
                <p>{power.use}</p>
                <small>{rewardPreview ? "Teacher preview: learner inventory will not change." : noConsumption ? pendingPower === "star-shield" ? "No item is consumed now; it is spent only if it prevents a mistake." : "Golden Quill is a permanent unlock, not a consumable." : "Confirming applies the effect and consumes 1 immediately."}</small>
              </>;
            })()}
            <div><Button variant="outline" onClick={() => setPendingPower(null)}>Back to power-ups</Button><Button variant="adventure" onClick={applyPower}>Confirm use</Button></div>
          </div>
        ) : (
          <div className="power-panel-list">
            {powerUpCatalog.map((power) => {
              const reason = unavailableReason(power.id);
              const quantity = rewards.inventory[power.id];
              return <article key={power.id} className={reason ? "unavailable" : "available"}>
                <PowerIcon id={power.id} />
                <div><strong>{power.name} <span>× {quantity}</span></strong><p>{reason || power.use}</p></div>
                <Button variant={reason ? "outline" : "adventure"} size="sm" disabled={Boolean(reason)} title={reason || power.use} onClick={() => setPendingPower(power.id)}>{reason ? "Unavailable" : "Choose"}</Button>
              </article>;
            })}
          </div>
        )}
      </AcademyModal>
      <AcademyModal
        title="Time Bell · Untimed review"
        description="The optional timer is paused. Review the activity instructions, then return without losing any entered work."
        open={reviewPause}
        onClose={() => { setReviewPause(false); pause(false); }}
        container={container}
      >
        <div className="time-review"><Clock size={32} /><p>{stage.opening[0]}</p><strong>{task.prompt}</strong>{stage.paths && <p>Reopen the timetable clues and supporting schedule on the activity board when you return.</p>}<Button variant="adventure" onClick={() => { setReviewPause(false); pause(false); }}>Return to activity</Button></div>
      </AcademyModal>
      <AcademyModal
        title={
          confirm === "key"
            ? `Teacher answer key · ${levelLabel}`
            : confirm === "restart"
              ? "Restart this stage?"
              : "Exit to the map?"
        }
        description={
          confirm === "key"
            ? "Visible only in Teacher Mode."
            : "Points from this attempt will be lost. Best results already saved are kept."
        }
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        container={container}
      >
        {confirm === "key" ? (
          <ol className="se-key">
            {tasks.map((t, i) => (
              <li key={i}>
                <span>{t.lead ?? t.sentence ?? t.prompt}</span>
                <strong>{isWriting && t.writing?.open ? t.model : label(stage, t.answer)}</strong>
              </li>
            ))}
          </ol>
        ) : (
          <div className="se-confirm">
            <Button variant="outline" onClick={() => setConfirm(null)}>
              <ArrowLeft /> Keep playing
            </Button>
            <Button variant="adventure" onClick={confirm === "restart" ? restart : exit}>
              {confirm === "restart" ? "Restart stage" : "Exit to map"}
            </Button>
          </div>
        )}
      </AcademyModal>
    </section>
  );
}
