import assert from "node:assert/strict";
import test from "node:test";
import {
  extractPitchContour,
  comparePitch,
  hzToSemitone,
  semitoneToHz,
  DEFAULT_PITCH_CONFIG,
} from "../packages/speaking-gym/src/pitch.ts";
import { shadowingLabel, dataSufficiencyLabel, SHADOWING_DISTANCE_THRESHOLD } from "../packages/speaking-gym/src/labels.ts";
import { initReflex, markAttempted, applyLifeline, nextCue, visibleHint } from "../packages/speaking-gym/src/reflex.ts";

function sine(freq, durationSec, sampleRate = 16000) {
  const n = Math.floor(durationSec * sampleRate);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = 0.5 * Math.sin((2 * Math.PI * freq * i) / sampleRate);
  return out;
}

test("extractPitchContour detects a pure tone frequency", () => {
  const audio = sine(220, 0.5);
  const contour = extractPitchContour(audio);
  assert.ok(contour.frames.length > 0);
  const voiced = contour.frames.filter((f) => f.pitch > 0);
  assert.ok(voiced.length > 0);
  const avg = voiced.reduce((s, f) => s + f.pitch, 0) / voiced.length;
  assert.ok(Math.abs(avg - 220) < 20, `expected ~220Hz, got ${avg}`);
});

test("extractPitchContour marks silence as unvoiced", () => {
  const audio = new Float32Array(16000);
  const contour = extractPitchContour(audio);
  assert.ok(contour.frames.every((f) => f.pitch === 0));
});

test("comparePitch returns Đo được for identical signals", () => {
  const audio = sine(220, 0.5);
  const result = comparePitch(audio, audio);
  assert.equal(result.label, "Đo được");
  assert.ok(result.distance <= SHADOWING_DISTANCE_THRESHOLD);
});

test("comparePitch returns Chưa đo được for very different pitch", () => {
  const ref = sine(200, 0.5);
  const user = sine(400, 0.5);
  const result = comparePitch(ref, user);
  assert.equal(result.label, "Chưa đo được");
});

test("hzToSemitone and semitoneToHz are inverses", () => {
  assert.ok(Math.abs(hzToSemitone(440) - 0) < 1e-9);
  assert.ok(Math.abs(semitoneToHz(12) - 880) < 1e-6);
  assert.ok(Math.abs(semitoneToHz(hzToSemitone(330)) - 330) < 1e-6);
});

test("shadowingLabel and dataSufficiencyLabel map correctly", () => {
  assert.equal(shadowingLabel(1.0), "Đo được");
  assert.equal(shadowingLabel(5.0), "Chưa đo được");
  assert.equal(dataSufficiencyLabel(true), "Đo được");
  assert.equal(dataSufficiencyLabel(false), "Chưa đủ dữ liệu để góp ý phát âm");
});

test("reflex state machine: hint hidden until attempted", () => {
  const cue = { id: "c1", hanzi: "你好", pinyin: "nǐ hǎo", vietnamese: "xin chào", hint: "nhớ thanh 3" };
  let state = initReflex(1);
  assert.equal(state.attempted, false);
  assert.equal(visibleHint(state, cue), null);
  state = markAttempted(state);
  assert.equal(visibleHint(state, cue), "nhớ thanh 3");
});

test("reflex lifeline and next cue", () => {
  let state = initReflex(2);
  state = applyLifeline(state);
  assert.equal(state.lifelineUsed, true);
  state = nextCue(state, 2);
  assert.equal(state.cueIndex, 1);
  assert.equal(state.lifelineUsed, false);
  state = nextCue(state, 2);
  assert.equal(state.completed, true);
});

test("default pitch config is sane", () => {
  assert.ok(DEFAULT_PITCH_CONFIG.minPitch < DEFAULT_PITCH_CONFIG.maxPitch);
  assert.ok(DEFAULT_PITCH_CONFIG.sampleRate >= 8000);
});