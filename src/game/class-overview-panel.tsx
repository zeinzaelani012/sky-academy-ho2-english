import { useState } from "react";
import { Check, FileText, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AcademyModal } from "./shared";
import type { Difficulty } from "./content";
import { chapterOne } from "./chapter-content/manifest";
import { displayDate } from "./chapter";
import type { AppState } from "./profiles";
import type { ChapterId } from "./chapter-two-progress";
import { classOverview, classWritingSubmissions, type ChapterSnapshot } from "./class-overview";

type Scope = "all" | ChapterId;
const scopes: { id: Scope; label: string }[] = [
  { id: "all", label: "All Chapters" },
  { id: "ch1", label: "Chapter 1" },
  { id: "ch2", label: "Chapter 2" },
];
const chapterName: Record<ChapterId, string> = {
  ch1: "Ch 1 · My Classes",
  ch2: "Ch 2 · Finding Things",
};
const reviewLabel = {
  "not-reviewed": "Not reviewed",
  "needs-revision": "Needs revision",
  reviewed: "Reviewed",
} as const;

function SnapshotCell({ snap }: { snap: ChapterSnapshot }) {
  return (
    <td>
      <strong>{snap.stagesDone}/8 stages</strong>
      <span>{snap.stars}/24 stars</span>
      <span className={snap.bossDefeated ? "overview-done" : ""}>
        {snap.bossDefeated && <Check size={12} />} {snap.boss}
      </span>
      <span>
        <Star size={12} /> Can-Do {snap.canDoStars}/15 ·{" "}
        {snap.canDoSubmitted ? "submitted" : `${snap.canDoRated}/5 rated`}
      </span>
    </td>
  );
}

export function ClassOverviewPanel({
  app,
  difficulty,
  open,
  teacherMode,
  container,
  onClose,
}: {
  app: AppState;
  difficulty: Difficulty;
  open: boolean;
  teacherMode: boolean;
  container: HTMLElement | null;
  onClose: () => void;
}) {
  const [scope, setScope] = useState<Scope>("all");
  const [level, setLevel] = useState<Difficulty>(difficulty);
  const [reading, setReading] = useState<string | null>(null);
  if (!teacherMode) return null;
  const chapters: ChapterId[] = scope === "all" ? ["ch1", "ch2"] : [scope];
  const rows = classOverview(app, level);
  const writing = classWritingSubmissions(app, level).filter((w) => chapters.includes(w.chapter));
  return (
    <AcademyModal
      title="Class Overview · Chapters 1 & 2"
      description="Read-only teacher view of every student. Nothing here changes scores, unlocks, or rewards."
      open={open}
      container={container}
      onClose={onClose}
    >
      <div className="class-overview-panel">
        <div className="overview-filters">
          <div className="audit-filters" role="group" aria-label="Chapter filter">
            {scopes.map((s) => (
              <Button
                key={s.id}
                size="sm"
                variant={scope === s.id ? "teacher" : "outline"}
                aria-pressed={scope === s.id}
                onClick={() => setScope(s.id)}
              >
                {s.label}
              </Button>
            ))}
          </div>
          <div className="audit-filters" role="group" aria-label="Difficulty filter">
            {chapterOne.difficulties.map((d) => (
              <Button
                key={d.id}
                size="sm"
                variant={level === d.id ? "teacher" : "outline"}
                aria-pressed={level === d.id}
                onClick={() => {
                  setLevel(d.id);
                  setReading(null);
                }}
              >
                {d.level}
              </Button>
            ))}
          </div>
        </div>
        <div
          className="overview-scroll"
          tabIndex={0}
          role="region"
          aria-label="Student progress and writing"
        >
          <table className="overview-table">
            <thead>
              <tr>
                <th scope="col">Student</th>
                {chapters.map((c) => (
                  <th scope="col" key={c}>
                    {chapterName[c]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <th scope="row">{row.name}</th>
                  {chapters.map((c) => (
                    <SnapshotCell key={c} snap={row.chapters[c]} />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <h3 className="overview-heading">
            <FileText size={15} /> Stage 8 open writing · {writing.length} submitted
          </h3>
          {writing.length === 0 && (
            <p className="overview-empty">No submitted Stage 8 writing at this difficulty yet.</p>
          )}
          {writing.map((w) => (
            <article key={w.key} className="overview-writing">
              <div>
                <strong>
                  {w.studentName} · {chapterName[w.chapter]}
                </strong>
                <span>
                  {w.taskId} · {displayDate(w.submittedAt)} · {reviewLabel[w.reviewStatus]}
                </span>
              </div>
              <p>{reading === w.key ? w.text : w.excerpt}</p>
              {w.teacherComment && (
                <p className="overview-comment">Teacher comment: {w.teacherComment}</p>
              )}
              {w.text !== w.excerpt && (
                <Button
                  variant="ghost"
                  size="sm"
                  aria-expanded={reading === w.key}
                  onClick={() => setReading(reading === w.key ? null : w.key)}
                >
                  {reading === w.key ? "Show excerpt" : "Read full submission"}
                </Button>
              )}
            </article>
          ))}
          <p className="overview-note">
            To rate or comment, select the student and open their Stage 8 Writing Workshop in
            Teacher Mode.
          </p>
        </div>
      </div>
    </AcademyModal>
  );
}
