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
  Square,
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
import { difficulties, lessons } from "./content";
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
  type GameState,
} from "./state";
import { useAcademy } from "./use-academy";
import { AcademyModal, Stars, StoryPanel } from "./shared";
import { ClassroomMap } from "./map";
import { LearningMenu } from "./learning";
import { activeProfile, exportBackup } from "./profiles";
import { TeacherDashboard, ProfileAvatar, type ManagementPanel } from "./dashboard";
import { Management } from "./management";
import { ArtImage } from "./art-image";
import { narrativeArt, stageArt } from "./illustrations";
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
import { BossBattle, BossBriefing, createBossBattle } from "./boss-battle";
import { bossTasks } from "./boss-tasks";
import {
  applyBossPower,
  bossPowerUnavailable,
  bossRecoveredIndependently,
  newlyUsedBossPowers,
  bossMoodFor,
  type BossSession,
} from "./boss-progress";

import { Epilogue, CanDoAssessment, ChapterComplete } from "./chapter-views";
import { AudioSettingsPanel } from "./audio-panel";
import { classroomAudio, type MusicScene } from "./audio-manager";
import { audioPreferences } from "./audio-settings";
import { useAudioSnapshot } from "./speech";
import { chapterFinished, continueDestination, viewEpilogue, chooseConfidence, submitReflection, resetReflection } from "./chapter";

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
  | "epilogue"
  | "assessment"
  | "chapterComplete"
  | "learning"
  | "inventory"
  | "achievements";
type Modal = "settings" | "leave" | null;

function commitBossUpdate(state: GameState, next: BossSession, preview: boolean): GameState {
  const before = state.bossSession;
  if (!before || next === before) return state;
  let rewards = state.rewards;
  if (!preview) {
    for (const used of newlyUsedBossPowers(before, next)) {
      const taskId = bossTasks[state.difficulty][used.taskIndex]?.id ?? `item-${used.taskIndex + 1}`;
      rewards = spendPowerUp(
        rewards,
        used.id,
        `Muddle Observatory · item ${used.taskIndex + 1}`,
        Date.now(),
        `boss:${before.battleId}:${taskId}:${used.id}`,
      );
    }
  }
  if (bossRecoveredIndependently(before, next)) {
    const taskId = bossTasks[state.difficulty][before.current]?.id ?? `item-${before.current + 1}`;
    rewards = recordRecovery(rewards, taskId, state.difficulty, Date.now());
  }
  const updated = { ...state, bossSession: next, rewards };
  if (before.status !== "victory" && next.status === "victory") {
    return completeBoss(
      updated,
      next.items.filter((item) => item.resolved && !item.success).length,
      Math.max(0, Date.now() - next.startedAt),
    );
  }
  return updated;
}

function newBossBattleId(): string {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function Academy() {
  const { app, setApp, restoreApp, state, setState, storageError, loadError, ready } = useAcademy();
  const student = activeProfile(app);
  const chapterContext = useRef("");
  const [chapterPreview, setChapterPreview] = useState(false);
  const [audioOpen, setAudioOpen] = useState(false);
  const audioSnapshot = useAudioSnapshot();
  const audioProgress = useRef<{ context: string; transactions: number; achievements: number; hp: number; mood: string; bossStatus: string; chapter: boolean } | null>(null);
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
  const [earnedPower, setEarnedPower] = useState(false);
  const [stageDirty, setStageDirty] = useState(false);
  useEffect(() => classroomAudio.mount(), []);
  useEffect(() => { if (ready) classroomAudio.configure(audioPreferences(state)); }, [ready, state.masterSound, state.narration, state.music, state.soundEffects, state.voiceURI, state.speechVolume, state.volume, state.effectsVolume, state.speechRate]);
  useEffect(() => {
    if (!ready || !audioSnapshot.voices.length) return;
    const selected = audioSnapshot.voices.find(voice => voice.voiceURI === state.voiceURI) ?? audioSnapshot.voices[0];
    if (selected && state.voiceURI !== selected.voiceURI) setState(s => ({ ...s, voiceURI: selected.voiceURI }));
  }, [ready, audioSnapshot.voices, state.voiceURI]);
  useEffect(() => {
    classroomAudio.stopSpeech();
    const scene: MusicScene = view === "bossBattle" || view === "bossStory" ? "boss" : ["epilogue", "chapterComplete"].includes(view) ? "celebration" : ["stage", "activity", "story", "result"].includes(view) ? "stage" : "map";
    classroomAudio.setScene(scene);
  }, [view, app.activeProfileId, state.difficulty, stageId]);
  useEffect(() => { if (audioOpen || modal || managementPanel) classroomAudio.stopSpeech(); }, [audioOpen, modal, managementPanel]);
  useEffect(() => {
    const context = `${app.activeProfileId}:${state.difficulty}`;
    const next = { context, transactions: state.rewards.transactions.length, achievements: state.rewards.achievements.length, hp: state.bossSession?.hp ?? 225, mood: state.bossSession ? bossMoodFor(state.bossSession.hp, state.bossSession.current) : "full", bossStatus: state.bossSession?.status ?? "none", chapter: chapterFinished(state) };
    const previous = audioProgress.current;
    audioProgress.current = next;
    if (!previous || previous.context !== context) return;
    if (next.chapter && !previous.chapter) classroomAudio.effect("chapter");
    else if (next.bossStatus === "victory" && previous.bossStatus !== "victory") classroomAudio.effect("victory");
    else if (next.achievements > previous.achievements) classroomAudio.effect("achievement");
    else if (next.mood === "rage" && previous.mood !== "rage") classroomAudio.effect("rage");
    else if (next.hp < previous.hp) classroomAudio.effect("boss-hit");
    else if (next.transactions > previous.transactions) classroomAudio.effect("power");
  }, [state.rewards.transactions.length, state.rewards.achievements.length, state.bossSession, state.chapter.completedAt, app.activeProfileId, state.difficulty]);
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
      bossBattle: "Observatory Battle",
      epilogue: "Epilogue",
      assessment: "Can-Do Reflection",
      chapterComplete: "Chapter 1 Complete",
      learning: "Learning Menu",
      inventory: "Inventory",
      achievements: "Achievements",
    };
    document.title = `${titles[view]} | Sky Academy: My Classes`;
  }, [view]);
  useEffect(() => {
    if (!ready) return;
    const context = `${app.activeProfileId}:${state.difficulty}`;
    if (chapterContext.current !== context) {
      const first = !chapterContext.current;
      chapterContext.current = context;
      setChapterPreview(false);
      setView(first ? state.chapter.resume ?? "dashboard" : "dashboard");
      return;
    }
    if (chapterPreview) return;
    const resume = view === "epilogue" || view === "assessment" || view === "chapterComplete" ? view : null;
    if (state.chapter.resume !== resume) setState(s => ({ ...s, chapter: { ...s.chapter, resume } }));
  }, [ready, view, app.activeProfileId, state.difficulty, chapterPreview]);
  const skipCelebration = useCallback(() => setCelebrationQueue((queue) => queue.slice(1)), []);
  const difficulty = difficulties.find((d) => d.id === state.difficulty) ?? difficulties[1];
  const lesson = lessons.find((l) => l.id === stageId) ?? lessons[0];
  const question = lesson?.questions[state.difficulty];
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
  const openEpilogue = (preview = false, replay = false) => {
    if (preview && !teacherMode) return;
    if (!preview && !state.bossComplete) { setToast("Defeat the Muddle Master at this difficulty to unlock the epilogue."); return; }
    setChapterPreview(preview);
    if (replay && !preview) setState(s => viewEpilogue(s, 0, false, Date.now()));
    setView("epilogue");
  };
  const openAssessment = (preview = false) => {
    if (preview && !teacherMode) return;
    if (!preview && (!state.bossComplete || state.chapter.viewedAt === null)) { setToast("View the epilogue after restoring the timetable to begin Can-Do reflection."); return; }
    setChapterPreview(preview);
    if (!preview) setState(s => ({ ...s, rewards: markChecklistViewed(s.rewards, s.difficulty, Date.now(), openWritingSubmissions(s.sessions[8]?.drafts), 2) }));
    setView("assessment");
  };
  const continueAdventure = () => {
    const destination = continueDestination(state);
    setChapterPreview(false);
    if (destination.stageId !== undefined) setStageId(destination.stageId);
    setView(destination.view);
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
    if (!bossUnlocked(state)) {
      setToast("Complete Writing Workshop at this difficulty to unlock Muddle Observatory.");
      return;
    }
    setView("bossStory");
  };
  const openPanel = (panel: ManagementPanel) => {
    if (panel === "rewards" && !teacherMode) {
      setManagementPanel("pin");
      return;
    }
    if (panel !== "pin" && (view === "activity" || view === "bossBattle" || (view === "stage" && stageDirty))) {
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
  const startActivity = () => {
    resetQuestion();
    setMistakes(0);
    startedAt.current = Date.now();
    setState((s) => startAttempt(s, stageId));
    setView("activity");
  };
  const startBoss = () => {
    setState((s) => ({
      ...startAttempt(s, "boss"),
      bossSession: createBossBattle(s.difficulty, newBossBattleId(), Date.now()),
    }));
    setView("bossBattle");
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
    setEarnedPower(!state.scores[stageId]);
    setState((s) =>
      completeStage(s, stageId, mistakes, Math.max(0, Date.now() - startedAt.current)),
    );
    setView("result");
  };
  const updateBoss = useCallback((update: BossSession | ((session: BossSession) => BossSession)) => {
    setState((s) => {
      if (!s.bossSession) return s;
      const next = typeof update === "function" ? update(s.bossSession) : update;
      return commitBossUpdate(s, next, rewardPreview && teacherMode);
    });
  }, [rewardPreview, teacherMode]);
  const useBossPower = (id: PowerUpId) => {
    setState((s) => {
      if (!s.bossSession) return s;
      const task = bossTasks[s.difficulty][s.bossSession.current];
      if (!task) return s;
      const preview = rewardPreview && teacherMode;
      if (bossPowerUnavailable(s.bossSession, task, id, s.rewards, preview)) return s;
      return commitBossUpdate(s, applyBossPower(s.bossSession, task, id), preview);
    });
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
      <div className="game-stage" ref={setStageElement} onClickCapture={event => {
        const target = event.target;
        if (target instanceof Element && target.closest(".difficulty-options button, .vocabulary-filter button")) classroomAudio.effect("selection");
      }}>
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
              title={state.masterSound ? "Mute classroom sound" : "Unmute classroom sound"}
              aria-label={state.masterSound ? "Mute classroom sound" : "Unmute classroom sound"}
              aria-pressed={!state.masterSound}
              onClick={() => setState(s => ({ ...s, masterSound: !s.masterSound }))}
            >
              {state.masterSound ? <Volume2 /> : <VolumeX />}
            </Button>
            <span className="audio-quick-state">{state.masterSound ? "On" : "Off"}</span>
            <Button variant="ghost" size="icon" title="Audio Settings" aria-label="Audio Settings" onClick={() => setAudioOpen(true)}><Music2 /></Button>
            {audioSnapshot.speaking && <Button variant="ghost" size="icon" title="Stop Audio" aria-label="Stop Audio" onClick={classroomAudio.stopAll}><Square /></Button>}
            {ready && state.masterSound && audioSnapshot.needsGesture && <Button className="audio-enable-control" variant="outline" size="sm" onClick={() => void classroomAudio.enable()}><Volume2 /> Enable classroom audio</Button>}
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
              onStart={continueAdventure}
              onLesson={visitLesson}
              onBoss={visitBoss}
              onDifficulty={(id) => setState((s) => ({ ...s, difficulty: id }))}
              onLearning={openLearning}
              onSettings={() => setModal("settings")}
              onAssessment={() => openAssessment()}
              onExport={exportClassroom}
              onTeacherAction={teacherAction}
              onEpilogue={() => openEpilogue()}
              onPreviewEpilogue={() => openEpilogue(true)}
              onPreviewAssessment={() => openAssessment(true)}
              onInventory={() => setView("inventory")}
              onAchievements={() => setView("achievements")}
            />
          )}
          {view === "map" && (
            <ClassroomMap
              state={state}
              onEpilogue={() => openEpilogue()}
              dashboard={false}
              studentName={student.name}
              studentAvatar={student.avatar}
              onProfiles={() => openPanel("profiles")}
              onStart={continueAdventure}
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
              onAssessment={() => openAssessment()}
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
              onRequestTeacher={() => openPanel("pin")}
              onDirty={setStageDirty}
              onExit={() => setView("map")}
              onNext={() => (stageId < 8 ? visitLesson(stageId + 1) : visitBoss())}
              nextLabel={stageId < 8 ? "Next island" : "Visit observatory"}
            />
          )}
          {view === "bossStory" && (
            <BossBriefing
              difficulty={state.difficulty}
              session={state.bossSession}
              complete={state.bossComplete}
              onStart={() => state.bossSession ? setView("bossBattle") : startBoss()}
              onBack={() => setView("map")}
            />
          )}
          {view === "bossBattle" && state.bossSession && (
            <BossBattle
              key={`${app.activeProfileId}-${state.difficulty}-${state.bossSession.battleId}`}
              difficulty={state.difficulty}
              session={state.bossSession}
              rewards={state.rewards}
              teacherMode={teacherMode}
              rewardPreview={rewardPreview}
              voiceURI={state.voiceURI}
              speechVolume={state.speechVolume}
              musicVolume={state.volume}
              container={stageElement}
              onUpdate={updateBoss}
              onPower={useBossPower}
              onEpilogue={() => openEpilogue()}
              onRetry={startBoss}
              onExit={() => setView("map")}
              onRequestTeacher={() => openPanel("pin")}
            />
          )}
          {view === "activity" && question && (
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
                    {`ISLAND 0${stageId} OF 08 · ${lesson?.place.toUpperCase()}`}
                  </span>
                  <span className="activity-level">{difficulty?.level}</span>
                </div>
                <div className="activity-progress">
                  <div className="single-progress" />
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
                    {selected !== null && !correct ? "Try again" : "Continue"}
                    <ArrowRight />
                  </Button>
                </div>
              </div>
              <div className="activity-art">
                <ArtImage art={stageArt[stageId] ?? narrativeArt.prologue} eager />
                <div className="activity-art-caption">
                  <Sparkles size={24} />
                  <h2>Every idea matters.</h2>
                  <p>Think. Share. Discover.</p>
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
          {view === "epilogue" && (state.bossComplete || (chapterPreview && teacherMode)) && (
            <Epilogue key={`${student.id}-${state.difficulty}-${chapterPreview}`} state={state} studentName={student.name} preview={chapterPreview && teacherMode} onBack={() => { setChapterPreview(false); setView("map"); }} onPanel={(panel, conclusion) => setState(s => viewEpilogue(s, panel, conclusion, Date.now(), chapterPreview))} onReflection={() => openAssessment(chapterPreview)} />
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
              onAssessment={() => openAssessment()}
              onAchievements={() => setView("achievements")}
              onPrologue={() => setView("prologue")}
              onEpilogue={() => openEpilogue()}
            />
          )}
          {view === "assessment" && ((state.bossComplete && state.chapter.viewedAt !== null) || (chapterPreview && teacherMode)) && (
            <CanDoAssessment key={`${student.id}-${state.difficulty}-${chapterPreview}`} state={state} studentName={student.name} preview={chapterPreview && teacherMode} teacherMode={teacherMode} container={stageElement} onBack={() => { setChapterPreview(false); setView("dashboard"); }} onChoose={(index, rating) => setState(s => chooseConfidence(s, index, rating, Date.now(), chapterPreview))} onSubmit={() => {
              if (chapterPreview) return;
              const now = Date.now();
              setState(s => submitReflection(s, student.id, now, `reflection-${student.id}-${s.difficulty}-${now}-${Math.random().toString(36).slice(2)}`));
              setView("chapterComplete");
            }} onReset={() => { if (teacherMode && !chapterPreview) setState(s => resetReflection(s, Date.now())); }} />
          )}
          {view === "chapterComplete" && chapterFinished(state) && <ChapterComplete state={state} studentName={student.name} onDashboard={() => setView("dashboard")} onReview={() => openAssessment()} onEpilogue={() => openEpilogue(false, true)} onExport={exportClassroom} />}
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
        <AudioSettingsPanel settings={audioPreferences(state)} onChange={patch => setState(s => ({ ...s, ...patch }))} open={audioOpen} onClose={() => setAudioOpen(false)} container={stageElement} teacherMode={teacherMode} />
        <AcademyModal
          title={modal === "settings" ? "Classroom settings" : "Leave this activity?"}
          description={
            modal === "settings"
              ? "Make the classroom feel just right."
              : view === "bossBattle"
                ? "Your exact item, HP, attempts, and power-ups are saved. Return whenever your class is ready."
                : "This question will restart next time. Completed islands and rewards are safe."
          }
          open={modal !== null}
          onClose={() => setModal(null)}
          container={stageElement}
        >
          {modal === "settings" && (
            <div className="settings-content">
              <div className="setting-row"><div><strong>Classroom audio</strong><small>English voices, gentle music and sound effects</small></div><Button variant="outline" onClick={() => { setModal(null); setAudioOpen(true); }}><Volume2 /> Audio Settings</Button></div>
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
                {view === "bossBattle" ? "Save and leave" : "Leave activity"}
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
