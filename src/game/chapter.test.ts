import { describe, expect, it } from 'vitest';
import { chapterFinished, chooseConfidence, continueDestination, epiloguePanels, epilogueStatus, freshChapter, latestReflection, mergeChapter, reflectionReady, resetReflection, submitReflection, viewEpilogue, writingExcerpt } from './chapter';
import { freshApp, mergeProfiles, parseBackup, projectState, updateGame } from './profiles';
import { newBossSession } from './boss-progress';
import { bossTasks } from './boss-tasks';
import { achievements, powerUps } from './rewards';
import type { GameState } from './state';
const won = (): GameState => ({ ...projectState(freshApp()), bossComplete: true });
const viewed = () => viewEpilogue(won(), 3, true, 1000);
const answered = () => [1,2,3,1,2].reduce((s,r,i) => chooseConfidence(s,i,r,1100+i), viewed());
const submitted = () => submitReflection(answered(),'profile-1',1200,'first');

describe('Chapter conclusion rules', () => {
  it('unlocks only on the active student and difficulty boss victory', () => {
    let app = updateGame(freshApp(), won());
    expect(epilogueStatus(projectState(app))).toBe('Available');
    app = { ...app, settings: { ...app.settings, difficulty:'easy' } };
    expect(epilogueStatus(projectState(app))).toBe('Locked');
    expect(viewEpilogue(projectState(app),3,true,10)).toEqual(projectState(app));
  });
  it('teacher previews cannot mutate story, draft or submission', () => {
    const state=answered();
    expect(viewEpilogue(state,3,true,2000,true)).toBe(state);
    expect(chooseConfidence(state,0,3,2000,true)).toBe(state);
    expect(submitReflection(state,'profile-1',2000,'preview',true)).toBe(state);
  });
  it('retains four distinct difficulty-adapted panels without changing their plot', () => {
    expect(epiloguePanels).toHaveLength(4);
    for (const p of epiloguePanels) expect(new Set([p.easy,p.core,p.challenging]).size).toBe(3);
    expect(epiloguePanels[1].easy).toContain('prayer-and-quiet break');
    expect(epiloguePanels[3].challenging).toContain('halal picnic');
  });
  it('persists exact panel and draft through validated backup roundtrip', () => {
    const state=chooseConfidence(viewed(),2,2,1150);
    const restored=projectState(parseBackup(JSON.stringify(updateGame(freshApp(),state))));
    expect(restored.chapter.panel).toBe(3);
    expect(restored.chapter.draft).toEqual([null,null,2,null,null]);
    expect(restored.chapter.history).toEqual([]);
  });
  it('skip/view story never submits reflection or completes the chapter', () => {
    expect(viewed().chapter.viewedAt).toBe(1000);
    expect(chapterFinished(viewed())).toBe(false);
    expect(viewed().chapter.history).toEqual([]);
  });
  it('requires exactly five ratings of 1, 2 or 3', () => {
    expect(reflectionReady([1,2,3,1,null])).toBe(false);
    expect(reflectionReady([1,2,3,1,2])).toBe(true);
    expect(submitReflection(viewed(),'profile-1',1200,'incomplete')).toEqual(viewed());
    expect(chooseConfidence(viewed(),4,4,1100)).toEqual(viewed());
  });
  it('self assessment cannot change scores, HP, stage progress, inventory or achievements', () => {
    const before=won(); const after=submitted();
    for (const key of ['scores','stages','sessions','bossRecord','bossSession','rewards','inventory','powerUps'] as const) expect(after[key]).toEqual(before[key]);
  });
  it('requires boss victory and submitted reflection for completion', () => {
    expect(chapterFinished(submitted())).toBe(true);
    expect(chapterFinished({ ...submitted(),bossComplete:false })).toBe(false);
    expect(epilogueStatus(submitted())).toBe('Completed');
    expect(epilogueStatus(viewed())).toBe('Viewed');
  });
  it('keeps first epilogue and certificate dates through replay and revisions', () => {
    const second=submitReflection(chooseConfidence(viewEpilogue(submitted(),0,false,1500),0,3,1600),'profile-1',1700,'second');
    expect(second.chapter.viewedAt).toBe(1000);
    expect(second.chapter.completedAt).toBe(1200);
    expect(second.chapter.history).toHaveLength(2);
    expect(latestReflection(second.chapter)?.ratings[0]).toBe(3);
    expect(second.chapter.history[0]?.ratings[0]).toBe(1);
  });
  it('submission IDs are idempotent', () => {
    expect(submitReflection(submitted(),'profile-1',1200,'first')).toEqual(submitted());
  });
  it('reset retains history, boss and unrelated records while requiring new reflection', () => {
    const result=resetReflection(submitted(),2000);
    expect(result.chapter.history).toHaveLength(1);
    expect(latestReflection(result.chapter)).toBeUndefined();
    expect(result.chapter.completedAt).toBeNull();
    expect(result.bossComplete).toBe(true);
    expect(result.rewards).toEqual(submitted().rewards);
  });
  it('Continue prioritizes unfinished stage then battle, story, reflection and completion', () => {
    const state=submitted();
    expect(continueDestination({ ...state, sessions:{ 8:{ current:2,completed:['8-1'],outcomes:['first'],elapsed:0,drafts:{} } } })).toEqual({view:'stage',stageId:8});
    expect(continueDestination({ ...state, bossSession:newBossSession('core',bossTasks.core,'resume-battle',10) })).toEqual({view:'bossBattle'});
    expect(continueDestination(won())).toEqual({view:'epilogue'});
    expect(continueDestination(viewed())).toEqual({view:'assessment'});
    expect(continueDestination(state)).toEqual({view:'chapterComplete'});
  });
  it('optional writing uses only a short excerpt, with no interpretation of HTML', () => {
    expect(writingExcerpt('I have English. I have math.')).toBe('I have English.');
    expect(writingExcerpt('x'.repeat(400))).toHaveLength(178);
    expect(writingExcerpt('<script>alert(1)</script>')).toBe('<script>alert(1)</script>');
  });
  it('does not add absent conditional achievements or new supports', () => {
    expect(achievements).toHaveLength(14);
    expect(powerUps).toHaveLength(6);
    expect(submitted().rewards.achievements).toEqual([]);
  });
});
describe('Chapter backup safety', () => {
  it('supplies safe defaults for older version 2 backups', () => {
    const app=JSON.parse(JSON.stringify(freshApp()));
    delete app.profiles[0].progress.core.chapter;
    expect(projectState(parseBackup(JSON.stringify(app))).chapter).toEqual(freshChapter());
  });
  it('rejects malformed ratings and cross-student records without changing current state', () => {
    const current=updateGame(freshApp(),submitted());
    const app=JSON.parse(JSON.stringify(current)); app.profiles[0].progress.core.chapter.draft[0]=4;
    expect(()=>parseBackup(JSON.stringify(app))).toThrow();
    app.profiles[0].progress.core.chapter.draft[0]=1;
    app.profiles[0].progress.core.chapter.history[0].studentId='another-student';
    expect(()=>parseBackup(JSON.stringify(app))).toThrow();
    expect(projectState(current).chapter.history[0]?.studentId).toBe('profile-1');
  });
  it('merge combines unique history, preserves newer reflection and does not duplicate records', () => {
    const first=submitted();
    const second=submitReflection(chooseConfidence(first,4,3,2000),'profile-1',2100,'second');
    const result=mergeProfiles(updateGame(freshApp(),first),updateGame(freshApp(),second),{'class team':'existing'});
    expect(projectState(result).chapter.history).toHaveLength(2);
    expect(latestReflection(projectState(result).chapter)?.ratings[4]).toBe(3);
    const again=mergeProfiles(result,updateGame(freshApp(),second),{'class team':'imported'});
    expect(projectState(again).chapter.history).toHaveLength(2);
    expect(projectState(parseBackup(JSON.stringify(again))).chapter).toEqual(projectState(again).chapter);
  });
  it('merge keeps the newer copy when submission IDs coincide', () => {
    const first=submitted().chapter;
    const original=first.history[0];
    if (!original) throw new Error('Missing response');
    const updated={ ...first, history:[{ ...original, submittedAt:2200, ratings:[3,3,3,3,3] as (1|2|3)[] }] };
    expect(latestReflection(mergeChapter(updated,first,'profile-1','core'))?.ratings).toEqual([3,3,3,3,3]);
  });
  it('merge retains reset boundary rather than reviving deleted current completion', () => {
    const first=submitted(); const reset=resetReflection(first,2200);
    const result=mergeChapter(first.chapter,reset.chapter,'profile-1','core');
    expect(latestReflection(result)).toBeUndefined(); expect(result.completedAt).toBeNull();
  });
  it('replace uses the validated intended records and keeps difficulty separation', () => {
    const replaced=parseBackup(JSON.stringify(updateGame(freshApp(),submitted())));
    expect(projectState(replaced).chapter.history).toHaveLength(1);
    expect(replaced.profiles[0]?.progress.easy.chapter.history).toEqual([]);
  });
});
