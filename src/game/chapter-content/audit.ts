import { chapterOne, type ChapterManifest, type ChapterTask } from './manifest';
import { normalizeAnswer, satisfiesTrail, type TrailRule } from '../stages';
import { bossStructuredAnswerCorrect, bossSortCorrect } from '../boss-progress';

export type AuditStatus = 'Pass' | 'Warning' | 'Fail';
export interface AuditFinding { status: AuditStatus; check: string; ids: string[]; detail: string }
export interface ContentAudit {
  status: AuditStatus; normalTotal: number; bossTotal: number; total: number;
  banks: { id: string; label: string; counts: number[] }[]; findings: AuditFinding[];
}
const mechanics = ['picture-pack','sentence-bridge','evidence-explorer','timetable-trails','sound-sonar','role-play-spotlight','phonics-cliffs','writing-workshop'];
export const phonicsModes = ['choice','gap','audio-choice','sort','select','odd','count','arrange','dictation'];
export const bossKinds = ['choice','text','arrange','multi-select','sort','speaking'];
export const text = (s: unknown): s is string => typeof s === 'string' && s.trim().length > 0;
export const norm = (s: string) => normalizeAnswer(s).replace(/[.!?]+$/g, '');
export const overallStatus = (findings: AuditFinding[]): AuditStatus => findings.some(f => f.status === 'Fail') ? 'Fail' : findings.some(f => f.status === 'Warning') ? 'Warning' : 'Pass';
const permutations = (items: string[]): string[][] => items.length ? items.flatMap((item, index) => permutations(items.filter((_, i) => i !== index)).map(tail => [item, ...tail])) : [[]];
export const trailSolutionCount = (answers: string[], rules: TrailRule[]) => permutations(answers).filter(order => satisfiesTrail(order, rules)).length;

/** Pure: running an audit never reads or writes a student, audio, or save record. */
export function runContentAudit(chapter: ChapterManifest = chapterOne): ContentAudit {
  const findings: AuditFinding[] = [];
  const add = (status: AuditStatus, check: string, ids: string[], detail: string) => findings.push({ status, check, ids, detail });
  const require = (ok: boolean, check: string, ids: string[], detail: string) => { if (!ok) add('Fail', check, ids, detail); };
  const ids = new Set<string>();
  const unique = (id: string, check: string) => {
    require(text(id) && !ids.has(id), check, [id || '(missing ID)'], text(id) ? 'Duplicate identifier.' : 'Missing identifier.'); ids.add(id);
  };
  const asset = (id: string, owner: string) => require(Boolean(chapter.assets[id]?.src && chapter.assets[id]?.alt), 'Asset reference', [owner, id], 'Missing illustration or alternative text.');
  const script = (id: string | null, owner: string, expected: string | undefined, difficulty: string) => {
    const found = id ? chapter.scripts[id] : undefined;
    require(Boolean(id && found && text(found.text) && found.text === expected && found.taskId === owner && found.difficulty === difficulty), 'Listening script', [owner, id ?? '(missing script)'], 'Missing or mismatched listening script.');
  };
  const rubric = (id: string | null, owner: string) => require(chapter.rubrics.some(r => r.id === id && r.assessment === 'teacher' && r.criteria.length > 0), 'Manual assessment', [owner], 'Missing teacher-assessment rubric.');
  const normalSignature = (task: ChapterTask) => [task.prompt, task.lead, task.sentence, task.script, task.phonics?.audio?.join('|')].filter(text).join(' | ');
  const banks: ContentAudit['banks'] = [];
  let normalTotal = 0, bossTotal = 0;
  unique(chapter.id, 'Chapter ID');
  const narrativeIds = new Set(chapter.narratives.map(n => n.id));
  for (const n of chapter.narratives) { unique(n.id, 'Narrative ID'); asset(n.assetId, n.id); require(n.paragraphs.length > 0 && n.paragraphs.every(text), 'Narrative content', [n.id], 'Missing narrative text.'); }
  for (const [id, art] of Object.entries(chapter.assets)) { unique(id, 'Asset ID'); require(text(art.src) && text(art.alt), 'Asset content', [id], 'Missing source or alternative text.'); }
  for (const s of Object.values(chapter.scripts)) { unique(s.id, 'Script ID'); require(text(s.text), 'Script content', [s.id], 'Empty script.'); }
  for (const r of [...chapter.rewards.powerUps, ...chapter.rewards.achievements]) unique(r.id, 'Reward ID');
  for (const r of chapter.rubrics) unique(r.id, 'Rubric ID');
  require(chapter.rewards.powerUps.length === 6 && chapter.rewards.achievements.length === 14, 'Installed rewards', [chapter.id], 'Expected the installed six power-ups and 14 achievements.');
  for (const goal of chapter.canDo) require(text(goal.text) && text(goal.example), 'Can-Do goal', [chapter.completion.reflectionId], 'Missing learning statement or example.');
  for (const v of chapter.vocabulary) { unique(`vocabulary:${v.id}`, 'Vocabulary ID'); asset(`ch1-vocab-${v.id}`, v.id); }
  for (const guide of chapter.languageGuide) { unique(`guide:${guide.id}`, 'Guide ID'); require(chapter.vocabulary.some(v => v.id === guide.imageId), 'Guide vocabulary reference', [guide.id, guide.imageId], 'Unknown vocabulary illustration.'); }
  require(chapter.stages.length === 8, 'Stage inventory', [chapter.id], 'Expected eight normal stages.');
  for (const [index, stage] of chapter.stages.entries()) {
    unique(stage.id, 'Stage ID');
    require(stage.order === index + 1 && stage.definition.id === stage.order && stage.metadata.id === stage.order && stage.id === `ch1-s${index + 1}`, 'Stage order', [stage.id], 'Stages must be ordered 1–8 with consistent metadata.');
    require(stage.definition.mechanic === mechanics[index], 'Stage mechanic', [stage.id], 'Unsupported or incorrectly ordered mechanic.');
    const next = chapter.stages[index + 1]?.id ?? chapter.boss.id;
    require(stage.nextId === next, 'Next-stage reference', [stage.id, stage.nextId], `Expected ${next}.`);
    for (const n of [stage.openingId, stage.closingId]) require(narrativeIds.has(n), 'Stage narrative', [stage.id, n], 'Missing opening or closing scene.');
    asset(stage.assetId, stage.id);
    for (const v of stage.vocabularyIds) require(chapter.vocabulary.some(item => item.id === v), 'Stage vocabulary', [stage.id, v], 'Unknown vocabulary reference.');
    const counts: number[] = [];
    const signatures: string[] = [];
    for (const d of chapter.difficulties) {
      const tasks = stage.definition.tasks[d.id];
      counts.push(tasks.length); normalTotal += tasks.length;
      require(tasks.length === 10, 'Task count', [stage.id, d.level], `Expected 10 tasks; found ${tasks.length}.`);
      const prompts = new Map<string, string>();
      for (const [i, task] of tasks.entries()) {
        unique(task.id, 'Task ID');
        require(task.stageId === stage.order && task.difficulty === d.id && task.progressId === `${stage.order}-${i + 1}`, 'Task assignment', [task.id], 'Incorrect stage, difficulty, or compatible progress key.');
        require(text(task.prompt) && text(task.hint) && text(task.explain) && text(task.skill), 'Prompt and feedback', [task.id], 'Missing prompt, skill, hint, or explanation.');
        require(text(task.answer), 'Answer data', [task.id], 'Missing answer or manual model.');
        const expectedType = task.phonics ? `phonics:${task.phonics.mode}` : task.writing ? task.writing.open ? 'writing:open' : 'writing:structured' : task.kind ?? stage.definition.mechanic;
        require(task.type === expectedType, 'Task type', [task.id], 'Unsupported or inconsistent task type.');
        const signature = norm(normalSignature(task));
        const previous = prompts.get(signature);
        if (previous) add('Fail', 'Duplicate activity', [previous, task.id], 'Identical prompt and student-facing context in the same bank.');
        else prompts.set(signature, task.id);
        if (tasks.some((other, j) => j < i && norm(other.prompt) === norm(task.prompt)) && !previous)
          add('Warning', 'Repeated instruction', [task.id], 'Instruction repeats, but sentence, audio, or context is different; not a duplicate activity.');
        for (const id of task.assetIds) asset(id, task.id);
        const choiceMechanic = ['picture-pack','sentence-bridge','sound-sonar'].includes(stage.definition.mechanic) || task.kind === 'evidence';
        if (choiceMechanic) {
          const options = [task.answer, ...(task.distractors ?? [])];
          require(options.length === 4 && options.every(text) && new Set(options.map(norm)).size === 4, 'Options', [task.id], 'Expected four distinct, non-empty answer cards.');
          require(!(task.distractors ?? []).some(o => (task.accepted ?? []).map(norm).includes(norm(o))), 'Ambiguous options', [task.id], 'A distractor is also an accepted answer.');
        }
        if (stage.definition.mechanic === 'sentence-bridge') require(text(task.sentence) && task.sentence.includes('___'), 'Sentence scaffold', [task.id], 'Missing repairable sentence.');
        if (stage.definition.mechanic === 'evidence-explorer') {
          const letter = stage.definition.letters?.[d.id];
          require(Boolean(letter && text(letter.title) && letter.sentences.every(text)), 'Reading passage', [task.id], 'Missing reading passage.');
          if (task.kind === 'evidence') require(Boolean(task.evidence?.length && task.evidence.every(e => Number.isInteger(e) && e >= 0 && e < (letter?.sentences.length ?? 0))), 'Reading evidence', [task.id], 'Invalid or missing evidence indices.');
          else require(task.kind === 'note' && text(task.sentence) && task.sentence.includes('___'), 'Reading task type', [task.id], 'Expected evidence selection or a structured note.');
        }
        if (stage.definition.mechanic === 'sound-sonar') script(task.scriptId, task.id, task.script, d.id);
        if (stage.definition.mechanic === 'role-play-spotlight') { rubric(task.rubricId, task.id); require(Boolean(text(task.model) && task.roles?.length && Array.isArray(task.support)), 'Speaking model', [task.id], 'Missing model, roles, or vocabulary support.'); }
        if (stage.definition.mechanic === 'phonics-cliffs') {
          const spec = task.phonics;
          require(Boolean(spec && phonicsModes.includes(spec.mode)), 'Phonics type', [task.id], 'Missing or unsupported phonics mechanic.');
          if (spec) {
            const options = spec.options ?? spec.words ?? [];
            if (['choice','audio-choice','odd'].includes(spec.mode)) require(Boolean(options.length && options.every(text) && new Set(options.map(norm)).size === options.length && options.map(norm).includes(norm(task.answer))), 'Phonics options', [task.id], 'Invalid phonics choices or absent answer.');
            if (['audio-choice','dictation'].includes(spec.mode)) require(Boolean(spec.audio?.length && spec.audio.every(text)), 'Phonics audio model', [task.id], 'Missing system-speech word model.');
            if (spec.mode === 'sort') require(Boolean(spec.groups?.length && spec.words?.length && spec.groups.flatMap(g => g.items).length === spec.words.length && spec.words.every(w => spec.groups?.filter(g => g.items.includes(w)).length === 1)), 'Phonics sorting', [task.id], 'Each word must belong to exactly one group.');
            if (spec.mode === 'select') require(Boolean(options.length && spec.correct?.length && spec.correct.every(c => options.includes(c))), 'Phonics selection', [task.id], 'Missing selectable words or valid selections.');
            if (spec.mode === 'arrange') require(Boolean(spec.words?.length && spec.words.every(text)), 'Phonics arrangement', [task.id], 'Missing word tiles.');
          }
        }
        if (stage.definition.mechanic === 'writing-workshop') {
          require(Boolean(task.writing?.wordBank.length && task.writing.wordBank.every(text)), 'Writing scaffold', [task.id], 'Missing writing word bank.');
          if (task.writing?.open) { rubric(task.rubricId, task.id); require(Boolean(text(task.model) && task.writing.frames?.length && (task.writing.minSentences || task.writing.minWords)), 'Open-writing support', [task.id], 'Missing model, frames, or supported production requirement.'); }
        }
      }
      if (stage.definition.mechanic === 'writing-workshop') require(tasks.filter(t => t.writing?.open).length === 2, 'Open-writing inventory', [stage.id, d.level], 'Expected eight structured and both existing open compositions.');
      if (stage.definition.mechanic === 'timetable-trails') {
        const paths = stage.definition.paths?.[d.id];
        require(Boolean(paths?.length === 2), 'Timetable paths', [stage.id, d.level], 'Expected two five-position paths.');
        for (const path of paths ?? []) {
          require(path.answers.length === 5 && path.slotHints.length === 5 && path.clues.length > 0 && path.rules.length > 0 && trailSolutionCount(path.answers, path.rules) === 1, 'Unique timetable solution', [stage.id, d.level, path.id], 'A five-position path must have exactly one complete solution.');
          const offset = path.id === 'A' ? 0 : 5;
          require(path.answers.every((answer, i) => tasks[offset + i]?.answer === answer), 'Timetable task mapping', tasks.slice(offset, offset + 5).map(t => t.id), 'Tasks must match their ordered timetable positions.');
        }
      }
      signatures.push(tasks.map(t => JSON.stringify([normalSignature(t), t.answer, t.model, t.writing])).join('\n'));
    }
    require(new Set(signatures).size === 3, 'Distinct difficulties', [stage.id], 'Difficulty banks must not be relabelled copies.');
    banks.push({ id: stage.id, label: stage.metadata.place, counts });
  }
  unique(chapter.boss.id, 'Boss ID');
  require(chapter.boss.maxHP === 225 && chapter.boss.damage === 15 && chapter.boss.sealItem === 12 && chapter.boss.taskCount === 18, 'Boss configuration', [chapter.boss.id], 'Installed HP, damage, item count or Final Timetable Seal changed.');
  const bossCounts: number[] = [];
  for (const d of chapter.difficulties) {
    const tasks = chapter.boss.tasks[d.id]; bossCounts.push(tasks.length); bossTotal += tasks.length;
    require(tasks.length === 18, 'Boss task count', [chapter.boss.id, d.level], `Expected 18 boss tasks; found ${tasks.length}.`);
    const first12 = new Set(tasks.slice(0, 12).map(t => t.skill));
    require(chapter.boss.skills.length === 8 && chapter.boss.skills.every(s => first12.has(s)), 'Boss Item 12 coverage', [chapter.boss.id, d.level], 'All eight skills must appear by Item 12.');
    const prompts = new Map<string,string>();
    for (const task of tasks) {
      unique(task.id, 'Boss save ID'); unique(task.contentId, 'Boss task ID');
      require(task.difficulty === d.id && task.stageId === chapter.boss.id && (chapter.boss.skills as readonly string[]).includes(task.skill), 'Boss assignment', [task.contentId], 'Invalid difficulty, location, or skill.');
      require(bossKinds.includes(task.kind), 'Boss task type', [task.contentId], 'Unsupported boss mechanic.');
      require(text(task.prompt) && text(task.hint) && text(task.explanation) && task.answers.length > 0 && task.answers.every(text), 'Boss content', [task.contentId], 'Missing prompt, feedback, or answer data.');
      const signature = norm([task.prompt, task.script, task.display?.lines.join('|')].filter(text).join('|'));
      const previous = prompts.get(signature); if (previous) add('Fail','Duplicate boss activity',[previous,task.contentId],'Identical prompt and context.'); else prompts.set(signature,task.contentId);
      if (task.script || task.skill === 'Listening') script(task.scriptId, task.contentId, task.script, d.id);
      if (task.kind === 'speaking') { rubric(task.rubricId, task.contentId); require(text(task.model) && text(task.requirement), 'Boss speaking model', [task.contentId], 'Missing model or teacher assessment instructions.'); }
      else if (task.kind === 'sort') require(Boolean(task.options?.length && task.groups?.length && bossSortCorrect(task, Object.fromEntries((task.options ?? []).map((option, i) => [option, task.answers[i] ?? ''])))), 'Boss sorting', [task.contentId], 'Invalid sorting solution.');
      else require(bossStructuredAnswerCorrect(task, task.answers), 'Boss completion path', [task.contentId], 'Authored answers cannot complete this task.');
      if (task.options) require(task.options.every(text) && new Set(task.options.map(norm)).size === task.options.length, 'Boss options', [task.contentId], 'Empty or duplicate answer options.');
      if (task.kind === 'choice' || task.kind === 'multi-select') require(Boolean(task.options?.length && task.answers.every(a => task.options?.some(o => norm(a) === norm(o)))), 'Boss answer cards', [task.contentId], 'Correct answer is missing from selectable options.');
      if (task.kind === 'text') require(task.fields?.length === task.answers.length, 'Boss response fields', [task.contentId], 'Answer parts and input fields do not match.');
      if (task.kind === 'arrange') require(Boolean(task.tokens?.length && text(task.answers[0]) && norm(task.tokens.join(' ').split(' ').sort().join(' ')) === norm(task.answers[0].split(' ').sort().join(' '))), 'Boss word tiles', [task.contentId], 'Word tiles cannot form the answer.');
      if (task.display) require(text(task.display.title) && task.display.lines.length > 0 && task.display.lines.every(text), 'Boss passage/schedule', [task.contentId], 'Empty display content.');
    }
  }
  banks.push({ id: chapter.boss.id, label: 'The Muddle Master', counts: bossCounts });
  for (const id of chapter.boss.assetIds) asset(id, chapter.boss.id);
  require(narrativeIds.has(chapter.boss.narrativeId) && chapter.boss.nextId === chapter.completion.narrativeIds[0], 'Boss conclusion', [chapter.boss.id, chapter.boss.nextId], 'Boss must lead to the first epilogue scene.');
  for (const id of chapter.completion.narrativeIds) require(narrativeIds.has(id), 'Completion narrative', [id], 'Missing epilogue scene.');
  const reached = new Set<string>(); let cursor = chapter.stages[0]?.id;
  while (cursor && !reached.has(cursor)) { reached.add(cursor); cursor = chapter.stages.find(s => s.id === cursor)?.nextId; }
  require(chapter.stages.every(s => reached.has(s.id)) && reached.has(chapter.boss.id), 'Reachability', [...reached], 'All eight islands and the boss must be reachable without a loop.');
  require(normalTotal === 240 && bossTotal === 54 && normalTotal + bossTotal === 294, 'Chapter inventory', [chapter.id], `Found ${normalTotal} normal and ${bossTotal} boss tasks; expected 240 + 54 = 294.`);
  const checks = ['Chapter inventory','Task ID','Task assignment','Task type','Prompt and feedback','Options','Answer data','Listening script','Manual assessment','Unique timetable solution','Distinct difficulties','Stage order','Next-stage reference','Stage narrative','Asset reference','Installed rewards','Boss Item 12 coverage','Boss completion path','Boss configuration','Boss conclusion','Reachability'];
  for (const check of checks) if (!findings.some(f => f.check === check && f.status === 'Fail')) add('Pass',check,[],check === 'Chapter inventory' ? `${normalTotal} normal + ${bossTotal} boss = ${normalTotal + bossTotal} playable tasks. Supporting content excluded.` : 'All applicable content records passed.');
  add('Warning','Human review',[],'Automated checks cannot certify every reasonable wording, illustration composition, age suitability, audible device output, or physical printing; review these separately.');
  return { status: overallStatus(findings), normalTotal, bossTotal, total: normalTotal + bossTotal, banks, findings };
}
