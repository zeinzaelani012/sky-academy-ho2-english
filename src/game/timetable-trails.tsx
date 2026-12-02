import { useEffect, useMemo, useState, type DragEvent } from "react";
import { ArrowRight, Check, Eye, Lightbulb, RotateCcw, Route } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AcademyModal } from "./shared";
import { shuffled, type TrailPath } from "./stages";
import { PronounceButton, type useSpeech } from "./speech";
import { classroomAudio } from "./audio-manager";
import type { TaskOutcome, TrailCheckpoint } from "./state";

type Slots = (string | null)[];
type Locks = (TaskOutcome | null)[];

/**
 * Two five-position timetable paths. Placements are only graded on "Check Path":
 * correct chips lock (1 on the first check, ½ later), wrong chips return to the tray.
 */
export function TimetablePlay({
  paths,
  paused,
  container,
  lanternClue,
  registerCompass,
  onScore,
  onDone,
  speech,
  checkpoint,
  onCheckpoint,
}: {
  paths: [TrailPath, TrailPath];
  paused: boolean;
  container: HTMLElement | null;
  lanternClue: boolean;
  registerCompass: (handler: (() => boolean) | null) => void;
  onScore: (outcomes: TaskOutcome[]) => void;
  onDone: (outcomes: TaskOutcome[]) => void;
  speech?: ReturnType<typeof useSpeech>;
  checkpoint?: TrailCheckpoint | undefined;
  onCheckpoint?: (checkpoint: TrailCheckpoint) => void;
}) {
  const [active, setActive] = useState(checkpoint?.active ?? 0);
  const [placed, setPlaced] = useState<Slots[]>(() => checkpoint?.placed ?? paths.map(() => Array(5).fill(null)));
  const [locks, setLocks] = useState<Locks[]>(() => checkpoint?.locks ?? paths.map(() => Array(5).fill(null)));
  const [checks, setChecks] = useState(checkpoint?.checks ?? [0, 0]);
  const [feedback, setFeedback] = useState<string[][]>([[], []]);
  const [picked, setPicked] = useState<string | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  useEffect(() => { speech?.stop(); }, [active, paused]);
  const trays = useMemo(() => paths.map((p) => shuffled(p.answers)), [paths]);

  const path = paths[active] ?? paths[0];
  const slots = placed[active] ?? [];
  const lock = locks[active] ?? [];
  const done = (i: number) => (locks[i] ?? []).every((l) => l !== null);
  const allDone = done(0) && done(1);
  const flat = locks.flat();
  useEffect(() => {
    onScore(flat.filter((l): l is TaskOutcome => l !== null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locks]);
  useEffect(() => {
    onCheckpoint?.({ active, placed, locks, checks });
    // Only owned play-state changes persist; callback identity must not cause a save loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, placed, locks, checks]);

  const update = <T,>(list: T[][], i: number, row: T[]) => list.map((r, j) => (j === i ? row : r));
  useEffect(() => {
    registerCompass(() => {
      const slot = path.answers.findIndex((answer, index) => !lock[index] && slots[index] !== answer);
      if (slot < 0) return false;
      const answer = path.answers[slot];
      if (!answer) return false;
      const row = [...slots];
      const lockRow = [...lock];
      row[slot] = answer;
      lockRow[slot] = "first";
      setPlaced((current) => update(current, active, row));
      setLocks((current) => update(current, active, lockRow));
      return true;
    });
    return () => registerCompass(null);
  });
  const place = (chip: string, slot: number) => {
    if (paused || lock[slot]) return;
    const row = slots.map((s) => (s === chip ? null : s));
    row[slot] = chip;
    setPlaced((p) => update(p, active, row));
    setPicked(null);
    setFeedback((f) => update(f, active, []));
  };
  const clearSlot = (slot: number) => {
    if (paused || lock[slot]) return;
    const row = [...slots];
    row[slot] = null;
    setPlaced((p) => update(p, active, row));
  };
  const check = () => {
    const attempt = (checks[active] ?? 0) + 1;
    const row = [...slots];
    const lockRow = [...lock];
    const hints: string[] = [];
    path.answers.forEach((answer, i) => {
      if (lockRow[i]) return;
      if (row[i] === answer) lockRow[i] = attempt === 1 ? "first" : "retry";
      else {
        row[i] = null;
        const hint = path.slotHints[i];
        if (hint) hints.push(hint);
      }
    });
    classroomAudio.effect(hints.length ? "incorrect" : "correct");
    setChecks((c) => c.map((v, i) => (i === active ? attempt : v)));
    setPlaced((p) => update(p, active, row));
    setLocks((l) => update(l, active, lockRow));
    setFeedback((f) => update(f, active, hints));
  };
  const reveal = () => {
    setPlaced((p) => update(p, active, [...path.answers]));
    setLocks((l) =>
      update(
        l,
        active,
        lock.map((x) => x ?? "revealed"),
      ),
    );
    setFeedback((f) => update(f, active, []));
  };
  const reset = () => {
    setPlaced((p) =>
      update(
        p,
        active,
        slots.map((s, i) => (lock[i] ? s : null)),
      ),
    );
    setFeedback((f) => update(f, active, []));
    setConfirmReset(false);
  };
  const onDrop = (e: DragEvent, slot: number) => {
    e.preventDefault();
    setOver(null);
    const chip = e.dataTransfer.getData("text/plain");
    if (chip) place(chip, slot);
  };

  const tray = (trays[active] ?? []).filter((c) => !slots.includes(c));
  const hints = feedback[active] ?? [];
  const lanternHint = path.slotHints.find((_, index) => !lock[index]);
  const pathDone = done(active);
  const full = slots.every((s) => s !== null);

  const slotEl = (i: number) => {
    const chip = slots[i];
    const state = lock[i] === "revealed" ? "revealed" : lock[i] ? "locked" : chip ? "filled" : "";
    return (
      <li key={i} className="tt-slot-wrap">
        {path.slotLabels && <span className="tt-slot-label">{path.slotLabels[i]}</span>}
        <button
          type="button"
          className={`tt-slot ${state} ${over === i ? "over" : ""}`}
          aria-label={
            chip
              ? `Position ${i + 1}: ${chip}${lock[i] ? " (correct)" : " — select to remove"}`
              : picked
                ? `Place ${picked} in position ${i + 1}`
                : `Position ${i + 1}, empty`
          }
          disabled={Boolean(lock[i]) || paused}
          onClick={() => (picked ? place(picked, i) : chip ? clearSlot(i) : undefined)}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(i);
          }}
          onDragLeave={() => setOver(null)}
          onDrop={(e) => onDrop(e, i)}
        >
          <small>{i + 1}</small>
          {chip ?? "Drop here"}
          {lock[i] && <Check size={16} />}
        </button>
      </li>
    );
  };

  return (
    <div className="tt-area">
      <div className="tt-tabs" role="tablist" aria-label="Timetable paths">
        {paths.map((p, i) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={i === active}
            className={`tt-tab ${i === active ? "active" : ""} ${done(i) ? "done" : ""}`}
            onClick={() => {
              setActive(i);
              setPicked(null);
            }}
          >
            <Route size={16} /> Path {p.id}: {p.title} {done(i) && <Check size={16} />}
          </button>
        ))}
      </div>
      <div className="tt-board">
        <div className="tt-clues">
          <strong>Clues</strong>{speech && <PronounceButton text={path.clues.join(" ")} label="schedule sentences" speech={speech} />}
          <ul>
            {path.clues.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
        <div className="tt-path-col">
          <ol className="tt-path" aria-label={`Path ${path.id} positions`}>
            {path.answers.map((_, i) =>
              path.marker && path.marker.afterSlot === i - 1
                ? [
                    <li
                      key={`m${i}`}
                      className="tt-marker"
                      aria-label={`Fixed: ${path.marker.label}`}
                    >
                      {path.marker.label}
                    </li>,
                    slotEl(i),
                  ]
                : slotEl(i),
            )}
          </ol>
          <div className="tt-tray" role="group" aria-label="Chip tray">
            {tray.length === 0 && !pathDone && (
              <span className="tt-empty">All chips placed — press Check Path.</span>
            )}
            {pathDone && (
              <span className="tt-empty">
                Path {path.id} is open! {path.reminder && <strong>{path.reminder}</strong>}
              </span>
            )}
            {tray.map((chip) => (
              <button
                key={chip}
                type="button"
                draggable={!paused}
                aria-pressed={picked === chip}
                className={`tt-chip ${picked === chip ? "picked" : ""}`}
                onDragStart={(e) => {
                  e.dataTransfer.setData("text/plain", chip);
                  setPicked(chip);
                }}
                onClick={() => setPicked(picked === chip ? null : chip)}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="se-footer">
        <div
          className={`se-feedback ${hints.length ? "feedback-wrong" : pathDone ? "feedback-correct" : ""}`}
          aria-live="polite"
        >
          <p>
            <Lightbulb size={20} />
            {lanternClue && lanternHint
              ? `Hint Lantern: ${lanternHint}`
              : hints.length
                ? `Some chips went back to the tray. ${hints.join(" ")}`
                : pathDone
                ? allDone
                  ? "Both paths are open — finish the stage!"
                  : "This path is open! Switch to the other path."
                : picked
                  ? `Now choose a position for “${picked}”.`
                  : "Drag a chip onto a position, or choose a chip and then a position."}
          </p>
        </div>
        <div className="se-actions">
          {!pathDone && (
            <>
              <Button variant="outline" onClick={() => setConfirmReset(true)}>
                <RotateCcw /> Reset Path
              </Button>
              {(checks[active] ?? 0) > 0 && (
                <Button variant="outline" onClick={reveal}>
                  <Eye /> Show answer
                </Button>
              )}
              <Button variant="adventure" onClick={check} disabled={!full || paused}>
                <Check /> Check Path
              </Button>
            </>
          )}
          {allDone && (
            <Button variant="adventure" onClick={() => onDone(flat.map((l) => l ?? "revealed"))}>
              Finish stage <ArrowRight />
            </Button>
          )}
        </div>
      </div>
      <AcademyModal
        title={`Reset Path ${path.id}?`}
        description="Chips that are not yet checked go back to the tray. Correct chips stay in place."
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        container={container}
      >
        <div className="se-confirm">
          <Button variant="outline" onClick={() => setConfirmReset(false)}>
            Keep path
          </Button>
          <Button variant="adventure" onClick={reset}>
            Reset Path
          </Button>
        </div>
      </AcademyModal>
    </div>
  );
}
