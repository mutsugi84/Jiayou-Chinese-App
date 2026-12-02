export function quotaWarning(limit: number, consumed: number): "unknown" | "70-percent" | "critical" | null {
  if (!Number.isFinite(limit) || !Number.isFinite(consumed) || limit <= 0 || consumed < 0) return "unknown";
  const percent = (consumed / limit) * 100;
  if (percent >= 90) return "critical";
  if (percent >= 70) return "70-percent";
  return null;
}

export function assignCohort(identity: string): "A" | "B" {
  const stable = [...identity].reduce((sum, char) => ((sum * 31) + char.charCodeAt(0)) >>> 0, 0);
  return stable % 2 === 0 ? "A" : "B";
}

export const exportDeletionSteps = ["export", "confirm-delete"] as const;
