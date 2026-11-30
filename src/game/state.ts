import type { Difficulty } from './content';
export const STORAGE_KEY = 'sky-academy-chapter-1';
export interface GameState { difficulty: Difficulty; music: boolean; volume: number; scores: Record<number, number>; powerUps: number; prologueSeen: boolean; bossComplete: boolean; assessment: Record<number, string>; }
export const initialState: GameState = { difficulty: 'core', music: false, volume: 35, scores: {}, powerUps: 3, prologueSeen: false, bossComplete: false, assessment: {} };
export function totalStars(state: GameState): number { return Object.values(state.scores).reduce((sum, n) => sum + n, 0); }
export function isUnlocked(id: number, state: GameState): boolean { return id === 1 || Boolean(state.scores[id - 1]); }
export function bossUnlocked(state: GameState): boolean { return Array.from({ length: 8 }, (_, i) => i + 1).every(id => Boolean(state.scores[id])); }
export function completeStage(state: GameState, id: number, mistakes: number): GameState {
  const earned = Math.max(1, 3 - mistakes);
  return { ...state, scores: { ...state.scores, [id]: Math.max(state.scores[id] ?? 0, earned) }, powerUps: state.powerUps + (state.scores[id] ? 0 : 1) };
}
export function readSavedState(raw: string | null): GameState {
  if (!raw) return { ...initialState };
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object') return { ...initialState };
    const obj = value as Record<string, unknown>;
    const scores: Record<number, number> = {};
    if (obj['scores'] && typeof obj['scores'] === 'object') for (const [key, score] of Object.entries(obj['scores'])) {
      const id = Number(key);
      if (id >= 1 && id <= 8 && Number.isInteger(id) && typeof score === 'number' && score >= 1 && score <= 3 && Number.isInteger(score)) scores[id] = score;
    }
    const assessment: Record<number, string> = {};
    if (obj['assessment'] && typeof obj['assessment'] === 'object') for (const [key, choice] of Object.entries(obj['assessment'])) {
      if (Number(key) >= 0 && Number(key) < 4 && ['Not yet', 'With help', 'Confident'].includes(String(choice))) assessment[Number(key)] = String(choice);
    }
    return { difficulty: ['easy', 'core', 'challenging'].includes(String(obj['difficulty'])) ? obj['difficulty'] as Difficulty : 'core', music: obj['music'] === true, volume: typeof obj['volume'] === 'number' ? Math.max(0, Math.min(100, obj['volume'])) : 35, scores, powerUps: typeof obj['powerUps'] === 'number' && Number.isFinite(obj['powerUps']) ? Math.max(0, Math.floor(obj['powerUps'])) : 3, prologueSeen: obj['prologueSeen'] === true, bossComplete: obj['bossComplete'] === true && Object.keys(scores).length === 8, assessment };
  } catch { return { ...initialState }; }
}