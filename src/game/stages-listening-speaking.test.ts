import { describe, expect, it, vi, afterEach } from "vitest";
import { engineStages, taskOptions, isCorrectAnswer, shuffled } from "./stages";
import { completeScoredStage, initialState, isUnlocked, starsForPercent } from "./state";
import { speakingRubricPoints, speakingPercent } from "./speaking-score";
import { escapeScriptText, listeningScriptDocument, openListeningScript } from "./listening-script";
const expectedScripts = {
  easy: [
    "I have music.",
    "She has a ruler.",
    "We have gym on Monday.",
    "He has a notebook.",
    "They have computers.",
    "I need colored pencils for art.",
    "Math is at ten.",
    "She has English.",
    "I have a pen.",
    "We have science after art.",
  ],
  core: [
    "I have computers at nine, so I need my tablet.",
    "Sara has art after English. She needs her paintbrush.",
    "We have gym on Tuesday and science on Thursday.",
    "Does Omar have an eraser? Yes, he does.",
    "On Friday, science begins after the short break.",
    "I don’t have glue, so can I borrow yours?",
    "Math is at half past nine, not nine.",
    "Maryam has a notebook but no ruler.",
    "Use a pen for your final draft, not a pencil.",
    "First we have art; then we have science.",
  ],
  challenging: [
    "Although Adam has a tablet, he needs to borrow a calculator for math.",
    "The geography class begins at ten, not half past ten.",
    "On Friday, science follows the short prayer break.",
    "Layla has colored pencils, but she hasn’t got a ruler.",
    "Bring a notebook for English, not a tablet.",
    "He can’t make the poster because his glue is at home.",
    "Math was moved from nine to half past nine.",
    "I packed the colored pencils, but I still need a ruler.",
    "Use a pencil for the draft and a pen for the final copy.",
    "Please get your sports shoes. Gym is next, and we’re going to the sports hall.",
  ],
} as const;
const expectedModels = {
  easy: [
    "A: Do you have a pencil?\nB: Yes, I do.",
    "A: Do you have an eraser?\nB: No, I don’t.",
    "A: Can I borrow your ruler, please?\nB: Here you are.",
    "A: Thanks!\nB: You’re welcome.",
    "I have art today.",
    "She has a notebook.",
    "We have gym on Monday.",
    "A: What class do we have?\nB: We have science.",
    "A: Do you have colored pencils?\nB: Yes, I do.",
    "This is my backpack. I have a pen and a notebook.",
  ],
  core: [
    "Can I borrow your calculator, please? I have math, and I don’t have mine.",
    "A: Does Sara have art today?\nB: No, she doesn’t. She has science.",
    "A: Can I borrow your colored pencils?\nB: Sure. Here you are.\nA: Thanks.\nB: You’re welcome.",
    "I have a notebook and a calculator in my backpack.",
    "Omar doesn’t have a ruler. He needs one for geography.",
    "First, we have computers. Then we have science.",
    "I need sports shoes because I have gym.",
    "A: What class do we have after the prayer break?\nB: We have science.",
    "You need a notebook and a pen for English. I have an extra pen. Here you are.",
    "My favorite class is art. I like making posters with colored pencils.",
  ],
  challenging: [
    "Could I borrow your ruler for geography, please? I need to measure something on my map.",
    "I’m sorry, I need my tablet for computers. You can use my notebook instead.",
    "I have colored pencils, but I don’t have a paintbrush. Sara has a paintbrush and some glue.",
    "I think there’s a small mistake. Science isn’t before the break; it begins after the break.",
    "The short break gives everyone time to return calmly and get ready for science.",
    "Layla has a tablet and colored pencils, but she doesn’t have a ruler, so she needs to borrow one.",
    "A notebook is useful because we can make quick notes without depending on battery power.",
    "No, she doesn’t have everything. She has her notebook, but she still needs a ruler.",
    "First, check the schedule. Then, pack the supplies for each class. Finally, make sure your notebook is in your bag.",
    "Welcome to our class! We have English and science today. You’ll need a notebook and a pen. If you don’t have a ruler, you can borrow mine. We’re happy to help you.",
  ],
} as const;
const levels = ["easy", "core", "challenging"] as const;
afterEach(() => vi.restoreAllMocks());
describe("Stages 5 and 6 supplied content", () => {
  it("contains exactly 30 listening tasks", () => {
    expect(levels.reduce((n, d) => n + (engineStages[5]?.tasks[d].length ?? 0), 0)).toBe(30);
    for (const d of levels) expect(engineStages[5]?.tasks[d]).toHaveLength(10);
  });
  it("contains exactly 30 speaking performances", () => {
    expect(levels.reduce((n, d) => n + (engineStages[6]?.tasks[d].length ?? 0), 0)).toBe(30);
    for (const d of levels) expect(engineStages[6]?.tasks[d]).toHaveLength(10);
  });
  it("preserves all 30 scripts exactly", () => {
    for (const d of levels)
      expect(engineStages[5]?.tasks[d].map((t) => t.script)).toEqual(expectedScripts[d]);
  });
  it("preserves all 30 model responses exactly", () => {
    for (const d of levels)
      expect(engineStages[6]?.tasks[d].map((t) => t.model)).toEqual(expectedModels[d]);
  });
  it("has four unique listening cards with one correct answer and shuffles without mutating answer data", () => {
    for (const d of levels)
      for (const t of engineStages[5]?.tasks[d] ?? []) {
        const opts = taskOptions(t);
        expect(new Set(opts).size).toBe(4);
        expect(shuffled(opts, () => 0).filter((o) => isCorrectAnswer(t, o))).toEqual([t.answer]);
        expect(taskOptions(t)).toEqual(opts);
      }
  });
  it("does not reuse earlier stage questions", () => {
    const old = new Set(
      [1, 2, 3, 4].flatMap((id) =>
        levels.flatMap((d) =>
          (engineStages[id]?.tasks[d] ?? []).map((t) => t.sentence ?? t.prompt),
        ),
      ),
    );
    for (const id of [5, 6])
      for (const d of levels)
        for (const t of engineStages[id]?.tasks[d] ?? []) expect(old.has(t.prompt)).toBe(false);
  });
});
describe("Teacher speaking rubric", () => {
  it("awards exactly 3 for Nailed it", () => expect(speakingRubricPoints("Nailed it")).toBe(3));
  it("awards exactly 2 for Good", () => expect(speakingRubricPoints("Good")).toBe(2));
  it("awards zero for Try Again", () => expect(speakingRubricPoints("Try Again")).toBe(0));
  it("converts scores out of 30 to the normal percentage", () =>
    expect(speakingPercent(Array(10).fill(2))).toBe(66.7));
  it("gives 2 stars at 21 of 30", () =>
    expect(starsForPercent(speakingPercent([3, 3, 3, 3, 3, 3, 3, 0, 0, 0]))).toBe(2));
  it("gives 3 stars at 27 of 30", () =>
    expect(starsForPercent(speakingPercent([3, 3, 3, 3, 3, 3, 3, 3, 3, 0]))).toBe(3));
  it("Stage 5 completion unlocks Stage 6", () =>
    expect(isUnlocked(6, completeScoredStage(initialState, 5, 0, 10, 1000))).toBe(true));
  it("Stage 6 completion unlocks Stage 7", () =>
    expect(isUnlocked(7, completeScoredStage(initialState, 6, 0, 30, 1000))).toBe(true));
  it("a weaker replay never lowers either stage's best results or grants repeat rewards", () => {
    for (const id of [5, 6]) {
      const total = id === 6 ? 30 : 10;
      const first = completeScoredStage(initialState, id, total, total, 1000);
      const replay = completeScoredStage(first, id, 0, total, 2000);
      expect(replay.stages[id]).toEqual(first.stages[id]);
      expect(replay.scores[id]).toBe(3);
      expect(replay.powerUps).toBe(first.powerUps);
    }
  });
});
describe("Printable listening scripts", () => {
  it("escapes all inserted text", () => {
    expect(escapeScriptText(`<img src=x onerror="evil()">&'`)).toBe(
      "&lt;img src=x onerror=&quot;evil()&quot;&gt;&amp;&#39;",
    );
    const doc = listeningScriptDocument("<evil>", 3, "<script>evil()</script>");
    expect(doc).not.toContain("<evil>");
    expect(doc).not.toContain("<script>");
  });
  it("prints each exact announcement, not its answer or choices", () => {
    for (const d of levels)
      for (const [i, t] of (engineStages[5]?.tasks[d] ?? []).entries()) {
        const html = listeningScriptDocument("Listening Lake — Sound Sonar", i + 1, t.script ?? "");
        const doc = new DOMParser().parseFromString(html, "text/html");
        expect(doc.querySelector("blockquote")?.textContent).toBe(t.script);
        expect(doc.querySelectorAll("button")).toHaveLength(2);
        expect(doc.querySelectorAll("script,img,link,iframe")).toHaveLength(0);
        expect(doc.querySelector("h2")?.textContent).toBe(
          `Listening Lake — Sound Sonar · Task ${i + 1}`,
        );
      }
  });
  it("reports a blocked tab for modal fallback", () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    expect(openListeningScript("Sound Sonar", 1, "I have music.")).toBe(false);
    expect(open).toHaveBeenCalledWith("", "_blank");
  });
  it("opens and writes a tab directly within the click handler call", () => {
    const write = vi.fn();
    const close = vi.fn();
    const docOpen = vi.fn();
    const tab = { opener: window, document: { open: docOpen, write, close }, close: vi.fn() };
    vi.spyOn(window, "open").mockReturnValue(tab as unknown as Window);
    expect(openListeningScript("Sound Sonar", 7, "Math is at ten.")).toBe(true);
    expect(tab.opener).toBeNull();
    expect(write).toHaveBeenCalledOnce();
    expect(close).toHaveBeenCalledOnce();
  });
});
