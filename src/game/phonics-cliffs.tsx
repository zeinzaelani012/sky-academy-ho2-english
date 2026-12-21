import { useEffect, useState } from "react";
import { Check, Eye, Lightbulb, Play, RotateCcw, Volume2, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { normalizeAnswer, type PhonicsSounds, type StageTask } from "./stages";
import type { useSpeech } from "./speech";
import type { TaskOutcome } from "./state";

type Status = "idle" | "wrong" | "correct" | "revealed";

const shAndS: PhonicsSounds = {
  name: "sh and s",
  intro: "The letters sh work together to make one sound.",
  listen: "Listen for the sound at the beginning or end of a word.",
  demo: ["ship", "shop", "fish", "sun", "sock"],
  labels: [
    { sound: "sh sound", text: "as in she, ship, fish" },
    { sound: "s sound", text: "as in sun, six, bus" },
  ],
  gapLabel: "sh or s gap",
};

export function PhonicsCliffs({
  task,
  number,
  speech,
  clue,
  onUseClue,
  shieldArmed = false,
  onShieldUsed = () => {},
  onStatusChange = () => {},
  registerPowerHandlers = () => {},
  onResult,
  onNext,
  sounds = shAndS,
}: {
  task: StageTask;
  number: number;
  speech: ReturnType<typeof useSpeech>;
  clue: boolean;
  onUseClue: () => void;
  powerUps?: number;
  shieldArmed?: boolean;
  onShieldUsed?: () => void;
  onStatusChange?: (status: Status) => void;
  registerPowerHandlers?: (compass: (() => boolean) | null, feather: (() => void) | null) => void;
  onResult: (outcome: TaskOutcome) => void;
  onNext: () => void;
  sounds?: PhonicsSounds;
}) {
  const spec = task.phonics;
  const [status, setStatus] = useState<Status>("idle");
  const [tries, setTries] = useState(0);
  const [choice, setChoice] = useState("");
  const [inputs, setInputs] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [arranged, setArranged] = useState<string[]>([]);
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [slow, setSlow] = useState(false);
  const [shieldUsed, setShieldUsed] = useState(false);
  const [featherCredit, setFeatherCredit] = useState(false);
  const [hiddenOptions, setHiddenOptions] = useState<string[]>([]);
  useEffect(() => onStatusChange(status), [status, onStatusChange]);
  useEffect(() => {
    if (!spec) {
      registerPowerHandlers(null, null);
      return;
    }
    registerPowerHandlers(() => {
      if (["choice", "audio-choice", "odd"].includes(spec.mode)) {
        const wrong = (spec.options ?? spec.words ?? []).filter(
          (option) => normalizeAnswer(option) !== normalizeAnswer(task.answer) && !hiddenOptions.includes(option),
        );
        if (wrong.length < 2) return false;
        const removed = wrong[0];
        if (!removed) return false;
        setHiddenOptions((current) => [...current, removed]);
        return true;
      }
      if (spec.mode === "sort") {
        for (const group of spec.groups ?? []) {
          const word = group.items.find((item) => assignments[item] !== group.label);
          if (word) {
            setAssignments((current) => ({ ...current, [word]: group.label }));
            return true;
          }
        }
      }
      if (spec.mode === "arrange") {
        const correct = spec.correct ?? [];
        const firstWrong = arranged.findIndex((word, index) => correct[index] !== word);
        const prefix = firstWrong < 0 ? arranged : arranged.slice(0, firstWrong);
        const nextWord = correct[prefix.length];
        if (!nextWord) return false;
        setArranged([...prefix, nextWord]);
        return true;
      }
      return false;
    }, () => {
      setStatus("idle");
      setChoice("");
      setInputs([]);
      setSelected([]);
      setArranged([]);
      setAssignments({});
      setFeatherCredit(true);
    });
    return () => registerPowerHandlers(null, null);
  });
  if (!spec) return null;
  const answered = status === "correct" || status === "revealed";
  const options = spec.options ?? spec.words ?? [];
  const correctParts = spec.correct ?? [];
  const play = (text: string) => speech.speak(text, slow ? 0.65 : 0.85);

  const valid = (): boolean => {
    if (["choice", "audio-choice", "odd"].includes(spec.mode))
      return normalizeAnswer(choice) === normalizeAnswer(task.answer);
    if (["gap", "dictation", "count"].includes(spec.mode))
      return (
        inputs.length === correctParts.length &&
        correctParts.every((part, i) => normalizeAnswer(inputs[i] ?? "") === normalizeAnswer(part))
      );
    if (spec.mode === "select")
      return (
        selected.length === correctParts.length &&
        correctParts.every((word) => selected.includes(word))
      );
    if (spec.mode === "arrange")
      return (
        arranged.length === correctParts.length &&
        correctParts.every((word, i) => arranged[i] === word)
      );
    if (spec.mode === "sort")
      return (
        (spec.groups ?? []).every((group) =>
          group.items.every((word) => assignments[word] === group.label),
        ) && (spec.words ?? []).every((word) => Boolean(assignments[word]))
      );
    return false;
  };
  const ready = (): boolean => {
    if (["choice", "audio-choice", "odd"].includes(spec.mode)) return Boolean(choice);
    if (["gap", "dictation", "count"].includes(spec.mode))
      return inputs.length === correctParts.length && inputs.every((value) => value.trim());
    if (spec.mode === "select") return selected.length > 0;
    if (spec.mode === "arrange") return arranged.length === correctParts.length;
    if (spec.mode === "sort") return (spec.words ?? []).every((word) => Boolean(assignments[word]));
    return false;
  };
  const check = () => {
    if (status !== "idle" || !ready()) return;
    if (valid()) {
      setStatus("correct");
      onResult(shieldUsed || featherCredit || tries === 0 ? "first" : "retry");
    } else if (shieldArmed && !shieldUsed) {
      setShieldUsed(true);
      onShieldUsed();
      setStatus("idle");
    } else {
      setStatus("wrong");
      setTries((value) => value + 1);
    }
  };
  const reveal = () => {
    setChoice(task.answer);
    setInputs(correctParts);
    setSelected(correctParts);
    setArranged(correctParts);
    const groups: Record<string, string> = {};
    for (const group of spec.groups ?? [])
      for (const word of group.items) groups[word] = group.label;
    setAssignments(groups);
    setStatus("revealed");
    onResult("revealed");
  };
  const input = (index: number, label: string, wide = false) => (
    <input
      key={index}
      className={`pc-gap-input ${wide ? "wide" : ""}`}
      value={inputs[index] ?? ""}
      aria-label={`${label} ${index + 1}`}
      autoComplete="off"
      disabled={status !== "idle"}
      onChange={(event) =>
        setInputs((current) => {
          const next = [...current];
          next[index] = event.target.value;
          return next;
        })
      }
      onKeyDown={(event) => {
        if (event.key === "Enter") check();
      }}
    />
  );

  return (
    <div className="pc-area">
      {number === 1 && (
        <section className="pc-teaching" aria-label={`Before Activity 1: ${sounds.name} teaching card`}>
          <div>
            <strong>Before Activity 1</strong>
            <p>{sounds.intro}</p>
            <p>{sounds.listen}</p>
            <small>These are whole-word models. Browser voices may vary; your teacher can model the {sounds.name} sounds.</small>
            {sounds.teacherCue && (
              <p className="pc-teacher-cue">
                <strong>Teacher modelling cue:</strong> {sounds.teacherCue}
              </p>
            )}
          </div>
          <div className="pc-demo" role="group" aria-label="Demonstration words">
            {sounds.demo.map((word) => (
              <Button
                key={word}
                variant="outline"
                size="sm"
                onClick={() => play(word)}
                disabled={!speech.available}
              >
                <Play /> {word}
              </Button>
            ))}
          </div>
        </section>
      )}
      <div className="pc-workspace">
        <section className="pc-sound-panel">
          <span className="se-prompt">Sound Bridge · Activity {number}</span>
          <h1>{task.prompt}</h1>
          <div className="pc-labels">
            {sounds.labels.map((l) => (
              <span key={l.sound}>
                <b>{l.sound}</b> — {l.text}
              </span>
            ))}
          </div>
          {(spec.audio ?? []).length > 0 && (
            <div className="pc-audio" role="group" aria-label="Spoken word controls">
              {(spec.audio ?? []).map((audio, i) => (
                <Button
                  key={audio}
                  variant="adventure"
                  onClick={() => play(audio)}
                  disabled={!speech.available}
                >
                  <Volume2 />{" "}
                  {(spec.audio?.length ?? 0) > 1
                    ? `Play word ${i + 1}`
                    : answered
                      ? `Play ${audio}`
                      : "Play Audio"}
                </Button>
              ))}
              <Button
                variant="outline"
                onClick={() => (spec.audio?.[0] ? play(spec.audio[0]) : undefined)}
                disabled={!speech.available}
              >
                <RotateCcw /> Replay Audio
              </Button>
              <Button
                variant={slow ? "sky" : "outline"}
                aria-pressed={slow}
                onClick={() => {
                  speech.stop();
                  setSlow((value) => !value);
                }}
              >
                {slow ? "Slower playback on" : "Slower playback"}
              </Button>
            </div>
          )}
          {spec.audio && !speech.available && (
            <details className="pc-fallback">
              <summary>Teacher read-aloud support</summary>
              <p>Audio is unavailable. Read aloud: {spec.audio.join(" · ")}</p>
            </details>
          )}
          {speech.error && (
            <p className="pc-audio-error" role="status">
              {speech.error}
            </p>
          )}
          {spec.words && !["sort", "select", "odd", "arrange"].includes(spec.mode) && (
            <div className="pc-target-word">{spec.words.join(" · ")}</div>
          )}
          {spec.mode === "audio-choice" && answered && (
            <div className="pc-target-word">{spec.reveal ?? task.answer}</div>
          )}
          {task.sentence && spec.mode === "select" && (
            <p className="pc-sentence">{task.sentence}</p>
          )}
        </section>

        <section className="pc-response" aria-label="Phonics response">
          {["choice", "audio-choice", "odd"].includes(spec.mode) && (
            <div className="pc-options" role="group" aria-label="Answer choices">
              {options.filter((option) => !hiddenOptions.includes(option)).map((option) => (
                <Button
                  key={option}
                  variant="sky"
                  aria-pressed={choice === option}
                  disabled={status !== "idle"}
                  className={
                    choice === option ? (status === "wrong" ? "answer-wrong" : "picked") : ""
                  }
                  onClick={() => setChoice(option)}
                >
                  {option}
                </Button>
              ))}
            </div>
          )}
          {spec.mode === "gap" && (
            <div className="pc-gap-sentence">
              {(task.sentence ?? "_").split("_").map((part, i, all) => (
                <span key={i}>
                  {part}
                  {i < all.length - 1 && input(i, sounds.gapLabel)}
                </span>
              ))}
            </div>
          )}
          {spec.mode === "dictation" && (
            <div className="pc-dictation">
              {correctParts.map((_, i) => (
                <label key={i}>
                  Word {i + 1}
                  {input(i, "Heard word", true)}
                </label>
              ))}
            </div>
          )}
          {spec.mode === "count" && (
            <div className="pc-count">
              <label>Letters{input(0, "Number of letters")}</label>
              <label>Sounds{input(1, "Number of sounds")}</label>
            </div>
          )}
          {spec.mode === "select" && (
            <div className="pc-word-select" role="group" aria-label="Words in the sentence">
              {(spec.words ?? []).map((word) => (
                <Button
                  key={word}
                  variant={selected.includes(word) ? "adventure" : "outline"}
                  aria-pressed={selected.includes(word)}
                  disabled={status !== "idle"}
                  onClick={() =>
                    setSelected((current) =>
                      current.includes(word)
                        ? current.filter((item) => item !== word)
                        : [...current, word],
                    )
                  }
                >
                  {word}
                </Button>
              ))}
            </div>
          )}
          {spec.mode === "arrange" && (
            <div className="pc-arrange">
              <div className="pc-arranged" aria-label="Your sentence">
                {arranged.length ? (
                  arranged.map((word, i) => (
                    <Button
                      key={`${word}-${i}`}
                      variant="adventure"
                      disabled={status !== "idle"}
                      onClick={() =>
                        setArranged((current) => current.filter((_, index) => index !== i))
                      }
                    >
                      {word}
                    </Button>
                  ))
                ) : (
                  <span>Choose words in sentence order.</span>
                )}
              </div>
              <div className="pc-word-select" aria-label="Available words">
                {(spec.words ?? [])
                  .filter((word) => !arranged.includes(word))
                  .map((word) => (
                    <Button
                      key={word}
                      variant="outline"
                      disabled={status !== "idle"}
                      onClick={() => setArranged((current) => [...current, word])}
                    >
                      {word}
                    </Button>
                  ))}
              </div>
            </div>
          )}
          {spec.mode === "sort" && (
            <div className="pc-sort">
              <div className="pc-sort-words" aria-label="Words to sort">
                {(spec.words ?? []).map((word) => (
                  <div key={word}>
                    <strong>{word}</strong>
                    {(spec.groups ?? []).map((group) => (
                      <Button
                        key={group.label}
                        size="sm"
                        variant={assignments[word] === group.label ? "adventure" : "outline"}
                        disabled={status !== "idle"}
                        aria-pressed={assignments[word] === group.label}
                        onClick={() =>
                          setAssignments((current) => ({ ...current, [word]: group.label }))
                        }
                      >
                        {group.label}
                      </Button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
          {answered && (
            <div className="pc-complete-answer">
              <strong>{status === "revealed" ? "Answer" : "Sound Bridge repaired"}</strong>
              <span>{task.answer}</span>
            </div>
          )}
        </section>
      </div>

      <div className="se-footer pc-footer">
        <div
          className={`se-feedback ${status === "wrong" ? "feedback-wrong" : answered ? "feedback-correct" : ""}`}
          aria-live="polite"
        >
          {status === "idle" ? (
            <p>
              <Lightbulb size={20} />{" "}
              {clue
                ? `Clue: ${task.hint}`
                : "Listen, look, and complete every part before checking."}
            </p>
          ) : status === "wrong" ? (
            <p>
              <Lightbulb size={20} /> Not yet. {task.hint}
            </p>
          ) : (
            <p>
              {status === "correct" ? <Check size={22} /> : <Eye size={22} />}{" "}
              {status === "correct" && (tries === 0 || shieldUsed || featherCredit)
                ? "Correct with first-attempt credit! "
                : status === "correct"
                  ? "Correct on the retry — half a point. "
                  : "Answer shown. "}
              {task.explain}
            </p>
          )}
        </div>
        <div className="se-actions">
          {status === "idle" && (
            <Button variant="outline" onClick={onUseClue} disabled={clue}>
              <Zap /> {clue ? "Hint Lantern shown" : "Use Hint Lantern"}
            </Button>
          )}
          {status === "idle" && (
            <Button variant="adventure" onClick={check} disabled={!ready()}>
              <Check /> Check Answer
            </Button>
          )}
          {status === "wrong" && (
            <>
              <Button variant="outline" onClick={reveal}>
                <Eye /> Show answer
              </Button>
              <Button variant="adventure" onClick={() => setStatus("idle")}>
                <RotateCcw /> Try again
              </Button>
            </>
          )}
          {answered && (
            <Button variant="adventure" onClick={onNext}>
              {number < 10 ? "Next activity" : "Finish stage"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
