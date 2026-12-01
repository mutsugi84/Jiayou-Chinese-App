export type SeededRng = {
  nextUint32: () => number;
  next: () => number;
};

export type SeededRngResult =
  | { ok: true; value: SeededRng }
  | { ok: false; error: "invalid_seed" };

const UINT32_RANGE = 0x1_0000_0000;
const MAX_SEED = UINT32_RANGE - 1;

// Mulberry32 provides reproducible values but is not for security-sensitive use.
export function createSeededRng(seed: number): SeededRngResult {
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > MAX_SEED) {
    return { ok: false, error: "invalid_seed" };
  }

  let state = seed >>> 0;
  const nextUint32 = () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return (value ^ (value >>> 14)) >>> 0;
  };

  return {
    ok: true,
    value: {
      nextUint32,
      next: () => nextUint32() / UINT32_RANGE,
    },
  };
}
