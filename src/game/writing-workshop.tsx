import { useEffect, useRef, useState } from "react";
import { Check, Eye, FileCheck2, Lightbulb, PenLine, RotateCcw, Save, Trash2, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { StageTask } from "./stages";
import { analyzeWriting, isCorrectWritingAnswer } from "./writing";
import type { TaskOutcome, WritingDraft, WritingReviewStatus, WritingRubric } from "./state";

type Status = "idle" | "wrong" | "correct" | "revealed";
const blankRubric: WritingRubric = {
  taskCompletion: 0,
  grammarUse: 0,
  organization: 0,
  capitalizationPunctuation: 0,
};
const rubricLabels: { key: keyof WritingRubric; label: string }[] = [
  { key: "taskCompletion", label: "Task completion" },
  { key: "grammarUse", label: "Grammar use" },
  { key: "organization", label: "Organization" },
  { key: "capitalizationPunctuation", label: "Capitalization / punctuation" },
];
function timeLabel(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

const classBookQuill = {
  starters: "First, I have … · My favourite class is … · At the end of the day …",
  bankLabel: "Subject word bank",
  bank: "English · math · science · art · music · computers",
};

export function WritingWorkshop({
  task,
  number,
  draft,
  teacherMode,
  clue = false,
  goldenSupport = false,
  quill = classBookQuill,
  onReadInstructions,
  instructionsAvailable = true,
  shieldArmed = false,
  onShieldUsed = () => {},
  onStatusChange = () => {},
  registerPowerHandlers = () => {},
  onSaveDraft,
  onResult,
  onNext,
}: {
  task: StageTask;
  number: number;
  draft?: WritingDraft | undefined;
  teacherMode: boolean;
  clue?: boolean;
  goldenSupport?: boolean;
  quill?: { starters: string; bankLabel: string; bank: string };
  onReadInstructions?: () => void;
  instructionsAvailable?: boolean;
  shieldArmed?: boolean;
  onShieldUsed?: () => void;
  onStatusChange?: (status: Status) => void;
  registerPowerHandlers?: (compass: (() => boolean) | null, feather: (() => void) | null) => void;
  onSaveDraft: (draft: WritingDraft) => void;
  onResult: (outcome: TaskOutcome) => void;
  onNext: () => void;
}) {
  const spec = task.writing;
  const open = spec?.open === true;
  const [status, setStatus] = useState<Status>(draft?.submittedAt ? "correct" : "idle");
  const [tries, setTries] = useState(0);
  const [answer, setAnswer] = useState("");
  const [text, setText] = useState(draft?.text ?? "");
  const [savedAt, setSavedAt] = useState(draft?.savedAt ?? 0);
  const [submittedAt, setSubmittedAt] = useState(draft?.submittedAt ?? null);
  const [reviewStatus, setReviewStatus] = useState<WritingReviewStatus>(
    draft?.reviewStatus ?? "not-reviewed",
  );
  const [comment, setComment] = useState(draft?.teacherComment ?? "");
  const [rubric, setRubric] = useState<WritingRubric>(draft?.rubric ?? blankRubric);
  const [shieldUsed, setShieldUsed] = useState(false);
  const [featherCredit, setFeatherCredit] = useState(false);
  const textRef = useRef(text);
  const draftRef = useRef(draft);
  const dirtyRef = useRef(false);
  textRef.current = text;
  draftRef.current = draft;

  const analysis = analyzeWriting(text, spec ?? { wordBank: [] });
  const answered = status === "correct" || status === "revealed";

  const currentDraft = (): WritingDraft => {
    const prior = draftRef.current;
    return {
      text: textRef.current,
      savedAt: Date.now(),
      submittedText: prior?.submittedText ?? "",
      submittedAt: prior?.submittedAt ?? null,
      reviewStatus: prior?.reviewStatus ?? "not-reviewed",
      teacherComment: prior?.teacherComment ?? "",
      rubric: prior?.rubric ?? blankRubric,
    };
  };
  const saveRef = useRef<() => void>(() => {});
  saveRef.current = () => {
    if (!open || !dirtyRef.current) return;
    const next = currentDraft();
    dirtyRef.current = false;
    setSavedAt(next.savedAt);
    draftRef.current = next;
    onSaveDraft(next);
  };
  useEffect(() => {
    if (!open || !dirtyRef.current) return;
    const timer = window.setTimeout(() => saveRef.current(), 600);
    return () => window.clearTimeout(timer);
  }, [text, open]);
  useEffect(() => () => saveRef.current(), []);
  useEffect(() => onStatusChange(status), [status, onStatusChange]);
  useEffect(() => {
    registerPowerHandlers(null, open ? null : () => {
      setAnswer("");
      setStatus("idle");
      setFeatherCredit(true);
    });
    return () => registerPowerHandlers(null, null);
  });
  if (!spec) return null;

  const changeText = (value: string) => {
    setText(value);
    textRef.current = value;
    dirtyRef.current = true;
  };
  const check = () => {
    if (open || status !== "idle" || !answer.trim()) return;
    if (isCorrectWritingAnswer(task.answer, task.accepted ?? [], answer)) {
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
    setAnswer(task.answer);
    setStatus("revealed");
    onResult("revealed");
  };
  const submit = () => {
    if (!open || submittedAt || draftRef.current?.submittedAt || !analysis.genuine) return;
    saveRef.current();
    const now = Date.now();
    const next: WritingDraft = {
      ...currentDraft(),
      text,
      savedAt: now,
      submittedText: text,
      submittedAt: now,
      reviewStatus: "not-reviewed",
      teacherComment: "",
      rubric: blankRubric,
    };
    dirtyRef.current = false;
    draftRef.current = next;
    setSavedAt(now);
    setSubmittedAt(now);
    setReviewStatus("not-reviewed");
    setComment("");
    setRubric(blankRubric);
    setStatus("correct");
    onSaveDraft(next);
    onResult("first");
  };
  const saveReview = () => {
    const next: WritingDraft = {
      ...currentDraft(),
      savedAt: draftRef.current?.savedAt ?? savedAt,
      reviewStatus,
      teacherComment: comment.trim(),
      rubric,
    };
    dirtyRef.current = false;
    draftRef.current = next;
    onSaveDraft(next);
  };
  const clearReview = () => {
    const next: WritingDraft = {
      ...currentDraft(),
      savedAt: draftRef.current?.savedAt ?? savedAt,
      reviewStatus: "not-reviewed",
      teacherComment: "",
      rubric: blankRubric,
    };
    setReviewStatus("not-reviewed");
    setComment("");
    setRubric(blankRubric);
    dirtyRef.current = false;
    draftRef.current = next;
    onSaveDraft(next);
  };

  return (
    <div className="ww-workspace">
      <aside className="ww-support">
        <span className="se-prompt">Class Book Studio · Activity {number}</span>
        <h1>{task.prompt}</h1>
        {onReadInstructions && (
          <Button
            variant="outline"
            size="sm"
            className="ww-read-instructions"
            onClick={onReadInstructions}
            disabled={!instructionsAvailable}
          >
            <Volume2 /> Read Instructions
          </Button>
        )}
        <div className="ww-support-scroll">
          <section>
            <h2>Word bank</h2>
            <div className="ww-word-bank">
              {spec.wordBank.map((word) => (
                <span key={word}>{word}</span>
              ))}
            </div>
          </section>
          {spec.support && (
            <section>
              <h2>Writing support</h2>
              {spec.support.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </section>
          )}
          {open && goldenSupport && (
            <section className="ww-golden-support" aria-label="Golden Quill writing support">
              <h2><PenLine size={17} /> Golden Quill · Polishing support</h2>
              <strong>Sentence starters</strong><p>{quill.starters}</p>
              <strong>Linking words</strong><p>and · but · because · next · then · finally</p>
              <strong>{quill.bankLabel}</strong><p>{quill.bank}</p>
              <strong>Check before submitting</strong><p>Begin each sentence with a capital letter. End statements with a full stop and questions with a question mark. Keep your own ideas.</p>
            </section>
          )}
          {spec.frames && (
            <section>
              <h2>Suggested frames</h2>
              {spec.frames.map((frame) => (
                <p key={frame} className="ww-frame">
                  {frame}
                </p>
              ))}
            </section>
          )}
          {open && clue && (
            <section className="ww-lantern-hint" role="status"><h2><Lightbulb size={17} /> Hint Lantern</h2><p>{task.hint}</p><small>Match this hint to the relevant checklist item below.</small></section>
          )}
          {open && (
            <p className="ww-original-note">
              Your ideas can be real or fictional. This checklist gives suggestions; it is not an AI
              grammar grade.
            </p>
          )}
        </div>
      </aside>

      <section className="ww-editor" aria-label={open ? "Writing editor" : "Structured answer"}>
        {!open ? (
          <>
            <label htmlFor="ww-structured-answer">Your answer</label>
            <textarea
              id="ww-structured-answer"
              className={`ww-structured-input ${status === "wrong" ? "wrong" : answered ? "right" : ""}`}
              value={answer}
              disabled={status !== "idle"}
              onChange={(event) => setAnswer(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) check();
              }}
              placeholder="Write the complete answer here"
              autoComplete="off"
            />
            <p className="ww-input-note">
              Extra spaces and terminal punctuation are accepted. Contractions and their listed full
              forms are both welcome.
            </p>
          </>
        ) : (
          <>
            <div className="ww-editor-heading">
              <label htmlFor="ww-writing-editor">Your class-book page</label>
              <span>
                {analysis.words} words · about {analysis.sentences} sentences
              </span>
            </div>
            <textarea
              id="ww-writing-editor"
              className="ww-textarea"
              value={text}
              onChange={(event) => changeText(event.target.value)}
              placeholder="Write your original response here…"
              spellCheck
            />
            <div className="ww-draft-row" aria-live="polite">
              <span>
                {savedAt
                  ? `Draft saved at ${timeLabel(savedAt)}`
                  : "Draft saves after typing stops"}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={saveRef.current}
                disabled={!dirtyRef.current}
              >
                <Save /> Save Draft
              </Button>
            </div>
            <div className="ww-checklist" aria-label="Advisory writing checklist">
              <strong>Friendly checklist · guidance only</strong>
              {analysis.checks.map((item) => (
                <div key={item.id} className={item.met ? "met" : ""}>
                  <span aria-hidden="true">{item.met ? "✓" : "○"}</span>
                  <p>
                    {item.label}
                    {!item.met && <small>{item.hint}</small>}
                  </p>
                </div>
              ))}
            </div>
            {submittedAt && (
              <div className="ww-submitted" role="status">
                <FileCheck2 />
                <div>
                  <strong>Submitted for teacher review</strong>
                  <span>{timeLabel(submittedAt)} · Your original submission is saved.</span>
                </div>
              </div>
            )}
            {(submittedAt || teacherMode) && task.model && (
              <details className="ww-model" open={Boolean(submittedAt)}>
                <summary>Model response · one example, not a required answer</summary>
                <p>{task.model}</p>
              </details>
            )}
          </>
        )}

        {open && teacherMode && (
          <section className="ww-review" aria-label="Teacher writing review">
            <div className="ww-review-heading">
              <strong>Teacher review</strong>
              <span>
                {submittedAt
                  ? `Original submission: ${timeLabel(submittedAt)}`
                  : "Available after submission"}
              </span>
            </div>
            <div className="ww-review-status" role="group" aria-label="Review status">
              <Button
                size="sm"
                variant={reviewStatus === "needs-revision" ? "teacher" : "outline"}
                disabled={!submittedAt}
                aria-pressed={reviewStatus === "needs-revision"}
                onClick={() => setReviewStatus("needs-revision")}
              >
                Needs revision
              </Button>
              <Button
                size="sm"
                variant={reviewStatus === "reviewed" ? "adventure" : "outline"}
                disabled={!submittedAt}
                aria-pressed={reviewStatus === "reviewed"}
                onClick={() => setReviewStatus("reviewed")}
              >
                Reviewed
              </Button>
            </div>
            <div className="ww-rubric">
              {rubricLabels.map(({ key, label }) => (
                <label key={key}>
                  {label}
                  <select
                    aria-label={label}
                    value={rubric[key]}
                    disabled={!submittedAt}
                    onChange={(event) =>
                      setRubric((current) => ({ ...current, [key]: Number(event.target.value) }))
                    }
                  >
                    <option value={0}>0 · Not reviewed</option>
                    <option value={1}>1 · Developing</option>
                    <option value={2}>2 · Secure</option>
                    <option value={3}>3 · Strong</option>
                  </select>
                </label>
              ))}
            </div>
            <label className="ww-comment">
              Optional teacher comment
              <textarea
                value={comment}
                disabled={!submittedAt}
                onChange={(event) => setComment(event.target.value)}
                placeholder="A short, helpful note for the learner"
              />
            </label>
            <div className="ww-review-actions">
              <Button variant="adventure" size="sm" disabled={!submittedAt} onClick={saveReview}>
                <Save /> Save Review
              </Button>
              <Button variant="outline" size="sm" disabled={!submittedAt} onClick={clearReview}>
                <Trash2 /> Clear Review
              </Button>
              <span>
                {draft?.reviewStatus === "reviewed"
                  ? "Saved: Reviewed"
                  : draft?.reviewStatus === "needs-revision"
                    ? "Saved: Needs revision"
                    : "No saved review yet"}
              </span>
            </div>
          </section>
        )}
      </section>

      <div className="ww-footer">
        <div
          className={`se-feedback ${status === "wrong" ? "feedback-wrong" : answered ? "feedback-correct" : ""}`}
          aria-live="polite"
        >
          {open ? (
            <p>
              <Lightbulb size={20} />{" "}
              {submittedAt
                ? task.explain
                : analysis.genuine
                  ? "Ready when you are. Submission completes this activity; teacher review stays separate."
                  : "Write a genuine response of at least a few words. Short or unusual ideas are not marked wrong."}
            </p>
          ) : status === "idle" ? (
            <p>
              <Lightbulb size={20} /> {task.hint}
            </p>
          ) : status === "wrong" ? (
            <p>
              <Lightbulb size={20} /> Check the subject and helper verb. {task.hint}
            </p>
          ) : (
            <p>
              {status === "correct" ? <Check size={22} /> : <Eye size={22} />}{" "}
              {status === "correct" && (tries === 0 || shieldUsed || featherCredit)
                ? "Correct with first-attempt credit! "
                : status === "correct"
                  ? "Correct on the retry — half a point. "
                  : "Structured answer shown. "}
              {task.explain}
            </p>
          )}
        </div>
        <div className="se-actions">
          {!open && status === "idle" && (
            <Button variant="adventure" disabled={!answer.trim()} onClick={check}>
              <Check /> Check Answer
            </Button>
          )}
          {!open && status === "wrong" && (
            <>
              <Button variant="outline" onClick={reveal}>
                <Eye /> Show answer
              </Button>
              <Button variant="adventure" onClick={() => setStatus("idle")}>
                <RotateCcw /> Try again
              </Button>
            </>
          )}
          {open && !submittedAt && (
            <Button variant="adventure" disabled={!analysis.genuine} onClick={submit}>
              <FileCheck2 /> Submit Writing
            </Button>
          )}
          {answered && (
            <Button variant="adventure" onClick={onNext}>
              {number < 10 ? "Continue" : "Finish stage"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
