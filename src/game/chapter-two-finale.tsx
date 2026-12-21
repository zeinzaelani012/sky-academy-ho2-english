import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Layers, Printer, RotateCcw, Star, Trophy, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ArtImage } from "./art-image";
import { chapterTwoBossMood } from "./boss-progress";
import type { BossTheme } from "./boss-battle";
import { chapterTwo, chapterTwoAsset } from "./chapter-content/chapter-two";
import { chapterTwoBossArt } from "./chapter-content/chapter-two-art";
import { confidenceLabels, displayDate } from "./chapter";
import { CHAPTER_TWO_EPILOGUE_BEATS, chapterTwoCanDoReady, chapterTwoFinished, type ChapterTwoProgress } from "./chapter-two-progress";
import { openChapterTwoCertificate } from "./chapter-two-certificate";
import type { Difficulty } from "./content";
import { Stars } from "./shared";
import { useSpeech } from "./speech";

export const CHAPTER_TWO_RAGE_LINE = "No fair! You’re finding everything too fast!";
export const chapterTwoBossTheme: BossTheme = {
  tasks: chapterTwo.boss.tasks,
  art: chapterTwoBossArt,
  approachArt: chapterTwoAsset("ch2-art-boss-full"),
  name: chapterTwo.boss.name,
  place: chapterTwo.boss.place,
  moodFor: (hp) => chapterTwoBossMood(hp),
  briefingTitle: "Open the Clutter Magpie’s satchel.",
  briefingIntro: "The Clutter Magpie has tucked the towels, soap, shovels, buckets and ropes into its brass satchel just before Guest Day. Use all eight Chapter 2 skills to find every missing thing and send each one home.",
  goal: "open the satchel",
  sealName: "Final Satchel Seal",
  sealBadge: "Final Satchel Seal active through Item 12",
  sealHelp: "The satchel’s final clasp can only unlock once all 8 skills have been tested through Item 12.",
  scriptMeta: { heading: "Sky Academy: Finding Things — Chapter 2" },
  missLine: "Ha! That one is still hidden!",
  rageLine: CHAPTER_TWO_RAGE_LINE,
  attackTelegraph: "The Magpie ruffles its feathers…",
  attackName: "Shiny Swoop!",
  regroupEyebrow: "ALMOST THERE · TIME TO REGROUP",
  regroupTitle: "Almost There! Re-challenge The Clutter Magpie",
  victoryTitle: "Everything is found!",
  victoryBody: "The brass satchel clicks open and the dizzy Magpie perches gently, handing back every missing thing in time for Guest Day.",
  victoryChips: ["Towels · on the hooks", "Soap · by the sink", "Ropes · on the porch rack"],
  victoryChipsLabel: "Missing items returning home",
};

const levelOf = (difficulty: Difficulty) => chapterTwo.difficulties.find((d) => d.id === difficulty);
const starText = (n: number | null | undefined) => `${n ?? 0} ${n === 1 ? "star" : "stars"}`;

export function ChapterTwoEpilogue({ progress, difficulty, voiceURI, speechVolume, onPanel, onCanDo, onMap }: {
  progress: ChapterTwoProgress; difficulty: Difficulty; voiceURI: string; speechVolume: number;
  onPanel: (panel: number) => void; onCanDo: () => void; onMap: () => void;
}) {
  const speech = useSpeech(voiceURI, speechVolume);
  const index = progress.epiloguePanel;
  const beat = chapterTwo.epilogue[index] ?? chapterTwo.epilogue[0]!;
  const last = index === CHAPTER_TWO_EPILOGUE_BEATS - 1;
  const move = (next: number) => { speech.stop(); onPanel(next); };
  return <section className={`chapter-epilogue epilogue-camera-${index}`} aria-label="Chapter 2 epilogue">
    <div className="epilogue-art"><ArtImage key={beat.id} art={chapterTwoAsset(beat.assetId)} eager /><span>CHAPTER 2 · GUEST DAY SAVED</span></div>
    <div className="epilogue-copy">
      <div className="chapter-heading"><span className="eyebrow">EPILOGUE</span><span>Beat {index + 1} / {CHAPTER_TWO_EPILOGUE_BEATS}</span></div>
      <h1>{beat.title}</h1>
      <p className="epilogue-story">{beat.text[difficulty]}</p>
      <Button variant="outline" size="sm" disabled={!speech.available} onClick={() => speech.speak(beat.text[difficulty])}><Volume2 /> Read Aloud</Button>
      <p className="chapter-audio-note" role="status">{speech.error || (!speech.available ? "Audio unavailable. Your teacher can read the story with you." : "")}</p>
      <div className="chapter-actions">
        <Button variant="outline" onClick={() => index ? move(index - 1) : onMap()}><ArrowLeft /> Back</Button>
        {!last && <Button variant="ghost" onClick={() => move(CHAPTER_TWO_EPILOGUE_BEATS - 1)}>Skip Story</Button>}
        {last ? <Button variant="adventure" onClick={() => { speech.stop(); onCanDo(); }}><Star /> Begin Can-Do Reflection</Button> : <Button variant="adventure" onClick={() => move(index + 1)}>Next <ArrowRight /></Button>}
      </div>
      {last && <div className="chapter-actions"><Button variant="outline" onClick={() => move(0)}><RotateCcw /> Replay Epilogue</Button><Button variant="outline" onClick={onMap}><ArrowLeft /> Return to Map</Button></div>}
    </div>
  </section>;
}

export function ChapterTwoCanDo({ progress, difficulty, studentName, voiceURI, speechVolume, onRate, onSubmit, onBack }: {
  progress: ChapterTwoProgress; difficulty: Difficulty; studentName: string; voiceURI: string; speechVolume: number;
  onRate: (index: number, stars: number) => void; onSubmit: () => void; onBack: () => void;
}) {
  const speech = useSpeech(voiceURI, speechVolume);
  const submitted = useRef(false);
  const ready = chapterTwoCanDoReady(progress);
  const rated = progress.canDo.filter((r) => r !== null).length;
  return <section className="chapter-reflection" aria-label="Chapter 2 Can-Do self-assessment">
    <div className="chapter-heading"><div><span className="eyebrow">{studentName} · {levelOf(difficulty)?.level} · CHAPTER 2</span><h1>What can I do now?</h1></div><Button variant="outline" onClick={onBack}><ArrowLeft /> Chapter Map</Button></div>
    <p>This is a self-reflection, not a test. There are no wrong answers. Choose the stars that show how you feel today.</p>
    <div className="reflection-goals">{chapterTwo.canDo.map((goal, index) => <fieldset className="reflection-goal" key={goal.text}><legend><span>{index + 1}.</span> {goal.text}</legend>
      <div className="reflection-example"><span>Example: “{goal.example}”</span><Button variant="ghost" size="icon" aria-label={`Read Aloud goal ${index + 1}`} title={`Read Aloud goal ${index + 1}`} disabled={!speech.available} onClick={() => speech.speak(`${goal.text} Example: ${goal.example}`)}><Volume2 /></Button></div>
      <div className="confidence-options">{confidenceLabels.map((text, option) => <label key={text} className={progress.canDo[index] === option + 1 ? "confidence-selected" : ""}><input type="radio" name={`ch2-goal-${index}`} checked={progress.canDo[index] === option + 1} value={option + 1} onChange={() => onRate(index, option + 1)} /><span><Stars count={option + 1} /><strong>{starText(option + 1)}</strong>{text}</span></label>)}</div>
    </fieldset>)}</div>
    <div className="chapter-actions"><span role="status">{speech.error || (!speech.available ? "Audio unavailable. Your teacher can read each goal." : `${rated}/${chapterTwo.canDo.length} choices saved`)}</span>
      <Button variant="outline" onClick={onBack}>Save and Finish Later</Button>
      <Button variant="adventure" disabled={!ready} onClick={() => { if (submitted.current || !ready) return; submitted.current = true; speech.stop(); onSubmit(); }}><Check /> Save My Reflection</Button>
    </div>
  </section>;
}

export function ChapterTwoComplete({ progress, records, difficulty, studentName, onHub, onDifficulty, onEpilogue, onReview }: {
  progress: ChapterTwoProgress; records: Record<Difficulty, ChapterTwoProgress>; difficulty: Difficulty; studentName: string;
  onHub: () => void; onDifficulty: (id: Difficulty) => void; onEpilogue: () => void; onReview: () => void;
}) {
  const [picker, setPicker] = useState(false);
  const [message, setMessage] = useState("");
  const level = levelOf(difficulty);
  const date = displayDate(progress.canDoSubmittedAt);
  const print = () => {
    const opened = openChapterTwoCertificate({ studentName, level: `${level?.name ?? ""} ${level?.level ?? ""}`.trim(), date });
    setMessage(opened ? "Your certificate opened in a new tab. Choose Print there." : "The new tab was blocked. Allow pop-ups for this page, then try again.");
  };
  return <section className="chapter-complete ch2-complete">
    <div className="completion-banner"><ArtImage art={chapterTwoAsset("ch2-art-epilogue")} eager /><div><span className="eyebrow">GUEST DAY SAVED · CHAPTER 2 COMPLETE</span><h1>Sky Academy Finder — Chapter 2: Finding Things</h1><p>{studentName} · {level?.name} {level?.level}</p></div><Trophy /></div>
    <div className="completion-details"><div><h2>Stages completed · {Object.keys(progress.scores).length}/8</h2><div className="completion-islands">{chapterTwo.stages.map((s) => <div key={s.id}><span>{progress.scores[String(s.order)] ? <Check /> : <Star />}{s.title}</span><Stars count={progress.scores[String(s.order)] ?? 0} /></div>)}</div><p className="completion-dates"><span className="ch2-defeated-badge"><Trophy /> {chapterTwo.boss.name} defeated</span><br />Epilogue {displayDate(progress.epilogueViewedAt)} · Chapter completed {date}</p></div>
      <div><h2>My Can-Do stars</h2><div className="completion-confidence">{chapterTwo.canDo.map((g, i) => <p key={g.text}><span>{g.text}</span><strong><Stars count={progress.canDo[i] ?? 0} /> {starText(progress.canDo[i])} — {confidenceLabels[(progress.canDo[i] ?? 1) - 1]}</strong></p>)}</div></div></div>
    <p role="status">{message || "Reflection saved. Thank you for thinking about your learning."}</p>
    <div className="chapter-actions"><Button variant="adventure" onClick={print}><Printer /> Print Chapter 2 Certificate</Button><Button variant="outline" onClick={onHub}><Layers /> Back to Chapter Selector</Button><Button variant="outline" aria-expanded={picker} onClick={() => setPicker((v) => !v)}><RotateCcw /> Try Another Difficulty</Button><Button variant="outline" onClick={onReview}><Star /> Review Can-Do Stars</Button><Button variant="outline" onClick={onEpilogue}><RotateCcw /> Replay Epilogue</Button></div>
    {picker && <div className="ch2-difficulty-picker" role="group" aria-label="Choose another difficulty">{chapterTwo.difficulties.filter((d) => d.id !== difficulty).map((d) => <Button key={d.id} variant="sky" onClick={() => onDifficulty(d.id)}>{d.name} {d.level}<small>{chapterTwoFinished(records[d.id]) ? "Completed · saved separately" : "Start or continue"}</small></Button>)}<span>Your {level?.level} results stay saved.</span></div>}
  </section>;
}
