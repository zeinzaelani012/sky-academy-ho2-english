import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { StageEngine } from '../stage-engine';
import { chapterStageDefinitions } from './manifest';
import { emptyStageSession, type StageSession } from '../state';
import { freshRewards } from '../rewards';
afterEach(cleanup);
it('keeps all ten speaking outcomes in the final checkpoint and completes exactly 30 points', () => {
  const stage = chapterStageDefinitions[6];
  if (!stage) throw new Error('Missing speaking stage');
  let checkpoint: StageSession = emptyStageSession();
  const complete = vi.fn();
  render(<StageEngine stage={stage} title="Speaking" place="Speaking Amphitheater" art={{src:'test.jpg',alt:'Class'}} difficulty="easy" levelLabel="Easy A1" studentName="Class Team" teacherMode={false} rewards={freshRewards()} rewardPreview={false} firstCompletion bestScore={0} voiceURI="" speechVolume={80} container={null} onStartAttempt={vi.fn()} onComplete={complete} onSession={s=>{checkpoint=s;}} onSaveDraft={vi.fn()} onSpendPower={vi.fn()} onRecovery={vi.fn()} onDirty={vi.fn()} onExit={vi.fn()} onNext={vi.fn()} nextLabel="Next" />);
  fireEvent.click(screen.getByRole('button',{name:'Start the stage'}));
  for(let i=0;i<10;i++) {
    fireEvent.click(screen.getByRole('button',{name:'Start speaking attempt'}));
    fireEvent.click(screen.getByRole('button',{name:'Nailed it'}));
  }
  expect(checkpoint.completed).toEqual(['6-1','6-2','6-3','6-4','6-5','6-6','6-7','6-8','6-9','6-10']);
  expect(checkpoint.outcomes).toEqual(Array(10).fill('first'));
  expect(complete).toHaveBeenCalledTimes(1);
  expect(complete.mock.calls[0]?.slice(0,2)).toEqual([30,30]);
});
