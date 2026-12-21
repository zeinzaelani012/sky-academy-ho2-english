import { useState } from "react";
import { Check, FileText, Pause, Play, Radar, RotateCcw, Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ArtImage } from "./art-image";
import type { Illustration } from "./illustrations";
import { AcademyModal } from "./shared";
import { openListeningScript, type ScriptMeta } from "./listening-script";
import type { PictureCard, StageTask } from "./stages";
import type { useSpeech } from "./speech";
import { vocabulary } from "./vocabulary";

export function SoundSonar({
  task,
  number,
  art,
  speech,
  options,
  chosen,
  status,
  onChoose,
  onCheck,
  container,
  easy,
  teacherMode = false,
  difficultyLabel = "Selected classroom difficulty",
  onRequestTeacher,
  pictures = vocabulary,
  script: scriptInfo,
}: {
  task: StageTask;
  number: number;
  art: Illustration;
  speech: ReturnType<typeof useSpeech>;
  options: string[];
  chosen: string | null;
  status: string;
  onChoose: (value: string) => void;
  onCheck: () => void;
  container: HTMLElement | null;
  easy: boolean;
  teacherMode?: boolean;
  difficultyLabel?: string;
  onRequestTeacher?: () => void;
  pictures?: readonly Pick<PictureCard, "word" | "image" | "alt">[];
  script?: ScriptMeta & { title: string; section: string };
}) {
  const [slow, setSlow] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const script = task.script ?? "";
  const play = () => speech.speak(script, slow ? 0.65 : undefined);
  const meta = scriptInfo ?? {
    heading: "Sky Academy: My Classes — Chapter 1",
    title: "Listening Lake — Sound Sonar · Stage 5",
    section: "Listening Lake — Sound Sonar",
  };
  const openScript = () => {
    speech.stop();
    if (!teacherMode) {
      onRequestTeacher?.();
      return;
    }
    const opened = scriptInfo
      ? openListeningScript(meta.title, number, script, difficultyLabel, scriptInfo)
      : openListeningScript(meta.title, number, script, difficultyLabel);
    if (!opened) setBlocked(true);
  };
  return (
    <div className="sonar-area">
      <div className="sonar-heading">
        <ArtImage art={art} className="sonar-art" decorative />
        <div>
          <small className="se-prompt">{meta.section.replace(" — ", " · ")}</small>
          <h1>{task.prompt}</h1>
        </div>
        <Radar size={58} className="sonar-symbol" />
      </div>
      <div className="sonar-audio" role="group" aria-label="Listening audio controls">
        <Button variant="adventure" onClick={play} disabled={!speech.available}>
          <Play /> {speech.speaking && !speech.paused ? "Playing…" : "Play Audio"}
        </Button>
        <Button
          variant="outline"
          onClick={() => (speech.paused ? speech.resume() : speech.pause())}
          disabled={!speech.speaking || !speech.available}
        >
          <Pause /> {speech.paused ? "Resume Audio" : "Pause Audio"}
        </Button>
        <Button variant="outline" onClick={play} disabled={!speech.available}>
          <RotateCcw /> Replay
        </Button>
        <Button variant="outline" onClick={speech.stop} disabled={!speech.speaking}>
          <Square /> Stop Audio
        </Button>
        <div className="sonar-speed" role="group" aria-label="Audio speed">
          <Button
            variant={!slow ? "sky" : "outline"}
            aria-pressed={!slow}
            onClick={() => {
              speech.stop();
              setSlow(false);
            }}
          >
            Normal Speed
          </Button>
          <Button
            variant={slow ? "sky" : "outline"}
            aria-pressed={slow}
            onClick={() => {
              speech.stop();
              setSlow(true);
            }}
          >
            Slow Speed
          </Button>
        </div>
        {(teacherMode || !speech.available || Boolean(speech.error)) && (
          <Button variant="outline" onClick={openScript}>
            <FileText /> Open Listening Script
          </Button>
        )}
      </div>
      <p className="sonar-audio-state" role="status">
        {!speech.available
          ? "Audio is unavailable in this browser. The teacher can open the script and read it aloud."
          : speech.error
            ? `${speech.error} Open the listening script and read it aloud.`
            : speech.speaking
              ? speech.paused
                ? "Audio paused"
                : "Playing…"
              : "Ready to listen"}
      </p>
      <div className="sonar-cards" role="group" aria-label="Sonar response cards">
        {options.map((option) => {
          const image = easy
            ? pictures.find((v) => v.word.toLowerCase() === option.toLowerCase())
            : undefined;
          return (
            <Button
              key={option}
              variant="sky"
              aria-pressed={chosen === option}
              disabled={status !== "idle"}
              className={`sonar-card ${chosen === option ? (status === "wrong" ? "answer-wrong" : status === "idle" ? "picked" : "answer-correct") : ""}`}
              onClick={() => onChoose(option)}
            >
              {image ? (
                <ArtImage art={{ src: image.image, alt: image.alt }} square decorative />
              ) : (
                <Volume2 size={32} />
              )}
              <span>{option}</span>
            </Button>
          );
        })}
      </div>
      <div className="sonar-check">
        <Button variant="adventure" disabled={!chosen || status !== "idle"} onClick={onCheck}>
          <Check /> Check Answer
        </Button>
      </div>
      <AcademyModal
        title={`Listening script · Task ${number}`}
        description="The browser blocked the new tab. Read this announcement aloud to the class; using the script does not change the score."
        open={blocked && teacherMode}
        onClose={() => setBlocked(false)}
        container={container}
      >
        <h3>{meta.heading}</h3>
        <p>{meta.section}</p>
        {meta.label && <p>Task ID: {meta.label}</p>}
        <blockquote className="sonar-script">{script}</blockquote>
      </AcademyModal>
    </div>
  );
}
