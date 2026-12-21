import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Check,
  Clock,
  Eye,
  Lightbulb,
  Play,
  RotateCcw,
  Users,
  Volume2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ArtImage } from "./art-image";
import type { Illustration } from "./illustrations";
import type { PictureCard, StageTask } from "./stages";
import type { useSpeech } from "./speech";
import { vocabulary } from "./vocabulary";
import { speakingRubricPoints, type SpeakingRating } from "./speaking-score";

export function RolePlaySpotlight({
  task,
  art,
  paused,
  speech,
  lanternClue = false,
  onGrade,
  pictures = vocabulary,
  visual,
}: {
  task: StageTask;
  art: Illustration;
  paused: boolean;
  speech: ReturnType<typeof useSpeech>;
  lanternClue?: boolean;
  onGrade: (points: number) => void;
  pictures?: readonly PictureCard[];
  visual?: ReactNode;
}) {
  const [support, setSupport] = useState(false);
  const [vocab, setVocab] = useState(false);
  const [classResponse, setClassResponse] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [ready, setReady] = useState(false);
  const [tip, setTip] = useState(false);
  const [model, setModel] = useState(false);
  const [teacherTip, setTeacherTip] = useState(false);
  const [line, setLine] = useState(0);
  const [prepDuration, setPrepDuration] = useState(30);
  const [remaining, setRemaining] = useState<number | null>(null);
  useEffect(() => {
    setAttempted(false);
    setReady(false);
    setTip(false);
    setModel(false);
    setTeacherTip(false);
    setLine(0);
    setRemaining(null);
  }, [task]);
  useEffect(() => {
    if (paused || remaining === null || remaining <= 0) return;
    const id = window.setInterval(
      () => setRemaining((n) => (n === null ? null : Math.max(0, n - 1))),
      1000,
    );
    return () => window.clearInterval(id);
  }, [paused, remaining]);
  const lines = (task.model ?? task.answer).split("\n");
  const canModel = support || attempted;
  const grade = (rating: SpeakingRating) => {
    if (!ready || paused) return;
    setAttempted(true);
    if (rating === "Try Again") {
      setTip(true);
      setReady(false);
      return;
    }
    onGrade(speakingRubricPoints(rating));
  };
  return (
    <div className="spotlight-area">
      <div className="spotlight-settings">
        <Button
          variant={classResponse ? "sky" : "outline"}
          aria-pressed={classResponse}
          onClick={() => setClassResponse((v) => !v)}
        >
          <Users /> Class Response
        </Button>
        <Button
          variant={support ? "sky" : "outline"}
          aria-pressed={support}
          onClick={() => {
            setSupport((v) => !v);
            setModel(false);
          }}
        >
          Support Mode
        </Button>
        <Button
          variant={vocab ? "sky" : "outline"}
          aria-pressed={vocab}
          onClick={() => setVocab((v) => !v)}
        >
          Vocabulary support
        </Button>
        <label htmlFor="prep-duration">
          <Clock size={18} /> Preparation
        </label>
        <select
          id="prep-duration"
          value={prepDuration}
          onChange={(e) => setPrepDuration(Number(e.target.value))}
        >
          <option value={15}>15 seconds</option>
          <option value={30}>30 seconds</option>
          <option value={60}>60 seconds</option>
        </select>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setRemaining(remaining === null ? prepDuration : null)}
        >
          <Clock /> {remaining === null ? "Start timer" : `Stop timer · ${remaining}s`}
        </Button>
      </div>
      <div className="spotlight-scene">
        <div className="spotlight-illustration">
          {visual ? <div className="spotlight-visual">{visual}</div> : <ArtImage art={art} eager />}
          <div className="spotlight-roles">
            {(task.roles ?? ["Speaker A", "Speaker B"]).map((role) => (
              <span key={role}>
                <Users size={18} /> {role}
              </span>
            ))}
          </div>
        </div>
        <article className="spotlight-card">
          <small className="se-prompt">
            {classResponse ? "Class Response · together" : "Role-play Spotlight"}
          </small>
          <h1>{task.prompt}</h1>
          {task.requirement && <p className="spotlight-requirement">{task.requirement}</p>}
          {task.tip && (
            <div className="spotlight-tip">
              <Button
                variant="ghost"
                size="sm"
                aria-expanded={teacherTip}
                onClick={() => setTeacherTip((v) => !v)}
              >
                <Lightbulb /> Teacher Tip
              </Button>
              {teacherTip && <p>{task.tip}</p>}
            </div>
          )}
          {vocab && (
            <div className="spotlight-vocab">
              {(task.support ?? []).map((id) => {
                const item = pictures.find((v) => v.id === id);
                return item ? (
                  <span key={id}>
                    <ArtImage square decorative art={{ src: item.image, alt: item.alt }} />
                    {item.word}
                  </span>
                ) : null;
              })}
            </div>
          )}
          {canModel && (
            <Button variant="outline" onClick={() => setModel((v) => !v)} aria-expanded={model}>
              <Eye /> Model line
            </Button>
          )}
          {model && canModel && (
            <div className="spotlight-model">
              {classResponse ? (
                <>
                  <label htmlFor="class-line">Selected class line</label>
                  <select
                    id="class-line"
                    value={line}
                    onChange={(e) => setLine(Number(e.target.value))}
                  >
                    {lines.map((text, i) => (
                      <option key={i} value={i}>
                        {text}
                      </option>
                    ))}
                  </select>
                  <p>{lines[line]}</p>
                </>
              ) : (
                <p>{task.model}</p>
              )}
              <Button
                variant="ghost"
                size="sm"
                disabled={!speech.available}
                onClick={() =>
                  speech.speak(classResponse ? (lines[line] ?? "") : (task.model ?? task.answer))
                }
              >
                <Volume2 /> Play model response
              </Button>
            </div>
          )}
          <div className="spotlight-attempt">
            <Button
              variant="adventure"
              disabled={ready || paused}
              onClick={() => {
                setReady(true);
                setTip(false);
                setRemaining(null);
                speech.stop();
              }}
            >
              <Play />{" "}
              {ready
                ? "Listening to the performance"
                : attempted
                  ? "Start another attempt"
                  : "Start speaking attempt"}
            </Button>
            <Button
              variant="outline"
              disabled={!ready || paused}
              onClick={() => {
                setAttempted(true);
                setReady(false);
              }}
            >
              Attempt complete
            </Button>
          </div>
        </article>
      </div>
      <div className="spotlight-footer">
        <div className="spotlight-rubric" aria-live="polite">
          <strong>Clarity · Target language · Completeness</strong>
          <p>
            {lanternClue
              ? `Hint Lantern · Sentence starter: ${task.hint}`
              : tip
                ? `Tip: ${task.hint}`
                : "Clear, complete and polite: 3/3. Understandable with small errors or limited prompting: 2/3."}
          </p>
        </div>
        <div className="spotlight-grades" role="group" aria-label="Teacher grading">
          <Button
            variant="adventure"
            disabled={(!ready && !attempted) || paused || (tip && !ready)}
            onClick={() => {
              if (!ready && attempted && !tip) onGrade(3);
              else grade("Nailed it");
            }}
          >
            <Check /> Nailed it
          </Button>
          <Button
            variant="sky"
            disabled={(!ready && !attempted) || paused || (tip && !ready)}
            onClick={() => {
              if (!ready && attempted && !tip) onGrade(2);
              else grade("Good");
            }}
          >
            <Check /> Good
          </Button>
          <Button
            variant="outline"
            disabled={(!ready && !attempted) || paused || (tip && !ready)}
            onClick={() => {
              if (!ready && attempted && !tip) {
                setTip(true);
                setReady(false);
              } else grade("Try Again");
            }}
          >
            <RotateCcw /> Try Again
          </Button>
        </div>
        {attempted && (
          <Button variant="ghost" onClick={() => onGrade(0)} disabled={paused}>
            Continue Without Score <ArrowRight />
          </Button>
        )}
      </div>
    </div>
  );
}
