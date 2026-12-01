type WindowEntry = { expires: number; count: number };
const windows = new Map<string, WindowEntry>();

export function takeRateLimit(key: string, maximum: number, duration: number, now = Date.now()) {
  const active = windows.get(key);
  if (active && active.expires > now) {
    if (active.count >= maximum) return false;
    active.count++;
    return true;
  }
  if (windows.size >= 2048) {
    for (const [id, entry] of windows) if (entry.expires <= now) windows.delete(id);
    if (windows.size >= 2048) return false;
  }
  windows.set(key, { expires: now + duration, count: 1 });
  return true;
}
