import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { chapterTwoStageDefinitions } from "./chapter-content/chapter-two-stages";
import { chapterTwo } from "./chapter-content/chapter-two";
import {
  chapterTwoBossUnlocked,
  chapterTwoStageUnlocked,
  completeChapterTwoStage,
  freshChapterTwo,
  saveChapterTwoDraft,
  saveChapterTwoSession,
} from "./chapter-two-progress";
import { completeChapterTwoStageRewards, freshRewards } from "./rewards";
import { ClassroomAudioManager } from "./audio-manager";
import { PhonicsCliffs } from "./phonics-cliffs";
import { WritingWorkshop } from "./writing-workshop";
import { ChapterTwoMap } from "./chapter-two-map";
import { analyzeWriting, isCorrectWritingAnswer } from "./writing";
import {
  chapterTwoProgress,
  freshApp,
  parseBackup,
  projectState,
  updateChapterTwo,
  updateGame,
} from "./profiles";
import { completeScoredStage, type TaskOutcome, type WritingDraft } from "./state";
import type { StageTask } from "./stages";

const levels = ["easy", "core", "challenging"] as const;
const code = { easy: "a1", core: "a2", challenging: "b1" } as const;
const s7 = chapterTwoStageDefinitions[7]!;
const s8 = chapterTwoStageDefinitions[8]!;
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

describe("Chapter 2 Stages 7-8 content", () => {
  it("has 60 unique stable task ids with the right mechanics", () => {
    const ids: string[] = [];
    for (const [order, def] of [
      [7, s7],
      [8, s8],
    ] as const)
      for (const d of levels) {
        expect(def.tasks[d]).toHaveLength(10);
        def.tasks[d].forEach((t, i) => {
          expect(t.id).toBe(`ch2-${code[d]}-s${order}-task${pad(i)}`);
          ids.push(t.id!);
          if (order === 7) expect(t.phonics).toBeTruthy();
          else expect(t.writing?.open === true).toBe(i >= 7);
        });
      }
    expect(new Set(ids).size).toBe(60);
    expect(s7.mechanic).toBe("phonics-cliffs");
    expect(s8.mechanic).toBe("writing-workshop");
    expect(chapterTwo.transitions[7]).toBeTruthy();
  });
});

function solve(task: StageTask) {
  const spec = task.phonics!;
  const response = screen.getByRole("region", { name: "Phonics response" });
  if (["choice", "audio-choice", "odd"].includes(spec.mode))
    fireEvent.click(
      within(within(response).getByRole("group", { name: "Answer choices" })).getByRole("button", {
        name: task.answer,
      }),
    );
  else if (["gap", "count", "dictation"].includes(spec.mode))
    within(response)
      .getAllByRole("textbox")
      .forEach((box, i) => fireEvent.change(box, { target: { value: spec.correct![i] } }));
  else if (spec.mode === "select")
    for (const word of spec.correct!)
      fireEvent.click(
        within(within(response).getByRole("group", { name: "Words in the sentence" })).getByRole(
          "button",
          { name: word },
        ),
      );
  else if (spec.mode === "sort")
    for (const group of spec.groups!)
      for (const word of group.items) {
        const row = within(response).getByText(word, { selector: "strong" }).parentElement!;
        fireEvent.click(within(row).getByRole("button", { name: group.label }));
      }
  else throw new Error(`Unhandled mode ${spec.mode}`);
  fireEvent.click(screen.getByRole("button", { name: "Check Answer" }));
}

describe("Stage 7 River & Leaf Cliffs", () => {
  const cliffs = (task: StageTask, number: number, available = true) => {
    const onResult = vi.fn();
    render(
      <PhonicsCliffs
        task={task}
        number={number}
        speech={{ ...speech, available }}
        clue={false}
        onUseClue={vi.fn()}
        onResult={onResult}
        onNext={vi.fn()}
        sounds={s7.phonicsSounds!}
      />,
    );
    return onResult;
  };

  it("completes all 30 tasks across A1, A2 and B1 with readable /r/ and /l/ tip badges", () => {
    for (const d of levels)
      s7.tasks[d].forEach((task, i) => {
        const onResult = cliffs(task, i + 1);
        expect(screen.getByText("L — tongue touches behind top teeth")).toBeInTheDocument();
        expect(screen.getByText("R — tongue curls back without touching")).toBeInTheDocument();
        solve(task);
        expect(onResult).toHaveBeenCalledWith("first");
        cleanup();
      });
  }, 20000);

  it("shows the r and l teaching card with a teacher modelling cue before Activity 1", () => {
    cliffs(s7.tasks.easy[0]!, 1);
    const card = screen.getByRole("region", { name: "Before Activity 1: r and l teaching card" });
    expect(within(card).getByText(/Teacher modelling cue/)).toBeInTheDocument();
    fireEvent.click(within(card).getByRole("button", { name: "lake" }));
    expect(speech.speak).toHaveBeenCalledWith("lake", 0.85);
  });

  it("plays complete words only and never shows the hidden answer before checking", () => {
    for (const d of levels)
      for (const task of s7.tasks[d].filter((t) => t.phonics?.audio?.length)) {
        cliffs(task, 2);
        const controls = screen.getByRole("group", { name: "Spoken word controls" });
        fireEvent.click(within(controls).getAllByRole("button")[0]!);
        const spoken = speech.speak.mock.lastCall?.[0] as string;
        expect(task.phonics!.audio).toContain(spoken);
        expect(spoken).toMatch(/^[A-Za-z’' .,!?-]{2,}$/);
        expect(spoken.length).toBeGreaterThan(1);
        if (task.phonics!.mode === "audio-choice")
          expect(document.querySelector(".pc-target-word")).toBeNull();
        cleanup();
      }
    expect(speech.speak).toHaveBeenCalled();
  });

  it("lets every level finish when audio is unavailable", () => {
    for (const d of levels) {
      const task = s7.tasks[d].find((t) => t.phonics?.audio?.length)!;
      const onResult = cliffs(task, 2, false);
      expect(screen.getByText(/Teacher read-aloud support/)).toBeInTheDocument();
      solve(task);
      expect(onResult).toHaveBeenCalledWith("first");
      cleanup();
    }
    expect(speech.speak).not.toHaveBeenCalled();
  });
});

describe("Stage 7 audio never overlaps", () => {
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
  let synth: { speak: ReturnType<typeof vi.fn>; cancel: ReturnType<typeof vi.fn> } & Record<
    string,
    unknown
  >;
  let manager: ClassroomAudioManager;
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

  it("cancels before every whole-word utterance across A1, A2 and B1", () => {
    const owner = Symbol("phonics");
    const words = levels.flatMap((d) =>
      s7.tasks[d].flatMap((t) => (t.phonics?.audio ?? []).slice(0, 1)),
    );
    for (const word of words) {
      manager.speak(word, 0.85, owner);
      manager.speak(word, 0.85, owner);
      vi.advanceTimersByTime(301);
    }
    expect(synth.speak).toHaveBeenCalledTimes(words.length);
    synth.speak.mock.invocationCallOrder.forEach((n, i) =>
      expect(synth.cancel.mock.invocationCallOrder[i]!).toBeLessThan(n),
    );
    manager.stopSpeech(owner);
    expect(manager.getSnapshot().speaking).toBe("");
  });
});

const expand = (text: string) =>
  text.replace(/\bit[’']s\b/gi, "It is").replace(/\bthey[’']re\b/gi, "They are");
const contract = (text: string) =>
  text.replace(/\bit is\b/gi, "It’s").replace(/\bthey are\b/gi, "They’re");

describe("Stage 8 Finder's Desk structured writing", () => {
  it("accepts case, spacing, punctuation and It’s / It is, They’re / They are variants", () => {
    let contractions = 0;
    for (const d of levels)
      for (const task of s8.tasks[d].filter((t) => !t.writing?.open)) {
        const accepted = task.accepted ?? [];
        expect(isCorrectWritingAnswer(task.answer, accepted, task.answer)).toBe(true);
        const loose = `  ${task.answer.toLowerCase().replace(/[.!?]$/, "")}  `;
        expect(isCorrectWritingAnswer(task.answer, accepted, loose)).toBe(true);
        for (const variant of [expand(task.answer), contract(task.answer)])
          if (variant !== task.answer) {
            contractions++;
            expect(isCorrectWritingAnswer(task.answer, accepted, variant), variant).toBe(true);
          }
        expect(isCorrectWritingAnswer(task.answer, accepted, "Its under the desk")).toBe(false);
      }
    expect(contractions).toBeGreaterThanOrEqual(10);
  });

  it("checks a typed full form in the writing screen with first-attempt credit", () => {
    const task = s8.tasks.easy.find((t) => !t.writing?.open && /\bthey[’']re\b/i.test(t.answer))!;
    const onResult = vi.fn();
    render(
      <WritingWorkshop
        task={task}
        number={1}
        teacherMode={false}
        onSaveDraft={vi.fn()}
        onResult={onResult}
        onNext={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Your answer"), {
      target: { value: expand(task.answer).toLowerCase() },
    });
    fireEvent.click(screen.getByRole("button", { name: "Check Answer" }));
    expect(onResult).toHaveBeenCalledWith("first");
  });
});

describe("Stage 8 open writing", () => {
  const open = s8.tasks.core[7]!;
  const text = "Welcome to the washroom. It’s next to the hall. They’re on the shelf.";

  it("gives every open task a scaffold, frames and live Finder checklist", () => {
    for (const d of levels)
      for (const task of s8.tasks[d].filter((t) => t.writing?.open)) {
        expect(task.writing?.support?.length).toBeGreaterThan(0);
        expect(task.model?.trim()).toBeTruthy();
        const blank = analyzeWriting("", task.writing!).checks.map((c) => c.label);
        expect(blank).toEqual(
          expect.arrayContaining([
            "Used It’s or They’re?",
            "Used in / on / under / next to?",
            "Capital letter and full stop?",
          ]),
        );
      }
    const met = analyzeWriting(text, open.writing!).checks.filter((c) =>
      ["its-theyre", "place-word", "capital-stop"].includes(c.id),
    );
    expect(met.every((c) => c.met)).toBe(true);
  });

  it("reads only the instructions aloud and never the student's text", () => {
    const read = vi.fn();
    render(
      <WritingWorkshop
        task={open}
        number={8}
        teacherMode={false}
        onReadInstructions={read}
        onSaveDraft={vi.fn()}
        onResult={vi.fn()}
        onNext={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Your class-book page"), { target: { value: text } });
    expect(read).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Read Instructions" }));
    expect(read).toHaveBeenCalledTimes(1);
  });

  it("saves drafts and submissions per student and difficulty and restores them after reload", () => {
    let app = updateGame(freshApp(), (s) => completeScoredStage(s, 8, 9, 10, 8000));
    const chapterOne = projectState(app);
    const saves: WritingDraft[] = [];
    render(
      <WritingWorkshop
        task={open}
        number={8}
        teacherMode={false}
        onSaveDraft={(draft) => saves.push(draft)}
        onResult={vi.fn()}
        onNext={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Your class-book page"), { target: { value: text } });
    fireEvent.click(screen.getByRole("button", { name: /Save Draft/ }));
    fireEvent.click(screen.getByRole("button", { name: /Submit Writing/ }));
    expect(saves.at(-1)?.submittedText).toBe(text);
    for (const draft of saves)
      app = updateChapterTwo(app, (p) => saveChapterTwoDraft(p, open.id!, draft));
    // A stale session written before the submission never overwrites the saved draft.
    app = updateChapterTwo(app, (p) =>
      saveChapterTwoSession(p, 8, {
        current: 7,
        completed: [],
        outcomes: [],
        elapsed: 1000,
        drafts: { [open.id!]: { ...saves[0]!, text: "old", savedAt: 1 } },
      }),
    );
    cleanup();

    const reloaded = parseBackup(JSON.stringify(app));
    const saved = chapterTwoProgress(reloaded).sessions["8"]?.drafts[open.id!];
    expect(saved?.text).toBe(text);
    expect(saved?.submittedAt).not.toBeNull();
    expect(projectState(reloaded)).toEqual(chapterOne);
    const other = updateGame(reloaded, (s) => ({ ...s, difficulty: "challenging" }));
    expect(chapterTwoProgress(other).sessions).toEqual({});

    render(
      <WritingWorkshop
        task={open}
        number={8}
        draft={saved}
        teacherMode={false}
        onSaveDraft={vi.fn()}
        onResult={vi.fn()}
        onNext={vi.fn()}
      />,
    );
    expect(screen.getByLabelText("Your class-book page")).toHaveValue(text);
    expect(screen.getByText("Submitted for teacher review")).toBeInTheDocument();
  });

  it("rejects draft keys outside the Stage 8 open tasks", () => {
    const app = updateChapterTwo(freshApp(), (p) =>
      saveChapterTwoDraft(p, "8-1", {
        text: "x",
        savedAt: 1,
        submittedText: "",
        submittedAt: null,
        reviewStatus: "not-reviewed",
        teacherComment: "",
        rubric: { taskCompletion: 0, grammarUse: 0, organization: 0, capitalizationPunctuation: 0 },
      }),
    );
    expect(() => parseBackup(JSON.stringify(app))).toThrow(/Invalid backup/);
  });
});

describe("Stages 7-8 progress", () => {
  it("unlocks Stage 7 after Stage 6, Stage 8 after Stage 7, and the boss after Stage 8", () => {
    let p = freshChapterTwo();
    for (const order of [1, 2, 3, 4, 5]) p = completeChapterTwoStage(p, order, 9, 10, 60000);
    expect(chapterTwoStageUnlocked(7, p)).toBe(false);
    p = completeChapterTwoStage(p, 6, 27, 30, 60000);
    expect(chapterTwoStageUnlocked(7, p)).toBe(true);
    expect(chapterTwoStageUnlocked(8, p)).toBe(false);
    p = completeChapterTwoStage(p, 7, 8, 10, 60000);
    expect(chapterTwoStageUnlocked(8, p)).toBe(true);
    expect(chapterTwoBossUnlocked(p)).toBe(false);
    expect(chapterTwoStageUnlocked(8, { ...freshChapterTwo(), unlockAll: true })).toBe(true);
  });

  it("first-clear rewards for Stages 7 and 8 are granted once", () => {
    const outcomes: TaskOutcome[] = Array(10).fill("first");
    for (const order of [7, 8]) {
      const once = completeChapterTwoStageRewards(freshRewards(), order, outcomes, "core", 1, true);
      const twice = completeChapterTwoStageRewards(once, order, outcomes, "core", 2, true);
      expect(once.transactions.some((t) => t.id.includes(`ch2-stage:${order}`))).toBe(true);
      expect(twice.transactions).toEqual(once.transactions);
    }
  });

  it("Stage 8 completion shows 8/8 on the Chapter 2 map and leaves Chapter 1 untouched", () => {
    let app = updateGame(freshApp(), (s) => completeScoredStage(s, 3, 9, 10, 8000));
    const chapterOne = projectState(app);
    for (let order = 1; order <= 8; order++)
      app = updateChapterTwo(app, (p) => completeChapterTwoStage(p, order, 10, 10, 60000));
    const reloaded = parseBackup(JSON.stringify(app));
    const progress = chapterTwoProgress(reloaded);
    expect(Object.keys(progress.scores)).toHaveLength(8);
    expect(chapterTwoBossUnlocked(progress)).toBe(true);
    expect(chapterTwo.boss.tasks.core).toHaveLength(18);
    expect(projectState(reloaded)).toEqual(chapterOne);
    render(
      <ChapterTwoMap
        progress={progress}
        difficulty="core"
        studentName="Class Team"
        studentAvatar="team"
        onProfiles={vi.fn()}
        onStage={vi.fn()}
        onBoss={vi.fn()}
        onLearning={vi.fn()}
        onPrologue={vi.fn()}
        onHub={vi.fn()}
      />,
    );
    expect(screen.getByText("8/8")).toBeInTheDocument();
  });
});
