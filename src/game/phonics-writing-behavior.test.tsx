import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { PhonicsCliffs } from "./phonics-cliffs";
import { WritingWorkshop } from "./writing-workshop";
import { engineStages } from "./stages";
import type { WritingDraft } from "./state";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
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
const blankReview = {
  taskCompletion: 0,
  grammarUse: 0,
  organization: 0,
  capitalizationPunctuation: 0,
};

function renderPhonics(taskIndex = 0) {
  const task = engineStages[7]?.tasks.challenging[taskIndex];
  if (!task) throw new Error("Missing phonics task");
  const result = vi.fn();
  const next = vi.fn();
  render(
    <PhonicsCliffs
      task={task}
      number={taskIndex + 1}
      speech={speech}
      clue={false}
      powerUps={3}
      onUseClue={vi.fn()}
      onResult={result}
      onNext={next}
    />,
  );
  return { result, next };
}

describe("Phonics Cliffs behavior", () => {
  it("starts audio only after a click and offers cancellable slower replay", () => {
    vi.clearAllMocks();
    renderPhonics(6);
    expect(speech.speak).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Play Audio" }));
    expect(speech.speak).toHaveBeenCalledWith("She washes six shirts.", 0.85);
    fireEvent.click(screen.getByRole("button", { name: "Slower playback" }));
    expect(speech.stop).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Replay Audio" }));
    expect(speech.speak).toHaveBeenLastCalledWith("She washes six shirts.", 0.65);
  });
  it("requires every multi-part gap to be correct before first-attempt credit", () => {
    const { result } = renderPhonics(8);
    const gaps = screen.getAllByRole("textbox");
    expect(gaps).toHaveLength(3);
    expect(screen.getByRole("button", { name: "Check Answer" })).toBeDisabled();
    fireEvent.change(gaps[0]!, { target: { value: "sh" } });
    fireEvent.change(gaps[1]!, { target: { value: "s" } });
    fireEvent.change(gaps[2]!, { target: { value: "s" } });
    fireEvent.click(screen.getByRole("button", { name: "Check Answer" }));
    expect(result).not.toHaveBeenCalled();
    expect(screen.getByText(/Not yet/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    fireEvent.change(gaps[1]!, { target: { value: "sh" } });
    fireEvent.click(screen.getByRole("button", { name: "Check Answer" }));
    expect(result).toHaveBeenCalledWith("retry");
  });
  it("hides a heard sentence's spelling until the answer is checked", () => {
    renderPhonics(6);
    expect(document.querySelector(".pc-target-word")).not.toBeInTheDocument();
    const target = screen.getByText("She washes six shirts.");
    expect(target).toBeInTheDocument();
    expect(screen.queryByText("Sound Bridge repaired")).not.toBeInTheDocument();
    fireEvent.click(target);
    fireEvent.click(screen.getByRole("button", { name: "Check Answer" }));
    expect(screen.getAllByText("She washes six shirts.").length).toBeGreaterThan(1);
  });
});

describe("Writing Workshop behavior", () => {
  it("autosaves after typing stops and keeps the draft when unmounted", () => {
    vi.useFakeTimers();
    const task = engineStages[8]?.tasks.easy[8];
    if (!task) throw new Error("Missing open-writing task");
    const save = vi.fn();
    const view = render(
      <WritingWorkshop
        task={task}
        number={9}
        teacherMode={false}
        onSaveDraft={save}
        onResult={vi.fn()}
        onNext={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Your class-book page"), {
      target: { value: "I have a pen." },
    });
    expect(save).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(601));
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({ text: "I have a pen.", submittedAt: null }),
    );
    fireEvent.change(screen.getByLabelText("Your class-book page"), {
      target: { value: "I have a pen and notebook." },
    });
    view.unmount();
    expect(save).toHaveBeenLastCalledWith(
      expect.objectContaining({ text: "I have a pen and notebook." }),
    );
  });
  it("submits genuine original writing without auto-grading it right or wrong", () => {
    const task = engineStages[8]?.tasks.easy[8];
    if (!task) throw new Error("Missing open-writing task");
    const save = vi.fn();
    const result = vi.fn();
    render(
      <WritingWorkshop
        task={task}
        number={9}
        teacherMode={false}
        onSaveDraft={save}
        onResult={result}
        onNext={vi.fn()}
      />,
    );
    expect(screen.queryByText(/Model response · one example/)).not.toBeInTheDocument();
    const submit = screen.getByRole("button", { name: "Submit Writing" });
    expect(submit).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Your class-book page"), {
      target: { value: "My bag is purple." },
    });
    expect(submit).toBeEnabled();
    fireEvent.click(submit);
    fireEvent.click(submit);
    expect(result).toHaveBeenCalledTimes(1);
    expect(result).toHaveBeenCalledWith("first");
    expect(save).toHaveBeenLastCalledWith(
      expect.objectContaining({
        submittedText: "My bag is purple.",
        submittedAt: expect.any(Number),
      }),
    );
    expect(screen.getByText("Submitted for teacher review")).toBeInTheDocument();
    expect(screen.getByText(/Model response · one example/)).toBeInTheDocument();
    expect(document.querySelector(".feedback-wrong")).not.toBeInTheDocument();
  });
  it("saves teacher status, all four rubric fields, and a comment separately from the original", () => {
    const task = engineStages[8]?.tasks.easy[8];
    if (!task) throw new Error("Missing open-writing task");
    const original: WritingDraft = {
      text: "I have a pen. I have a notebook. I like my bag.",
      savedAt: 100,
      submittedText: "I have a pen. I have a notebook. I like my bag.",
      submittedAt: 200,
      reviewStatus: "not-reviewed",
      teacherComment: "",
      rubric: blankReview,
    };
    const save = vi.fn();
    render(
      <WritingWorkshop
        task={task}
        number={9}
        draft={original}
        teacherMode
        onSaveDraft={save}
        onResult={vi.fn()}
        onNext={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Reviewed" }));
    fireEvent.change(screen.getByLabelText("Grammar use"), { target: { value: "2" } });
    fireEvent.change(screen.getByLabelText("Task completion"), { target: { value: "3" } });
    fireEvent.change(screen.getByLabelText("Organization"), { target: { value: "3" } });
    fireEvent.change(screen.getByLabelText("Capitalization / punctuation"), {
      target: { value: "2" },
    });
    fireEvent.change(screen.getByLabelText("Optional teacher comment"), {
      target: { value: "Clear ideas." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save Review" }));
    expect(save).toHaveBeenLastCalledWith(
      expect.objectContaining({
        submittedText: original.submittedText,
        submittedAt: 200,
        reviewStatus: "reviewed",
        teacherComment: "Clear ideas.",
        rubric: { taskCompletion: 3, grammarUse: 2, organization: 3, capitalizationPunctuation: 2 },
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Clear Review" }));
    expect(save).toHaveBeenLastCalledWith(
      expect.objectContaining({
        reviewStatus: "not-reviewed",
        teacherComment: "",
        rubric: blankReview,
        submittedText: original.submittedText,
      }),
    );
  });
});
