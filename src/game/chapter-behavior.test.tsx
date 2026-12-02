import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CanDoAssessment, Epilogue, ChapterComplete } from './chapter-views';
import { chooseConfidence, submitReflection, viewEpilogue } from './chapter';
import { freshApp, projectState } from './profiles';
import type { GameState } from './state';
const speech = { available:true, speak:vi.fn(), stop:vi.fn(), error:'' };
vi.mock('./speech', () => ({ useSpeech:() => speech }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });
const won = () => ({ ...projectState(freshApp()), bossComplete:true });
const viewed = () => viewEpilogue(won(),3,true,1000);
it('story navigation cancels speech and skip does not invoke reflection submission', () => {
  const onPanel=vi.fn(), onReflection=vi.fn();
  render(<Epilogue state={won()} studentName="Class Team" preview={false} onPanel={onPanel} onReflection={onReflection} onBack={vi.fn()} />);
  expect(speech.speak).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button',{name:'Read Aloud'}));
  expect(speech.speak).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole('button',{name:'Next'}));
  expect(onPanel).toHaveBeenCalledWith(1,false);
  fireEvent.click(screen.getByRole('button',{name:'Skip Story'}));
  expect(onPanel).toHaveBeenCalledWith(3,true);
  expect(onReflection).not.toHaveBeenCalled();
  expect(speech.stop).toHaveBeenCalledTimes(2);
});
it('teacher story preview keeps all navigation local', () => {
  const onPanel=vi.fn();
  render(<Epilogue state={won()} studentName="Class Team" preview onPanel={onPanel} onReflection={vi.fn()} onBack={vi.fn()} />);
  fireEvent.click(screen.getByRole('button',{name:'Next'}));
  fireEvent.click(screen.getByRole('button',{name:'Back'}));
  fireEvent.click(screen.getByRole('button',{name:'Skip Story'}));
  expect(onPanel).not.toHaveBeenCalled();
});
it('writing is optional, hidden initially and rendered as text without injected elements', () => {
  const state:GameState={...viewed(),sessions:{8:{current:9,completed:[],outcomes:[],elapsed:0,drafts:{'8-9':{text:'',savedAt:1,submittedText:'<script>alert(1)</script> I have art.',submittedAt:1,reviewStatus:'not-reviewed',teacherComment:'',rubric:{taskCompletion:0,grammarUse:0,organization:0,capitalizationPunctuation:0}}}}}};
  const {container}=render(<Epilogue state={state} studentName="Class Team" preview={false} onPanel={vi.fn()} onReflection={vi.fn()} onBack={vi.fn()} />);
  expect(container.querySelector('.poster-writing')?.textContent).not.toContain('<script>');
  fireEvent.click(screen.getByRole('button',{name:'Use a sentence from my writing'}));
  expect(container.querySelector('.poster-writing')?.textContent).toContain('<script>');
  expect(container.querySelector('script')).toBeNull();
  fireEvent.click(screen.getByRole('button',{name:'Hide my writing'}));
  expect(container.querySelector('.poster-writing')?.textContent).not.toContain('<script>');
});
it('blocks review until five choices and never auto-submits', () => {
  const submit=vi.fn();
  const {rerender}=render(<CanDoAssessment state={viewed()} studentName="Class Team" preview={false} teacherMode={false} container={null} onChoose={vi.fn()} onSubmit={submit} onReset={vi.fn()} onBack={vi.fn()} />);
  expect(screen.getAllByRole('radio')).toHaveLength(15);
  expect(screen.getByRole('button',{name:'Review My Answers'})).toBeDisabled();
  const answered=[1,2,3,1,2].reduce((s,r,i) => chooseConfidence(s,i,r,1100+i),viewed());
  rerender(<CanDoAssessment state={answered} studentName="Class Team" preview={false} teacherMode={false} container={null} onChoose={vi.fn()} onSubmit={submit} onReset={vi.fn()} onBack={vi.fn()} />);
  fireEvent.click(screen.getByRole('button',{name:'Review My Answers'}));
  expect(submit).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button',{name:'Submit Reflection'}));
  fireEvent.click(screen.getByRole('button',{name:'Submit Reflection'}));
  expect(submit).toHaveBeenCalledTimes(1);
});
it('demonstration choices never update genuine draft or submit', () => {
  const choose=vi.fn(),submit=vi.fn();
  render(<CanDoAssessment state={viewed()} studentName="Class Team" preview teacherMode container={null} onChoose={choose} onSubmit={submit} onReset={vi.fn()} onBack={vi.fn()} />);
  for(let i=0;i<5;i++) { const radio=screen.getAllByRole('radio')[i*3]; if (!radio) throw new Error('Missing goal option'); fireEvent.click(radio); }
  fireEvent.click(screen.getByRole('button',{name:'Review My Answers'}));
  expect(screen.getByRole('button',{name:'Submit Reflection'})).toBeDisabled();
  expect(choose).not.toHaveBeenCalled();expect(submit).not.toHaveBeenCalled();
});
it('certificate is separate from classroom records, offers honest unavailable-print fallback', () => {
  const answered=[1,2,3,1,2].reduce((s,r,i) => chooseConfidence(s,i,r,1100+i),viewed());
  const state=submitReflection(answered,'profile-1',1200,'first');
  render(<ChapterComplete state={state} studentName="Class Team" onDashboard={vi.fn()} onReview={vi.fn()} onEpilogue={vi.fn()} onExport={vi.fn()} />);
  fireEvent.click(screen.getByRole('button',{name:'Print Completion Certificate'}));
  const paper=document.querySelector('.certificate-paper');
  expect(paper?.textContent).toContain('Class Team');
  expect(paper?.textContent).not.toContain('stars');
  const print=vi.spyOn(window,'print').mockImplementation(()=>{throw new Error('unavailable');});
  fireEvent.click(screen.getByRole('button',{name:'Print Certificate'}));
  expect(print).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('dialog',{name:'Completion certificate'})).toBeInTheDocument();
  expect(screen.getAllByRole('status').some(s => s.textContent?.includes('Printing is unavailable'))).toBe(true);
  print.mockRestore();
});
