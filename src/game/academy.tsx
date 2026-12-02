import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  Flag,
  GraduationCap,
  Home,
  Lightbulb,
  Maximize,
  Minimize,
  Music2,
  Settings,
  Sparkles,
  Star,
  Telescope,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { bossQuestions, difficulties, lessons } from "./content";
import {
  bossUnlocked,
  completeBoss,
  completeStage,
  completeLearningStage,
  consumePower,
  isUnlocked,
  saveStageSession,
  saveWritingDraft,
  startAttempt,
  totalStars,
} from "./state";
import { useAcademy, useClassroomMusic } from "./use-academy";
import { AcademyModal, Stars, StoryPanel } from "./shared";
import { ClassroomMap } from "./map";
import { Assessment, LearningMenu } from "./learning";
import { activeProfile, exportBackup } from "./profiles";
import { TeacherDashboard, ProfileAvatar, type ManagementPanel } from "./dashboard";
import { Management } from "./management";
import { ArtImage } from "./art-image";
import { bossArt, bossMood, narrativeArt, stageArt } from "./illustrations";
import { vocabulary, stageVocabulary } from "./vocabulary";
import { engineStages } from "./stages";
import { StageEngine } from "./stage-engine";
import {
  inventoryTotal,
  markChecklistViewed,
  markMapEntered,
  openWritingSubmissions,
  recordRecovery,
  spendPowerUp,
  type AchievementId,
  type PowerUpId,
} from "./rewards";
import { AchievementCelebration, AchievementGallery, InventoryView } from "./reward-views";

type View =
  | "dashboard"
  | "map"
  | "prologue"
  | "story"
  | "stage"
  | "activity"
  | "result"
  | "bossStory"
  | "bossBattle"
  | "bossResult"
  | "epilogue"
  | "assessment"
  | "learning"
  | "inventory"
  | "achievements";
type Modal = "settings" | "leave" | null;

export function Academy() {
  const { app, setApp, restoreApp, state, setState, storageError, loadError, ready } = useAcademy();
  const student = activeProfile(app);
  const [teacherMode, setTeacherMode] = useState(false);
  const [rewardPreview, setRewardPreview] = useState(false);
  const [celebrationQueue, setCelebrationQueue] = useState<{ id: AchievementId; teacherGranted: boolean }[]>([]);
  const seenAchievements = useRef<Set<AchievementId> | null>(null);
  const celebrationContext = useRef("");
  const [managementPanel, setManagementPanel] = useState<ManagementPanel>(null);
  const startedAt = useRef(0);
  const [view, setView] = useState<View>("dashboard");
  const [stageId, setStageId] = useState(1);
  const [tab, setTab] = useState("Vocabulary");
  const [modal, setModal] = useState<Modal>(null);
  const [pendingView, setPendingView] = useState<View>("dashboard");
  const [stageElement, setStageElement] = useState<HTMLDivElement | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [toast, setToast] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [hint, setHint] = useState(false);
  const [bossIndex, setBossIndex] = useState(0);
  const [earnedPower, setEarnedPower] = useState(false);
  const [stageDirty, setStageDirty] = useState(false);
  useClassroomMusic(state.music, state.volume);
  useEffect(() => {
    if (!stageElement) return;
    const resize = () => {
      stageElement.style.setProperty(
        "--stage-scale",
        String(Math.min(window.innerWidth / 1440, window.innerHeight / 810)),
      );
      setFullscreen(Boolean(document.fullscreenElement));
    };
    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("fullscreenchange", resize);
    return () => {
      window.removeEventListener("resize", resize);
      document.removeEventListener("fullscreenchange", resize);
    };
  }, [stageElement]);
  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 4200);
    return () => window.clearTimeout(timeout);
  }, [toast]);
  useEffect(() => {
    if (storageError)
      setToast("This browser cannot save progress. Keep this tab open to continue.");
  }, [storageError]);
  useEffect(() => {
    if (view === "map")
      setState((s) => ({ ...s, rewards: markMapEntered(s.rewards, s.difficulty, Date.now()) }));
    if (view === "assessment")
      setState((s) => ({
        ...s,
        rewards: markChecklistViewed(
          s.rewards,
          s.difficulty,
          Date.now(),
          openWritingSubmissions(s.sessions[8]?.drafts),
          2,
        ),
      }));
  }, [view]);
  useEffect(() => {
    if (!ready) return;
    const current = new Set(state.rewards.achievements.map((record) => record.id));
    const contextKey = `${app.activeProfileId}:${state.difficulty}`;
    if (seenAchievements.current === null || celebrationContext.current !== contextKey) {
      celebrationContext.current = contextKey;
      seenAchievements.current = current;
      setCelebrationQueue([]);
      return;
    }
    const added = state.rewards.achievements.filter((record) => !seenAchievements.current?.has(record.id));
    seenAchievements.current = current;
    if (added.length)
      setCelebrationQueue((queue) => [
        ...queue,
        ...added
          .filter((record) => !queue.some((item) => item.id === record.id))
          .map((record) => ({ id: record.id, teacherGranted: record.teacherGranted })),
      ]);
  }, [ready, state.rewards.achievements, app.activeProfileId, state.difficulty]);
  useEffect(() => {
    const titles: Record<View, string> = {
      dashboard: "Teacher Dashboard",
      map: "Chapter Map",
      prologue: "Prologue",
      story: "Island Story",
      stage: "Island Stage",
      activity: "Island Activity",
      result: "Island Result",
      bossStory: "Observatory Story",
      bossBattle: "Observatory Challenge",
      bossResult: "Chapter Result",
      epilogue: "Epilogue",
      assessment: "Can-Do Reflection",
      learning: "Learning Menu",
      inventory: "Inventory",
      achievements: "Achievements",
    };
    document.title = `${titles[view]} | Sky Academy: My Classes`;
  }, [view]);
  const skipCelebration = useCallback(() => setCelebrationQueue((queue) => queue.slice(1)), []);
  const difficulty = difficulties.find((d) => d.id === state.difficulty) ?? difficulties[1];
  const lesson = lessons.find((l) => l.id === stageId) ?? lessons[0];
  const question =
    view === "bossBattle"
      ? bossQuestions[state.difficulty][bossIndex]
      : lesson?.questions[state.difficulty];
  const correct = selected !== null && selected === question?.answer;
  const completed = Object.keys(state.scores).length;
  const go = (next: View) => {
    if (
      (view === "activity" || view === "bossBattle" || (view === "stage" && stageDirty)) &&
      next !== view
    ) {
      setPendingView(next);
      setModal("leave");
      return;
    }
    setView(next);
  };
  const resetQuestion = () => {
    setSelected(null);
    setHint(false);
  };
  const visitLesson = (id: number) => {
    if (!isUnlocked(id, state)) {
      setToast(`Explore island ${id - 1} to unlock this island.`);
      return;
    }
    setStageId(id);
    setMistakes(0);
    resetQuestion();
    setView(engineStages[id] ? "stage" : "story");
  };
  const visitBoss = () => {
    setToast(
      bossUnlocked(state)
        ? "All learning-stage progress is saved. The Muddle Observatory challenge arrives in Phase 9."
        : "Explore all eight learning islands first. The observatory challenge arrives in Phase 9.",
    );
  };
  const openPanel = (panel: ManagementPanel) => {
    if (panel === "rewards" && !teacherMode) {
      setManagementPanel("pin");
      return;
    }
    if (view === "activity" || view === "bossBattle" || (view === "stage" && stageDirty)) {
      setToast("Leave this activity before changing profiles or classroom data.");
      return;
    }
    setModal(null);
    setManagementPanel(panel);
  };
  const teacherAction = (action: "stages" | "boss" | "powers" | "exit") => {
    if (!teacherMode) {
      openPanel("pin");
      return;
    }
    if (action === "exit") {
      setTeacherMode(false);
      setToast(
        "Teacher Mode exited. Saved overrides remain visible; restore locks in Teacher Mode.",
      );
      return;
    }
    if (action === "stages") {
      setState((s) => ({ ...s, unlockAll: !s.unlockAll }));
      setToast(
        state.unlockAll
          ? "Normal stage progression restored. Completed progress is kept."
          : "All stages unlocked for this student and difficulty. No completion awarded.",
      );
    }
    if (action === "boss") {
      setState((s) => ({ ...s, unlockBoss: !s.unlockBoss }));
      setToast(
        state.unlockBoss
          ? "Normal boss lock restored. Completed progress is kept."
          : "Boss unlocked for this student and difficulty. No completion awarded.",
      );
    }
    if (action === "powers") openPanel("rewards");
  };
  const startActivity = (boss = false) => {
    resetQuestion();
    setMistakes(0);
    startedAt.current = Date.now();
    setState((s) => startAttempt(s, boss ? "boss" : stageId));
    if (boss) setBossIndex(0);
    setView(boss ? "bossBattle" : "activity");
  };
  const exportClassroom = () => {
    exportBackup(app);
    setToast("Classroom backup exported with all students and difficulties.");
  };
  const openLearning = (nextTab = "Vocabulary") => {
    setTab(nextTab);
    go("learning");
  };
  const answer = (index: number) => {
    if (selected !== null || !question) return;
    setSelected(index);
    if (index !== question.answer) setMistakes((m) => m + 1);
  };
  const continueActivity = () => {
    if (!correct) {
      resetQuestion();
      return;
    }
    if (view === "bossBattle") {
      if (bossIndex < bossQuestions[state.difficulty].length - 1) {
        setBossIndex((i) => i + 1);
        resetQuestion();
      } else {
        setState((s) => completeBoss(s, mistakes, Math.max(0, Date.now() - startedAt.current)));
        setView("bossResult");
      }
    } else {
      setEarnedPower(!state.scores[stageId]);
      setState((s) =>
        completeStage(s, stageId, mistakes, Math.max(0, Date.now() - startedAt.current)),
      );
      setView("result");
    }
  };
  const useHint = () => {
    if (hint || state.powerUps < 1) return;
    setHint(true);
    setState(consumePower);
  };
  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setToast("Fullscreen is unavailable in this window. Try opening the app in its own tab.");
    }
  };
  return (
    <div className="academy-viewport">
      <div className="desktop-notice">
        <GraduationCap size={60} />
        <h1>Sky Academy</h1>
        <p>Open on a desktop or classroom display.</p>
      </div>
      <div className="game-stage" ref={setStageElement}>
        <header className="topbar">
          <Button
            variant="ghost"
            className="academy-brand"
            onClick={() => go("dashboard")}
            aria-label="Sky Academy dashboard"
          >
            <span className="brand-icon">
              <GraduationCap size={27} />
            </span>
            <span>
              Sky Academy<small>MY CLASSES · CHAPTER 1</small>
            </span>
          </Button>
          <span className="topbar-divider" />
          <Button
            variant="ghost"
            className="topbar-team"
            onClick={() => openPanel("profiles")}
            title={student.name}
          >
            <ProfileAvatar avatar={student.avatar} small />
            <span className="topbar-profile-name">{student.name}</span>
          </Button>
          <span className="top-level">
            {difficulty?.name} <strong>{difficulty?.level}</strong>
          </span>
          <div className="topbar-rewards">
            <span title="Chapter stars">
              <Star className="reward-star" size={21} />
              <strong>{totalStars(state)}</strong>
            </span>
            <Button
              variant="ghost"
              className="power-count"
              title="Open your power-up inventory"
              aria-label={`${inventoryTotal(state.rewards)} power-ups — open inventory`}
              onClick={() => go("inventory")}
            >
              <Zap size={20} />
              <strong>{inventoryTotal(state.rewards)}</strong>
            </Button>
          </div>
          <div className="topbar-tools">
            <Button
              variant="ghost"
              size="icon"
              title={state.music ? "Turn music off" : "Turn music on"}
              aria-label={state.music ? "Turn music off" : "Turn music on"}
              aria-pressed={state.music}
              onClick={() => setState((s) => ({ ...s, music: !s.music }))}
            >
              {state.music ? <Music2 /> : <VolumeX />}
            </Button>
            <Volume2 size={16} className="volume-symbol" />
            <input
              className="volume-slider"
              aria-label="Music volume"
              type="range"
              min={0}
              max={100}
              value={state.volume}
              onChange={(e) => setState((s) => ({ ...s, volume: Number(e.target.value) }))}
            />
            <span className="topbar-divider short" />
            <Button
              variant="ghost"
              size={fullscreen ? "default" : "icon"}
              aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              title={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              onClick={() => void toggleFullscreen()}
            >
              {fullscreen ? (
                <>
                  <Minimize />
                  Exit fullscreen
                </>
              ) : (
                <Maximize />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Settings"
              title="Settings"
              onClick={() => setModal("settings")}
            >
              <Settings />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Teacher dashboard"
              title="Teacher dashboard"
              onClick={() => go("dashboard")}
            >
              <Home />
            </Button>
          </div>
        </header>
        <main className="stage-main">
          {view === "dashboard" && (
            <TeacherDashboard
              app={app}
              state={state}
              teacherMode={teacherMode}
              onPanel={openPanel}
              onStart={() => setView(state.prologueSeen ? "map" : "prologue")}
              onLesson={visitLesson}
              onBoss={visitBoss}
              onDifficulty={(id) => setState((s) => ({ ...s, difficulty: id }))}
              onLearning={openLearning}
              onSettings={() => setModal("settings")}
              onAssessment={() => setView("assessment")}
              onExport={exportClassroom}
              onTeacherAction={teacherAction}
              onInventory={() => setView("inventory")}
              onAchievements={() => setView("achievements")}
            />
          )}
          {view === "map" && (
            <ClassroomMap
              state={state}
              dashboard={false}
              studentName={student.name}
              studentAvatar={student.avatar}
              onProfiles={() => openPanel("profiles")}
              onStart={() => setView(state.prologueSeen ? "map" : "prologue")}
              onLesson={visitLesson}
              onBoss={visitBoss}
              onDifficulty={(id) => {
                setState((s) => ({ ...s, difficulty: id }));
                setToast(
                  `${difficulties.find((d) => d.id === id)?.name} selected. Ready for your class.`,
                );
              }}
              onLearning={openLearning}
              onSettings={() => setModal("settings")}
              onAssessment={() => setView("assessment")}
            />
          )}
          {view === "prologue" && (
            <StoryPanel
              art={narrativeArt.prologue}
              eyebrow="PROLOGUE · A NEW SCHOOL DAY"
              title="Welcome to the sky."
              action="Let’s explore"
              onAction={() => {
                setState((s) => ({ ...s, prologueSeen: true }));
                setView("map");
              }}
              onBack={() => setView("map")}
            >
              <p>
                High above the clouds, the academy’s class timetable has broken into glowing pieces
                from its brass projector. The teacher and classmates need your team’s help to put
                the school day back in order.
              </p>
              <p>
                Meet Amina, Leo, Mei, and Yusuf. Together, you’ll explore eight learning islands,
                share your ideas, and help the academy’s clockwork observatory get ready for the
                end-of-day celebration.
              </p>
              <div className="story-callout">
                <Users size={22} />
                <span>One class. One team. A whole sky to explore.</span>
              </div>
            </StoryPanel>
          )}
          {view === "story" && lesson && (
            <StoryPanel
              art={stageArt[stageId] ?? narrativeArt.prologue}
              eyebrow={`ISLAND 0${stageId} · ${lesson.place.toUpperCase()}`}
              title={lesson.title}
              action="Start activity"
              onAction={() => startActivity()}
              onBack={() => setView("map")}
            >
              <p>{lesson.story}</p>
              <div className="word-callout">
                <BookOpen size={24} />
                <div>
                  <strong>{lesson.word}</strong>
                  <span>{lesson.meaning}</span>
                </div>
              </div>
              <span className="sample-label">
                Temporary lesson · {difficulty?.name} {difficulty?.level}
              </span>
            </StoryPanel>
          )}
          {view === "stage" && lesson && engineStages[stageId] && (
            <StageEngine
              key={`${stageId}-${state.difficulty}`}
              stage={engineStages[stageId]}
              title={lesson.title}
              place={lesson.place}
              art={stageArt[stageId] ?? narrativeArt.prologue}
              difficulty={state.difficulty}
              levelLabel={`${difficulty?.name ?? ""} ${difficulty?.level ?? ""}`}
              studentName={student.name}
              teacherMode={teacherMode}
              rewards={state.rewards}
              rewardPreview={rewardPreview && teacherMode}
              firstCompletion={!state.scores[stageId]}
              bestScore={state.stages[stageId]?.bestScore ?? 0}
              voiceURI={state.voiceURI}
              speechVolume={state.speechVolume}
              session={state.sessions[stageId]}
              container={stageElement}
              onStartAttempt={() => setState((s) => startAttempt(s, stageId))}
              onComplete={(points, total, elapsed, outcomes) =>
                setState((s) => completeLearningStage(s, stageId, points, total, elapsed, outcomes, Date.now(), s.difficulty))
              }
              onSession={(session) => setState((s) => saveStageSession(s, stageId, session))}
              onSaveDraft={(activityId, draft) =>
                setState((s) => saveWritingDraft(s, activityId, draft))
              }
              onSpendPower={(id: PowerUpId, source) => {
                if (rewardPreview && teacherMode) {
                  setToast(`Teacher preview: ${id} applied without changing inventory.`);
                  return;
                }
                setState((s) => ({
                  ...s,
                  rewards: spendPowerUp(
                    s.rewards,
                    id,
                    source,
                    Date.now(),
                    `spend:${source}:${id}:${Date.now()}:${Math.random().toString(36).slice(2)}`,
                  ),
                }));
              }}
              onRecovery={(activityId) =>
                setState((s) => ({
                  ...s,
                  rewards: recordRecovery(s.rewards, activityId, s.difficulty, Date.now()),
                }))
              }
              onDirty={setStageDirty}
              onExit={() => setView("map")}
              onNext={() => (stageId < 8 ? visitLesson(stageId + 1) : visitBoss())}
              nextLabel={stageId < 8 ? "Next island" : "Visit observatory"}
            />
          )}
          {view === "bossStory" && (
            <StoryPanel
              art={narrativeArt.approach}
              eyebrow="CHAPTER BOSS · MUDDLE OBSERVATORY"
              title="A final team challenge."
              action="Enter the observatory"
              onAction={() => startActivity(true)}
              onBack={() => setView("map")}
            >
              <p>
                The Muddle Master has scrambled the final timetable! This friendly clockwork owl
                needs your class’s help to sort the pieces outside Muddle Observatory.
              </p>
              <p>
                Bring together what you’ve learned about introductions, subjects, and timetables.
                Answer three questions together to get the gears turning.
              </p>
              <div className="story-callout">
                <Telescope size={24} />
                <span>No rush. Great ideas take teamwork.</span>
              </div>
              <span className="sample-label">Temporary boss challenge · {difficulty?.level}</span>
            </StoryPanel>
          )}
          {(view === "activity" || view === "bossBattle") && question && (
            <section className="activity-view">
              <div className="activity-content">
                <div className="activity-heading">
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Leave activity"
                    title="Leave activity"
                    onClick={() => go("map")}
                  >
                    <ArrowLeft />
                  </Button>
                  <span className="eyebrow">
                    {view === "bossBattle"
                      ? `OBSERVATORY · GEAR ${bossIndex + 1} OF 3`
                      : `ISLAND 0${stageId} OF 08 · ${lesson?.place.toUpperCase()}`}
                  </span>
                  <span className="activity-level">{difficulty?.level}</span>
                </div>
                <div className="activity-progress">
                  <div
                    className={
                      view === "bossBattle"
                        ? `boss-progress boss-step-${bossIndex}`
                        : "single-progress"
                    }
                  />
                </div>
                <span className="sample-label">Temporary lesson · Choose one answer together</span>
                <h1>{question.prompt}</h1>
                {view === "activity" && (
                  <div className="question-vocabulary-strip">
                    {(stageVocabulary[stageId] ?? []).map((id) => {
                      const item = vocabulary.find((v) => v.id === id);
                      return item ? (
                        <span key={id}>
                          <ArtImage square art={{ src: item.image, alt: item.alt }} />
                          <strong>{item.word}</strong>
                        </span>
                      ) : null;
                    })}
                  </div>
                )}
                <div className="answer-options">
                  {question.options.map((option, i) => (
                    <Button
                      key={option}
                      variant="sky"
                      className={`answer-option ${selected === i ? (correct ? "answer-correct" : "answer-wrong") : ""}`}
                      disabled={selected !== null && selected !== i}
                      onClick={() => answer(i)}
                    >
                      <span className="answer-letter">{String.fromCharCode(65 + i)}</span>
                      <span>{option}</span>
                      {selected === i && (correct ? <Check /> : <X />)}
                    </Button>
                  ))}
                </div>
                <div
                  className={`answer-feedback ${selected === null ? "" : correct ? "feedback-correct" : "feedback-wrong"}`}
                  aria-live="polite"
                >
                  {selected === null ? (
                    hint ? (
                      <>
                        <Lightbulb size={20} />
                        {question.hint}
                      </>
                    ) : (
                      <>
                        <Users size={20} />
                        Let’s hear your class’s ideas.
                      </>
                    )
                  ) : correct ? (
                    <>
                      <Check size={22} />
                      Great thinking! You’ve got it.
                    </>
                  ) : (
                    <>
                      <Lightbulb size={22} />
                      Not quite. Talk it over and try again.
                    </>
                  )}
                </div>
                <div className="activity-actions">
                  <Button
                    variant="outline"
                    onClick={useHint}
                    disabled={hint || state.powerUps < 1 || selected !== null}
                  >
                    <Zap />
                    {hint ? "Clue revealed" : `Reveal a clue (${state.powerUps})`}
                  </Button>
                  <Button
                    variant="adventure"
                    disabled={selected === null}
                    onClick={continueActivity}
                  >
                    {selected !== null && !correct
                      ? "Try again"
                      : view === "bossBattle" && bossIndex < 2
                        ? "Next gear"
                        : "Continue"}
                    <ArrowRight />
                  </Button>
                </div>
              </div>
              <div className="activity-art">
                <ArtImage
                  art={
                    view === "bossBattle"
                      ? bossArt[bossMood(bossIndex)]
                      : (stageArt[stageId] ?? narrativeArt.prologue)
                  }
                  eager
                />
                {view === "bossBattle" && (
                  <div className="boss-state-label">
                    <strong>The Muddle Master</strong>
                    <span>
                      {bossMood(bossIndex) === "full"
                        ? "Full health · Feeling confident"
                        : bossMood(bossIndex) === "rage"
                          ? "Rage · Comically flustered"
                          : "Low health · Almost sorted"}
                    </span>
                    <progress max={3} value={3 - bossIndex} />
                  </div>
                )}
                <div className="activity-art-caption">
                  <Sparkles size={24} />
                  <h2>{view === "bossBattle" ? "Better together." : "Every idea matters."}</h2>
                  <p>
                    {view === "bossBattle"
                      ? "Three gears. One brilliant team."
                      : "Think. Share. Discover."}
                  </p>
                </div>
              </div>
            </section>
          )}
          {view === "result" && (
            <section className="result-view">
              <span className="eyebrow">ISLAND 0{stageId} · ADVENTURE COMPLETE</span>
              <div className="result-emblem">
                <Flag size={56} />
              </div>
              <Stars count={Math.max(1, 3 - mistakes)} />
              <h1>Wonderful work, {student.name}!</h1>
              <p>You explored {lesson?.place}. A new discovery is yours.</p>
              <div className="result-rewards">
                <span>
                  <Star size={23} />
                  {Math.max(1, 3 - mistakes)} stars this round
                </span>
                <span>
                  <Zap size={23} />
                  {earnedPower ? "+1 power-up" : "Best score saved"}
                </span>
              </div>
              <div className="result-actions">
                <Button variant="outline" onClick={() => setView("map")}>
                  <Compass />
                  Back to map
                </Button>
                <Button
                  variant="adventure"
                  onClick={() => (stageId < 8 ? visitLesson(stageId + 1) : visitBoss())}
                >
                  {stageId < 8 ? "Next island" : "Visit observatory"}
                  <ArrowRight />
                </Button>
              </div>
              <span className="sample-label">{completed}/8 learning islands explored</span>
            </section>
          )}
          {view === "bossResult" && (
            <section className="result-view">
              <span className="eyebrow">CHAPTER BOSS COMPLETE</span>
              <div className="result-emblem boss-emblem">
                <Trophy size={60} />
              </div>
              <span className="chapter-pill">ACADEMY CHAMPION</span>
              <h1>The observatory is ready!</h1>
              <p>
                Three gears are turning, thanks to your class.
                <br />
                That’s what a little curiosity and teamwork can do.
              </p>
              <div className="result-rewards">
                <span>
                  <Check />
                  {completed} islands explored
                </span>
                <span>
                  <Telescope />
                  Observatory restored
                </span>
              </div>
              <Button
                variant="adventure"
                size="lg"
                onClick={() => {
                  setState((s) => ({ ...s, epilogueSeen: true }));
                  setView("epilogue");
                }}
              >
                See how our story ends
                <ArrowRight />
              </Button>
            </section>
          )}
          {view === "epilogue" && (
            <StoryPanel
              art={narrativeArt.epilogue}
              eyebrow="EPILOGUE · THE SKY IS ONLY THE BEGINNING"
              title="Look how far we’ve come."
              action="Our can-do reflection"
              onAction={() => setView("assessment")}
              onBack={() => setView("map")}
            >
              <p>
                The academy is restored! The classmates share a halal picnic of fruit, vegetable
                sandwiches, and juice at sunset, and proudly present their balanced class schedule.
              </p>
              <p>
                “We all brought something different,” says Mei. “And we learned so much together!”
              </p>
              <div className="story-callout">
                <Trophy size={25} />
                <span>
                  Your team explored {completed} islands and completed the observatory challenge.
                </span>
              </div>
              <p>Take a moment to celebrate what your class can do now.</p>
            </StoryPanel>
          )}
          {view === "inventory" && (
            <InventoryView
              state={state}
              studentName={student.name}
              onBack={() => setView("dashboard")}
              onMap={() => setView("map")}
            />
          )}
          {view === "achievements" && (
            <AchievementGallery state={state} onBack={() => setView("dashboard")} />
          )}
          {view === "learning" && (
            <LearningMenu
              state={state}
              studentName={student.name}
              studentAvatar={student.avatar}
              onManage={() => openPanel("profiles")}
              onVoice={(voiceURI) => setState((s) => ({ ...s, voiceURI }))}
              onSpeechVolume={(speechVolume) => setState((s) => ({ ...s, speechVolume }))}
              tab={tab}
              setTab={setTab}
              onBack={() => setView("dashboard")}
              onLesson={visitLesson}
              onBoss={visitBoss}
              onAssessment={() => setView("assessment")}
              onAchievements={() => setView("achievements")}
              onPrologue={() => setView("prologue")}
              onEpilogue={() => {
                setState((s) => ({ ...s, epilogueSeen: true }));
                setView("epilogue");
              }}
            />
          )}
          {view === "assessment" && (
            <Assessment
              state={state}
              onChoose={(id, value) =>
                setState((s) => ({ ...s, assessment: { ...s.assessment, [id]: value } }))
              }
              onFinish={() => {
                setToast("Your class reflection is saved. Wonderful work together!");
                setView("dashboard");
              }}
              onBack={() => setView("dashboard")}
            />
          )}
        </main>
        <footer className="stage-footer">
          <nav aria-label="Main navigation">
            <Button
              variant="ghost"
              className={view === "dashboard" ? "footer-active" : ""}
              onClick={() => go("dashboard")}
            >
              <Home size={16} />
              Dashboard
            </Button>
            <Button
              variant="ghost"
              className={view === "map" ? "footer-active" : ""}
              onClick={() => go("map")}
            >
              <Compass size={16} />
              Chapter map
            </Button>
            <Button
              variant="ghost"
              className={view === "inventory" ? "footer-active" : ""}
              onClick={() => go("inventory")}
            >
              <Zap size={16} />
              Inventory
            </Button>
            <Button
              variant="ghost"
              className={view === "achievements" ? "footer-active" : ""}
              onClick={() => go("achievements")}
            >
              <Trophy size={16} />
              Achievements
            </Button>
            <Button
              variant="ghost"
              className={view === "learning" ? "footer-active" : ""}
              onClick={() => openLearning()}
            >
              <BookOpen size={16} />
              Learning menu
            </Button>
          </nav>
          <span className={teacherMode ? "teacher-badge" : "footer-message"}>
            {teacherMode ? (
              <>
                <ShieldIcon />
                Teacher controls active
              </>
            ) : (
              <>
                <span className="saved-dot" />
                {storageError ? "Progress not saved" : "Your adventure is saved on this device"}
              </>
            )}
          </span>
          <span className="chapter-next" aria-disabled="true">
            Chapter 2 — coming later <LockIcon />
          </span>
        </footer>
        <AcademyModal
          title={modal === "settings" ? "Classroom settings" : "Leave this activity?"}
          description={
            modal === "settings"
              ? "Make the classroom feel just right."
              : "This question will restart next time. Completed islands and rewards are safe."
          }
          open={modal !== null}
          onClose={() => setModal(null)}
          container={stageElement}
        >
          {modal === "settings" && (
            <div className="settings-content">
              <div className="setting-row">
                <div>
                  <strong>Background music</strong>
                  <small>A gentle academy melody</small>
                </div>
                <Button
                  variant={state.music ? "adventure" : "outline"}
                  aria-pressed={state.music}
                  onClick={() => setState((s) => ({ ...s, music: !s.music }))}
                >
                  {state.music ? <Music2 /> : <VolumeX />}
                  {state.music ? "On" : "Off"}
                </Button>
              </div>
              <div className="setting-row">
                <label htmlFor="settings-volume">
                  <strong>Music volume</strong>
                  <small>{state.volume}%</small>
                </label>
                <input
                  id="settings-volume"
                  aria-label="Settings music volume"
                  type="range"
                  min={0}
                  max={100}
                  value={state.volume}
                  onChange={(e) => setState((s) => ({ ...s, volume: Number(e.target.value) }))}
                />
              </div>
              <div className="setting-difficulty">
                <strong>Class difficulty</strong>
                <div>
                  {difficulties.map((d) => (
                    <Button
                      key={d.id}
                      variant={state.difficulty === d.id ? "adventure" : "outline"}
                      aria-pressed={state.difficulty === d.id}
                      disabled={view === "activity" || view === "bossBattle" || view === "stage"}
                      onClick={() => setState((s) => ({ ...s, difficulty: d.id }))}
                    >
                      {d.name} {d.level}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="setting-row">
                <div>
                  <strong>Classroom display</strong>
                  <small>{fullscreen ? "Fullscreen is active" : "Ready for the big screen"}</small>
                </div>
                <Button variant="outline" onClick={() => void toggleFullscreen()}>
                  {fullscreen ? <Minimize /> : <Maximize />}
                  {fullscreen ? "Exit fullscreen" : "Fullscreen"}
                </Button>
              </div>
              <div className="teacher-settings">
                <div>
                  <strong>Teacher PIN</strong>
                  <Button variant="outline" size="sm" onClick={() => openPanel("change-pin")}>
                    Change PIN
                  </Button>
                  <Button variant="link" size="sm" onClick={() => openPanel("recovery")}>
                    Forgot PIN?
                  </Button>
                </div>
                <small>Classroom convenience lock only — not security authentication.</small>
                <div className="settings-progress-buttons">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openPanel(teacherMode ? "reset-difficulty" : "pin")}
                  >
                    Reset Current Difficulty
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openPanel(teacherMode ? "reset-student" : "pin")}
                  >
                    Reset Current Student
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openPanel(teacherMode ? "reset-all" : "pin")}
                  >
                    Reset Everything
                  </Button>
                </div>
              </div>
              <Button
                variant="adventure"
                className="settings-done"
                onClick={() => {
                  setModal(null);
                  setToast("Classroom settings saved.");
                }}
              >
                <Check />
                Done
              </Button>
            </div>
          )}
          {modal === "leave" && (
            <div className="confirmation-actions">
              <Button variant="outline" onClick={() => setModal(null)}>
                Keep going
              </Button>
              <Button
                variant="adventure"
                onClick={() => {
                  resetQuestion();
                  setMistakes(0);
                  setView(pendingView);
                  setModal(null);
                }}
              >
                Leave activity
                <ArrowRight />
              </Button>
            </div>
          )}
        </AcademyModal>
        <Management
          panel={managementPanel}
          setPanel={setManagementPanel}
          app={app}
          setApp={setApp}
          restoreApp={restoreApp}
          teacherMode={teacherMode}
          setTeacherMode={setTeacherMode}
          notify={setToast}
          onChanged={() => {
            setView("dashboard");
            resetQuestion();
            setMistakes(0);
          }}
          container={stageElement}
          rewardPreview={rewardPreview}
          setRewardPreview={setRewardPreview}
        />
        {celebrationQueue[0] && !managementPanel && (
          <AchievementCelebration
            record={celebrationQueue[0]}
            onSkip={skipCelebration}
          />
        )}
        {toast && !modal && !managementPanel && (
          <div className="academy-toast" role="status">
            <span className="toast-icon">
              <Check size={18} />
            </span>
            <span>{toast}</span>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Dismiss notification"
              onClick={() => setToast("")}
            >
              <X size={17} />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
function ShieldIcon() {
  return <KeyIcon />;
}
function KeyIcon() {
  return <GraduationCap size={14} />;
}
function LockIcon() {
  return <ChevronRight size={14} />;
}
