export type SpeakingRating = "Nailed it" | "Good" | "Try Again";
export function speakingRubricPoints(rating: SpeakingRating): number {
  return rating === "Nailed it" ? 3 : rating === "Good" ? 2 : 0;
}
export function speakingPercent(scores: readonly number[]): number {
  return Math.round((scores.reduce((sum, score) => sum + score, 0) / 30) * 1000) / 10;
}
