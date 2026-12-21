/** Only supplied lesson text is inserted; active profiles and scores never enter this document. */
export function escapeScriptText(text: string): string {
  return text.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c,
  );
}
export interface ScriptMeta {
  heading: string;
  /** Stage/task id line, e.g. "ch2-a1-s5-task01 · ch2-a1-s5-script01". */
  label?: string;
}
const chapterOneMeta: ScriptMeta = { heading: "Sky Academy: My Classes — Chapter 1" };
export function listeningScriptDocument(
  stageTitle: string,
  taskNumber: number,
  script: string,
  difficulty = "Selected classroom difficulty",
  meta: ScriptMeta = chapterOneMeta,
): string {
  const esc = escapeScriptText;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer"><title>Listening Script · Task ${taskNumber}</title><style>
  :root{--paper:white;--ink:#172d38;--line:#ccd8db}*{box-sizing:border-box}body{font:22px/1.6 system-ui,sans-serif;color:var(--ink);background:var(--paper);max-width:900px;margin:40px auto;padding:24px}h1{font-size:28px}h2{font-size:24px}blockquote{margin:32px 0;padding:24px;border:2px solid var(--line);font-size:32px;white-space:pre-wrap}button{font:inherit;padding:10px 20px;margin-right:12px;border:1px solid var(--line);background:var(--paper);color:var(--ink);border-radius:6px}@media print{nav{display:none}body{margin:0}}</style></head><body>
  <h1>${esc(meta.heading)}</h1><h2>${esc(stageTitle)} · Task ${taskNumber}</h2>
  ${meta.label ? `<p>Task ID: ${esc(meta.label)}</p>` : ""}
  <p>Difficulty: ${esc(difficulty)}</p>
  <p>Teacher: Read this announcement aloud clearly. Repeat it whenever the class needs another listen.</p>
  <blockquote>${esc(script)}</blockquote><nav><button onclick="window.print()">Print Script</button><button onclick="window.close()">Close Tab</button></nav></body></html>`;
}
/** Must be called synchronously from the teacher's click, not an effect or promise. */
export function openListeningScript(
  stageTitle: string,
  taskNumber: number,
  script: string,
  difficulty = "Selected classroom difficulty",
  meta: ScriptMeta = chapterOneMeta,
): boolean {
  const tab = window.open("", "_blank");
  if (!tab) return false;
  try {
    tab.opener = null;
    tab.document.open();
    tab.document.write(listeningScriptDocument(stageTitle, taskNumber, script, difficulty, meta));
    tab.document.close();
    return true;
  } catch {
    tab.close();
    return false;
  }
}
