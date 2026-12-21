import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  GraduationCap,
  Home,
  Layers,
  Maximize,
  Minimize,
  Music2,
  Settings,
  Sparkles,
  Square,
  Star,
  Telescope,
  Trophy,
  CircleHelp,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { chapterOne, chapterLessons as lessons, chapterStageDefinitions as engineStages, chapterBossTasks as bossTasks } from "./chapter-content/manifest";
import { TeacherGuidePanel } from "./teacher-guide-panel";
import { ContentAuditPanel } from "./content-audit-panel";
const { difficulties } = chapterOne;
import {
  bossUnlocked,
  completeBoss,
  completeLearningStage,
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
import { activeChapterId, activeProfile, chapterTwoProgress, exportBackup, setActiveChapter, updateChapterTwo } from "./profiles";
import { ChapterHub, type ChapterSummary } from "./chapter-hub";
import { ChapterTwoMap, ChapterTwoPrologue } from "./chapter-two-map";
import { ChapterTwoLearningMenu } from "./chapter-two-learning";
import { ChapterTwoStageView } from "./chapter-two-stage-view";
import { chapterTwo, chapterTwoAsset, chapterTwoStagePlayable, type ChapterTwoStage } from "./chapter-content/chapter-two";
import { chapterTwoBossUnlocked, chapterTwoDestination, chapterTwoFinished, chapterTwoStageUnlocked, chapterTwoStars, freshChapterTwo, rateChapterTwoCanDo, submitChapterTwoCanDo, viewChapterTwoEpilogue, type ChapterId } from "./chapter-two-progress";
import { TeacherDashboard, ProfileAvatar, type ManagementPanel } from "./dashboard";
import { Management } from "./management";
import { ArtImage } from "./art-image";
import { narrativeArt, stageArt } from "./illustrations";
import { vocabulary, stageVocabulary } from "./vocabulary";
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
import {
  applyBossPower,
  bossPowerUnavailable,
  bossRecoveredIndependently,
  newlyUsedBossPowers,
  bossMoodFor,
  chapterTwoBossMood,
  type BossSession,
} from "./boss-progress";
import { applyChapterTwoBossPower, commitChapterTwoBoss, startChapterTwoBattle } from "./chapter-two-boss-flow";
import { ChapterTwoCanDo, ChapterTwoComplete, ChapterTwoEpilogue, chapterTwoBossTheme } from "./chapter-two-finale";

import { Epilogue, CanDoAssessment, ChapterComplete } from "./chapter-views";
import { AudioSettingsPanel } from "./audio-panel";
import { classroomAudio, type MusicScene } from "./audio-manager";
import { audioPreferences } from "./audio-settings";
import { useAudioSnapshot } from "./speech";
import { chapterFinished, continueDestination, viewEpilogue, chooseConfidence, submitReflection, resetReflection } from "./chapter";

type View =
  | "dashboard"
  | "chapters"
  | "map"
  | "prologue"
  | "stage"
  | "bossStory"
  | "bossBattle"
  | "epilogue"
  | "assessment"
  | "chapterComplete"
  | "learning"
  | "inventory"
  | "achievements";
type Modal = "settings" | "leave" | "help" | null;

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
  const chapterId = activeChapterId(app);
  const ch2 = chapterTwoProgress(app);
  const [comingSoon, setComingSoon] = useState<ChapterTwoStage | null>(null);
  const chapterContext = useRef("");
  const [chapterPreview, setChapterPreview] = useState(false);
  const [audioOpen, setAudioOpen] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);
  const audioSnapshot = useAudioSnapshot();
  const audioProgress = useRef<{ context: string; transactions: number; achievements: number; hp: number; mood: string; bossStatus: string; chapter: boolean } | null>(null);
  const [teacherMode, setTeacherMode] = useState(false);
  const [rewardPreview, setRewardPreview] = useState(false);
  const [celebrationQueue, setCelebrationQueue] = useState<{ id: AchievementId; teacherGranted: boolean }[]>([]);
  const seenAchievements = useRef<Set<AchievementId> | null>(null);
  const celebrationContext = useRef("");
  const [managementPanel, setManagementPanel] = useState<ManagementPanel>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideRequested, setGuideRequested] = useState(false);
  const [view, setView] = useState<View>("dashboard");
  const [stageId, setStageId] = useState(1);
  const [ch2Order, setCh2Order] = useState(1);
  const [tab, setTab] = useState("Vocabulary");
  const [modal, setModal] = useState<Modal>(null);
  const [pendingView, setPendingView] = useState<View>("dashboard");
  const [stageElement, setStageElement] = useState<HTMLDivElement | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [toast, setToast] = useState("");
  const [stageDirty, setStageDirty] = useState(false);
  useEffect(() => {
    if (teacherMode && guideRequested) { setGuideOpen(true); setGuideRequested(false); }
    else if (!managementPanel && !teacherMode) setGuideRequested(false);
  }, [teacherMode, guideRequested, managementPanel]);
  useEffect(() => classroomAudio.mount(), []);
  useEffect(() => { if (ready) classroomAudio.configure(audioPreferences(state)); }, [ready, state.masterSound, state.narration, state.music, state.soundEffects, state.voiceURI, state.speechVolume, state.volume, state.effectsVolume, state.speechRate]);
  useEffect(() => {
    if (!ready || !audioSnapshot.voices.length) return;
    const selected = audioSnapshot.voices.find(voice => voice.voiceURI === state.voiceURI) ?? audioSnapshot.voices[0];
    if (selected && state.voiceURI !== selected.voiceURI) setState(s => ({ ...s, voiceURI: selected.voiceURI }));
  }, [ready, audioSnapshot.voices, state.voiceURI]);
  useEffect(() => {
    classroomAudio.stopSpeech();
    const scene: MusicScene = view === "bossBattle" || view === "bossStory" ? "boss" : ["epilogue", "chapterComplete"].includes(view) ? "celebration" : ["stage"].includes(view) ? "stage" : "map";
    classroomAudio.setScene(scene);
  }, [view, app.activeProfileId, state.difficulty, stageId]);
  useEffect(() => { if (audioOpen || auditOpen || guideOpen || modal || managementPanel) classroomAudio.stopSpeech(); }, [audioOpen, auditOpen, guideOpen, modal, managementPanel]);
  const activeBoss = chapterId === "ch2" ? ch2.bossSession : state.bossSession;
  const activeChapterDone = chapterId === "ch2" ? chapterTwoFinished(ch2) : chapterFinished(state);
  useEffect(() => {
    const context = `${app.activeProfileId}:${state.difficulty}:${chapterId}`;
    const mood = !activeBoss ? "full" : chapterId === "ch2" ? chapterTwoBossMood(activeBoss.hp) : bossMoodFor(activeBoss.hp, activeBoss.current);
    const next = { context, transactions: state.rewards.transactions.length, achievements: state.rewards.achievements.length, hp: activeBoss?.hp ?? 225, mood, bossStatus: activeBoss?.status ?? "none", chapter: activeChapterDone };
    const previous = audioProgress.current;
    audioProgress.current = next;
    if (!previous || previous.context !== context) return;
    if (next.chapter && !previous.chapter) classroomAudio.effect("chapter");
    else if (next.bossStatus === "victory" && previous.bossStatus !== "victory") classroomAudio.effect("victory");
    else if (next.achievements > previous.achievements) classroomAudio.effect("achievement");
    else if (next.mood === "rage" && previous.mood !== "rage") classroomAudio.effect("rage");
    else if (next.hp < previous.hp) classroomAudio.effect("boss-hit");
    else if (next.transactions > previous.transactions) classroomAudio.effect("power");
  }, [state.rewards.transactions.length, state.rewards.achievements.length, activeBoss, activeChapterDone, app.activeProfileId, state.difficulty, chapterId]);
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
      setToast(loadError || "This browser cannot save progress. Keep this tab open and export a JSON backup before leaving.");
  }, [storageError, loadError]);
  useEffect(() => {
    if (view === "map" && chapterId === "ch1")
      setState((s) => ({ ...s, rewards: markMapEntered(s.rewards, s.difficulty, Date.now()) }));
  }, [view, chapterId]);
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
      chapters: "Chapter Selector",
      map: "Chapter Map",
      prologue: "Prologue",
      stage: "Island Stage",
      bossStory: "Observatory Story",
      bossBattle: "Observatory Battle",
      epilogue: "Epilogue",
      assessment: "Can-Do Reflection",
      chapterComplete: chapterId === "ch2" ? "Chapter 2 Complete" : "Chapter 1 Complete",
      learning: "Learning Menu",
      inventory: "Inventory",
      achievements: "Achievements",
    };
    document.title = `${titles[view]} | Sky Academy: ${chapterId === "ch2" ? chapterTwo.title : chapterOne.title}`;
  }, [view, chapterId]);
  useEffect(() => {
    if (!ready) return;
    const context = `${app.activeProfileId}:${state.difficulty}`;
    if (chapterContext.current !== context) {
      const first = !chapterContext.current;
      chapterContext.current = context;
      setChapterPreview(false);
      if (first && state.chapter.resume) setApp(a => setActiveChapter(a, "ch1"));
      setView(first ? state.chapter.resume ?? "dashboard" : "chapters");
      return;
    }
    if (chapterPreview) return;
    const resume = chapterId === "ch1" && (view === "epilogue" || view === "assessment" || view === "chapterComplete") ? view : null;
    if (state.chapter.resume !== resume) setState(s => ({ ...s, chapter: { ...s.chapter, resume } }));
  }, [ready, view, app.activeProfileId, state.difficulty, chapterPreview, chapterId]);
  const skipCelebration = useCallback(() => setCelebrationQueue((queue) => queue.slice(1)), []);
  const difficulty = difficulties.find((d) => d.id === state.difficulty) ?? difficulties[1];
  const lesson = lessons.find((l) => l.id === stageId) ?? lessons[0];
  const go = (next: View) => {
    if (
      (view === "bossBattle" || (view === "stage" && stageDirty)) &&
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
    showChapterOne();
    if (replay && !preview) setState(s => viewEpilogue(s, 0, false, Date.now()));
    setView("epilogue");
  };
  const openAssessment = (preview = false) => {
    if (preview && !teacherMode) return;
    if (!preview && (!state.bossComplete || state.chapter.viewedAt === null)) { setToast("View the epilogue after restoring the timetable to begin Can-Do reflection."); return; }
    setChapterPreview(preview);
    showChapterOne();
    if (!preview) setState(s => ({ ...s, rewards: markChecklistViewed(s.rewards, s.difficulty, Date.now(), openWritingSubmissions(s.sessions[8]?.drafts), 2) }));
    setView("assessment");
  };
  const showChapterOne = () => setApp(a => setActiveChapter(a, "ch1"));
  const continueAdventure = () => {
    showChapterOne();
    const destination = continueDestination(state);
    setChapterPreview(false);
    if (destination.stageId !== undefined) setStageId(destination.stageId);
    setView(destination.view);
  };
  const visitLesson = (id: number) => {
    if (!isUnlocked(id, state)) {
      setToast(`Explore island ${id - 1} to unlock this island.`);
      return;
    }
    setStageId(id);
    if (!engineStages[id]) { setToast("This island is unavailable. Ask your teacher to run Content Audit."); return; }
    showChapterOne();
    setView("stage");
  };
  const visitBoss = () => {
    if (!bossUnlocked(state)) {
      setToast("Complete Writing Workshop at this difficulty to unlock Muddle Observatory.");
      return;
    }
    showChapterOne();
    setView("bossStory");
  };
  const chapterSummaries: ChapterSummary[] = [
    { id: "ch1", number: 1, title: chapterOne.title, subtitle: "School Subjects, Supplies & Schedules", boss: "The Muddle Master",
      stagesDone: Object.keys(state.scores).length, stars: totalStars(state), bossDefeated: state.bossComplete,
      canDo: chapterFinished(state) ? "Can-Do reflection submitted" : "Can-Do reflection not yet submitted",
      started: state.prologueSeen || Object.keys(state.scores).length > 0 },
    { id: "ch2", number: 2, title: chapterTwo.title, subtitle: chapterTwo.subtitle, boss: chapterTwo.boss.name,
      stagesDone: Object.keys(ch2.scores).length, stars: chapterTwoStars(ch2), bossDefeated: ch2.bossComplete,
      canDo: chapterTwoFinished(ch2) ? "Chapter 2 complete · Can-Do reflection submitted" : `${ch2.canDo.filter((r) => r !== null).length}/${chapterTwo.canDo.length} Can-Do goals rated`,
      started: ch2.prologueSeen || Object.keys(ch2.scores).length > 0 },
  ];
  const enterChapter = (id: ChapterId) => {
    if (id === "ch1") { continueAdventure(); return; }
    setApp(a => setActiveChapter(a, "ch2"));
    setChapterPreview(false);
    setView(chapterTwoView(ch2));
  };
  const chapterTwoView = (progress: typeof ch2): View => {
    const destination = chapterTwoDestination(progress);
    return destination === "bossBattle" ? "bossStory" : destination;
  };
  const visitChapterTwoBoss = () => {
    if (!chapterTwoBossUnlocked(ch2)) {
      setToast("Complete Stage 8 at this difficulty to unlock The Clutter Magpie.");
      return;
    }
    setView("bossStory");
  };
  const startChapterTwoBoss = () => {
    setApp((a) => startChapterTwoBattle(a, createBossBattle(a.settings.difficulty, newBossBattleId(), Date.now(), chapterTwo.boss.tasks)));
    setView("bossBattle");
  };
  const switchChapterTwoDifficulty = (id: typeof state.difficulty) => {
    setState((s) => ({ ...s, difficulty: id }));
    setView(chapterTwoView(student.chapters?.ch2[id] ?? freshChapterTwo()));
  };
  const openPanel = (panel: ManagementPanel) => {
    if (panel === "rewards" && !teacherMode) {
      setManagementPanel("pin");
      return;
    }
    if (panel !== "pin" && (view === "bossBattle" || (view === "stage" && stageDirty))) {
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
    if (action === "stages" && chapterId === "ch2") {
      setApp((a) => updateChapterTwo(a, (p) => ({ ...p, unlockAll: !p.unlockAll })));
      setToast(
        ch2.unlockAll
          ? "Normal Chapter 2 stage progression restored. Completed progress is kept."
          : "All Chapter 2 stages unlocked for this student and difficulty. No completion awarded.",
      );
    } else if (action === "stages") {
      setState((s) => ({ ...s, unlockAll: !s.unlockAll }));
      setToast(
        state.unlockAll
          ? "Normal stage progression restored. Completed progress is kept."
          : "All stages unlocked for this student and difficulty. No completion awarded.",
      );
    }
    if (action === "boss" && chapterId === "ch2") {
      setApp((a) => updateChapterTwo(a, (p) => ({ ...p, unlockBoss: !p.unlockBoss })));
      setToast(
        ch2.unlockBoss
          ? "Normal Clutter Magpie lock restored. Completed progress is kept."
          : "The Clutter Magpie unlocked for this student and difficulty. No stage results changed.",
      );
    } else if (action === "boss") {
      setState((s) => ({ ...s, unlockBoss: !s.unlockBoss }));
      setToast(
        state.unlockBoss
          ? "Normal boss lock restored. Completed progress is kept."
          : "Boss unlocked for this student and difficulty. No completion awarded.",
      );
    }
    if (action === "powers") openPanel("rewards");
  };
  const startBoss = () => {
    setState((s) => ({
      ...startAttempt(s, "boss"),
      bossSession: createBossBattle(s.difficulty, newBossBattleId(), Date.now()),
    }));
    setView("bossBattle");
  };
  const exportClassroom = () => {
    if (loadError) { setToast("The saved classroom is unreadable and has been kept unchanged. Import a known valid backup; do not export the empty recovery classroom as your backup."); return; }
    exportBackup(app);
    setToast("Classroom backup exported with all students and difficulties.");
  };
  const openChapterTwoStage = (stage: ChapterTwoStage) => {
    if (!chapterTwoStageUnlocked(stage.order, ch2)) {
      const previous = chapterTwo.stages.find((s) => s.order === stage.order - 1);
      setToast(`Complete Stage ${stage.order - 1}${previous ? `: ${previous.title}` : ""} to unlock this stage.`);
      return;
    }
    if (!chapterTwoStagePlayable(stage, state.difficulty)) {
      setView("map");
      setComingSoon(stage);
      return;
    }
    setCh2Order(stage.order);
    setView("stage");
  };
  const ch2Stage = chapterTwo.stages.find((s) => s.order === ch2Order);
  const openLearning = (nextTab = "Vocabulary") => {
    setTab(nextTab);
    go("learning");
  };
  const updateBoss = useCallback((update: BossSession | ((session: BossSession) => BossSession)) => {
    setState((s) => {
      if (!s.bossSession) return s;
      const next = typeof update === "function" ? update(s.bossSession) : update;
      return commitBossUpdate(s, next, rewardPreview && teacherMode);
    });
  }, [rewardPreview, teacherMode]);
  const updateChapterTwoBoss = useCallback((update: BossSession | ((session: BossSession) => BossSession)) => {
    setApp((a) => {
      const session = chapterTwoProgress(a).bossSession;
      if (!session) return a;
      return commitChapterTwoBoss(a, typeof update === "function" ? update(session) : update, rewardPreview && teacherMode, Date.now());
    });
  }, [rewardPreview, teacherMode, setApp]);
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
          <ContentAuditPanel teacherMode={teacherMode} open={auditOpen} container={stageElement} onClose={() => setAuditOpen(false)} />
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
              Sky Academy<small>{chapterId === "ch2" ? "FINDING THINGS · CHAPTER 2" : "MY CLASSES · CHAPTER 1"}</small>
            </span>
          </Button>
          <Button
            variant="ghost"
            className="topbar-chapter"
            onClick={() => go("chapters")}
            title="Open the chapter selector"
            aria-label={`Active chapter: Chapter ${chapterId === "ch2" ? 2 : 1}. Open the chapter selector`}
          >
            <Layers size={16} />
            <span>Ch {chapterId === "ch2" ? 2 : 1}</span>
            <strong>{chapterId === "ch2" ? chapterTwo.title : chapterOne.title}</strong>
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
            <span title={`Chapter ${chapterId === "ch2" ? 2 : 1} stars`}>
              <Star className="reward-star" size={21} />
              <strong>{chapterId === "ch2" ? chapterTwoStars(ch2) : totalStars(state)}</strong>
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
              size="icon"
              aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              title={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              onClick={() => void toggleFullscreen()}
            >
              {fullscreen ? <Minimize /> : <Maximize />}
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
              onStart={() => setView("chapters")}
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
              onTeacherGuide={() => { setToast(""); setGuideOpen(true); }}
              onContentAudit={() => { if (teacherMode) { setToast(''); setAuditOpen(true); } }}
              onInventory={() => setView("inventory")}
              onAchievements={() => setView("achievements")}
            />
          )}
          {view === "chapters" && (
            <ChapterHub
              chapters={chapterSummaries}
              activeChapterId={chapterId}
              studentName={student.name}
              studentAvatar={student.avatar}
              difficulty={state.difficulty}
              onDifficulty={(id) => setState((s) => ({ ...s, difficulty: id }))}
              onProfiles={() => openPanel("profiles")}
              onEnter={enterChapter}
            />
          )}
          {view === "map" && chapterId === "ch2" && (
            <ChapterTwoMap
              progress={ch2}
              difficulty={state.difficulty}
              studentName={student.name}
              studentAvatar={student.avatar}
              onProfiles={() => openPanel("profiles")}
              onStage={openChapterTwoStage}
              onBoss={visitChapterTwoBoss}
              onLearning={openLearning}
              onPrologue={() => setView("prologue")}
              onHub={() => setView("chapters")}
            />
          )}
          {view === "prologue" && chapterId === "ch2" && (
            <ChapterTwoPrologue
              key={`${student.id}-${state.difficulty}`}
              difficulty={state.difficulty}
              voiceURI={state.voiceURI}
              speechVolume={state.speechVolume}
              onFinish={() => {
                setApp((a) => updateChapterTwo(a, (p) => ({ ...p, prologueSeen: true })));
                setView("map");
              }}
              onBack={() => setView("map")}
            />
          )}
          {view === "learning" && chapterId === "ch2" && (
            <ChapterTwoLearningMenu
              tab={tab}
              setTab={setTab}
              difficulty={state.difficulty}
              voiceURI={state.voiceURI}
              speechVolume={state.speechVolume}
              onVoice={(voiceURI) => setState((s) => ({ ...s, voiceURI }))}
              onSpeechVolume={(speechVolume) => setState((s) => ({ ...s, speechVolume }))}
              onBack={() => setView("map")}
              onPrologue={() => setView("prologue")}
            />
          )}
          {view === "map" && chapterId === "ch1" && (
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
          {view === "prologue" && chapterId === "ch1" && (
            <StoryPanel
              art={narrativeArt.prologue}
              eyebrow="PROLOGUE · A NEW SCHOOL DAY"
              title={chapterOne.prologue.title}
              action="Let’s explore"
              onAction={() => {
                setState((s) => ({ ...s, prologueSeen: true }));
                setView("map");
              }}
              onBack={() => setView("map")}
            >
              {chapterOne.prologue.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
              <div className="story-callout">
                <Users size={22} />
                <span>One class. One team. A whole sky to explore.</span>
              </div>
            </StoryPanel>
          )}
          {view === "stage" && chapterId === "ch2" && ch2Stage && (
            <ChapterTwoStageView
              key={`ch2-${ch2Order}-${student.id}-${state.difficulty}`}
              stage={ch2Stage}
              progress={ch2}
              difficulty={state.difficulty}
              levelLabel={`${difficulty?.name ?? ""} ${difficulty?.level ?? ""}`}
              studentName={student.name}
              teacherMode={teacherMode}
              rewards={state.rewards}
              rewardPreview={rewardPreview && teacherMode}
              voiceURI={state.voiceURI}
              speechVolume={state.speechVolume}
              container={stageElement}
              onProgress={(update) => setApp((a) => updateChapterTwo(a, update))}
              onRewards={(update) => setState((s) => ({ ...s, rewards: update(s.rewards) }))}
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
              onDirty={setStageDirty}
              onExit={() => setView("map")}
              onNextStage={(order) => {
                const nextStage = chapterTwo.stages.find((s) => s.order === order);
                if (nextStage) openChapterTwoStage(nextStage);
                else setView("map");
              }}
              onRequestTeacher={() => openPanel("pin")}
            />
          )}
          {view === "stage" && chapterId === "ch1" && lesson && engineStages[stageId] && (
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
          {view === "bossStory" && chapterId === "ch1" && (
            <BossBriefing
              difficulty={state.difficulty}
              session={state.bossSession}
              complete={state.bossComplete}
              onStart={() => state.bossSession ? setView("bossBattle") : startBoss()}
              onBack={() => setView("map")}
            />
          )}
          {view === "bossBattle" && chapterId === "ch1" && state.bossSession && (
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
          {view === "epilogue" && chapterId === "ch1" && (state.bossComplete || (chapterPreview && teacherMode)) && (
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
          {view === "learning" && chapterId === "ch1" && (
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
          {view === "assessment" && chapterId === "ch1" && ((state.bossComplete && state.chapter.viewedAt !== null) || (chapterPreview && teacherMode)) && (
            <CanDoAssessment key={`${student.id}-${state.difficulty}-${chapterPreview}`} state={state} studentName={student.name} preview={chapterPreview && teacherMode} teacherMode={teacherMode} container={stageElement} onBack={() => { setChapterPreview(false); setView("dashboard"); }} onChoose={(index, rating) => setState(s => chooseConfidence(s, index, rating, Date.now(), chapterPreview))} onSubmit={() => {
              if (chapterPreview) return;
              const now = Date.now();
              setState(s => submitReflection(s, student.id, now, `reflection-${student.id}-${s.difficulty}-${now}-${Math.random().toString(36).slice(2)}`));
              setView("chapterComplete");
            }} onReset={() => { if (teacherMode && !chapterPreview) setState(s => resetReflection(s, Date.now())); }} />
          )}
          {view === "chapterComplete" && chapterId === "ch1" && chapterFinished(state) && <ChapterComplete state={state} studentName={student.name} onDashboard={() => setView("dashboard")} onReview={() => openAssessment()} onEpilogue={() => openEpilogue(false, true)} onExport={exportClassroom} />}
          {view === "bossStory" && chapterId === "ch2" && (
            <BossBriefing
              theme={chapterTwoBossTheme}
              difficulty={state.difficulty}
              session={ch2.bossSession}
              complete={ch2.bossComplete}
              onStart={() => ch2.bossSession ? setView("bossBattle") : startChapterTwoBoss()}
              onBack={() => setView("map")}
            />
          )}
          {view === "bossBattle" && chapterId === "ch2" && ch2.bossSession && (
            <BossBattle
              key={`ch2-${app.activeProfileId}-${state.difficulty}-${ch2.bossSession.battleId}`}
              theme={chapterTwoBossTheme}
              difficulty={state.difficulty}
              session={ch2.bossSession}
              rewards={state.rewards}
              teacherMode={teacherMode}
              rewardPreview={rewardPreview}
              voiceURI={state.voiceURI}
              speechVolume={state.speechVolume}
              musicVolume={state.volume}
              container={stageElement}
              onUpdate={updateChapterTwoBoss}
              onPower={(id) => setApp((a) => applyChapterTwoBossPower(a, id, rewardPreview && teacherMode, Date.now()))}
              onEpilogue={() => { setApp((a) => updateChapterTwo(a, (p) => viewChapterTwoEpilogue(p, 0, Date.now()))); setView("epilogue"); }}
              onRetry={startChapterTwoBoss}
              onExit={() => setView("map")}
              onRequestTeacher={() => openPanel("pin")}
            />
          )}
          {view === "epilogue" && chapterId === "ch2" && ch2.bossComplete && (
            <ChapterTwoEpilogue
              progress={ch2}
              difficulty={state.difficulty}
              voiceURI={state.voiceURI}
              speechVolume={state.speechVolume}
              onPanel={(panel) => setApp((a) => updateChapterTwo(a, (p) => viewChapterTwoEpilogue(p, panel, Date.now())))}
              onCanDo={() => setView("assessment")}
              onMap={() => setView("map")}
            />
          )}
          {view === "assessment" && chapterId === "ch2" && ch2.epilogueViewedAt !== null && (
            <ChapterTwoCanDo
              progress={ch2}
              difficulty={state.difficulty}
              studentName={student.name}
              voiceURI={state.voiceURI}
              speechVolume={state.speechVolume}
              onRate={(index, stars) => setApp((a) => updateChapterTwo(a, (p) => rateChapterTwoCanDo(p, index, stars, Date.now())))}
              onSubmit={() => { setApp((a) => updateChapterTwo(a, (p) => submitChapterTwoCanDo(p, Date.now()))); setView("chapterComplete"); }}
              onBack={() => setView("map")}
            />
          )}
          {view === "chapterComplete" && chapterId === "ch2" && chapterTwoFinished(ch2) && (
            <ChapterTwoComplete
              progress={ch2}
              records={student.chapters?.ch2 ?? { easy: freshChapterTwo(), core: freshChapterTwo(), challenging: freshChapterTwo() }}
              difficulty={state.difficulty}
              studentName={student.name}
              onHub={() => setView("chapters")}
              onDifficulty={switchChapterTwoDifficulty}
              onEpilogue={() => { setApp((a) => updateChapterTwo(a, (p) => viewChapterTwoEpilogue(p, 0, Date.now()))); setView("epilogue"); }}
              onReview={() => setView("assessment")}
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
              className={view === "chapters" ? "footer-active" : ""}
              onClick={() => go("chapters")}
            >
              <Layers size={16} />
              Chapters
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
          <Button variant="ghost" size="sm" onClick={() => setModal("help")}><CircleHelp size={16} /> Help</Button>
          {loadError ? <Button variant="destructive" size="sm" onClick={() => openPanel('import')}>Saved classroom unreadable · Import backup</Button> : <span className={teacherMode ? "teacher-badge" : "footer-message"}>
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
          </span>}
        </footer>
        <TeacherGuidePanel open={guideOpen} teacherMode={teacherMode} onClose={() => setGuideOpen(false)} container={stageElement} />
        <AudioSettingsPanel settings={audioPreferences(state)} onChange={patch => setState(s => ({ ...s, ...patch }))} open={audioOpen} onClose={() => setAudioOpen(false)} container={stageElement} teacherMode={teacherMode} />
        <AcademyModal
          title={modal === "settings" ? "Classroom settings" : modal === "help" ? "Classroom help" : "Leave this activity?"}
          description={
            modal === "help" ? "Sky Academy: My Classes · Chapter 1" : modal === "settings"
              ? "Make the classroom feel just right."
              : view === "bossBattle"
                ? "Your exact item, HP, attempts, and power-ups are saved. Return whenever your class is ready."
                : "Your checkpoint is saved. Return to this island to continue. Completed islands and rewards are safe."
          }
          open={modal !== null}
          onClose={() => setModal(null)}
          container={stageElement}
        >
          {modal === "help" && <div className="classroom-help"><p>Classroom progress stays in this browser. Export a JSON backup before clearing storage or changing devices.</p><Button variant="adventure" onClick={() => { setModal(null); setToast(""); if (teacherMode) setGuideOpen(true); else { setGuideRequested(true); openPanel("pin"); } }}><BookOpen /> Teacher Guide</Button><Button variant="outline" onClick={() => { setModal(null); setAudioOpen(true); }}><Volume2 /> Audio Settings</Button></div>}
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
                      disabled={view === "bossBattle" || view === "stage"}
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
        <AcademyModal
          title="Coming in next build phase"
          description={comingSoon ? `Stage ${comingSoon.order}: ${comingSoon.title} · ${comingSoon.skill}` : ""}
          open={comingSoon !== null}
          onClose={() => setComingSoon(null)}
          container={stageElement}
        >
          {comingSoon && (
            <div className="coming-soon">
              <ArtImage
                art={chapterTwoAsset(comingSoon.assetId)}
                className="coming-soon-art"
              />
              <p>{`${comingSoon.focus} Activities for this stage arrive in the next build. The Learning Menu is ready now.`}</p>
              <div className="confirmation-actions">
                <Button variant="outline" onClick={() => setComingSoon(null)}>
                  Back to map
                </Button>
                <Button
                  variant="adventure"
                  onClick={() => {
                    setComingSoon(null);
                    openLearning("Vocabulary");
                  }}
                >
                  <BookOpen /> Open Learning Menu
                </Button>
              </div>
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
          }}
          container={stageElement}
          rewardPreview={rewardPreview}
          setRewardPreview={setRewardPreview}
        />
        {celebrationQueue[0] && !managementPanel && !modal && !audioOpen && !auditOpen && !guideOpen && (
          <AchievementCelebration
            record={celebrationQueue[0]}
            onSkip={skipCelebration}
          />
        )}
        {toast && !modal && !managementPanel && !audioOpen && !auditOpen && !guideOpen && (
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
