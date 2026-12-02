/**
 * Phản xạ (Reflex) — §6.10
 *
 * Cue tiếng Trung → người học tự nói → gợi ý SAU khi thử → nói lại câu khác.
 * Việt là phao ẩn (lifeline_used). KHÔNG chấm điểm khi đang nói.
 */

export type ReflexCue = {
  id: string;
  hanzi: string;
  pinyin: string;
  vietnamese: string;
  /** gợi ý hiện sau khi người học thử (không hiện trước) */
  hint: string;
};

export type ReflexState = {
  cueIndex: number;
  attempted: boolean;
  lifelineUsed: boolean;
  completed: boolean;
};

export function initReflex(cueCount: number): ReflexState {
  return { cueIndex: 0, attempted: cueCount === 0, lifelineUsed: false, completed: cueCount === 0 };
}

export function markAttempted(state: ReflexState): ReflexState {
  return { ...state, attempted: true };
}

export function applyLifeline(state: ReflexState): ReflexState {
  return { ...state, lifelineUsed: true };
}

export function nextCue(state: ReflexState, cueCount: number): ReflexState {
  const next = state.cueIndex + 1;
  if (next >= cueCount) return { ...state, completed: true };
  return { cueIndex: next, attempted: false, lifelineUsed: false, completed: false };
}

/** Gợi ý chỉ hiện sau khi đã thử */
export function visibleHint(state: ReflexState, cue: ReflexCue | undefined): string | null {
  if (!cue || !state.attempted) return null;
  return cue.hint;
}