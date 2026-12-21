import { escapeScriptText as esc } from "./listening-script";

export interface ChapterTwoCertificate {
  studentName: string;
  level: string;
  date: string;
}

/** Self-contained page: only the four certificate fields are inserted, always escaped. */
export function chapterTwoCertificateDocument({ studentName, level, date }: ChapterTwoCertificate): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer"><title>Chapter 2 Certificate · ${esc(studentName)}</title><style>
  *{box-sizing:border-box}body{margin:0;font:18px/1.5 Georgia,serif;color:#16313b;background:#eef4f1}
  main{max-width:960px;margin:32px auto;background:#fffdf7;border:10px double #c08a2b;padding:48px 56px;text-align:center}
  .eyebrow{font:700 14px/1.2 system-ui,sans-serif;letter-spacing:.18em;color:#1f6f6b;text-transform:uppercase}
  h1{font-size:34px;line-height:1.2;margin:12px 0 24px}h2{font-size:46px;line-height:1.2;margin:8px 0 16px;overflow-wrap:anywhere;color:#0f4c5c}
  .badge{display:inline-block;margin:8px 0 16px;padding:8px 18px;border:2px solid #1f6f6b;border-radius:999px;font:700 16px system-ui,sans-serif;color:#1f6f6b}
  .row{display:flex;justify-content:space-between;align-items:flex-end;gap:32px;margin-top:40px}
  .seal{width:128px;height:128px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;text-align:center;background:radial-gradient(circle,#f3c74f 0 58%,#c08a2b 60% 100%);color:#5a3a06;font:800 13px/1.2 system-ui,sans-serif;letter-spacing:.06em;box-shadow:inset 0 0 0 6px #fff3c4}
  .sign{flex:1;text-align:left}.sign span{display:block;border-top:2px solid #16313b;padding-top:6px;font:14px system-ui,sans-serif}
  .meta{flex:1;text-align:right;font:15px/1.7 system-ui,sans-serif}
  nav{text-align:center;margin:0 0 32px}button{font:600 16px system-ui,sans-serif;padding:10px 22px;margin:0 6px;border:1px solid #1f6f6b;border-radius:6px;background:#1f6f6b;color:#fff;cursor:pointer}
  button.secondary{background:#fff;color:#1f6f6b}
  @media print{body{background:#fff}nav{display:none}main{margin:0 auto;border-width:8px}}
  </style></head><body><main>
  <p class="eyebrow">Certificate of Achievement</p>
  <h1>Sky Academy: Finding Things — Chapter 2</h1>
  <p>This certificate is proudly presented to</p>
  <h2>${esc(studentName)}</h2>
  <p class="badge">Sky Academy Finder — Chapter 2: Finding Things</p>
  <p>for finding every missing item, completing all 8 stages, and helping The Clutter Magpie become the Lost-and-Found Helper.</p>
  <div class="row"><div class="sign"><span>Teacher signature</span></div><div class="seal" aria-label="Sky Academy Finder seal">SKY<br>ACADEMY<br>FINDER</div><div class="meta">Level: <strong>${esc(level)}</strong><br>Date: <strong>${esc(date)}</strong></div></div>
  </main><nav><button onclick="window.print()">Print</button><button class="secondary" onclick="window.close()">Close Tab</button></nav></body></html>`;
}

/** Must run synchronously inside the click handler so the browser allows the new tab. */
export function openChapterTwoCertificate(details: ChapterTwoCertificate): boolean {
  const tab = window.open("", "_blank");
  if (!tab) return false;
  try {
    tab.opener = null;
    tab.document.open();
    tab.document.write(chapterTwoCertificateDocument(details));
    tab.document.close();
    return true;
  } catch {
    tab.close();
    return false;
  }
}
