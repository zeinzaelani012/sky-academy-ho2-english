import { useState } from "react";
import { BookOpen, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { GameState } from "./state";
import { filterVocabulary, type VocabularyCategory } from "./vocabulary";
import { chapterOne } from "./chapter-content/manifest";
const { vocabulary, languageGuide } = chapterOne;
import { ArtImage } from "./art-image";
import { PronounceButton, useSpeech, VoiceControls } from "./speech";
export interface LearningSpeechProps {
  state: GameState;
  onVoice: (v: string) => void;
  onSpeechVolume: (v: number) => void;
}
export function VocabularyPanel({ state, onVoice, onSpeechVolume }: LearningSpeechProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<VocabularyCategory | "All">("All");
  const speech = useSpeech(state.voiceURI, state.speechVolume);
  const items = filterVocabulary(query, category);
  return (
    <>
      <div className="illustrated-vocabulary-heading">
        <div>
          <h2>Words for our classes</h2>
          <span>
            {items.length} of 22 words ·{" "}
            {state.difficulty === "easy" ? "A1" : state.difficulty === "core" ? "A2" : "B1"}
          </span>
        </div>
        <div className="vocabulary-search">
          <Search size={17} />
          <input
            aria-label="Search vocabulary"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search words or examples"
          />
          {query && (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Clear vocabulary search"
              onClick={() => setQuery("")}
            >
              <X />
            </Button>
          )}
        </div>
      </div>
      <div className="vocabulary-filter" role="group" aria-label="Vocabulary categories">
        {(["All", "School Subjects", "Class Supplies"] as const).map((c) => (
          <Button
            key={c}
            variant={category === c ? "adventure" : "outline"}
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
          >
            {c}
          </Button>
        ))}
      </div>
      <VoiceControls
        speech={speech}
        voiceURI={state.voiceURI}
        onVoice={onVoice}
        volume={state.speechVolume}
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
      <div className="illustrated-vocabulary-grid">
        {items.map((v) => (
          <article className="illustrated-word-card" key={v.id}>
            <ArtImage
              square
              art={{ src: v.image, alt: v.alt }}
              className="vocabulary-illustration"
            />
            <div className="illustrated-word-copy">
              <span className="word-category">{v.category}</span>
              <div>
                <h3>{v.word}</h3>
                <PronounceButton text={v.word} speech={speech} />
              </div>
              <p>{v.meanings[state.difficulty]}</p>
              <blockquote>
                {v.example}
                <PronounceButton text={v.example} label={`${v.word} example`} speech={speech} />
              </blockquote>
            </div>
          </article>
        ))}
      </div>
      {!items.length && (
        <div className="vocabulary-empty">
          <BookOpen size={35} />
          <h3>No words found</h3>
          <p>Try a different word or category.</p>
          <Button
            variant="outline"
            onClick={() => {
              setQuery("");
              setCategory("All");
            }}
          >
            Show all words
          </Button>
        </div>
      )}
    </>
  );
}
export function LanguageGuidePanel({ state, onVoice, onSpeechVolume }: LearningSpeechProps) {
  const [section, setSection] = useState("have");
  const speech = useSpeech(state.voiceURI, state.speechVolume);
  const guide = languageGuide.find((g) => g.id === section) ?? languageGuide[0];
  if (!guide) return null;
  const visual = vocabulary.find((v) => v.id === guide.imageId);
  return (
    <>
      <div className="panel-heading">
        <h2>Language for every school day</h2>
        <span>
          {state.difficulty === "easy" ? "A1" : state.difficulty === "core" ? "A2" : "B1"} · Class
          language guide
        </span>
      </div>
      <VoiceControls
        speech={speech}
        voiceURI={state.voiceURI}
        onVoice={onVoice}
        volume={state.speechVolume}
        onVolume={onSpeechVolume}
      />
      {speech.error && (
        <p role="status" className="speech-note">
          {speech.error}
        </p>
      )}
      <div className="language-guide-layout">
        <nav className="guide-section-nav" aria-label="Language guide sections">
          {languageGuide.map((g, i) => (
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
        <section className="language-guide-section" aria-labelledby="guide-section-title">
          <div className="guide-section-title">
            {visual && <ArtImage square decorative art={{ src: visual.image, alt: visual.alt }} />}
            <div>
              <span className="eyebrow">EVERYDAY CLASSROOM ENGLISH</span>
              <h3 id="guide-section-title">{guide.title}</h3>
              <p>{guide.explanation}</p>
            </div>
          </div>
          <div className="guide-examples">
            {guide.examples.map((e, i) => (
              <div key={e}>
                <span className="example-index">{String(i + 1).padStart(2, "0")}</span>
                <p>{e}</p>
                <PronounceButton
                  text={e}
                  label={`${guide.title} example ${i + 1}`}
                  speech={speech}
                />
              </div>
            ))}
          </div>
          {guide.id === "phonics" && (
            <div className="phonics-buttons">
              <Button
                variant="adventure"
                disabled={!speech.available}
                onClick={() => speech.speak("she, shoes, shell, shirt, shop")}
              >
                <BookOpen />
                Hear /sh/ words
              </Button>
              <Button
                variant="outline"
                disabled={!speech.available}
                onClick={() => speech.speak("science, scissors, sun, six, sit")}
              >
                <BookOpen />
                Hear /s/ words
              </Button>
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
