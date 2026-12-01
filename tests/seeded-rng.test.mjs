import assert from "node:assert/strict";
import { test } from "node:test";
import { createSeededRng } from "../packages/core/src/seeded-rng.ts";

function value(result) {
  assert.equal(result.ok, true, result.ok ? "" : result.error);
  return result.value;
}

test("the same seed creates identical integer and fractional streams", () => {
  const first = value(createSeededRng(42));
  const second = value(createSeededRng(42));
  const different = value(createSeededRng(43));
  const firstSequence = Array.from({ length: 64 }, () => [first.nextUint32(), first.next()]);
  const secondSequence = Array.from({ length: 64 }, () => [second.nextUint32(), second.next()]);
  const differentSequence = Array.from({ length: 64 }, () => [different.nextUint32(), different.next()]);

  assert.deepEqual(firstSequence, secondSequence);
  assert.notDeepEqual(firstSequence, differentSequence);
});

test("outputs stay inside unsigned 32-bit and [0, 1) ranges", () => {
  for (const seed of [0, 0xffff_ffff]) {
    const rng = value(createSeededRng(seed));
    for (let index = 0; index < 64; index++) {
      const integer = rng.nextUint32();
      const fractional = rng.next();
      assert.ok(Number.isInteger(integer) && integer >= 0 && integer <= 0xffff_ffff);
      assert.ok(fractional >= 0 && fractional < 1);
    }
  }
});

test("invalid seeds return an explicit error", () => {
  for (const seed of [-1, 0x1_0000_0000, 1.5, Number.NaN, Number.POSITIVE_INFINITY, null]) {
    assert.equal(createSeededRng(seed).error, "invalid_seed");
  }
});
