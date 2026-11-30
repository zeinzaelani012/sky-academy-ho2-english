import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, Compass, Flag, GraduationCap, Home, Lightbulb, Maximize, Minimize, Music2, Settings, Sparkles, Star, Telescope, Trophy, Users, Volume2, VolumeX, X, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import classmates from '@/assets/classmates.jpg';
import { bossQuestions, difficulties, lessons } from './content';
import { bossUnlocked, completeStage, initialState, isUnlocked, totalStars } from './state';
import { useAcademy, useClassroomMusic } from './use-academy';
import { AcademyModal, Stars, StoryPanel } from './shared';
import { ClassroomMap } from './map';
import { Assessment, LearningMenu } from './learning';

type View = 'dashboard' | 'map' | 'prologue' | 'story' | 'activity' | 'result' | 'bossStory' | 'bossBattle' | 'bossResult' | 'epilogue' | 'assessment' | 'learning';
type Modal = 'settings' | 'reset' | 'leave' | null;

export function Academy() {
  const { state, setState, storageError } = useAcademy();
  const [view, setView] = useState<View>('dashboard');
  const [stageId, setStageId] = useState(1);
  const [tab, setTab] = useState('Vocabulary');
  const [modal, setModal] = useState<Modal>(null);
  const [pendingView, setPendingView] = useState<View>('dashboard');
  const [stageElement, setStageElement] = useState<HTMLDivElement | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [toast, setToast] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [hint, setHint] = useState(false);
  const [bossIndex, setBossIndex] = useState(0);
  const [earnedPower, setEarnedPower] = useState(false);
  useClassroomMusic(state.music, state.volume);
  useEffect(() => {
    if (!stageElement) return;
    const resize = () => {
      stageElement.style.setProperty('--stage-scale', String(Math.min(window.innerWidth / 1440, window.innerHeight / 810)));
      setFullscreen(Boolean(document.fullscreenElement));
    };
    resize(); window.addEventListener('resize', resize); document.addEventListener('fullscreenchange', resize);
    return () => { window.removeEventListener('resize', resize); document.removeEventListener('fullscreenchange', resize); };
  }, [stageElement]);
  useEffect(() => { if (!toast) return; const timeout = window.setTimeout(() => setToast(''), 4200); return () => window.clearTimeout(timeout); }, [toast]);
  useEffect(() => { if (storageError) setToast('This browser cannot save progress. Keep this tab open to continue.'); }, [storageError]);
  useEffect(() => {
    const titles: Record<View, string> = { dashboard: 'Teacher Dashboard', map: 'Chapter Map', prologue: 'Prologue', story: 'Island Story', activity: 'Island Activity', result: 'Island Result', bossStory: 'Observatory Story', bossBattle: 'Observatory Challenge', bossResult: 'Chapter Result', epilogue: 'Epilogue', assessment: 'Can-Do Reflection', learning: 'Learning Menu' };
    document.title = `${titles[view]} | Sky Academy: My Classes`;
  }, [view]);
  const difficulty = difficulties.find(d => d.id === state.difficulty) ?? difficulties[1];
  const lesson = lessons.find(l => l.id === stageId) ?? lessons[0];
  const question = view === 'bossBattle' ? bossQuestions[state.difficulty][bossIndex] : lesson?.questions[state.difficulty];
  const correct = selected !== null && selected === question?.answer;
  const completed = Object.keys(state.scores).length;
  const go = (next: View) => {
    if ((view === 'activity' || view === 'bossBattle') && next !== view) { setPendingView(next); setModal('leave'); return; }
    setView(next);
  };
  const resetQuestion = () => { setSelected(null); setHint(false); };
  const visitLesson = (id: number) => {
    if (!isUnlocked(id, state)) { setToast(`Explore island ${id - 1} to unlock this island.`); return; }
    setStageId(id); setMistakes(0); resetQuestion(); setView('story');
  };
  const visitBoss = () => { if (!bossUnlocked(state)) { setToast('Explore all eight learning islands to unlock the observatory.'); return; } setBossIndex(0); setMistakes(0); resetQuestion(); setView('bossStory'); };
  const openLearning = (nextTab = 'Vocabulary') => { setTab(nextTab); go('learning'); };
  const answer = (index: number) => { if (selected !== null || !question) return; setSelected(index); if (index !== question.answer) setMistakes(m => m + 1); };
  const continueActivity = () => {
    if (!correct) { resetQuestion(); return; }
    if (view === 'bossBattle') {
      if (bossIndex < bossQuestions[state.difficulty].length - 1) { setBossIndex(i => i + 1); resetQuestion(); }
      else { setState(s => ({ ...s, bossComplete: true })); setView('bossResult'); }
    } else {
      setEarnedPower(!state.scores[stageId]); setState(s => completeStage(s, stageId, mistakes)); setView('result');
    }
  };
  const useHint = () => { if (hint || state.powerUps < 1) return; setHint(true); setState(s => ({ ...s, powerUps: Math.max(0, s.powerUps - 1) })); };
  const toggleFullscreen = async () => {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); }
    catch { setToast('Fullscreen is unavailable in this window. Try opening the app in its own tab.'); }
  };
  return <div className="academy-viewport"><div className="desktop-notice"><GraduationCap size={60} /><h1>Sky Academy</h1><p>Open on a desktop or classroom display.</p></div><div className="game-stage" ref={setStageElement}>
    <header className="topbar"><Button variant="ghost" className="academy-brand" onClick={() => go('dashboard')} aria-label="Sky Academy dashboard"><span className="brand-icon"><GraduationCap size={27} /></span><span>Sky Academy<small>MY CLASSES · CHAPTER 1</small></span></Button><span className="topbar-divider" /><Button variant="ghost" className="topbar-team" onClick={() => openLearning('Students')}><span className="mini-avatar"><Users size={18} /></span>Class Team</Button><span className="top-level">{difficulty?.name} <strong>{difficulty?.level}</strong></span><div className="topbar-rewards"><span title="Chapter stars"><Star className="reward-star" size={21} /><strong>{totalStars(state)}</strong></span><Button variant="ghost" className="power-count" title="Power-ups — use one for a hint during an activity" aria-label={`${state.powerUps} power-ups`} onClick={() => setToast(`${state.powerUps} power-ups available. Each one reveals a clue during an island activity.`)}><Zap size={20} /><strong>{state.powerUps}</strong></Button></div><div className="topbar-tools"><Button variant="ghost" size="icon" title={state.music ? 'Turn music off' : 'Turn music on'} aria-label={state.music ? 'Turn music off' : 'Turn music on'} aria-pressed={state.music} onClick={() => setState(s => ({ ...s, music: !s.music }))}>{state.music ? <Music2 /> : <VolumeX />}</Button><Volume2 size={16} className="volume-symbol" /><input className="volume-slider" aria-label="Music volume" type="range" min={0} max={100} value={state.volume} onChange={e => setState(s => ({ ...s, volume: Number(e.target.value) }))} /><span className="topbar-divider short" /><Button variant="ghost" size={fullscreen ? 'default' : 'icon'} aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} title={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} onClick={() => void toggleFullscreen()}>{fullscreen ? <><Minimize />Exit fullscreen</> : <Maximize />}</Button><Button variant="ghost" size="icon" aria-label="Settings" title="Settings" onClick={() => setModal('settings')}><Settings /></Button><Button variant="ghost" size="icon" aria-label="Teacher dashboard" title="Teacher dashboard" onClick={() => go('dashboard')}><Home /></Button></div></header>
    <main className="stage-main">
      {(view === 'dashboard' || view === 'map') && <ClassroomMap state={state} dashboard={view === 'dashboard'} onStart={() => setView(state.prologueSeen ? 'map' : 'prologue')} onLesson={visitLesson} onBoss={visitBoss} onDifficulty={id => { setState(s => ({ ...s, difficulty: id })); setToast(`${difficulties.find(d => d.id === id)?.name} selected. Ready for your class.`); }} onLearning={openLearning} onSettings={() => setModal('settings')} onAssessment={() => setView('assessment')} />}
      {view === 'prologue' && <StoryPanel eyebrow="PROLOGUE · A NEW SCHOOL DAY" title="Welcome to the sky." action="Let’s explore" onAction={() => { setState(s => ({ ...s, prologueSeen: true })); setView('map'); }} onBack={() => setView('map')}><p>High above the clouds, a new school day is beginning. At Sky Academy, every classroom is a place to discover something new.</p><p>Meet Amina, Leo, Mei, and Yusuf. Together, you’ll explore eight learning islands, share your ideas, and help the academy’s clockwork observatory get ready for the end-of-day celebration.</p><div className="story-callout"><Users size={22} /><span>One class. One team. A whole sky to explore.</span></div></StoryPanel>}
      {view === 'story' && lesson && <StoryPanel eyebrow={`ISLAND 0${stageId} · ${lesson.place.toUpperCase()}`} title={lesson.title} action="Start activity" onAction={() => { resetQuestion(); setView('activity'); }} onBack={() => setView('map')}><p>{lesson.story}</p><div className="word-callout"><BookOpen size={24} /><div><strong>{lesson.word}</strong><span>{lesson.meaning}</span></div></div><span className="sample-label">Temporary lesson · {difficulty?.name} {difficulty?.level}</span></StoryPanel>}
      {view === 'bossStory' && <StoryPanel eyebrow="CHAPTER BOSS · CLOCKWORK OBSERVATORY" title="A final team challenge." action="Enter the observatory" onAction={() => { setBossIndex(0); resetQuestion(); setView('bossBattle'); }} onBack={() => setView('map')}><p>The observatory’s great telescope is almost ready! Three clockwork gears need your class’s help before the academy celebration can begin.</p><p>Bring together what you’ve learned about introductions, subjects, and timetables. Answer three questions together to get the gears turning.</p><div className="story-callout"><Telescope size={24} /><span>No rush. Great ideas take teamwork.</span></div><span className="sample-label">Temporary boss challenge · {difficulty?.level}</span></StoryPanel>}
      {(view === 'activity' || view === 'bossBattle') && question && <section className="activity-view"><div className="activity-content"><div className="activity-heading"><Button variant="outline" size="icon" aria-label="Leave activity" title="Leave activity" onClick={() => go('map')}><ArrowLeft /></Button><span className="eyebrow">{view === 'bossBattle' ? `OBSERVATORY · GEAR ${bossIndex + 1} OF 3` : `ISLAND 0${stageId} OF 08 · ${lesson?.place.toUpperCase()}`}</span><span className="activity-level">{difficulty?.level}</span></div><div className="activity-progress"><div className={view === 'bossBattle' ? `boss-progress boss-step-${bossIndex}` : 'single-progress'} /></div><span className="sample-label">Temporary lesson · Choose one answer together</span><h1>{question.prompt}</h1><div className="answer-options">{question.options.map((option, i) => <Button key={option} variant="sky" className={`answer-option ${selected === i ? correct ? 'answer-correct' : 'answer-wrong' : ''}`} disabled={selected !== null && selected !== i} onClick={() => answer(i)}><span className="answer-letter">{String.fromCharCode(65 + i)}</span><span>{option}</span>{selected === i && (correct ? <Check /> : <X />)}</Button>)}</div><div className={`answer-feedback ${selected === null ? '' : correct ? 'feedback-correct' : 'feedback-wrong'}`} aria-live="polite">{selected === null ? hint ? <><Lightbulb size={20} />{question.hint}</> : <><Users size={20} />Let’s hear your class’s ideas.</> : correct ? <><Check size={22} />Great thinking! You’ve got it.</> : <><Lightbulb size={22} />Not quite. Talk it over and try again.</>}</div><div className="activity-actions"><Button variant="outline" onClick={useHint} disabled={hint || state.powerUps < 1 || selected !== null}><Zap />{hint ? 'Clue revealed' : `Reveal a clue (${state.powerUps})`}</Button><Button variant="adventure" disabled={selected === null} onClick={continueActivity}>{selected !== null && !correct ? 'Try again' : view === 'bossBattle' && bossIndex < 2 ? 'Next gear' : 'Continue'}<ArrowRight /></Button></div></div><div className="activity-art"><img src={classmates} width={1536} height={1024} alt="The academy classmates, ready to learn as a team" /><div className="activity-art-caption"><Sparkles size={24} /><h2>{view === 'bossBattle' ? 'Better together.' : 'Every idea matters.'}</h2><p>{view === 'bossBattle' ? 'Three gears. One brilliant team.' : 'Think. Share. Discover.'}</p></div></div></section>}
      {view === 'result' && <section className="result-view"><span className="eyebrow">ISLAND 0{stageId} · ADVENTURE COMPLETE</span><div className="result-emblem"><Flag size={56} /></div><Stars count={Math.max(1, 3 - mistakes)} /><h1>Wonderful work, Class Team!</h1><p>You explored {lesson?.place}. A new discovery is yours.</p><div className="result-rewards"><span><Star size={23} />{Math.max(1, 3 - mistakes)} stars this round</span><span><Zap size={23} />{earnedPower ? '+1 power-up' : 'Best score saved'}</span></div><div className="result-actions"><Button variant="outline" onClick={() => setView('map')}><Compass />Back to map</Button><Button variant="adventure" onClick={() => stageId < 8 ? visitLesson(stageId + 1) : visitBoss()}>{stageId < 8 ? 'Next island' : 'Visit observatory'}<ArrowRight /></Button></div><span className="sample-label">{completed}/8 learning islands explored</span></section>}
      {view === 'bossResult' && <section className="result-view"><span className="eyebrow">CHAPTER BOSS COMPLETE</span><div className="result-emblem boss-emblem"><Trophy size={60} /></div><span className="chapter-pill">ACADEMY CHAMPION</span><h1>The observatory is ready!</h1><p>Three gears are turning, thanks to your class.<br />That’s what a little curiosity and teamwork can do.</p><div className="result-rewards"><span><Check />8 islands explored</span><span><Telescope />Observatory restored</span></div><Button variant="adventure" size="lg" onClick={() => setView('epilogue')}>See how our story ends<ArrowRight /></Button></section>}
      {view === 'epilogue' && <StoryPanel eyebrow="EPILOGUE · THE SKY IS ONLY THE BEGINNING" title="Look how far we’ve come." action="Our can-do reflection" onAction={() => setView('assessment')} onBack={() => setView('map')}><p>The classmates gather at the observatory. The clockwork telescope turns smoothly, and the academy is ready for its celebration.</p><p>“We all brought something different,” says Mei. “And we learned so much together!”</p><div className="story-callout"><Trophy size={25} /><span>Your team explored 8 islands and completed Chapter 1.</span></div><p>Take a moment to celebrate what your class can do now.</p></StoryPanel>}
      {view === 'learning' && <LearningMenu state={state} tab={tab} setTab={setTab} onBack={() => setView('dashboard')} onLesson={visitLesson} onBoss={visitBoss} onAssessment={() => setView('assessment')} onPrologue={() => setView('prologue')} onEpilogue={() => setView('epilogue')} />}
      {view === 'assessment' && <Assessment state={state} onChoose={(id, value) => setState(s => ({ ...s, assessment: { ...s.assessment, [id]: value } }))} onFinish={() => { setToast('Your class reflection is saved. Wonderful work together!'); setView('dashboard'); }} onBack={() => setView('dashboard')} />}
    </main>
    <footer className="stage-footer"><nav aria-label="Main navigation"><Button variant="ghost" className={view === 'dashboard' ? 'footer-active' : ''} onClick={() => go('dashboard')}><Home size={16} />Dashboard</Button><Button variant="ghost" className={view === 'map' ? 'footer-active' : ''} onClick={() => go('map')}><Compass size={16} />Chapter map</Button><Button variant="ghost" className={view === 'learning' ? 'footer-active' : ''} onClick={() => openLearning()}><BookOpen size={16} />Learning menu</Button></nav><span className="footer-message"><span className="saved-dot" />{storageError ? 'Progress not saved' : 'Your adventure is saved on this device'}</span><span className="chapter-next" aria-disabled="true">Chapter 2 — coming later <LockIcon /></span></footer>
    <AcademyModal title={modal === 'settings' ? 'Classroom settings' : modal === 'reset' ? 'Start a fresh adventure?' : 'Leave this activity?'} description={modal === 'settings' ? 'Make the classroom feel just right.' : modal === 'reset' ? 'This clears Chapter 1 stars, power-ups, and reflection on this device. Your difficulty and sound settings stay the same.' : 'This question will restart next time. Completed islands and rewards are safe.'} open={modal !== null} onClose={() => setModal(null)} container={stageElement}>
      {modal === 'settings' && <div className="settings-content"><div className="setting-row"><div><strong>Background music</strong><small>A gentle academy melody</small></div><Button variant={state.music ? 'adventure' : 'outline'} aria-pressed={state.music} onClick={() => setState(s => ({ ...s, music: !s.music }))}>{state.music ? <Music2 /> : <VolumeX />}{state.music ? 'On' : 'Off'}</Button></div><div className="setting-row"><label htmlFor="settings-volume"><strong>Music volume</strong><small>{state.volume}%</small></label><input id="settings-volume" aria-label="Settings music volume" type="range" min={0} max={100} value={state.volume} onChange={e => setState(s => ({ ...s, volume: Number(e.target.value) }))} /></div><div className="setting-difficulty"><strong>Class difficulty</strong><div>{difficulties.map(d => <Button key={d.id} variant={state.difficulty === d.id ? 'adventure' : 'outline'} aria-pressed={state.difficulty === d.id} onClick={() => { setState(s => ({ ...s, difficulty: d.id })); if (view === 'activity' || view === 'bossBattle') { resetQuestion(); setMistakes(0); } }}>{d.name} {d.level}</Button>)}</div></div><div className="setting-row"><div><strong>Classroom display</strong><small>{fullscreen ? 'Fullscreen is active' : 'Ready for the big screen'}</small></div><Button variant="outline" onClick={() => void toggleFullscreen()}>{fullscreen ? <Minimize /> : <Maximize />}{fullscreen ? 'Exit fullscreen' : 'Fullscreen'}</Button></div><div className="settings-reset"><span>Chapter 1 progress</span><Button variant="ghost" onClick={() => setModal('reset')}>Reset adventure</Button></div><Button variant="adventure" className="settings-done" onClick={() => { setModal(null); setToast('Classroom settings saved.'); }}><Check />Done</Button></div>}
      {(modal === 'reset' || modal === 'leave') && <div className="confirmation-actions"><Button variant="outline" onClick={() => setModal(modal === 'reset' ? 'settings' : null)}>Keep going</Button><Button variant={modal === 'reset' ? 'destructive' : 'adventure'} onClick={() => { if (modal === 'reset') { setState(s => ({ ...initialState, difficulty: s.difficulty, music: s.music, volume: s.volume })); setView('dashboard'); setToast('A fresh Chapter 1 adventure is ready.'); } else { resetQuestion(); setMistakes(0); setView(pendingView); } setModal(null); }}>{modal === 'reset' ? 'Reset Chapter 1' : 'Leave activity'}<ArrowRight /></Button></div>}
    </AcademyModal>
    {toast && <div className="academy-toast" role="status"><span className="toast-icon"><Check size={18} /></span><span>{toast}</span><Button variant="ghost" size="icon" aria-label="Dismiss notification" onClick={() => setToast('')}><X size={17} /></Button></div>}
  </div></div>;
}
function LockIcon() { return <ChevronRight size={14} />; }
