import { describe, expect, it } from 'vitest';
import { chapterOne } from './manifest';
import { initialState, freshProgress, completeLearningStage, completeBoss, isUnlocked, bossUnlocked, saveStageSession, emptyStageSession } from '../state';
import { chooseConfidence, viewEpilogue, submitReflection, chapterFinished, continueDestination } from '../chapter';
import { freshApp, parseBackup, mergeProfiles, projectState, updateGame } from '../profiles';
import { advanceBoss, answerBossItem, newBossSession, teacherResolveBoss } from '../boss-progress';

describe('Chapter 1 complete journey and compatibility', () => {
  for (const d of chapterOne.difficulties) {
    it(`${d.level}: ordinary unlocks lead through eight stages, boss, epilogue, reflection and saved completion`, () => {
      let state = { ...initialState, ...freshProgress(), difficulty: d.id, prologueSeen: true };
      expect(continueDestination(state).view).toBe('map');
      for (const s of chapterOne.stages) {
        expect(isUnlocked(s.order, state)).toBe(true);
        if (s.order < 8) expect(isUnlocked(s.order+1, state)).toBe(false);
        expect(bossUnlocked(state)).toBe(false);
        state = completeLearningStage(state,s.order,10,10,10000,Array(10).fill('first'),1000+s.order,d.id);
      }
      expect(bossUnlocked(state)).toBe(true);
      const rewards = structuredClone(state.rewards);
      state = completeLearningStage(state,1,5,10,20000,Array(10).fill('retry'),2000,d.id);
      expect(state.rewards.inventory).toEqual(rewards.inventory); expect(state.rewards.achievements).toEqual(rewards.achievements);
      expect(isUnlocked(8,state)).toBe(true); expect(state.stages[1]?.bestScore).toBe(100);
      let session = newBossSession(d.id,chapterOne.boss.tasks[d.id],`journey-${d.id}`,3000);
      for (const task of chapterOne.boss.tasks[d.id]) {
        session = task.kind === 'speaking' ? teacherResolveBoss(session,true) : answerBossItem(session,true);
        if (session.status !== 'in-progress') break;
        session = advanceBoss(session);
      }
      expect(session.hp).toBe(0); expect(session.status).toBe('victory');
      state = completeBoss({ ...state, bossSession: session },0,10000);
      expect(continueDestination(state).view).toBe('epilogue');
      state = viewEpilogue(state,3,true,5000);
      for (let i=0; i<5; i++) state = chooseConfidence(state,i,3,5100+i);
      const base = freshApp();
      state = submitReflection(state,base.activeProfileId,6000,`reflection-${d.id}`);
      expect(chapterFinished(state)).toBe(true); expect(continueDestination(state).view).toBe('chapterComplete');
      const app = updateGame({ ...base, settings: { ...base.settings, difficulty:d.id } }, () => state);
      const restored = parseBackup(JSON.stringify(app));
      expect(restored.profiles[0]?.progress[d.id].chapter.history[0]?.ratings).toEqual([3,3,3,3,3]);
      for (const other of chapterOne.difficulties.filter(x=>x.id!==d.id)) expect(restored.profiles[0]?.progress[other.id].bossComplete).toBe(false);
    });
  }
  it('saves checkpoints at every normal stage under unchanged version 2 backup keys', () => {
    let state = { ...initialState, ...freshProgress() };
    for (let id=1; id<=8; id++) state = saveStageSession(state,id,{ ...emptyStageSession(), current:1, completed:[`${id}-1`], outcomes:['first'], elapsed:100 });
    const app = updateGame(freshApp(),()=>state);
    const restored = parseBackup(JSON.stringify(app));
    expect(restored.schemaVersion).toBe(2);
    expect(Object.keys(projectState(restored).sessions)).toHaveLength(8);
    expect(projectState(restored).sessions[1]?.completed).toEqual(['1-1']);
    expect(continueDestination(projectState(restored))).toEqual({view:'stage',stageId:1});
    expect(mergeProfiles(restored,restored,{}).profiles[0]?.progress.core.sessions).toEqual(restored.profiles[0]?.progress.core.sessions);
  });
  it('retains earlier profile backups with no checkpoints and rejects malformed new checkpoints', () => {
    const raw = JSON.stringify(freshApp()); expect(parseBackup(raw).profiles).toHaveLength(1);
    const value = JSON.parse(raw);
    value.profiles[0].progress.core.sessions = {'4': { ...emptyStageSession(), trail:{active:3,placed:[],locks:[],checks:[]} }};
    expect(()=>parseBackup(JSON.stringify(value))).toThrow();
  });
});
