import { describe, expect, it } from 'vitest';
import { chapterOne } from './manifest';
import { runContentAudit } from './audit';

const copy = () => structuredClone(chapterOne);
const firstTask = (chapter = chapterOne) => {
  const task = chapter.stages[0]?.definition.tasks.easy[0];
  if (!task) throw new Error('Missing first activity');
  return task;
};
describe('Chapter 1 source of truth and content audit', () => {
  it('contains exactly 240 normal tasks and 54 boss tasks, with 80 + 18 at each level', () => {
    const result = runContentAudit();
    expect(result.normalTotal).toBe(240); expect(result.bossTotal).toBe(54); expect(result.total).toBe(294);
    for (let index = 0; index < 3; index++) {
      expect(result.banks.slice(0,8).reduce((n, bank) => n + (bank.counts[index] ?? 0),0)).toBe(80);
      expect(result.banks[8]?.counts[index]).toBe(18);
    }
    expect(result.findings.filter(f => f.status === 'Fail')).toEqual([]);
  });
  it('uses unique stable IDs without changing existing activity or boss save keys', () => {
    const tasks = chapterOne.stages.flatMap(s => chapterOne.difficulties.flatMap(d => s.definition.tasks[d.id]));
    expect(new Set(tasks.map(t => t.id)).size).toBe(240);
    expect(firstTask().id).toBe('ch1-a1-s1-task01'); expect(firstTask().progressId).toBe('1-1');
    expect(chapterOne.boss.tasks.easy[0]?.id).toBe('boss-easy-1');
    expect(chapterOne.boss.tasks.easy[0]?.contentId).toBe('ch1-a1-boss-task01');
  });
  it('reports missing IDs and duplicate IDs with affected task IDs', () => {
    const chapter = copy(); const task = firstTask(chapter); task.id = '';
    expect(runContentAudit(chapter).findings.some(f => f.status === 'Fail' && f.check === 'Task ID')).toBe(true);
    task.id = chapter.stages[0]?.definition.tasks.easy[1]?.id ?? '';
    expect(runContentAudit(chapter).findings.some(f => f.status === 'Fail' && f.ids.includes(task.id))).toBe(true);
  });
  it('rejects duplicate activities but distinguishes reusable instructions from different contexts', () => {
    const chapter = copy(); const bank = chapter.stages[0]?.definition.tasks.easy;
    if (!bank?.[1]) throw new Error('Missing bank');
    bank[1].prompt = firstTask(chapter).prompt;
    expect(runContentAudit(chapter).findings.some(f => f.check === 'Duplicate activity' && f.status === 'Fail')).toBe(true);
    expect(runContentAudit().findings.some(f => f.check === 'Repeated instruction' && f.status === 'Warning')).toBe(true);
  });
  it('rejects missing feedback, invalid options, assignments, and unsupported task types', () => {
    const chapter = copy(); const task = firstTask(chapter);
    task.explain = ''; task.type = 'unknown'; task.stageId = 7; task.distractors = ['pencil','pencil',''];
    const failures = runContentAudit(chapter).findings.filter(f => f.status === 'Fail').map(f => f.check);
    expect(failures).toEqual(expect.arrayContaining(['Prompt and feedback','Task type','Task assignment','Options']));
  });
  it('rejects broken navigation, illustration, script and manual-rubric references', () => {
    const chapter = copy(); const stage = chapter.stages[0];
    if (!stage) throw new Error('Missing stage');
    stage.nextId = 'ch1-missing'; stage.assetId = 'ch1-missing-art'; stage.openingId = 'ch1-missing-story';
    const listening = chapter.stages[4]?.definition.tasks.easy[0]; const speaking = chapter.stages[5]?.definition.tasks.easy[0];
    if (!listening || !speaking) throw new Error('Missing task');
    listening.scriptId = null; speaking.rubricId = null;
    expect(runContentAudit(chapter).findings.filter(f => f.status === 'Fail').map(f => f.check)).toEqual(expect.arrayContaining(['Next-stage reference','Asset reference','Stage narrative','Listening script','Manual assessment','Reachability']));
  });
  it('rejects incomplete inventory and missing skill coverage before the Item 12 seal', () => {
    const chapter = copy(); chapter.boss.tasks.easy.splice(0,1);
    for (const task of chapter.boss.tasks.core.slice(0,12)) task.skill = 'Grammar';
    const failed = runContentAudit(chapter).findings.filter(f => f.status === 'Fail').map(f => f.check);
    expect(failed).toContain('Boss task count'); expect(failed).toContain('Chapter inventory'); expect(failed).toContain('Boss Item 12 coverage');
  });
  it('never mutates content or student records while running diagnostics', () => {
    const before = JSON.stringify(chapterOne); runContentAudit(); runContentAudit(); expect(JSON.stringify(chapterOne)).toBe(before);
  });
  it('keeps both open compositions manually reviewed at each difficulty and all speaking rated 3/2/0', () => {
    for (const d of chapterOne.difficulties) {
      const open = chapterOne.stages[7]?.definition.tasks[d.id].filter(t => t.writing?.open) ?? [];
      expect(open).toHaveLength(2); expect(open.map(t => t.rubricId)).toEqual(['ch1-writing-rubric','ch1-writing-rubric']);
      expect(chapterOne.stages[5]?.definition.tasks[d.id].every(t => t.rubricId === 'ch1-speaking-rubric')).toBe(true);
    }
    expect(chapterOne.rubrics[0]?.ratings.map(r => r.points)).toEqual([3,2,0]);
  });
});
