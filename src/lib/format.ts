export function formatScore(score: number | null | undefined): string {
  if (score == null || Number.isNaN(score)) return "—";
  return score.toFixed(3);
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  return value;
}

export function joinPhases(phases: string[] | null | undefined): string {
  if (!phases?.length) return "n/a";
  return phases.join(", ");
}
