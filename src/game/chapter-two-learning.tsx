import { useState } from "react";
import { ArrowLeft, BookOpen, Map as MapIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ArtImage } from "./art-image";
import { difficulties, type Difficulty } from "./content";
import { PronounceButton, useSpeech, VoiceControls } from "./speech";
import { chapterTwo } from "./chapter-content/chapter-two";
import {
  chapterTwoWordGroups,
  type ChapterTwoWordGroup,
  type PrepositionId,
} from "./chapter-content/chapter-two-vocabulary";
import type { GuideExchange } from "./chapter-content/chapter-two-guide";

interface SpeechSettings {
  difficulty: Difficulty;
  voiceURI: string;
  speechVolume: number;
  onVoice: (v: string) => void;
  onSpeechVolume: (v: number) => void;
}
const tabs = ["Vocabulary", "Language Guide"] as const;

export function PrepositionDiagram({ preposition }: { preposition: PrepositionId }) {
  return (
    <span
      className={`prep-diagram prep-${preposition.replace(" ", "-")}`}
      role="img"
      aria-label={`A ball ${preposition} ${preposition === "between" ? "two buckets" : "a bucket"}`}
    >
      {preposition === "under" && <span className="prep-shelf" />}
      <span className="prep-bucket" />
      {preposition === "between" && <span className="prep-bucket second" />}
      <span className="prep-ball" />
      <strong>{preposition}</strong>
    </span>
  );
}

export function ChapterTwoLearningMenu({
  tab,
  setTab,
  onBack,
  onPrologue,
  ...speech
}: SpeechSettings & {
  tab: string;
  setTab: (tab: string) => void;
  onBack: () => void;
  onPrologue: () => void;
}) {
  const active = tabs.includes(tab as (typeof tabs)[number]) ? tab : "Vocabulary";
  return (
    <section className="learning-view">
      <div className="view-heading">
        <div>
          <span className="eyebrow">CHAPTER 2 · FINDING THINGS</span>
          <h1>Learning menu</h1>
        </div>
        <div className="ch2-learning-actions">
          <Button variant="outline" onClick={onPrologue}>
            <BookOpen /> Replay prologue
          </Button>
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft /> <MapIcon /> Back to Chapter 2 map
          </Button>
        </div>
      </div>
      <div className="learning-tabs" role="tablist" aria-label="Chapter 2 learning menu">
        {tabs.map((t) => (
          <Button
            key={t}
            role="tab"
            aria-selected={active === t}
            variant="ghost"
            className={active === t ? "active" : ""}
            onClick={() => setTab(t)}
          >
            {t}
          </Button>
        ))}
      </div>
      <div className="learning-panel" role="tabpanel" aria-label={active}>
        {active === "Vocabulary" ? (
          <ChapterTwoVocabulary {...speech} />
        ) : (
          <ChapterTwoGuide {...speech} />
        )}
      </div>
    </section>
  );
}

function ChapterTwoVocabulary({
  difficulty,
  voiceURI,
  speechVolume,
  onVoice,
  onSpeechVolume,
}: SpeechSettings) {
  const [group, setGroup] = useState<ChapterTwoWordGroup>("washroom");
  const speech = useSpeech(voiceURI, speechVolume);
  const words = chapterTwo.vocabulary.filter((w) => w.group === group);
  const level = difficulties.find((d) => d.id === difficulty)?.level ?? "A2";
  const meta = chapterTwoWordGroups.find((g) => g.id === group);
  return (
    <>
      <div className="illustrated-vocabulary-heading">
        <div>
          <h2>Words for finding things</h2>
          <span>
            {words.length} words · examples at {level}
          </span>
        </div>
      </div>
      <div className="vocabulary-filter" role="tablist" aria-label="Chapter 2 word groups">
        {chapterTwoWordGroups.map((g) => (
          <Button
            key={g.id}
            role="tab"
            aria-selected={group === g.id}
            variant={group === g.id ? "adventure" : "outline"}
            onClick={() => {
              speech.stop();
              setGroup(g.id);
            }}
          >
            {g.label}
            {g.id === "extra" && <span className="ch2-level-chip">A2 · B1</span>}
          </Button>
        ))}
      </div>
      <VoiceControls
        speech={speech}
        voiceURI={voiceURI}
        onVoice={onVoice}
        volume={speechVolume}
        onVolume={onSpeechVolume}
      />
      {speech.error && (
        <p role="status" className="speech-note">
          {speech.error}
        </p>
      )}
      {!speech.available && (
        <p className="speech-note">
          Pronunciation is unavailable in this browser. All words and examples remain readable.
        </p>
      )}
      {group === "extra" && difficulty === "easy" && (
        <p className="speech-note">
          These extra words are written for A2 and B1 classes. A1 classes are welcome to preview
          them.
        </p>
      )}
      <div className="illustrated-vocabulary-grid" aria-label={meta?.label}>
        {words.map((w) => (
          <article className="illustrated-word-card" key={w.id}>
            {w.diagram ? (
              <span className="vocabulary-illustration ch2-diagram-tile">
                <PrepositionDiagram preposition={w.diagram} />
              </span>
            ) : (
              <ArtImage
                square
                art={{ src: w.image ?? "", alt: w.alt }}
                className="vocabulary-illustration"
              />
            )}
            <div className="illustrated-word-copy">
              <span className="word-category">{w.partOfSpeech}</span>
              <div>
                <h3>{w.word}</h3>
                <PronounceButton text={w.word} speech={speech} />
              </div>
              <blockquote>
                {w.examples[difficulty]}
                <PronounceButton
                  text={w.examples[difficulty]}
                  label={`${w.word} example`}
                  speech={speech}
                />
              </blockquote>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

function Exchange({
  exchange,
  index,
  speech,
}: {
  exchange: GuideExchange;
  index: number;
  speech: ReturnType<typeof useSpeech>;
}) {
  return (
    <div className="ch2-exchange">
      <span className="example-index">{String(index + 1).padStart(2, "0")}</span>
      <div>
        <p className="ch2-exchange-prompt">
          {exchange.prompt}
          <PronounceButton
            text={exchange.spoken ?? exchange.prompt}
            label={exchange.prompt}
            speech={speech}
          />
        </p>
        {exchange.answers.map((answer) => (
          <p className="ch2-exchange-answer" key={answer}>
            <span aria-hidden="true">→</span> {answer}
            <PronounceButton text={answer} speech={speech} />
          </p>
        ))}
      </div>
    </div>
  );
}

function ChapterTwoGuide({
  difficulty,
  voiceURI,
  speechVolume,
  onVoice,
  onSpeechVolume,
}: SpeechSettings) {
  const [section, setSection] = useState("prepositions");
  const speech = useSpeech(voiceURI, speechVolume);
  const guide =
    chapterTwo.languageGuide.find((g) => g.id === section) ?? chapterTwo.languageGuide[0];
  if (!guide) return null;
  const advanced = difficulty !== "easy";
  const exchanges = [...guide.exchanges, ...(advanced ? (guide.advancedExchanges ?? []) : [])];
  const diagrams = guide.diagrams
    ? [...guide.diagrams.basic, ...(advanced ? guide.diagrams.advanced : [])]
    : [];
  return (
    <>
      <div className="panel-heading">
        <h2>Language for finding things</h2>
        <span>
          {difficulties.find((d) => d.id === difficulty)?.level} · Chapter 2 language guide
        </span>
      </div>
      <VoiceControls
        speech={speech}
        voiceURI={voiceURI}
        onVoice={onVoice}
        volume={speechVolume}
        onVolume={onSpeechVolume}
      />
      {speech.error && (
        <p role="status" className="speech-note">
          {speech.error}
        </p>
      )}
      <div className="language-guide-layout">
        <nav className="guide-section-nav" aria-label="Chapter 2 language guide sections">
          {chapterTwo.languageGuide.map((g, i) => (
            <Button
              key={g.id}
              variant="ghost"
              className={section === g.id ? "active" : ""}
              aria-pressed={section === g.id}
              onClick={() => {
                speech.stop();
                setSection(g.id);
              }}
            >
              <span>0{i + 1}</span>
              {g.title}
            </Button>
          ))}
        </nav>
        <section className="language-guide-section" aria-labelledby="ch2-guide-title">
          <div className="ch2-guide-title">
            <span className="eyebrow">FINDING THINGS · GRAMMAR CARD</span>
            <h3 id="ch2-guide-title">{guide.title}</h3>
            <p>{guide.explanation}</p>
          </div>
          {diagrams.length > 0 && (
            <div className="ch2-diagram-row">
              {diagrams.map((d) => (
                <PrepositionDiagram key={d} preposition={d} />
              ))}
            </div>
          )}
          <div className="ch2-exchanges">
            {exchanges.map((e, i) => (
              <Exchange key={e.prompt} exchange={e} index={i} speech={speech} />
            ))}
          </div>
          {guide.soundPairs && (
            <div className="ch2-sound-pairs" aria-label="/l/ and /r/ word pairs">
              {guide.soundPairs.map(([l, r]) => (
                <div key={l} className="ch2-sound-pair">
                  <span className="sound-l">
                    /l/ {l}
                    <PronounceButton text={l} speech={speech} />
                  </span>
                  <span className="sound-r">
                    /r/ {r}
                    <PronounceButton text={r} speech={speech} />
                  </span>
                </div>
              ))}
            </div>
          )}
          <aside className="grammar-note">
            <BookOpen size={20} />
            <p>{guide.note}</p>
          </aside>
        </section>
      </div>
    </>
  );
}
