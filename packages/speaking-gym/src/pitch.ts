/**
 * Pitch Extraction & Comparison (T1 Nghe–nhại / Shadowing, §6.10)
 *
 * Thuật toán THUẦN (deterministic), chạy ở client, KHÔNG gọi AI.
 * So đường cao độ (pitch) + độ dài giữa bản mẫu và bản ghi.
 * Nhãn: "Đo được: gần/xa mẫu" — KHÔNG gọi là điểm phát âm.
 */

export type PitchConfig = {
  sampleRate: number;
  frameSize: number;
  hopSize: number;
  minPitch: number;
  maxPitch: number;
  silenceThreshold: number;
};

export const DEFAULT_PITCH_CONFIG: PitchConfig = {
  sampleRate: 16000,
  frameSize: 1024,
  hopSize: 256,
  minPitch: 50,
  maxPitch: 500,
  silenceThreshold: 0.01,
};

export type PitchFrame = {
  time: number;
  pitch: number; // Hz, 0 = vô thanh/im lặng
  confidence: number; // 0-1
};

export type PitchContour = {
  frames: PitchFrame[];
  duration: number;
  sampleRate: number;
};

export type PitchComparison = {
  distance: number; // 0 = giống hệt, cao hơn = khác hơn
  label: "Đo được" | "Chưa đo được";
  reference: PitchContour;
  user: PitchContour;
  aligned: Array<{ time: number; refPitch: number; userPitch: number; local: number }>;
};

function applyHannWindow(frame: Float32Array): Float32Array {
  const out = new Float32Array(frame.length);
  for (let i = 0; i < frame.length; i++) {
    out[i] = frame[i] * 0.5 * (1 - Math.cos((2 * Math.PI * i) / (frame.length - 1)));
  }
  return out;
}

function autocorrelation(frame: Float32Array): Float32Array {
  const n = frame.length;
  const out = new Float32Array(n);
  for (let lag = 0; lag < n; lag++) {
    let sum = 0;
    for (let i = 0; i < n - lag; i++) sum += frame[i] * frame[i + lag];
    out[lag] = sum;
  }
  return out;
}

function findPitch(
  frame: Float32Array,
  sampleRate: number,
  minPitch: number,
  maxPitch: number,
): { pitch: number; confidence: number } {
  const n = frame.length;
  const minLag = Math.floor(sampleRate / maxPitch);
  const maxLag = Math.min(Math.floor(sampleRate / minPitch), n - 1);
  if (minLag >= maxLag) return { pitch: 0, confidence: 0 };

  const acf = autocorrelation(frame);
  let bestLag = -1;
  let bestValue = -1;
  for (let lag = minLag; lag <= maxLag; lag++) {
    if (acf[lag] > bestValue) {
      bestValue = acf[lag];
      bestLag = lag;
    }
  }
  if (bestLag === -1 || bestValue <= 0) return { pitch: 0, confidence: 0 };

  let refined = bestLag;
  if (bestLag > 0 && bestLag < n - 1) {
    const y1 = acf[bestLag - 1];
    const y2 = acf[bestLag];
    const y3 = acf[bestLag + 1];
    const denom = 2 * (2 * y2 - y1 - y3);
    if (Math.abs(denom) > 1e-10) refined = bestLag + (y1 - y3) / denom;
  }
  const pitch = sampleRate / refined;
  const confidence = Math.min(1, bestValue / (acf[0] + 1e-10));
  if (pitch < minPitch || pitch > maxPitch) return { pitch: 0, confidence: 0 };
  return { pitch, confidence };
}

function computeRMS(frame: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < frame.length; i++) sum += frame[i] * frame[i];
  return Math.sqrt(sum / frame.length);
}

export function extractPitchContour(
  audio: Float32Array,
  config: Partial<PitchConfig> = {},
): PitchContour {
  const cfg = { ...DEFAULT_PITCH_CONFIG, ...config };
  const frames: PitchFrame[] = [];
  const numFrames = Math.floor((audio.length - cfg.frameSize) / cfg.hopSize) + 1;

  for (let i = 0; i < numFrames; i++) {
    const start = i * cfg.hopSize;
    const frame = audio.slice(start, start + cfg.frameSize);
    const time = start / cfg.sampleRate;
    if (computeRMS(frame) < cfg.silenceThreshold) {
      frames.push({ time, pitch: 0, confidence: 0 });
      continue;
    }
    const { pitch, confidence } = findPitch(
      applyHannWindow(frame),
      cfg.sampleRate,
      cfg.minPitch,
      cfg.maxPitch,
    );
    frames.push({ time, pitch, confidence });
  }
  return { frames, duration: audio.length / cfg.sampleRate, sampleRate: cfg.sampleRate };
}

function resample(contour: PitchContour, targetTimes: number[]): number[] {
  const { frames } = contour;
  if (frames.length === 0) return targetTimes.map(() => 0);
  const out: number[] = [];
  let idx = 0;
  for (const t of targetTimes) {
    while (idx < frames.length - 1 && frames[idx + 1].time < t) idx++;
    const f = frames[idx];
    const nf = frames[idx + 1];
    if (!nf || f.time === nf.time) {
      out.push(f.pitch);
      continue;
    }
    const r = (t - f.time) / (nf.time - f.time);
    out.push(f.pitch + r * (nf.pitch - f.pitch));
  }
  return out;
}

function dtw(ref: number[], user: number[]): { distance: number; path: Array<{ r: number; u: number; c: number }> } {
  const n = ref.length;
  const m = user.length;
  if (n === 0 || m === 0) return { distance: 12, path: [] };

  const cost: number[][] = Array.from({ length: n }, () => Array(m).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      if (ref[i] === 0 && user[j] === 0) cost[i][j] = 0;
      else if (ref[i] === 0 || user[j] === 0) cost[i][j] = 12;
      else cost[i][j] = Math.abs(12 * Math.log2(user[j] / ref[i]));
    }
  }

  const w = Math.max(n, m) * 0.1;
  const d: number[][] = Array.from({ length: n }, () => Array(m).fill(Infinity));
  const bt: Array<Array<{ r: number; u: number }>> = Array.from({ length: n }, () =>
    Array.from({ length: m }, () => ({ r: -1, u: -1 })),
  );
  d[0][0] = cost[0][0];
  for (let i = 1; i < n; i++) {
    d[i][0] = d[i - 1][0] + cost[i][0];
    bt[i][0] = { r: i - 1, u: 0 };
  }
  for (let j = 1; j < m; j++) {
    d[0][j] = d[0][j - 1] + cost[0][j];
    bt[0][j] = { r: 0, u: j - 1 };
  }
  for (let i = 1; i < n; i++) {
    const startJ = Math.max(1, Math.floor(i - w));
    const endJ = Math.min(m - 1, Math.ceil(i + w));
    for (let j = startJ; j <= endJ; j++) {
      const minPrev = Math.min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1]);
      d[i][j] = cost[i][j] + minPrev;
      if (minPrev === d[i - 1][j - 1]) bt[i][j] = { r: i - 1, u: j - 1 };
      else if (minPrev === d[i - 1][j]) bt[i][j] = { r: i - 1, u: j };
      else bt[i][j] = { r: i, u: j - 1 };
    }
  }

  const path: Array<{ r: number; u: number; c: number }> = [];
  let i = n - 1;
  let j = m - 1;
  while (i >= 0 && j >= 0) {
    path.unshift({ r: i, u: j, c: cost[i][j] });
    const p = bt[i][j];
    if (p.r === -1) break;
    i = p.r;
    j = p.u;
  }
  return { distance: d[n - 1][m - 1] / path.length, path };
}

export function comparePitch(
  referenceAudio: Float32Array,
  userAudio: Float32Array,
  config: Partial<PitchConfig> = {},
): PitchComparison {
  const cfg = { ...DEFAULT_PITCH_CONFIG, ...config };
  const reference = extractPitchContour(referenceAudio, cfg);
  const user = extractPitchContour(userAudio, cfg);
  const minDuration = Math.min(reference.duration, user.duration);
  const numPoints = Math.min(reference.frames.length, user.frames.length, 200);
  const targetTimes = Array.from({ length: numPoints }, (_, i) =>
    numPoints > 1 ? (i / (numPoints - 1)) * minDuration : 0,
  );
  const refPitches = resample(reference, targetTimes);
  const userPitches = resample(user, targetTimes);
  const { distance, path } = dtw(refPitches, userPitches);
  const aligned = path.map((p) => ({
    time: targetTimes[p.r] ?? 0,
    refPitch: refPitches[p.r] ?? 0,
    userPitch: userPitches[p.u] ?? 0,
    local: p.c,
  }));
  const label = distance <= 2.0 ? "Đo được" : "Chưa đo được";
  return { distance, label, reference, user, aligned };
}

export function hzToSemitone(hz: number, ref = 440): number {
  return hz <= 0 ? 0 : 12 * Math.log2(hz / ref);
}

export function semitoneToHz(semitone: number, ref = 440): number {
  return ref * Math.pow(2, semitone / 12);
}