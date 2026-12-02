import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, BookOpen, Check, Download, Printer, RotateCcw, Star, Trophy, Volume2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ArtImage } from './art-image';
import { bossArt, narrativeArt } from './illustrations';
import { chapterOne, chapterLessons as lessons } from './chapter-content/manifest';
const { vocabulary, difficulties, canDo: canDoGoals, epilogue: epiloguePanels } = chapterOne;
import type { GameState } from './state';
import { AcademyModal, Stars } from './shared';
import { useSpeech } from './speech';
import { achievements } from './rewards';
import { confidenceLabels, displayDate, freshChapter, latestReflection, reflectionReady, writingExcerpt, type ChapterProgress } from './chapter';

type CommonProps = { state: GameState; studentName: string; preview: boolean; onBack: () => void };
export function Epilogue({ state, studentName, preview, onBack, onPanel, onReflection }: CommonProps & { onPanel: (panel: number, conclusion: boolean) => void; onReflection: () => void }) {
  const [demonstration, setDemonstration] = useState(freshChapter);
  const [showWriting, setShowWriting] = useState(false);
  const chapter = preview ? demonstration : state.chapter;
  const panel = epiloguePanels[chapter.panel] ?? epiloguePanels[0];
  const speech = useSpeech(state.voiceURI, state.speechVolume);
  const move = (number: number, conclusion = false) => {
    speech.stop();
    if (preview) setDemonstration(c => ({ ...c, panel: number, conclusion }));
    else onPanel(number, conclusion);
  };
  const draft = state.sessions[8]?.drafts['8-9'];
  const excerpt = draft?.submittedAt !== null && draft?.submittedText ? writingExcerpt(draft.submittedText) : '';
  return <section className={`chapter-epilogue epilogue-camera-${chapter.panel}`}>
    <div className="epilogue-art"><ArtImage art={narrativeArt.epilogue} eager /><span>{preview ? 'Teacher Preview · no progress saved' : 'CHAPTER 1 · TIMETABLE RESTORED'}</span></div>
    <div className="epilogue-copy">
      <div className="chapter-heading"><span className="eyebrow">EPILOGUE</span><span>Panel {chapter.panel + 1} / 4</span></div>
      <h1>{chapter.conclusion ? 'We did it together!' : panel.title}</h1>
      <p className="epilogue-story">{panel[state.difficulty]}</p>
      <Button variant="outline" size="sm" disabled={!speech.available} onClick={() => speech.speak(panel[state.difficulty])}><Volume2 /> Read Aloud</Button>
      <p className="chapter-audio-note" role="status">{speech.error || (!speech.available ? 'Audio unavailable. Your teacher can read the story with you.' : '')}</p>
      {chapter.panel === 3 && <div className="restored-poster">
        <span className="eyebrow">RESTORED ACADEMY POSTER</span><h2>Chapter 1 Timetable Restored.</h2>
        <strong>{studentName} · {difficulties.find(d => d.id === state.difficulty)?.level}</strong><small>{displayDate(preview ? null : chapter.viewedAt)}</small>
        <div className="poster-supplies">{vocabulary.filter(v => ['english','math','notebook','ruler'].includes(v.id)).slice(0,4).map(v => <figure key={v.id}><ArtImage art={{ src: v.image, alt: v.alt }} square /><figcaption>{v.word}</figcaption></figure>)}</div>
        <table><caption>A balanced Friday schedule</caption><tbody><tr><th>9:00</th><td>English · notebook</td></tr><tr><th>10:00</th><td>Math · ruler</td></tr><tr><th>11:00</th><td>Snack and movement break</td></tr><tr><th>12:00</th><td>Short prayer-and-quiet break</td></tr><tr><th>13:00</th><td>Art · pencils</td></tr></tbody></table>
        <p className="poster-writing">{showWriting && excerpt ? excerpt : 'A place for every class. A welcome for everyone.'}</p>
        {excerpt && <Button variant="ghost" size="sm" onClick={() => setShowWriting(v => !v)}>{showWriting ? 'Hide my writing' : 'Use a sentence from my writing'}</Button>}
      </div>}
      <div className="chapter-actions">
        <Button variant="outline" onClick={() => chapter.conclusion ? move(3) : chapter.panel ? move(chapter.panel - 1) : onBack()}><ArrowLeft /> Back</Button>
        {!chapter.conclusion && <><Button variant="ghost" onClick={() => move(3, true)}>Skip Story</Button><Button variant="adventure" onClick={() => chapter.panel < 3 ? move(chapter.panel + 1) : move(3, true)}>Next <ArrowRight /></Button></>}
        {chapter.conclusion && <Button variant="adventure" onClick={onReflection}><Star /> Begin Can-Do Reflection</Button>}
      </div>
      {chapter.conclusion && <div className="chapter-actions"><Button variant="outline" onClick={() => move(0)}><RotateCcw /> Replay Epilogue</Button><Button variant="outline" onClick={onBack}><ArrowLeft /> Return to Map</Button></div>}
    </div>
  </section>;
}

export function CanDoAssessment({ state, studentName, preview, onBack, onChoose, onSubmit, onReset, teacherMode, container }: CommonProps & {
  onChoose: (index: number, rating: number) => void; onSubmit: () => void; onReset: () => void; teacherMode: boolean; container: HTMLElement | null;
}) {
  const [demonstration, setDemonstration] = useState<ChapterProgress['draft']>([null,null,null,null,null]);
  const [review, setReview] = useState(false);
  const submitted = useRef(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const speech = useSpeech(state.voiceURI, state.speechVolume);
  const chapter = state.chapter;
  const draft = preview ? demonstration : chapter.draft;
  const ready = reflectionReady(draft);
  return <section className="chapter-reflection">
    <div className="chapter-heading"><div><span className="eyebrow">{preview ? 'TEACHER PREVIEW · NO RESPONSES SAVED' : `${studentName} · ${difficulties.find(d => d.id === state.difficulty)?.level}`}</span><h1>What can I do now?</h1></div><Button variant="outline" onClick={onBack}><ArrowLeft /> Teacher Dashboard</Button></div>
    <p>There are no wrong answers. Choose the stars that show how you feel today. Your teacher can read each sentence with you.</p>
    <div className="reflection-goals">{canDoGoals.map((goal, index) => <fieldset className="reflection-goal" key={goal.text}><legend><span>{index+1}.</span> {goal.text}</legend>
      <div className="reflection-example"><span>Example: “{goal.example}”</span><Button variant="ghost" size="icon" aria-label={`Read Aloud goal ${index+1}`} title={`Read Aloud goal ${index+1}`} disabled={!speech.available} onClick={() => speech.speak(`${goal.text} Example: ${goal.example}`)}><Volume2 /></Button></div>
      {review ? <p className="reflection-review-rating"><Stars count={draft[index] ?? 0} />{draft[index]} {draft[index] === 1 ? "star" : "stars"} — {confidenceLabels[(draft[index] ?? 1)-1]}</p> : <div className="confidence-options">{confidenceLabels.map((text, option) => <label key={text} className={draft[index] === option+1 ? 'confidence-selected' : ''}><input type="radio" name={`goal-${index}`} checked={draft[index] === option+1} value={option+1} onChange={() => { if (preview) setDemonstration(old => old.map((v,i) => i === index ? (option+1) as 1|2|3 : v)); else onChoose(index,option+1); }} /><span><Stars count={option+1} /><strong>{option+1} {option === 0 ? 'star' : 'stars'}</strong>{text}</span></label>)}</div>}
    </fieldset>)}</div>
    <div className="chapter-actions"><span role="status">{speech.error || (!speech.available ? 'Audio unavailable. Your teacher can read each goal.' : preview ? 'Demonstration only. Submission is disabled.' : review ? 'Review your five choices before submitting.' : `${draft.filter(v => v !== null).length}/5 choices saved`)}</span>
      <Button variant="outline" onClick={onBack}>Save and Finish Later</Button>
      {review ? <><Button variant="outline" onClick={() => { submitted.current = false; setReview(false); }}>Edit My Answers</Button><Button variant="adventure" disabled={preview || !ready} onClick={() => { if (submitted.current || preview || !ready) return; submitted.current = true; speech.stop(); onSubmit(); }}><Check /> Submit Reflection</Button></> : <Button variant="adventure" disabled={!ready} onClick={() => { speech.stop(); setReview(true); }}>Review My Answers <ArrowRight /></Button>}
    </div>
    {teacherMode && !preview && <div className="chapter-actions"><Button variant="teacher" size="sm" onClick={() => setHistoryOpen(true)}><BookOpen /> Current and previous reflections ({chapter.history.length})</Button><Button variant="outline" size="sm" onClick={() => setResetOpen(true)}><RotateCcw /> Reset Can-Do Reflection</Button></div>}
    <AcademyModal title="Current and previous reflections" description={`${studentName} · ${difficulties.find(d => d.id === state.difficulty)?.level}. Earlier submissions are kept when answers change.`} open={historyOpen} onClose={() => setHistoryOpen(false)} container={container}><div className="reflection-history">{[...chapter.history].sort((a,b) => b.submittedAt-a.submittedAt).map(r => <article key={r.id}><strong>{displayDate(r.submittedAt)} · {r.id === latestReflection(chapter)?.id ? 'Current' : 'Previous'}</strong>{canDoGoals.map((g,i) => <p key={g.text}>{g.text}<br />{r.ratings[i]} {r.ratings[i] === 1 ? "star" : "stars"} — {confidenceLabels[(r.ratings[i] ?? 1)-1]}</p>)}</article>)}{!chapter.history.length && <p>No submitted reflections yet.</p>}</div></AcademyModal>
    <AcademyModal title="Reset this Can-Do reflection?" description={`Only ${studentName} at ${difficulties.find(d => d.id === state.difficulty)?.level} is affected. Stage results, boss victory, writing, rewards and earlier submission history are kept. Chapter completion will wait for a new reflection.`} open={resetOpen} onClose={() => setResetOpen(false)} container={container}><div className="chapter-actions"><Button variant="outline" onClick={() => setResetOpen(false)}>Keep Reflection</Button><Button variant="destructive" onClick={() => { onReset(); setResetOpen(false); setReview(false); }}>Reset Reflection</Button></div></AcademyModal>
  </section>;
}

export function ChapterComplete({ state, studentName, onDashboard, onReview, onEpilogue, onExport }: { state: GameState; studentName: string; onDashboard: () => void; onReview: () => void; onEpilogue: () => void; onExport: () => void }) {
  const [certificate, setCertificate] = useState(false);
  const latest = latestReflection(state.chapter);
  const level = difficulties.find(d => d.id === state.difficulty);
  return <section className="chapter-complete"><div className="completion-banner"><ArtImage art={narrativeArt.epilogue} eager /><div><span className="eyebrow">TIMETABLE RESTORED · CHAPTER COMPLETED</span><h1>Chapter 1 Complete — My Classes!</h1><p>{studentName} · {level?.name} {level?.level}</p></div><Trophy /></div>
    <div className="completion-details"><div><h2>Eight learning islands</h2><div className="completion-islands">{lessons.map(l => <div key={l.id}><span>{state.scores[l.id] ? <Check /> : <Star />}{l.place}</span><Stars count={state.scores[l.id] ?? 0} /></div>)}</div><p className="completion-dates"><Check /> Boss restored · Epilogue {displayDate(state.chapter.viewedAt)}<br />Chapter completed {displayDate(state.chapter.completedAt)}</p></div>
      <div><h2>My Can-Do reflection</h2><div className="completion-confidence">{canDoGoals.map((g,i) => <p key={g.text}><span>{g.text}</span><strong>{latest?.ratings[i]} {latest?.ratings[i] === 1 ? "star" : "stars"} — {confidenceLabels[(latest?.ratings[i] ?? 1)-1]}</strong></p>)}</div></div></div>
    <div className="completion-achievements"><Trophy /><strong>Achievements</strong>{state.rewards.achievements.map(r => <span key={r.id}>{achievements.find(a => a.id === r.id)?.name}{r.teacherGranted ? ' · Teacher' : ''}</span>)}{!state.rewards.achievements.length && <span>Your learning journey is saved.</span>}</div>
    <p role="status">Reflection saved. Thank you for thinking about your learning.</p>
    <div className="chapter-actions"><Button variant="adventure" onClick={onDashboard}>Teacher Dashboard</Button><Button variant="outline" onClick={onReview}><Star /> Review Can-Do Answers</Button><Button variant="outline" onClick={onEpilogue}><RotateCcw /> Replay Epilogue</Button><Button variant="outline" onClick={onExport}><Download /> Export Progress</Button><Button variant="outline" onClick={() => setCertificate(true)}><Printer /> Print Completion Certificate</Button></div>
    {certificate && <CompletionCertificate studentName={studentName} level={`${level?.name} ${level?.level}`} date={state.chapter.completedAt} onClose={() => setCertificate(false)} />}
  </section>;
}
function CompletionCertificate({ studentName, level, date, onClose }: { studentName: string; level: string; date: number | null; onClose: () => void }) {
  const [message, setMessage] = useState('Choose Print to open your browser’s print dialog. If it does not open, this certificate stays available on screen.');
  return createPortal(<div className="certificate-print-root" role="dialog" aria-modal="true" aria-label="Completion certificate" onKeyDown={event => {
    if (event.key === "Escape") { event.preventDefault(); onClose(); }
    if (event.key === "Tab") {
      const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("button");
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first && last) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last && first) { event.preventDefault(); first.focus(); }
    }
  }}><div className="certificate-paper"><ArtImage art={narrativeArt.epilogue} eager /><h1>Sky Academy: My Classes — Chapter 1.</h1><p>Presented to</p><h2>{studentName}</h2><strong>Timetable Restored and Chapter Completed.</strong><p>{level}</p><p>{displayDate(date)}</p><div className="certificate-emblem"><ArtImage art={bossArt.low} /><BookOpen aria-label="Restored timetable emblem" /></div></div><div className="certificate-controls"><p role="status">{message}</p><Button variant="adventure" onClick={() => { try { if (typeof window.print !== 'function') throw new Error(); window.print(); } catch { setMessage('Printing is unavailable in this browser. Your completion certificate is still available on screen.'); } }}><Printer /> Print Certificate</Button><Button variant="outline" autoFocus onClick={onClose}><X /> Close Certificate</Button></div></div>, document.body);
}
