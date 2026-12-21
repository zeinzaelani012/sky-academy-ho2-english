import {
  chapterTwo,
  chapterTwoBossTaskId,
  chapterTwoTaskId,
  type ChapterTwoScene,
} from "./chapter-two";
import { chapterTwoStageDefinitions } from "./chapter-two-stages";
import { chapterOne } from "./manifest";
import {
  bossKinds,
  norm,
  overallStatus,
  phonicsModes,
  runContentAudit,
  text,
  type AuditFinding,
  type AuditStatus,
  type ContentAudit,
} from "./audit";
import { chapterTwoBossSkills } from "../boss-tasks";
import {
  BOSS_DAMAGE,
  BOSS_MAX_HP,
  FINAL_SEAL_ITEM,
  bossHpAfterSuccess,
  bossSortCorrect,
  bossStructuredAnswerCorrect,
  chapterTwoBossMood,
} from "../boss-progress";
import { chapterTwoCertificateDocument } from "../chapter-two-certificate";
import type { StageTask } from "../stages";

type ChapterTwoManifest = typeof chapterTwo;
const mechanics = [
  "picture-pack",
  "sentence-bridge",
  "evidence-explorer",
  "sentence-bridge",
  "sound-sonar",
  "role-play-spotlight",
  "phonics-cliffs",
  "writing-workshop",
];
const cardOptions = (task: StageTask) => [task.answer, ...(task.distractors ?? [])];
const teacherRating = /Nailed it.*Good.*Try Again/;

/** Pure: never reads or writes a student, audio or save record. */
export function runChapterTwoAudit(
  chapter: ChapterTwoManifest = chapterTwo,
  definitions = chapterTwoStageDefinitions,
): ContentAudit {
  const findings: AuditFinding[] = [];
  const add = (status: AuditStatus, check: string, ids: string[], detail: string) =>
    findings.push({ status, check, ids, detail });
  const require = (ok: boolean, check: string, ids: string[], detail: string) => {
    if (!ok) add("Fail", check, ids, detail);
  };
  const ids = new Set<string>();
  const unique = (id: string | undefined, check: string) => {
    require(text(id) && !ids.has(id), check, [id || "(missing ID)"], text(id)
      ? "Duplicate identifier."
      : "Missing identifier.");
    if (id) ids.add(id);
  };
  const asset = (id: string, owner: string) =>
    require(Boolean(chapter.assets[id]?.src && chapter.assets[id]?.alt), "Asset reference", [
      owner,
      id,
    ], "Missing illustration or alternative text.");
  const signature = (t: StageTask) =>
    norm(
      [
        t.prompt,
        t.lead,
        t.sentence,
        t.script,
        t.requirement,
        t.phonics?.audio?.join("|"),
        t.writing?.frames?.join("|"),
      ]
        .filter(text)
        .join(" | "),
    );
  const banks: ContentAudit["banks"] = [];
  let normalTotal = 0;
  let bossTotal = 0;
  let scriptTotal = 0;

  const scenes: ChapterTwoScene[] = [
    ...chapter.prologue,
    ...chapter.milestones,
    ...chapter.epilogue,
    ...Object.values(chapter.transitions).filter((t) => !chapter.milestones.includes(t)),
  ];
  const sceneIds = new Set(scenes.map((s) => s.id));
  for (const scene of scenes) {
    unique(scene.id, "Narrative ID");
    asset(scene.assetId, scene.id);
    require(text(scene.title) &&
      chapter.difficulties.every((d) => text(scene.text[d.id])), "Narrative content", [
      scene.id,
    ], "Missing title or levelled scene text.");
  }
  for (const [order, scene] of Object.entries(chapter.transitions))
    require(chapter.stages.some((s) => String(s.order) === order), "Stage narrative", [
      `ch2-s${order}`,
      scene.id,
    ], "Transition scene points at a stage that does not exist.");
  asset("ch2-map", chapter.id);
  for (const v of chapter.vocabulary) {
    unique(`vocabulary:${v.id}`, "Vocabulary ID");
    if (v.image) asset(`ch2-vocab-${v.id}`, v.id);
  }
  for (const section of chapter.languageGuide) {
    unique(`guide:${section.id}`, "Learning Menu reference");
    require(text(section.title) &&
      text(section.explanation) &&
      section.exchanges.length > 0, "Learning Menu reference", [
      section.id,
    ], "Learning Menu section is empty.");
  }
  require(chapter.canDo.length === 5 &&
    chapter.canDo.every((g) => text(g.text) && text(g.example)), "Can-Do goal", [
    "ch2-can-do",
  ], "Expected five Can-Do statements with examples.");
  const certificate = chapterTwoCertificateDocument({
    studentName: "Audit <Check>",
    level: "A2",
    date: "1 January 2025",
  });
  require(certificate.includes("Audit &lt;Check&gt;") &&
    !/https?:\/\//.test(certificate) &&
    !/<script/i.test(certificate), "Certificate", [
    "ch2-certificate",
  ], "Certificate must escape names and load nothing external.");

  require(chapter.stages.length === 8, "Stage inventory", [
    chapter.id,
  ], "Expected eight normal stages.");
  for (const [index, stage] of chapter.stages.entries()) {
    const definition = definitions[stage.order];
    unique(stage.id, "Stage ID");
    require(stage.order === index + 1 &&
      stage.id === `ch2-s${index + 1}` &&
      definition?.id === stage.order, "Stage order", [
      stage.id,
    ], "Stages must be ordered 1–8 with consistent definitions.");
    require(definition?.mechanic === mechanics[index], "Stage mechanic", [
      stage.id,
    ], "Unsupported or incorrectly ordered mechanic.");
    const next = chapter.stages[index + 1]?.id ?? chapter.boss.id;
    require(stage.nextId === next, "Next-stage reference", [
      stage.id,
      stage.nextId,
    ], `Expected ${next}.`);
    require(stage.x >= 0 &&
      stage.x <= 100 &&
      stage.y >= 0 &&
      stage.y <= 100 &&
      text(stage.title) &&
      text(stage.place), "Map node", [
      stage.id,
    ], "Map node is missing a title or sits off the map.");
    require(Boolean(
      definition?.opening.length &&
      definition.opening.every(text) &&
      definition.closing.length &&
      definition.closing.every(text),
    ), "Stage narrative", [stage.id], "Missing opening or closing scene text.");
    asset(stage.assetId, stage.id);
    if (!definition) continue;
    const counts: number[] = [];
    const bankSignatures: string[] = [];
    for (const d of chapter.difficulties) {
      const tasks = stage.tasks[d.id];
      counts.push(tasks.length);
      normalTotal += tasks.length;
      require(tasks === definition.tasks[d.id], "Task assignment", [
        stage.id,
        d.level,
      ], "Map stage and stage definition use different banks.");
      require(tasks.length === 10, "Task count", [
        stage.id,
        d.level,
      ], `Expected 10 tasks; found ${tasks.length}.`);
      const prompts = new Map<string, string>();
      for (const [i, task] of tasks.entries()) {
        const id = task.id ?? `${stage.id}-${d.level}-#${i + 1}`;
        unique(task.id, "Task ID");
        require(task.id === chapterTwoTaskId(d.id, stage.order, i), "Task assignment", [
          id,
        ], `Expected ${chapterTwoTaskId(d.id, stage.order, i)}.`);
        require(text(task.prompt) &&
          text(task.hint) &&
          text(task.explain) &&
          text(task.skill), "Prompt and feedback", [
          id,
        ], "Missing prompt, skill, hint, or explanation.");
        require(text(task.answer), "Answer data", [id], "Missing answer or manual model.");
        const sig = signature(task);
        const previous = prompts.get(sig);
        if (previous)
          add(
            "Fail",
            "Duplicate activity",
            [previous, id],
            "Identical prompt and student-facing context in the same bank.",
          );
        else prompts.set(sig, id);
        const choice =
          ["picture-pack", "sentence-bridge", "sound-sonar"].includes(definition.mechanic) ||
          task.kind === "evidence";
        if (choice) {
          const options = [task.answer, ...(task.distractors ?? [])];
          require(options.length === 4 &&
            options.every(text) &&
            new Set(options.map(norm)).size === 4, "Options", [
            id,
          ], "Expected four distinct, non-empty answer cards.");
          require(!(task.distractors ?? []).some((o) =>
            (task.accepted ?? []).map(norm).includes(norm(o)),
          ), "Ambiguous options", [id], "A distractor is also an accepted answer.");
        }
        if (definition.mechanic === "picture-pack" && task.view !== "tiles")
          require(cardOptions(task).every((o) =>
            definition.pictures?.some((p) => p.id === o),
          ), "Asset reference", [id], "Answer card has no matching picture.");
        if (definition.mechanic === "sentence-bridge")
          require(text(task.sentence) && task.sentence.includes("___"), "Sentence scaffold", [
            id,
          ], "Missing repairable sentence.");
        if (definition.mechanic === "evidence-explorer") {
          const passage = definition.passages?.[d.id]?.[task.passage ?? 0];
          require(Boolean(
            passage && text(passage.title) && passage.sentences.every(text),
          ), "Reading passage", [id], "Missing reading passage.");
          if (task.kind === "evidence")
            require(Boolean(
              task.evidence?.length &&
              task.evidence.every(
                (e) => Number.isInteger(e) && e >= 0 && e < (passage?.sentences.length ?? 0),
              ),
            ), "Reading evidence", [id], "Invalid or missing evidence sentences.");
          else
            require(task.kind === "note" &&
              text(task.sentence) &&
              task.sentence.includes("___"), "Reading task type", [
              id,
            ], "Expected evidence selection or a structured note.");
        }
        if (definition.mechanic === "sound-sonar") {
          const expected = `ch2-${d.level.toLowerCase()}-s5-script${String(i + 1).padStart(2, "0")}`;
          require(task.scriptId === expected && text(task.script), "Listening script", [
            id,
            task.scriptId ?? "(missing script)",
          ], `Expected printable script ${expected}.`);
          unique(task.scriptId ?? undefined, "Script ID");
          scriptTotal++;
        }
        if (definition.mechanic === "role-play-spotlight")
          require(text(task.model) &&
            text(task.requirement) &&
            Boolean(task.roles?.length) &&
            Array.isArray(task.support), "Manual assessment", [
            id,
          ], "Speaking card needs a model, frame and roles for teacher rating.");
        if (definition.mechanic === "phonics-cliffs") {
          const spec = task.phonics;
          require(Boolean(spec && phonicsModes.includes(spec.mode)), "Phonics type", [
            id,
          ], "Missing or unsupported phonics mechanic.");
          if (spec) {
            const list = spec.options ?? spec.words ?? [];
            if (["choice", "audio-choice", "odd"].includes(spec.mode))
              require(list.length > 0 &&
                list.every(text) &&
                new Set(list.map(norm)).size === list.length &&
                list.map(norm).includes(norm(task.answer)), "Phonics options", [
                id,
              ], "Invalid phonics choices or absent answer.");
            if (["audio-choice", "dictation"].includes(spec.mode))
              require(Boolean(
                spec.audio?.length && spec.audio.every(text),
              ), "Phonics audio model", [id], "Missing whole-word speech model.");
            if (spec.mode === "sort")
              require(Boolean(
                spec.groups?.length &&
                spec.words?.length &&
                spec.groups.flatMap((g) => g.items).length === spec.words.length &&
                spec.words.every(
                  (w) => spec.groups?.filter((g) => g.items.includes(w)).length === 1,
                ),
              ), "Phonics sorting", [id], "Each word must belong to exactly one group.");
            if (spec.mode === "select")
              require(Boolean(
                list.length && spec.correct?.length && spec.correct.every((c) => list.includes(c)),
              ), "Phonics selection", [id], "Missing selectable words or valid selections.");
            if (spec.mode === "arrange")
              require(Boolean(
                spec.words?.length && spec.words.every(text),
              ), "Phonics arrangement", [id], "Missing word tiles.");
          }
        }
        if (definition.mechanic === "writing-workshop") {
          require(Boolean(
            task.writing?.wordBank.length && task.writing.wordBank.every(text),
          ), "Writing scaffold", [id], "Missing writing word bank.");
          if (task.writing?.open)
            require(Boolean(
              text(task.model) &&
              task.writing.frames?.length &&
              (task.writing.minSentences || task.writing.minWords),
            ), "Manual assessment", [
              id,
            ], "Open writing needs a model, frames and a length requirement for teacher review.");
        }
      }
      if (definition.mechanic === "writing-workshop")
        require(tasks.some((t) => t.writing?.open), "Open-writing inventory", [
          stage.id,
          d.level,
        ], "Expected at least one open composition for teacher review.");
      bankSignatures.push(
        tasks.map((t) => JSON.stringify([signature(t), t.answer, t.model, t.writing])).join("\n"),
      );
    }
    require(new Set(bankSignatures).size === 3, "Distinct difficulties", [
      stage.id,
    ], "Difficulty banks must not be relabelled copies.");
    banks.push({ id: stage.id, label: stage.place, counts });
  }

  unique(chapter.boss.id, "Boss ID");
  const sealHolds =
    bossHpAfterSuccess(15, FINAL_SEAL_ITEM - 1) === 15 &&
    bossHpAfterSuccess(15, FINAL_SEAL_ITEM) === 0;
  const rage =
    chapterTwoBossMood(BOSS_MAX_HP) === "full" &&
    chapterTwoBossMood(120) === "rage" &&
    chapterTwoBossMood(45) === "low";
  require(chapter.boss.maxHP === 225 &&
    BOSS_MAX_HP === 225 &&
    BOSS_DAMAGE === 15 &&
    chapter.boss.taskCount === 18 &&
    FINAL_SEAL_ITEM === 12, "Boss configuration", [
    chapter.boss.id,
  ], "Installed HP, damage or item count changed.");
  require(sealHolds, "Final Satchel Seal", [
    chapter.boss.id,
  ], "The Clutter Magpie must keep 15 HP until Item 12 is completed.");
  require(rage, "Rage transition", [
    chapter.boss.id,
  ], "Expected full → rage at 120 HP → low at 45 HP.");
  const bossCounts: number[] = [];
  for (const d of chapter.difficulties) {
    const tasks = chapter.boss.tasks[d.id];
    bossCounts.push(tasks.length);
    bossTotal += tasks.length;
    require(tasks.length === 18, "Boss task count", [
      chapter.boss.id,
      d.level,
    ], `Expected 18 boss tasks; found ${tasks.length}.`);
    const first12 = new Set(tasks.slice(0, FINAL_SEAL_ITEM).map((t) => t.skill));
    require(chapterTwoBossSkills.length === 8 &&
      chapterTwoBossSkills.every((s) => first12.has(s)), "Boss Item 12 coverage", [
      chapter.boss.id,
      d.level,
    ], "All eight skills must appear by Item 12.");
    const prompts = new Map<string, string>();
    for (const [i, task] of tasks.entries()) {
      unique(task.id, "Boss task ID");
      require(task.id === chapterTwoBossTaskId(d.id, i) &&
        chapter.boss.taskSlots[d.id][i] === task.id, "Boss assignment", [
        task.id,
      ], `Expected ${chapterTwoBossTaskId(d.id, i)}.`);
      require((chapterTwoBossSkills as readonly string[]).includes(task.skill), "Boss assignment", [
        task.id,
      ], "Skill is not a Chapter 2 skill.");
      require(bossKinds.includes(task.kind), "Boss task type", [
        task.id,
      ], "Unsupported boss mechanic.");
      require(text(task.prompt) &&
        text(task.hint) &&
        text(task.explanation) &&
        task.answers.length > 0 &&
        task.answers.every(text), "Boss content", [
        task.id,
      ], "Missing prompt, feedback, or answer data.");
      const sig = norm(
        [task.prompt, task.script, task.display?.lines.join("|")].filter(text).join("|"),
      );
      const previous = prompts.get(sig);
      if (previous)
        add(
          "Fail",
          "Duplicate boss activity",
          [previous, task.id],
          "Identical prompt and context.",
        );
      else prompts.set(sig, task.id);
      if (task.skill === "Listening") {
        require(text(task.script), "Listening script", [
          task.id,
        ], "Boss listening task has no printable script.");
        scriptTotal++;
      }
      if (task.kind === "speaking")
        require(text(task.model) &&
          text(task.requirement) &&
          teacherRating.test(task.requirement), "Manual assessment", [
          task.id,
        ], "Boss speaking must be teacher-rated Nailed it / Good / Try Again.");
      else if (task.kind === "sort")
        require(Boolean(
          task.options?.length &&
          task.groups?.length &&
          bossSortCorrect(
            task,
            Object.fromEntries((task.options ?? []).map((o, n) => [o, task.answers[n] ?? ""])),
          ),
        ), "Boss completion path", [task.id], "Invalid sorting solution.");
      else
        require(bossStructuredAnswerCorrect(task, task.answers), "Boss completion path", [
          task.id,
        ], "Authored answers cannot complete this task.");
      if (task.options)
        require(task.options.every(text) &&
          new Set(task.options.map(norm)).size === task.options.length, "Boss options", [
          task.id,
        ], "Empty or duplicate answer options.");
      if (task.kind === "text")
        require(task.fields?.length === task.answers.length, "Boss response fields", [
          task.id,
        ], "Answer parts and input fields do not match.");
      if (task.display)
        require(text(task.display.title) &&
          task.display.lines.length > 0 &&
          task.display.lines.every(text), "Boss passage", [task.id], "Empty display content.");
    }
  }
  banks.push({ id: chapter.boss.id, label: chapter.boss.name, counts: bossCounts });
  for (const id of chapter.boss.assetIds) asset(id, chapter.boss.id);
  require(sceneIds.has(chapter.boss.narrativeId) &&
    chapter.boss.nextId === chapter.epilogue[0]?.id, "Boss conclusion", [
    chapter.boss.id,
    chapter.boss.nextId,
  ], "Boss must lead to the first epilogue scene.");
  const reached = new Set<string>();
  let cursor = chapter.stages[0]?.id;
  while (cursor && !reached.has(cursor)) {
    reached.add(cursor);
    cursor = chapter.stages.find((s) => s.id === cursor)?.nextId;
  }
  require(chapter.stages.every((s) => reached.has(s.id)) &&
    reached.has(chapter.boss.id), "Reachability", [
    ...reached,
  ], "All eight stages and the boss must be reachable without a loop.");
  require(scriptTotal >= 30, "Listening script", [
    chapter.id,
  ], `Expected 30 Stage 5 scripts plus boss scripts; found ${scriptTotal}.`);
  require(normalTotal === 240 && bossTotal === 54, "Chapter inventory", [
    chapter.id,
  ], `Found ${normalTotal} normal and ${bossTotal} boss tasks; expected 240 + 54 = 294.`);
  const checks = [
    "Chapter inventory",
    "Task ID",
    "Task assignment",
    "Prompt and feedback",
    "Options",
    "Answer data",
    "Listening script",
    "Manual assessment",
    "Distinct difficulties",
    "Stage order",
    "Next-stage reference",
    "Map node",
    "Stage narrative",
    "Asset reference",
    "Learning Menu reference",
    "Can-Do goal",
    "Certificate",
    "Boss Item 12 coverage",
    "Boss completion path",
    "Boss configuration",
    "Final Satchel Seal",
    "Rage transition",
    "Boss conclusion",
    "Reachability",
  ];
  for (const check of checks)
    if (!findings.some((f) => f.check === check && f.status === "Fail"))
      add(
        "Pass",
        check,
        [],
        check === "Chapter inventory"
          ? `${normalTotal} normal + ${bossTotal} boss = ${normalTotal + bossTotal} playable tasks.`
          : check === "Listening script"
            ? `${scriptTotal} listening scripts open in the printable Teacher Script.`
            : "All applicable content records passed.",
      );
  add(
    "Warning",
    "Human review",
    [],
    "Automated checks cannot certify wording, illustration composition, audible device output, or physical printing; review these separately.",
  );
  return {
    status: overallStatus(findings),
    normalTotal,
    bossTotal,
    total: normalTotal + bossTotal,
    banks,
    findings,
  };
}

export interface CombinedAudit {
  status: AuditStatus;
  chapters: { id: "ch1" | "ch2"; title: string; audit: ContentAudit }[];
  total: number;
  findings: AuditFinding[];
}
/** Audits each chapter and then the cross-chapter rules (one ID namespace, 588 tasks). */
export function runAllContentAudits(): CombinedAudit {
  const one = runContentAudit();
  const two = runChapterTwoAudit();
  const findings: AuditFinding[] = [];
  const all = [
    ...chapterOne.stages.flatMap((s) =>
      chapterOne.difficulties.flatMap((d) => s.definition.tasks[d.id].map((t) => t.id)),
    ),
    ...chapterOne.difficulties.flatMap((d) => chapterOne.boss.tasks[d.id].map((t) => t.contentId)),
    ...chapterTwo.stages.flatMap((s) =>
      chapterTwo.difficulties.flatMap((d) => s.tasks[d.id].map((t) => t.id ?? "")),
    ),
    ...chapterTwo.difficulties.flatMap((d) => chapterTwo.boss.tasks[d.id].map((t) => t.id)),
  ];
  const seen = new Set<string>();
  const dupes = all.filter((id) => (seen.has(id) ? true : (seen.add(id), false)));
  const prefixed = all.filter((id, i) => !id.startsWith(i < one.total ? "ch1-" : "ch2-"));
  if (dupes.length)
    findings.push({
      status: "Fail",
      check: "Cross-chapter task IDs",
      ids: dupes,
      detail: "Task IDs repeat across the app.",
    });
  if (prefixed.length)
    findings.push({
      status: "Fail",
      check: "Cross-chapter task IDs",
      ids: prefixed,
      detail: "Every task ID must start with its chapter (ch1- or ch2-).",
    });
  const total = one.total + two.total;
  if (!dupes.length && !prefixed.length)
    findings.push({
      status: "Pass",
      check: "Cross-chapter task IDs",
      ids: [],
      detail: `${seen.size} unique task IDs across both chapters.`,
    });
  findings.push(
    total === 588 && seen.size === 588
      ? {
          status: "Pass",
          check: "Grand total",
          ids: [],
          detail: `${one.total} (Chapter 1) + ${two.total} (Chapter 2) = 588 playable tasks.`,
        }
      : {
          status: "Fail",
          check: "Grand total",
          ids: ["ch1", "ch2"],
          detail: `Found ${one.total} + ${two.total} = ${total}; expected 294 + 294 = 588.`,
        },
  );
  const chapters = [
    { id: "ch1" as const, title: "Chapter 1 · My Classes", audit: one },
    { id: "ch2" as const, title: "Chapter 2 · Finding Things", audit: two },
  ];
  return {
    status: overallStatus([...one.findings, ...two.findings, ...findings]),
    chapters,
    total,
    findings,
  };
}
