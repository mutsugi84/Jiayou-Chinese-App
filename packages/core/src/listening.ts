export type ListeningCue = {
  id: string;
  startMs: number;
  endMs: number;
  text: string;
};

const simplifiedPairs: Readonly<Record<string, string>> = {
  这: "這",
  是: "是",
  一: "一",
  本: "本",
  书: "書",
  你: "你",
  好: "好",
  吗: "嗎",
};

export function normalizeDictation(value: string): string {
  return value.normalize("NFC")
    .replace(/[.,!?;:。，！？；：、"'“”‘’…~\-\s]/gu, "")
    .replace(/[^\p{Script=Han}\p{Letter}\p{Number}]/gu, "")
    .split("")
    .map((char) => simplifiedPairs[char] ?? char)
    .join("");
}

export function scoreDictation(answer: string, alternatives: readonly string[]): "matched" | "missed" {
  const normalized = normalizeDictation(answer);
  if (!normalized) return "missed";
  return alternatives.some((item) => normalizeDictation(item) === normalized) ? "matched" : "missed";
}

export function selectListeningCue(cues: readonly ListeningCue[], elapsedMs: number): ListeningCue | null {
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0) return null;
  return cues.find((cue) => elapsedMs >= cue.startMs && elapsedMs < cue.endMs) ?? null;
}
