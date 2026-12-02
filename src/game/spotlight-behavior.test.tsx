import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { RolePlaySpotlight } from "./role-play-spotlight";
import { engineStages } from "./stages";
import { useSpeech } from "./speech";
import { freshApp, addProfile, updateGame, activeProfile, readApp } from "./profiles";
import { completeScoredStage } from "./state";

afterEach(cleanup);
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
function spotlight() {
  const task = engineStages[6]?.tasks.easy[0];
  if (!task) throw new Error("Missing authored speaking performance");
  const grade = vi.fn();
  render(
    <RolePlaySpotlight
      task={task}
      art={{ src: "illustration.jpg", alt: "Class role-play" }}
      paused={false}
      speech={speech}
      onGrade={grade}
    />,
  );
  return grade;
}
describe("Teacher performance grading", () => {
  it("does not expose a model before an attempt unless support is enabled", () => {
    spotlight();
    expect(screen.queryByRole("button", { name: "Model line" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Support Mode" }));
    fireEvent.click(screen.getByRole("button", { name: "Model line" }));
    expect(screen.getByText(/A: Do you have a pencil/)).toBeInTheDocument();
  });
  it("Try Again awards no points or progression, and a second attempt can earn Good", () => {
    const grade = spotlight();
    fireEvent.click(screen.getByRole("button", { name: "Start speaking attempt" }));
    fireEvent.click(screen.getByRole("button", { name: "Try Again" }));
    expect(grade).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Good" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Start another attempt" }));
    fireEvent.click(screen.getByRole("button", { name: "Attempt complete" }));
    fireEvent.click(screen.getByRole("button", { name: "Good" }));
    expect(grade).toHaveBeenCalledWith(2);
  });
  it("Nailed it submits exactly three points", () => {
    const grade = spotlight();
    fireEvent.click(screen.getByRole("button", { name: "Start speaking attempt" }));
    fireEvent.click(screen.getByRole("button", { name: "Nailed it" }));
    expect(grade).toHaveBeenCalledWith(3);
  });
  it("Continue Without Score allows navigation with zero after an attempt", () => {
    const grade = spotlight();
    fireEvent.click(screen.getByRole("button", { name: "Start speaking attempt" }));
    fireEvent.click(screen.getByRole("button", { name: "Try Again" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue Without Score" }));
    expect(grade).toHaveBeenCalledWith(0);
  });
});
describe("Stage 5–6 profile isolation", () => {
  it("round-trips independent results for the active profile and difficulty without changing earlier results", () => {
    let app = updateGame(freshApp(), (s) => completeScoredStage(s, 1, 9, 10, 8000));
    app = updateGame(app, (s) => completeScoredStage(s, 5, 8.5, 10, 6000));
    app = addProfile(app, "Lake Team", "team");
    app = updateGame(app, (s) => ({ ...s, difficulty: "challenging" }));
    app = updateGame(app, (s) => completeScoredStage(s, 6, 27, 30, 5000));
    const loaded = readApp(JSON.stringify(app));
    expect(activeProfile(loaded).progress.challenging.stages[6]?.bestScore).toBe(90);
    expect(activeProfile(loaded).progress.core.scores).toEqual({});
    expect(loaded.profiles[0]?.progress.core.stages[5]?.bestScore).toBe(85);
    expect(loaded.profiles[0]?.progress.core.stages[1]?.bestScore).toBe(90);
    expect(loaded.profiles[0]?.progress.challenging.scores).toEqual({});
  });
});
describe("System speech lifecycle", () => {
  it("uses the selected voice, cancels before replay, and cancels on unmount", () => {
    const cancel = vi.fn(),
      speak = vi.fn(),
      pause = vi.fn(),
      resume = vi.fn();
    const selected = { voiceURI: "selected", name: "English", lang: "en-GB", default: false };
    vi.stubGlobal(
      "SpeechSynthesisUtterance",
      class {
        text: string;
        constructor(text: string) {
          this.text = text;
        }
      },
    );
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: {
        cancel,
        speak,
        pause,
        resume,
        getVoices: () => [selected],
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      },
    });
    function Harness() {
      const s = useSpeech("selected", 60);
      return (
        <>
          <button onClick={() => s.speak("Math is at ten.", 0.65)}>Replay</button>
          <button onClick={s.pause}>Pause audio</button>
          <button onClick={s.resume}>Resume audio</button>
        </>
      );
    }
    const view = render(<Harness />);
    fireEvent.click(screen.getByText("Replay"));
    fireEvent.click(screen.getByText("Replay"));
    expect(speak).toHaveBeenCalledTimes(1);
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(speak.mock.calls[0]?.[0]).toMatchObject({
      text: "Math is at ten.",
      rate: 0.65,
      voice: selected,
      volume: 0.6,
    });
    fireEvent.click(screen.getByText("Pause audio"));
    expect(pause).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByText("Resume audio"));
    expect(resume).toHaveBeenCalledOnce();
    view.unmount();
    expect(cancel).toHaveBeenCalledTimes(3);
    vi.unstubAllGlobals();
  });
});
