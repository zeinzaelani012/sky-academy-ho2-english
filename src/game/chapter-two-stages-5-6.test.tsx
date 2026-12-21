import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { chapterTwoStageDefinitions } from "./chapter-content/chapter-two-stages";
import { chapterTwo } from "./chapter-content/chapter-two";
import {
  chapterTwoProgressSchema,
  chapterTwoStageUnlocked,
  completeChapterTwoStage,
  freshChapterTwo,
  saveChapterTwoSession,
} from "./chapter-two-progress";
import { completeChapterTwoStageRewards, freshRewards } from "./rewards";
import { ClassroomAudioManager } from "./audio-manager";
import { listeningScriptDocument } from "./listening-script";
import { RolePlaySpotlight } from "./role-play-spotlight";
import { SoundSonar } from "./sound-sonar";
import { speakingPercent } from "./speaking-score";
import {
  chapterTwoProgress,
  freshApp,
  parseBackup,
  projectState,
  updateChapterTwo,
  updateGame,
} from "./profiles";
import { completeScoredStage, type TaskOutcome } from "./state";

vi.mock("./listening-script", async (original) => ({
  ...(await original<typeof import("./listening-script")>()),
  openListeningScript: vi.fn(() => true),
}));
import { openListeningScript } from "./listening-script";

const levels = ["easy", "core", "challenging"] as const;
const code = { easy: "a1", core: "a2", challenging: "b1" } as const;
const s5 = chapterTwoStageDefinitions[5]!;
const s6 = chapterTwoStageDefinitions[6]!;
const pad = (i: number) => String(i + 1).padStart(2, "0");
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
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Chapter 2 Stages 5-6 content", () => {
  it("has 60 unique stable task ids and 30 matching unique scripts", () => {
    const ids: string[] = [];
    const scripts: string[] = [];
    for (const [order, def] of [
      [5, s5],
      [6, s6],
    ] as const)
      for (const d of levels) {
        expect(def.tasks[d]).toHaveLength(10);
        def.tasks[d].forEach((t, i) => {
          expect(t.id).toBe(`ch2-${code[d]}-s${order}-task${pad(i)}`);
          ids.push(t.id!);
          if (order === 5) {
            expect(t.scriptId).toBe(`ch2-${code[d]}-s5-script${pad(i)}`);
            expect(t.script?.trim()).toBeTruthy();
            scripts.push(t.script!);
          }
        });
      }
    expect(new Set(ids).size).toBe(60);
    expect(new Set(scripts).size).toBe(30);
  });

  it("asks listening questions with three distinct wrong options that never leak the answer", () => {
    for (const d of levels)
      for (const t of s5.tasks[d]) {
        const options = [t.answer, ...(t.distractors ?? [])];
        expect(t.distractors).toHaveLength(3);
        expect(new Set(options.map((o) => o.toLowerCase())).size).toBe(4);
        expect(t.prompt.includes(t.answer)).toBe(false);
      }
  });

  it("gives every speaking card a model line, roles, a teacher tip and known picture chips", () => {
    const pictures = new Set(s6.pictures!.map((p) => p.id));
    for (const d of levels)
      for (const t of s6.tasks[d]) {
        expect(t.model?.trim()).toBeTruthy();
        expect(t.roles?.length).toBeGreaterThan(0);
        expect(t.tip?.trim()).toBeTruthy();
        for (const id of t.support ?? []) expect(pictures.has(id)).toBe(true);
      }
  });

  it("differentiates prompts between difficulties", () => {
    for (const def of [s5, s6]) {
      const a1 = new Set(def.tasks.easy.map((t) => t.prompt + (t.script ?? t.model ?? "")));
      for (const d of ["core", "challenging"] as const)
        expect(def.tasks[d].some((t) => a1.has(t.prompt + (t.script ?? t.model ?? "")))).toBe(
          false,
        );
    }
  });

  it("makes Stages 5-6 playable while Stages 7-8 and the boss stay as placeholders", () => {
    const byOrder = (o: number) => chapterTwo.stages.find((s) => s.order === o)!;
    for (const d of levels) {
      expect(byOrder(5).tasks[d]).toHaveLength(10);
      expect(byOrder(6).tasks[d]).toHaveLength(10);
      expect(byOrder(7).tasks[d]).toHaveLength(0);
      expect(byOrder(8).tasks[d]).toHaveLength(0);
      expect(chapterTwo.boss.tasks[d]).toHaveLength(0);
    }
  });
});

describe("Stage 5 listening audio", () => {
  type Synth = { speak: ReturnType<typeof vi.fn>; cancel: ReturnType<typeof vi.fn> };
  let synth: Synth & Record<string, unknown>;
  let manager: ClassroomAudioManager;
  class Utterance {
    text: string;
    rate = 1;
    volume = 1;
    lang = "";
    voice: SpeechSynthesisVoice | null = null;
    onstart: (() => void) | null = null;
    onend: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor(text: string) {
      this.text = text;
    }
  }
  beforeEach(() => {
    vi.useFakeTimers();
    const voice = { voiceURI: "en", name: "en", lang: "en-GB", default: true, localService: true };
    synth = {
      getVoices: () => [voice],
      speak: vi.fn(),
      cancel: vi.fn(),
      pause: vi.fn(),
      resume: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };
    vi.stubGlobal("speechSynthesis", synth);
    vi.stubGlobal("SpeechSynthesisUtterance", Utterance);
    manager = new ClassroomAudioManager();
    manager.mount();
  });
  afterEach(() => {
    manager.dispose();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("rapid Play/Replay across A1, A2 and B1 always cancels before speaking and ends cleanly on task switch", () => {
    const owner = Symbol("listening");
    for (const d of levels)
      for (const t of s5.tasks[d].slice(0, 3)) {
        for (let i = 0; i < 6; i++) manager.speak(t.script!, undefined, owner);
        vi.advanceTimersByTime(301);
        manager.speak(t.script!, undefined, owner);
        vi.advanceTimersByTime(301);
      }
    // 9 scripts x (one throttled burst + one Replay): every start cancels first, so voices never stack.
    expect(synth.speak).toHaveBeenCalledTimes(18);
    expect(synth.cancel).toHaveBeenCalledTimes(18);
    synth.speak.mock.invocationCallOrder.forEach((n, i) =>
      expect(synth.cancel.mock.invocationCallOrder[i]!).toBeLessThan(n),
    );
    expect(manager.getSnapshot().speaking).toBe(s5.tasks.challenging[2]!.script);
    manager.stopSpeech(owner);
    expect(manager.getSnapshot().speaking).toBe("");
  });

  function sonar(teacherMode: boolean, available = true) {
    const task = s5.tasks.core[0]!;
    render(
      <SoundSonar
        task={task}
        number={1}
        art={{ src: "a.jpg", alt: "Echo Courtyard" }}
        speech={{ ...speech, available }}
        options={[task.answer, ...(task.distractors ?? [])]}
        chosen={null}
        status="idle"
        onChoose={vi.fn()}
        onCheck={vi.fn()}
        container={null}
        easy={false}
        teacherMode={teacherMode}
        difficultyLabel="Core A2"
        script={{
          heading: s5.scriptHeading!,
          title: "Echo Courtyard — Echo Listening · Stage 5",
          section: "Echo Courtyard — Echo Listening",
          label: `${task.id} · ${task.scriptId}`,
        }}
      />,
    );
    return task;
  }

  it("Play and Replay read only the script, and the script stays hidden from students", () => {
    const task = sonar(false);
    fireEvent.click(screen.getByRole("button", { name: "Play Audio" }));
    fireEvent.click(screen.getByRole("button", { name: "Replay" }));
    expect(speech.speak).toHaveBeenCalledTimes(2);
    for (const call of speech.speak.mock.calls) expect(call[0]).toBe(task.script);
    expect(screen.queryByText(task.script!)).toBeNull();
    expect(screen.queryByRole("button", { name: "Open Listening Script" })).toBeNull();
  });

  it("shows the friendly fallback when speech is unavailable without blocking answers", () => {
    sonar(false, false);
    expect(screen.getByRole("status")).toHaveTextContent(/teacher can open the script/);
    expect(screen.getByRole("button", { name: "Open Listening Script" })).toBeEnabled();
  });

  it("Teacher Mode opens the Chapter 2 printable script with task id and difficulty", () => {
    const task = sonar(true);
    fireEvent.click(screen.getByRole("button", { name: "Open Listening Script" }));
    expect(openListeningScript).toHaveBeenCalledWith(
      "Echo Courtyard — Echo Listening · Stage 5",
      1,
      task.script,
      "Core A2",
      expect.objectContaining({
        heading: "Sky Academy: Finding Things — Chapter 2",
        label: "ch2-a2-s5-task01 · ch2-a2-s5-script01",
      }),
    );
    const doc = listeningScriptDocument(
      "Echo Courtyard — Echo Listening · Stage 5",
      1,
      `${task.script!} <b>`,
      "Core A2",
      { heading: s5.scriptHeading!, label: "ch2-a2-s5-task01 · ch2-a2-s5-script01" },
    );
    expect(doc).toContain("Finding Things — Chapter 2");
    expect(doc).toContain("Task ID: ch2-a2-s5-task01 · ch2-a2-s5-script01");
    expect(doc).toContain("Difficulty: Core A2");
    expect(doc).toContain("Read this announcement aloud");
    expect(doc).toContain("Print Script");
    expect(doc).toContain("&lt;b&gt;");
    expect(doc).not.toContain("My Classes — Chapter 1");
  });
});

describe("Stage 6 speaking", () => {
  function card(index = 0) {
    const task = s6.tasks.core[index]!;
    const grade = vi.fn();
    render(
      <RolePlaySpotlight
        task={task}
        art={{ src: "a.jpg", alt: "Clue Amphitheater" }}
        paused={false}
        speech={speech}
        onGrade={grade}
        pictures={s6.pictures!}
      />,
    );
    return { task, grade };
  }

  it("Nailed it awards 3 and Good awards 2, like Chapter 1", () => {
    let { grade } = card(0);
    fireEvent.click(screen.getByRole("button", { name: "Start speaking attempt" }));
    fireEvent.click(screen.getByRole("button", { name: "Nailed it" }));
    expect(grade).toHaveBeenCalledWith(3);
    cleanup();
    ({ grade } = card(1));
    fireEvent.click(screen.getByRole("button", { name: "Start speaking attempt" }));
    fireEvent.click(screen.getByRole("button", { name: "Good" }));
    expect(grade).toHaveBeenCalledWith(2);
  });

  it("Try Again gives no points and allows an immediate retry", () => {
    const { grade } = card(2);
    fireEvent.click(screen.getByRole("button", { name: "Start speaking attempt" }));
    fireEvent.click(screen.getByRole("button", { name: "Try Again" }));
    expect(grade).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Start another attempt" }));
    fireEvent.click(screen.getByRole("button", { name: "Attempt complete" }));
    fireEvent.click(screen.getByRole("button", { name: "Nailed it" }));
    expect(grade).toHaveBeenCalledWith(3);
  });

  it("collapses the Teacher Tip until it is opened", () => {
    const { task } = card(3);
    const toggle = screen.getByRole("button", { name: /Teacher Tip/ });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText(task.tip!)).toBeNull();
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(task.tip!)).toBeInTheDocument();
  });

  it("totals out of 30 exactly as Chapter 1", () => {
    expect(speakingPercent([3, 3, 3, 3, 3, 3, 3, 3, 3, 3])).toBe(100);
    expect(speakingPercent([3, 2, 0, 3, 2, 3, 3, 2, 3, 3])).toBe(80);
  });
});

describe("Stages 5-6 progress", () => {
  it("unlocks Stage 5 after Stage 4 and Stage 6 after Stage 5, or all with Teacher unlock", () => {
    let p = freshChapterTwo();
    for (const order of [1, 2, 3]) p = completeChapterTwoStage(p, order, 9, 10, 60000);
    expect(chapterTwoStageUnlocked(5, p)).toBe(false);
    p = completeChapterTwoStage(p, 4, 9, 10, 60000);
    expect(chapterTwoStageUnlocked(5, p)).toBe(true);
    expect(chapterTwoStageUnlocked(6, p)).toBe(false);
    p = completeChapterTwoStage(p, 5, 8, 10, 60000);
    expect(chapterTwoStageUnlocked(6, p)).toBe(true);
    expect(chapterTwoStageUnlocked(6, { ...freshChapterTwo(), unlockAll: true })).toBe(true);
  });

  it("first-clear rewards for Stages 5 and 6 are granted once", () => {
    const outcomes: TaskOutcome[] = Array(10).fill("first");
    for (const order of [5, 6]) {
      const once = completeChapterTwoStageRewards(freshRewards(), order, outcomes, "core", 1, true);
      const twice = completeChapterTwoStageRewards(once, order, outcomes, "core", 2, true);
      expect(once.transactions.length).toBeGreaterThan(0);
      expect(twice.transactions).toEqual(once.transactions);
    }
  });

  it("reloads a mid-stage Chapter 2 session with no leakage into Chapter 1 or other difficulties", () => {
    let app = updateGame(freshApp(), (s) => completeScoredStage(s, 5, 9, 10, 8000));
    const chapterOne = projectState(app);
    app = updateChapterTwo(app, (p) =>
      saveChapterTwoSession(p, 5, {
        current: 2,
        completed: ["ch2-a2-s5-task01", "ch2-a2-s5-task02"],
        outcomes: ["first", "retry"],
        elapsed: 30000,
        drafts: {},
      }),
    );
    app = updateChapterTwo(app, (p) =>
      saveChapterTwoSession(p, 6, {
        current: 1,
        completed: ["ch2-a2-s6-task01"],
        outcomes: ["first"],
        elapsed: 9000,
        drafts: {},
      }),
    );
    const reloaded = parseBackup(JSON.stringify(app));
    const ch2 = chapterTwoProgressSchema.parse(chapterTwoProgress(reloaded));
    expect(ch2.sessions["5"]?.completed).toEqual(["ch2-a2-s5-task01", "ch2-a2-s5-task02"]);
    expect(ch2.sessions["6"]?.current).toBe(1);
    expect(projectState(reloaded)).toEqual(chapterOne);
    const other = updateGame(reloaded, (s) => ({ ...s, difficulty: "challenging" }));
    expect(chapterTwoProgress(other).sessions).toEqual({});
  });
});
