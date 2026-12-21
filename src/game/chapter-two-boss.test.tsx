import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { chapterTwo } from "./chapter-content/chapter-two";
import { chapterTwoBossSkills, type BossTask } from "./boss-tasks";
import {
  BOSS_DAMAGE,
  BOSS_MAX_HP,
  advanceBoss,
  answerBossItem,
  bossHpAfterSuccess,
  bossSortCorrect,
  bossStructuredAnswerCorrect,
  chapterTwoBossMood,
  newBossSession,
  type BossSession,
} from "./boss-progress";
import { BossBattle, createBossBattle } from "./boss-battle";
import {
  chapterTwoBossUnlocked,
  chapterTwoDestination,
  chapterTwoFinished,
  completeChapterTwoStage,
  freshChapterTwo,
  rateChapterTwoCanDo,
  submitChapterTwoCanDo,
  viewChapterTwoEpilogue,
  type ChapterTwoProgress,
} from "./chapter-two-progress";
import {
  applyChapterTwoBossPower,
  commitChapterTwoBoss,
  startChapterTwoBattle,
} from "./chapter-two-boss-flow";
import {
  chapterTwoCertificateDocument,
  openChapterTwoCertificate,
} from "./chapter-two-certificate";
import {
  CHAPTER_TWO_RAGE_LINE,
  ChapterTwoCanDo,
  ChapterTwoComplete,
  ChapterTwoEpilogue,
  chapterTwoBossTheme,
} from "./chapter-two-finale";
import {
  chapterTwoProgress,
  freshApp,
  parseBackup,
  projectState,
  updateChapterTwo,
  updateGame,
  type AppState,
} from "./profiles";
import { freshRewards, grantPowerUp } from "./rewards";
import { completeScoredStage } from "./state";
import type { Difficulty } from "./content";

const speech = {
  voices: [],
  available: true,
  speaking: "",
  error: "",
  paused: false,
  status: "idle" as const,
  speak: vi.fn(),
  stop: vi.fn(),
  pause: vi.fn(),
  resume: vi.fn(),
};
vi.mock("./speech", async (original) => ({
  ...(await original<typeof import("./speech")>()),
  useSpeech: () => speech,
}));
vi.mock("./listening-script", async (original) => ({
  ...(await original<typeof import("./listening-script")>()),
  openListeningScript: vi.fn(() => true),
}));
import { openListeningScript } from "./listening-script";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.restoreAllMocks();
  speech.available = true;
});

const levels = ["easy", "core", "challenging"] as const;
const code = { easy: "a1", core: "a2", challenging: "b1" } as const;
const tasks = chapterTwo.boss.tasks;
const fixedOrder = () => 0.5;
const sessionAt = (difficulty: Difficulty, current: number, hp = BOSS_MAX_HP): BossSession => ({
  ...newBossSession(difficulty, tasks[difficulty], "test-battle", 0, fixedOrder),
  current,
  hp,
});

function isSolvable(task: BossTask): boolean {
  if (task.kind === "speaking") return Boolean(task.model?.trim() && task.requirement?.trim());
  if (task.kind === "sort")
    return bossSortCorrect(
      task,
      Object.fromEntries((task.options ?? []).map((option, i) => [option, task.answers[i] ?? ""])),
    );
  return bossStructuredAnswerCorrect(task, task.answers);
}

describe("1. Clutter Magpie task banks", () => {
  it("has 18 unique tasks per level (54 total) with the required ids", () => {
    const ids = levels.flatMap((d) => {
      expect(tasks[d]).toHaveLength(18);
      tasks[d].forEach((t, i) =>
        expect(t.id).toBe(`ch2-boss-${code[d]}-${String(i + 1).padStart(2, "0")}`),
      );
      return tasks[d].map((t) => t.id);
    });
    expect(new Set(ids).size).toBe(54);
  });

  it("tests all 8 Chapter 2 skills within Items 1-12 at every level", () => {
    for (const d of levels) {
      const early = new Set(tasks[d].slice(0, 12).map((t) => t.skill));
      for (const skill of chapterTwoBossSkills)
        expect(early.has(skill), `${d} ${skill}`).toBe(true);
      for (const t of tasks[d]) expect(chapterTwoBossSkills).toContain(t.skill);
    }
  });

  it("makes every task solvable with its own answer key and well-formed for its kind", () => {
    for (const d of levels)
      for (const t of tasks[d]) {
        expect(isSolvable(t), t.id).toBe(true);
        expect(t.prompt.trim() && t.hint.trim() && t.explanation.trim()).toBeTruthy();
        if (t.kind === "choice" || t.kind === "multi-select") {
          expect(new Set(t.options).size).toBe(t.options!.length);
          for (const a of t.answers) expect(t.options).toContain(a);
          expect(t.options!.length).toBeGreaterThan(t.answers.length);
        }
        if (t.kind === "sort") for (const a of t.answers) expect(t.groups).toContain(a);
        if (t.kind === "arrange")
          expect([...t.tokens!].sort()).toEqual(t.answers[0]!.split(" ").sort());
        if (t.skill === "Listening") expect(t.script?.trim()).toBeTruthy();
        if (t.kind === "text")
          expect(bossStructuredAnswerCorrect(t, ["definitely wrong"])).toBe(false);
      }
  });

  it("levels the content so no A1 prompt is reused at A2 or B1", () => {
    const a1 = new Set(tasks.easy.map((t) => t.prompt));
    for (const d of ["core", "challenging"] as const)
      expect(tasks[d].some((t) => a1.has(t.prompt))).toBe(false);
  });

  it("accepts flexible contraction and punctuation variants on writing items", () => {
    const easyWriting = tasks.easy.find((t) => t.id === "ch2-boss-a1-08")!;
    for (const value of ["They're", "they are", "Theyre", "They're."])
      expect(bossStructuredAnswerCorrect(easyWriting, [value]), value).toBe(true);
    const b1Join = tasks.challenging.find((t) => t.id === "ch2-boss-b1-08")!;
    expect(
      bossStructuredAnswerCorrect(b1Join, ["The bucket is under the sink next to the cabinet"]),
    ).toBe(true);
  });
});

describe("2. HP scale, moods, seal, victory and retry", () => {
  it("starts at 225 HP and deals exactly 15 damage per successful counter", () => {
    const start = sessionAt("core", 0);
    expect(start.hp).toBe(225);
    const hit = answerBossItem(start, true);
    expect(hit.hp).toBe(BOSS_MAX_HP - BOSS_DAMAGE);
    expect(answerBossItem(hit, true)).toBe(hit);
  });

  it("uses the three Chapter 2 mood ranges", () => {
    for (const hp of [225, 180, 121]) expect(chapterTwoBossMood(hp)).toBe("full");
    for (const hp of [120, 90, 46]) expect(chapterTwoBossMood(hp)).toBe("rage");
    for (const hp of [45, 15, 0]) expect(chapterTwoBossMood(hp)).toBe("low");
  });

  it("holds the Final Satchel Seal at 15 HP until Item 12 is completed", () => {
    expect(bossHpAfterSuccess(30, 11)).toBe(15);
    expect(bossHpAfterSuccess(15, 11)).toBe(15);
    expect(bossHpAfterSuccess(15, 12)).toBe(0);
    const held = answerBossItem(sessionAt("easy", 10, 15), true);
    expect(held.hp).toBe(15);
    expect(held.status).toBe("in-progress");
  });

  function play(difficulty: Difficulty, missFirst: number) {
    let s = sessionAt(difficulty, 0);
    const moods: string[] = [];
    let telegraphs = 0;
    while (s.status === "in-progress") {
      if (s.current < missFirst) s = answerBossItem(answerBossItem(s, false), false);
      else s = answerBossItem(s, true);
      if (s.status !== "in-progress") break;
      s = advanceBoss(s, chapterTwoBossTheme.moodFor);
      if (s.attack === "telegraph") telegraphs++;
      s = { ...s, attack: "done" };
      moods.push(chapterTwoBossMood(s.hp));
    }
    return { s, moods, telegraphs };
  }

  it("reaches victory at 0 HP after 15 counters and passes through rage on the way", () => {
    for (const d of levels) {
      const { s, moods, telegraphs } = play(d, 0);
      expect(s.status).toBe("victory");
      expect(s.hp).toBe(0);
      expect(s.items.filter((i) => i.success)).toHaveLength(15);
      expect(moods).toContain("rage");
      expect(moods).toContain("low");
      expect(telegraphs).toBeGreaterThan(0);
    }
  });

  it("still wins after three early misses thanks to the mixed finale", () => {
    const { s } = play("challenging", 3);
    expect(s.status).toBe("victory");
  });

  it("goes to regroup when all 18 items finish above 0 HP", () => {
    const { s } = play("core", 4);
    expect(s.status).toBe("regroup");
    expect(s.hp).toBe(15);
  });

  const props = (session: BossSession, over: Partial<Parameters<typeof BossBattle>[0]> = {}) => ({
    difficulty: session.difficulty,
    session,
    rewards: freshRewards(),
    teacherMode: false,
    rewardPreview: false,
    voiceURI: "",
    speechVolume: 1,
    musicVolume: 0.5,
    container: null,
    onUpdate: vi.fn(),
    onPower: vi.fn(),
    onRetry: vi.fn(),
    onExit: vi.fn(),
    onRequestTeacher: vi.fn(),
    onEpilogue: vi.fn(),
    theme: chapterTwoBossTheme,
    ...over,
  });

  it("shows the seal badge, the cheeky rage line and the seal-hold explanation", () => {
    const { rerender } = render(<BossBattle {...props(sessionAt("easy", 2))} />);
    expect(screen.getByText("Final Satchel Seal active through Item 12")).toBeInTheDocument();
    expect(screen.queryByText(`“${CHAPTER_TWO_RAGE_LINE}”`)).toBeNull();
    rerender(<BossBattle {...props(sessionAt("easy", 8, 105))} />);
    expect(screen.getByText(`“${CHAPTER_TWO_RAGE_LINE}”`)).toBeInTheDocument();
    expect(screen.getByText("Rage · comically flustered")).toBeInTheDocument();
    rerender(<BossBattle {...props(sessionAt("easy", 10, 15))} />);
    expect(screen.getByText(/final clasp can only unlock once all 8 skills/)).toBeInTheDocument();
    expect(screen.getByLabelText("The Clutter Magpie health: 15 of 225")).toBeInTheDocument();
  });

  it("offers Re-challenge after regroup and Continue to Epilogue after victory", () => {
    const onRetry = vi.fn();
    const onEpilogue = vi.fn();
    const { rerender } = render(
      <BossBattle {...props({ ...sessionAt("core", 17, 30), status: "regroup" }, { onRetry })} />,
    );
    expect(
      screen.getByRole("heading", { name: "Almost There! Re-challenge The Clutter Magpie" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/eight stage completions/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Retry Battle/ }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    rerender(
      <BossBattle {...props({ ...sessionAt("core", 14, 0), status: "victory" }, { onEpilogue })} />,
    );
    expect(screen.getByRole("heading", { name: "Everything is found!" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Continue to Epilogue/ }));
    expect(onEpilogue).toHaveBeenCalledTimes(1);
  });
});

describe("3. Boss listening and speaking", () => {
  const listeningIndex = tasks.easy.findIndex((t) => t.skill === "Listening");
  const speakingIndex = tasks.easy.findIndex((t) => t.kind === "speaking");
  const render3 = (session: BossSession, teacherMode: boolean, onUpdate = vi.fn()) =>
    render(
      <BossBattle
        difficulty={session.difficulty}
        session={session}
        rewards={freshRewards()}
        teacherMode={teacherMode}
        rewardPreview={false}
        voiceURI=""
        speechVolume={1}
        musicVolume={0.5}
        container={null}
        onUpdate={onUpdate}
        onPower={vi.fn()}
        onRetry={vi.fn()}
        onExit={vi.fn()}
        onRequestTeacher={vi.fn()}
        onEpilogue={vi.fn()}
        theme={chapterTwoBossTheme}
      />,
    );

  it("plays only the script and hides it from students", () => {
    const task = tasks.easy[listeningIndex]!;
    render3(sessionAt("easy", listeningIndex), false);
    fireEvent.click(screen.getByRole("button", { name: /Play audio/ }));
    expect(speech.speak).toHaveBeenCalledWith(task.script, 0.85);
    expect(screen.queryByText(task.script!)).toBeNull();
    expect(screen.queryByRole("button", { name: /Open Listening Script/ })).toBeNull();
  });

  it("Teacher Mode opens the Chapter 2 printable script and reports a blocked tab", () => {
    const task = tasks.easy[listeningIndex]!;
    render3(sessionAt("easy", listeningIndex), true);
    fireEvent.click(screen.getByRole("button", { name: /Open Listening Script/ }));
    expect(openListeningScript).toHaveBeenCalledWith(
      chapterTwo.boss.place,
      listeningIndex + 1,
      task.script,
      expect.any(String),
      { heading: "Sky Academy: Finding Things — Chapter 2", label: task.id },
    );
    vi.mocked(openListeningScript).mockReturnValueOnce(false);
    fireEvent.click(screen.getByRole("button", { name: /Open Listening Script/ }));
    expect(screen.getByText(/new tab was blocked/)).toBeInTheDocument();
  });

  it("never costs HP or locks the battle when audio is unavailable", () => {
    speech.available = false;
    const task = tasks.easy[listeningIndex]!;
    const onUpdate = vi.fn();
    const session = sessionAt("easy", listeningIndex, 165);
    render3(session, false, onUpdate);
    expect(screen.getByRole("button", { name: /Play audio/ })).toBeDisabled();
    expect(screen.getByText(/Audio unavailable/)).toBeInTheDocument();
    expect(onUpdate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: task.answers[0]! }));
    expect((onUpdate.mock.calls[0]![0] as BossSession).hp).toBe(150);
  });

  it("Nailed it and Good both land a 15 HP counter", () => {
    for (const [name, points] of [
      [/^Nailed it/, 3],
      [/^Good/, 2],
    ] as const) {
      const onUpdate = vi.fn();
      render3(sessionAt("easy", speakingIndex), true, onUpdate);
      fireEvent.click(screen.getByRole("button", { name }));
      const next = onUpdate.mock.calls[0]![0] as BossSession;
      expect(next.hp).toBe(210);
      expect(next.items[speakingIndex]!.speakingPoints).toBe(points);
      cleanup();
    }
  });

  it("Try Again deals no damage and lets the class retry the same item", () => {
    const onUpdate = vi.fn();
    const { rerender } = render3(sessionAt("easy", speakingIndex), true, onUpdate);
    fireEvent.click(screen.getByRole("button", { name: /^Try Again/ }));
    const retry = onUpdate.mock.calls[0]![0] as BossSession;
    expect(retry.hp).toBe(225);
    expect(retry.items[speakingIndex]!.exhausted).toBe(false);
    expect(retry.current).toBe(speakingIndex);
    rerender(
      <BossBattle
        difficulty="easy"
        session={retry}
        rewards={freshRewards()}
        teacherMode
        rewardPreview={false}
        voiceURI=""
        speechVolume={1}
        musicVolume={0.5}
        container={null}
        onUpdate={onUpdate}
        onPower={vi.fn()}
        onRetry={vi.fn()}
        onExit={vi.fn()}
        onRequestTeacher={vi.fn()}
        onEpilogue={vi.fn()}
        theme={chapterTwoBossTheme}
      />,
    );
    expect(screen.getByText("Speaking model")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Good/ }));
    expect((onUpdate.mock.calls[1]![0] as BossSession).hp).toBe(210);
  });
});

describe("4. Full Chapter 2 journey and persistence", () => {
  const T = 1_700_000_000_000;
  const finishStages = (app: AppState) => {
    let next = app;
    for (let order = 1; order <= 8; order++)
      next = updateChapterTwo(next, (p) => completeChapterTwoStage(p, order, 10, 10, 60000));
    return next;
  };
  const step = (app: AppState, fn: (s: BossSession) => BossSession, now: number) =>
    commitChapterTwoBoss(app, fn(chapterTwoProgress(app).bossSession!), false, now);

  it("unlocks the boss after Stage 8, or via the separate Teacher Mode flag", () => {
    expect(chapterTwoBossUnlocked(freshChapterTwo())).toBe(false);
    const teacher = { ...freshChapterTwo(), unlockBoss: true };
    expect(chapterTwoBossUnlocked(teacher)).toBe(true);
    expect(teacher.scores).toEqual({});
    expect(chapterTwoBossUnlocked(chapterTwoProgress(finishStages(freshApp())))).toBe(true);
  });

  it("victory → epilogue → Can-Do → complete persists per difficulty and never touches Chapter 1", () => {
    let app = updateGame(freshApp(), (s) => completeScoredStage(s, 2, 9, 10, 8000));
    app = finishStages(app);
    const chapterOne = projectState(app);
    app = startChapterTwoBattle(app, createBossBattle("core", "ch2-battle-1", T, tasks));
    for (let i = 0; i < 5; i++) {
      app = step(app, (s) => answerBossItem(s, true), T + i);
      app = step(app, (s) => ({ ...advanceBoss(s, chapterTwoBossMood), attack: "done" }), T + i);
    }
    const mid = parseBackup(JSON.stringify(app));
    expect(chapterTwoProgress(mid).bossSession).toMatchObject({
      hp: 150,
      current: 5,
      status: "in-progress",
    });
    expect(chapterTwoDestination(chapterTwoProgress(mid))).toBe("bossBattle");

    app = mid;
    while (chapterTwoProgress(app).bossSession!.status === "in-progress") {
      app = step(app, (s) => answerBossItem(s, true), T + 100);
      if (chapterTwoProgress(app).bossSession!.status !== "in-progress") break;
      app = step(app, (s) => ({ ...advanceBoss(s, chapterTwoBossMood), attack: "done" }), T + 100);
    }
    let p = chapterTwoProgress(app);
    expect(p.bossSession).toMatchObject({ hp: 0, status: "victory" });
    expect(p.bossComplete).toBe(true);
    expect(p.bossRecord).toMatchObject({ bestScore: 100, attempts: 1 });
    expect(chapterTwoDestination(p)).toBe("epilogue");
    expect(viewChapterTwoEpilogue(freshChapterTwo(), 2, T)).toEqual(freshChapterTwo());

    const update = (fn: (p: ChapterTwoProgress) => ChapterTwoProgress) => {
      app = updateChapterTwo(app, fn);
    };
    [0, 1, 2].forEach((beat) => update((x) => viewChapterTwoEpilogue(x, beat, T + 200 + beat)));
    update((x) => viewChapterTwoEpilogue(viewChapterTwoEpilogue(x, 0, T + 900), 2, T + 901));
    expect(chapterTwoProgress(app).epilogueViewedAt).toBe(T + 202);
    expect(chapterTwoDestination(chapterTwoProgress(app))).toBe("assessment");

    update((x) => submitChapterTwoCanDo(x, T + 300));
    expect(chapterTwoProgress(app).canDoSubmittedAt).toBeNull();
    [3, 2, 3, 1, 2].forEach((stars, i) =>
      update((x) => rateChapterTwoCanDo(x, i, stars, T + 310 + i)),
    );
    update((x) => rateChapterTwoCanDo(x, 9, 3, T + 320));
    update((x) => submitChapterTwoCanDo(x, T + 400));
    update((x) => submitChapterTwoCanDo(x, T + 999));
    p = chapterTwoProgress(app);
    expect(p.canDo).toEqual([3, 2, 3, 1, 2]);
    expect(p.canDoSubmittedAt).toBe(T + 400);
    expect(chapterTwoFinished(p)).toBe(true);
    expect(chapterTwoDestination(p)).toBe("chapterComplete");

    const reloaded = parseBackup(JSON.stringify(app));
    expect(chapterTwoProgress(reloaded)).toEqual(p);
    expect(projectState(reloaded)).toEqual(chapterOne);
    for (const other of ["easy", "challenging"] as const) {
      const switched = chapterTwoProgress(
        updateGame(reloaded, (s) => ({ ...s, difficulty: other })),
      );
      expect(switched.bossComplete).toBe(false);
      expect(switched.canDo).toEqual([null, null, null, null, null]);
    }
    const back = updateGame(
      updateGame(reloaded, (s) => ({ ...s, difficulty: "easy" })),
      (s) => ({ ...s, difficulty: "core" }),
    );
    expect(chapterTwoProgress(back)).toEqual(p);
  });

  it("re-saving a won battle never records victory twice", () => {
    let app = startChapterTwoBattle(
      finishStages(freshApp()),
      createBossBattle("core", "b", T, tasks),
    );
    const won = { ...chapterTwoProgress(app).bossSession!, hp: 0, status: "victory" as const };
    app = commitChapterTwoBoss(app, won, false, T + 50);
    const once = chapterTwoProgress(app).bossRecord;
    app = commitChapterTwoBoss(app, { ...won }, false, T + 9_000_000);
    expect(chapterTwoProgress(app).bossRecord).toEqual(once);
  });

  it("spends a power-up once with a Chapter 2 battle key, even on rapid repeat clicks", () => {
    let app = finishStages(freshApp());
    app = updateGame(app, (s) => ({
      ...s,
      rewards: grantPowerUp(s.rewards, "hint-lantern", "test", T),
    }));
    app = startChapterTwoBattle(app, createBossBattle("core", "power-battle", T, tasks));
    app = applyChapterTwoBossPower(app, "hint-lantern", false, T + 1);
    const after = app;
    app = applyChapterTwoBossPower(app, "hint-lantern", false, T + 2);
    expect(app).toBe(after);
    const rewards = projectState(app).rewards;
    expect(rewards.inventory["hint-lantern"]).toBe(0);
    expect(
      rewards.transactions.filter((t) => t.id.startsWith("ch2-boss:power-battle:ch2-boss-a2-01")),
    ).toHaveLength(1);
  });

  it("builds a clean, escaped printable certificate with seal, signature line and Print button", () => {
    const doc = chapterTwoCertificateDocument({
      studentName: "<b>Amina</b>",
      level: "Core A2",
      date: "1 May 2025",
    });
    expect(doc).toContain("Sky Academy: Finding Things — Chapter 2");
    expect(doc).toContain("Sky Academy Finder — Chapter 2: Finding Things");
    expect(doc).toContain("&lt;b&gt;Amina&lt;/b&gt;");
    expect(doc).not.toContain("<b>Amina");
    expect(doc).toContain("Teacher signature");
    expect(doc).toContain("SKY<br>ACADEMY<br>FINDER");
    expect(doc).toContain("Level: <strong>Core A2</strong>");
    expect(doc).toContain('onclick="window.print()">Print</button>');
    expect(doc).not.toMatch(/https?:\/\//);
  });

  it("opens the certificate locally and reports a blocked tab", () => {
    const write = vi.fn();
    const tab = { opener: {}, close: vi.fn(), document: { open: vi.fn(), write, close: vi.fn() } };
    const open = vi.spyOn(window, "open").mockReturnValue(tab as unknown as Window);
    expect(
      openChapterTwoCertificate({ studentName: "Bilal", level: "Starter A1", date: "today" }),
    ).toBe(true);
    expect(open).toHaveBeenCalledWith("", "_blank");
    expect(tab.opener).toBeNull();
    expect(write.mock.calls[0]![0]).toContain("Bilal");
    open.mockReturnValue(null);
    expect(openChapterTwoCertificate({ studentName: "Bilal", level: "A1", date: "today" })).toBe(
      false,
    );
  });

  const finished = (): ChapterTwoProgress => {
    let p = freshChapterTwo();
    for (let order = 1; order <= 8; order++) p = completeChapterTwoStage(p, order, 10, 10, 60000);
    p = { ...p, bossComplete: true };
    p = viewChapterTwoEpilogue(p, 2, T);
    [3, 3, 2, 2, 1].forEach((s, i) => (p = rateChapterTwoCanDo(p, i, s, T + i)));
    return submitChapterTwoCanDo(p, T + 10);
  };

  it("walks the epilogue beats and saves the Can-Do reflection exactly once", () => {
    const onPanel = vi.fn();
    const onCanDo = vi.fn();
    const base = { ...freshChapterTwo(), bossComplete: true };
    const { rerender } = render(
      <ChapterTwoEpilogue
        progress={base}
        difficulty="core"
        voiceURI=""
        speechVolume={1}
        onPanel={onPanel}
        onCanDo={onCanDo}
        onMap={vi.fn()}
      />,
    );
    expect(screen.getByText("Beat 1 / 3")).toBeInTheDocument();
    expect(screen.getByText(chapterTwo.epilogue[0]!.text.core)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Next/ }));
    expect(onPanel).toHaveBeenCalledWith(1);
    rerender(
      <ChapterTwoEpilogue
        progress={viewChapterTwoEpilogue(base, 2, T)}
        difficulty="core"
        voiceURI=""
        speechVolume={1}
        onPanel={onPanel}
        onCanDo={onCanDo}
        onMap={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Begin Can-Do Reflection/ }));
    expect(onCanDo).toHaveBeenCalledTimes(1);
    cleanup();

    const onRate = vi.fn();
    const onSubmit = vi.fn();
    const viewed = viewChapterTwoEpilogue(base, 2, T);
    const can = (progress: ChapterTwoProgress) => (
      <ChapterTwoCanDo
        progress={progress}
        difficulty="core"
        studentName="Class Team"
        voiceURI=""
        speechVolume={1}
        onRate={onRate}
        onSubmit={onSubmit}
        onBack={vi.fn()}
      />
    );
    const view = render(can(viewed));
    expect(screen.getAllByRole("radio")).toHaveLength(15);
    expect(screen.getByRole("button", { name: /Save My Reflection/ })).toBeDisabled();
    fireEvent.click(screen.getAllByRole("radio")[2]!);
    expect(onRate).toHaveBeenCalledWith(0, 3);
    view.rerender(can(finished()));
    expect(screen.getByText("5/5 choices saved")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Save My Reflection/ }));
    fireEvent.click(screen.getByRole("button", { name: /Save My Reflection/ }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("shows the Chapter 2 Complete summary, prints and offers another difficulty", () => {
    const progress = finished();
    const records = { easy: freshChapterTwo(), core: progress, challenging: finished() };
    const onDifficulty = vi.fn();
    const onHub = vi.fn();
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    render(
      <ChapterTwoComplete
        progress={progress}
        records={records}
        difficulty="core"
        studentName="Amina"
        onHub={onHub}
        onDifficulty={onDifficulty}
        onEpilogue={vi.fn()}
        onReview={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Sky Academy Finder — Chapter 2: Finding Things" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Amina · .*A2/)).toBeInTheDocument();
    expect(screen.getByText("Stages completed · 8/8")).toBeInTheDocument();
    expect(screen.getByText(/The Clutter Magpie defeated/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Print Chapter 2 Certificate/ }));
    expect(open).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/new tab was blocked/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Try Another Difficulty/ }));
    const picker = screen.getByRole("group", { name: "Choose another difficulty" });
    expect(picker).toHaveTextContent("Start or continue");
    expect(picker).toHaveTextContent("Completed · saved separately");
    fireEvent.click(screen.getByRole("button", { name: /A1/ }));
    expect(onDifficulty).toHaveBeenCalledWith("easy");
    fireEvent.click(screen.getByRole("button", { name: /Back to Chapter Selector/ }));
    expect(onHub).toHaveBeenCalledTimes(1);
  });
});
