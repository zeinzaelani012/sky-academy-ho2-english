import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { Academy } from "./academy";
import { ChapterHub } from "./chapter-hub";
import { ChapterTwoLearningMenu } from "./chapter-two-learning";
import { STORAGE_KEY } from "./state";
import { chapterTwo } from "./chapter-content/chapter-two";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const summary = (id: "ch1" | "ch2", started: boolean) => ({
  id,
  number: id === "ch1" ? 1 : 2,
  title: id === "ch1" ? "My Classes" : "Finding Things",
  subtitle: "",
  boss: "Boss",
  stagesDone: started ? 2 : 0,
  stars: started ? 5 : 0,
  bossDefeated: false,
  canDo: "0/4 Can-Do goals rated",
  started,
});

it("shows both chapters with progress and lets Chapter 2 start without finishing Chapter 1", () => {
  const onEnter = vi.fn();
  render(
    <ChapterHub
      chapters={[summary("ch1", true), summary("ch2", false)]}
      activeChapterId="ch1"
      studentName="Class Team"
      studentAvatar="team"
      difficulty="core"
      onDifficulty={vi.fn()}
      onProfiles={vi.fn()}
      onEnter={onEnter}
    />,
  );
  const ch1 = screen.getByRole("article", { name: "Chapter 1: My Classes" });
  expect(within(ch1).getByText("2/8 stages")).toBeInTheDocument();
  expect(within(ch1).getByRole("button", { name: /Continue Chapter/ })).toBeInTheDocument();
  const ch2 = screen.getByRole("article", { name: "Chapter 2: Finding Things" });
  fireEvent.click(within(ch2).getByRole("button", { name: /Start Chapter/ }));
  expect(onEnter).toHaveBeenCalledWith("ch2");
});

it("switches vocabulary groups and levels examples by difficulty", () => {
  const props = {
    tab: "Vocabulary",
    setTab: vi.fn(),
    voiceURI: "",
    speechVolume: 1,
    onVoice: vi.fn(),
    onSpeechVolume: vi.fn(),
    onBack: vi.fn(),
    onPrologue: vi.fn(),
  };
  const { rerender } = render(<ChapterTwoLearningMenu {...props} difficulty="easy" />);
  expect(screen.getByRole("heading", { name: "toothbrush" })).toBeInTheDocument();
  expect(screen.getByText("The soap is in the sink.")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("tab", { name: /Courtyard & Garden/ }));
  expect(screen.getByRole("heading", { name: "swing set" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("tab", { name: /Ant Science/ }));
  expect(screen.getByRole("heading", { name: "between" })).toBeInTheDocument();
  rerender(<ChapterTwoLearningMenu {...props} difficulty="easy" tab="Language Guide" />);
  expect(screen.queryByRole("img", { name: "A ball behind a bucket" })).not.toBeInTheDocument();
  rerender(<ChapterTwoLearningMenu {...props} difficulty="core" tab="Language Guide" />);
  expect(screen.getByRole("img", { name: "A ball behind a bucket" })).toBeInTheDocument();
});

it("enters Chapter 2 from the hub, saves the prologue, and keeps the boss locked until Stage 8", async () => {
  render(<Academy />);
  fireEvent.click(await screen.findByRole("button", { name: /^Chapters$/ }));
  const ch2 = await screen.findByRole("article", { name: "Chapter 2: Finding Things" });
  fireEvent.click(within(ch2).getByRole("button", { name: /Start Chapter/ }));
  expect(await screen.findByText(/PROLOGUE · BEAT 1 OF 3/)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Active chapter: Chapter 2/ })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  fireEvent.click(screen.getByRole("button", { name: /Let’s find everything/ }));
  fireEvent.click(await screen.findByRole("button", { name: /^5\. .* — locked$/ }));
  expect(await screen.findByText(/to unlock this stage/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${chapterTwo.boss.name} at`) }));
  expect(await screen.findByText(/Complete Stage 8 at this difficulty to unlock The Clutter Magpie/)).toBeInTheDocument();
  expect(screen.queryByRole("dialog", { name: "Coming in next build phase" })).not.toBeInTheDocument();
  await waitFor(() => {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    expect(saved.activeChapterId).toBe("ch2");
    expect(saved.profiles[0].chapters.ch2.core.prologueSeen).toBe(true);
    expect(saved.profiles[0].progress.core.prologueSeen).toBe(false);
  });
});
