import { z } from 'zod';
import type { Difficulty } from './content';
import type { GameState } from './state';

const timestamp = z.number().int().min(0).max(4102444800000);
export const ratingSchema = z.union([z.literal(1), z.literal(2), z.literal(3)]);
export const ratingsSchema = z.array(ratingSchema).length(5);
const responseSchema = z.object({
  id: z.string().min(1).max(180), studentId: z.string().min(1).max(80),
  difficulty: z.enum(['easy', 'core', 'challenging']), submittedAt: timestamp,
  ratings: ratingsSchema,
});
export const chapterSchema = z.object({
  panel: z.number().int().min(0).max(3).default(0), conclusion: z.boolean().default(false),
  viewedAt: timestamp.nullable().default(null), epilogueUpdatedAt: timestamp.default(0),
  draft: z.array(ratingSchema.nullable()).length(5).default([null, null, null, null, null]),
  draftUpdatedAt: timestamp.default(0), history: z.array(responseSchema).max(1000).default([]),
  resetAt: timestamp.default(0), completedAt: timestamp.nullable().default(null),
  resume: z.enum(['epilogue', 'assessment', 'chapterComplete']).nullable().default(null),
}).superRefine((chapter, ctx) => {
  if (new Set(chapter.history.map(r => r.id)).size !== chapter.history.length)
    ctx.addIssue({ code: 'custom', message: 'Duplicate reflection records.' });
  if (chapter.completedAt !== null && (chapter.viewedAt === null || !chapter.history.some(r => r.submittedAt > chapter.resetAt)))
    ctx.addIssue({ code: 'custom', message: 'Chapter completion needs an epilogue and reflection.' });
});
export type ChapterProgress = z.infer<typeof chapterSchema>;
export type Reflection = z.infer<typeof responseSchema>;
export const freshChapter = (): ChapterProgress => chapterSchema.parse({});
export const canDoGoals = [
  { text: 'I can name school subjects and class supplies.', example: 'English, math, notebook, ruler.' },
  { text: 'I can use have and has to talk about classes and supplies.', example: 'I have art. She has a pen.' },
  { text: 'I can ask and answer questions with Do or Does.', example: 'Does he have math? Yes, he does.' },
  { text: 'I can understand and talk about a class schedule.', example: 'We have science on Tuesday.' },
  { text: 'I can listen, read, speak, and write about my classes.', example: 'I can understand a short class message and write about my timetable.' },
] as const;
export const confidenceLabels = ['I need more practice.', 'I can do this with some help.', 'I can do this confidently.'] as const;
export const epiloguePanels = [
  { title: 'The Academy Restored', easy: 'The timetable is fixed! Every class is in the right place. The Sky Academy islands are bright again.', core: 'The class has restored the timetable. Every subject, classroom, and supply is back in the right place, and the academy is shining again.', challenging: 'After working through every English challenge, the class has restored the academy’s timetable. The islands glow with color as the final schedule settles into place.' },
  { title: 'A Helpful Schedule', easy: 'Amina, Bilal, Chen, and Sofia share the new schedule. On Friday, there is time for classes and a short prayer-and-quiet break.', core: 'The friends present a clear schedule for a new student. It includes different subjects, useful breaks, and a short Friday prayer-and-quiet break before the next class.', challenging: 'Working together, the friends prepare a balanced schedule for their new classmate. They check the subject order, allow time to move calmly between activities, and include the established Friday prayer-and-quiet break.' },
  { title: 'A Warm Welcome', easy: 'A new student arrives. “We can help you!” says Amina. The friends show their class supplies and explain the timetable.', core: 'When the new student arrives, the friends welcome them and explain which supplies are needed for each class. Everyone has a way to help.', challenging: 'The friends welcome their new classmate, answer questions about the timetable, and offer to lend any missing supplies. Their careful English has helped them make someone feel included.' },
  { title: 'The Celebration', easy: 'The academy is ready for a new term. The friends share a halal picnic. “We did it together!” says Bilal.', core: 'With the timetable complete, the friends celebrate with a halal picnic. They are proud of what they learned and even prouder that they worked together.', challenging: 'As the sun sets, the friends share a halal picnic above the clouds. The academy is ready for a new term, and the class has discovered that patience, teamwork, and clear English can solve even a very muddled schedule.' },
] as const;
export function latestReflection(chapter: ChapterProgress): Reflection | undefined {
  return chapter.history.filter(r => r.submittedAt > chapter.resetAt).sort((a,b) => b.submittedAt - a.submittedAt || b.id.localeCompare(a.id))[0];
}
export const reflectionReady = (draft: ChapterProgress['draft']) => ratingsSchema.safeParse(draft).success;
export const chapterFinished = (state: GameState) => state.bossComplete && state.chapter.viewedAt !== null && Boolean(latestReflection(state.chapter));
export const epilogueStatus = (state: GameState) => !state.bossComplete ? 'Locked' : chapterFinished(state) ? 'Completed' : state.chapter.viewedAt !== null ? 'Viewed' : 'Available';
export function viewEpilogue(state: GameState, panel: number, conclusion: boolean, now: number, preview = false): GameState {
  if (preview || !state.bossComplete || panel < 0 || panel > 3 || !Number.isInteger(panel)) return state;
  return { ...state, epilogueSeen: panel === 3 || conclusion || state.epilogueSeen, chapter: { ...state.chapter, panel, conclusion, viewedAt: panel === 3 || conclusion ? state.chapter.viewedAt ?? now : state.chapter.viewedAt, epilogueUpdatedAt: now, resume: 'epilogue' } };
}
export function chooseConfidence(state: GameState, index: number, rating: number, now: number, preview = false): GameState {
  if (preview || !state.bossComplete || state.chapter.viewedAt === null || index < 0 || index >= 5 || !Number.isInteger(index) || !ratingSchema.safeParse(rating).success) return state;
  const draft = [...state.chapter.draft];
  draft[index] = rating as 1 | 2 | 3;
  return { ...state, chapter: { ...state.chapter, draft, draftUpdatedAt: now, resume: 'assessment' } };
}
export function submitReflection(state: GameState, studentId: string, now: number, id: string, preview = false): GameState {
  const parsed = ratingsSchema.safeParse(state.chapter.draft);
  if (preview || !state.bossComplete || state.chapter.viewedAt === null || !parsed.success || state.chapter.history.some(r => r.id === id)) return state;
  const response: Reflection = { id, studentId, difficulty: state.difficulty, submittedAt: Math.max(now, state.chapter.resetAt + 1), ratings: parsed.data };
  return { ...state, chapter: { ...state.chapter, history: [...state.chapter.history, response], completedAt: state.chapter.completedAt ?? now, resume: 'chapterComplete' } };
}
export function resetReflection(state: GameState, now: number): GameState {
  return { ...state, chapter: { ...state.chapter, draft: [null,null,null,null,null], draftUpdatedAt: now, resetAt: now, completedAt: null, resume: null } };
}
export function mergeChapter(a: ChapterProgress, b: ChapterProgress, studentId: string, difficulty: Difficulty): ChapterProgress {
  const resetAt = Math.max(a.resetAt, b.resetAt);
  const records = new Map<string, Reflection>();
  for (const r of [...a.history, ...b.history]) {
    const previous = records.get(r.id);
    if (!previous || r.submittedAt > previous.submittedAt) records.set(r.id, { ...r, studentId, difficulty });
  }
  const history = [...records.values()].sort((x,y) => x.submittedAt-y.submittedAt);
  const newest = a.draftUpdatedAt >= b.draftUpdatedAt ? a : b;
  const story = a.epilogueUpdatedAt >= b.epilogueUpdatedAt ? a : b;
  const dates = [a.viewedAt, b.viewedAt].filter((v): v is number => v !== null);
  const completions = [a.completedAt, b.completedAt].filter((v): v is number => v !== null && v > resetAt);
  return { ...story, viewedAt: dates.length ? Math.min(...dates) : null, draft: newest.draft, draftUpdatedAt: newest.draftUpdatedAt, history, resetAt, completedAt: history.some(r => r.submittedAt > resetAt) && completions.length ? Math.min(...completions) : null, resume: newest.resume };
}
export function continueDestination(state: GameState): { view: 'stage' | 'bossBattle' | 'epilogue' | 'assessment' | 'chapterComplete' | 'map' | 'prologue'; stageId?: number } {
  for (const [id, session] of Object.entries(state.sessions))
    if (session.completed.length > 0 && session.completed.length < 10) return { view: 'stage', stageId: Number(id) };
  if (state.bossSession?.status === 'in-progress') return { view: 'bossBattle' };
  if (state.bossComplete) {
    if (state.chapter.viewedAt === null) return { view: 'epilogue' };
    if (!latestReflection(state.chapter)) return { view: 'assessment' };
    return { view: 'chapterComplete' };
  }
  return { view: state.prologueSeen ? 'map' : 'prologue' };
}
export function writingExcerpt(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  const sentence = clean.match(/^.{1,180}?[.!?](?:\s|$)/)?.[0]?.trim();
  return sentence ?? (clean.length > 180 ? `${clean.slice(0,177)}…` : clean);
}
export const displayDate = (value: number | null) => value === null ? 'Teacher Preview' : new Date(value).toLocaleDateString('en', { year:'numeric', month:'short', day:'numeric' });
