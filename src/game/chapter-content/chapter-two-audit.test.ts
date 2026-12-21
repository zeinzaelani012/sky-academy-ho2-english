import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { chapterTwo } from "./chapter-two";
import { chapterTwoStageDefinitions } from "./chapter-two-stages";
import { runAllContentAudits, runChapterTwoAudit } from "./chapter-two-audit";

const failures = (audit = runChapterTwoAudit()) =>
  audit.findings.filter((f) => f.status === "Fail");
const copy = () => {
  const definitions = structuredClone(chapterTwoStageDefinitions);
  const chapter = structuredClone(chapterTwo);
  chapter.stages.forEach((stage) => {
    const definition = definitions[stage.order];
    if (definition) stage.tasks = definition.tasks;
  });
  return { chapter, definitions };
};

describe("Chapter 2 and combined content audit", () => {
  it("counts 240 + 54 = 294 Chapter 2 tasks with no failures", () => {
    const audit = runChapterTwoAudit();
    expect(audit.normalTotal).toBe(240);
    expect(audit.bossTotal).toBe(54);
    expect(audit.total).toBe(294);
    for (const bank of audit.banks.slice(0, 8)) expect(bank.counts).toEqual([10, 10, 10]);
    expect(audit.banks[8]?.counts).toEqual([18, 18, 18]);
    expect(failures(audit)).toEqual([]);
  });

  it("confirms 588 unique playable tasks across both chapters", () => {
    const result = runAllContentAudits();
    expect(result.total).toBe(588);
    expect(result.chapters.map((c) => c.audit.total)).toEqual([294, 294]);
    expect(result.status).not.toBe("Fail");
    expect(result.findings.find((f) => f.check === "Grand total")?.status).toBe("Pass");
    expect(result.findings.find((f) => f.check === "Cross-chapter task IDs")?.status).toBe("Pass");
  });

  it("links every Stage 5 and boss listening task to a printable script", () => {
    const pass = runChapterTwoAudit().findings.find(
      (f) => f.check === "Listening script" && f.status === "Pass",
    );
    expect(pass?.detail).toMatch(/^\d+ listening scripts/);
    const { chapter, definitions } = copy();
    const listening = chapter.stages[4]?.tasks.core[0];
    if (!listening) throw new Error("Missing listening task");
    listening.scriptId = null;
    expect(failures(runChapterTwoAudit(chapter, definitions)).map((f) => f.ids[0])).toContain(
      listening.id,
    );
  });

  it("reports missing feedback, duplicate prompts and broken IDs with the task ID", () => {
    const { chapter, definitions } = copy();
    const bank = chapter.stages[0]?.tasks.easy;
    if (!bank?.[0] || !bank[1]) throw new Error("Missing bank");
    bank[0].explain = "";
    bank[1].prompt = bank[0].prompt;
    bank[1].id = bank[0].id ?? "";
    const checks = failures(runChapterTwoAudit(chapter, definitions));
    expect(checks.map((f) => f.check)).toEqual(
      expect.arrayContaining([
        "Prompt and feedback",
        "Duplicate activity",
        "Task ID",
        "Task assignment",
      ]),
    );
    expect(checks.flatMap((f) => f.ids)).toContain("ch2-a1-s1-task01");
  });

  it("fails boss inventory, Item 12 coverage and teacher-rated speaking changes", () => {
    const { chapter, definitions } = copy();
    chapter.boss.tasks.easy.splice(0, 1);
    for (const task of chapter.boss.tasks.core.slice(0, 12)) task.skill = "Grammar";
    const speaking = chapter.boss.tasks.challenging.find((t) => t.kind === "speaking");
    if (!speaking) throw new Error("Missing speaking task");
    speaking.requirement = "Speak into the microphone.";
    const checks = failures(runChapterTwoAudit(chapter, definitions)).map((f) => f.check);
    expect(checks).toEqual(
      expect.arrayContaining([
        "Boss task count",
        "Chapter inventory",
        "Boss Item 12 coverage",
        "Manual assessment",
      ]),
    );
  });

  it("never mutates content while auditing", () => {
    const before = JSON.stringify(chapterTwo);
    runAllContentAudits();
    expect(JSON.stringify(chapterTwo)).toBe(before);
  });

  it("ships no microphone, recording, placeholder or debug code", () => {
    const root = join(process.cwd(), "src");
    const files = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory()
          ? files(join(dir, e.name))
          : /\.tsx?$/.test(e.name) && !/\.test\./.test(e.name)
            ? [join(dir, e.name)]
            : [],
      );
    const source = files(root)
      .map((f) => readFileSync(f, "utf8"))
      .join("\n");
    for (const pattern of [
      /getUserMedia/,
      /SpeechRecognition/,
      /MediaRecorder/,
      /\balert\(/,
      /console\.log/,
      /debugger;/,
      /Coming in next build phase/,
      /Coming soon/i,
    ])
      expect(source).not.toMatch(pattern);
  });
});
