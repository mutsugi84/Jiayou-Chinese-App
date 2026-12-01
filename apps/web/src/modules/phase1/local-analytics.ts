type Metric = "lesson" | "review" | "report";
const preference = "jiayou-analytics-opt-in";
const daily = "jiayou-analytics-daily";

export function analyticsEnabled() {
  try { return localStorage.getItem(preference) === "1"; }
  catch { return false; }
}

export function setAnalyticsEnabled(value: boolean) {
  localStorage.setItem(preference, value ? "1" : "0");
  if (!value) localStorage.removeItem(daily);
}

export function recordStudyMetric(metric: Metric) {
  if (!analyticsEnabled()) return;
  try {
    const date = new Date().toISOString().slice(0, 10);
    const records: Record<string, Partial<Record<Metric, number>>> = JSON.parse(localStorage.getItem(daily) ?? "{}");
    const today = records[date] ?? {};
    records[date] = { ...today, [metric]: (today[metric] ?? 0) + 1 };
    const recent = Object.keys(records).sort().slice(-31).map((key) => [key, records[key]]);
    localStorage.setItem(daily, JSON.stringify(Object.fromEntries(recent)));
  } catch {
    // Local metrics are optional and never interrupt learning.
  }
}
