export type ResourceStatus = "ok" | "redirect" | "stale" | "broken" | "needs_verification";

export function isAllowedEmbedHost(value: string): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    const host = url.hostname.toLowerCase();
    if (host === "www.youtube.com" || host === "youtube.com") return url.pathname.startsWith("/embed/");
    return host === "youtu.be" && /^\/[^/]+/.test(url.pathname);
  } catch {
    return false;
  }
}

export function summarizeResourceStatus(statuses: readonly ResourceStatus[]): ResourceStatus {
  if (statuses.length === 0) return "needs_verification";
  if (statuses.includes("needs_verification") || statuses.includes("stale") || statuses.includes("broken")) return "needs_verification";
  if (statuses.includes("redirect")) return "redirect";
  return statuses.every((status) => status === "ok") ? "ok" : "needs_verification";
}
