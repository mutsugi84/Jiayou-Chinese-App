import assert from "node:assert/strict";
import { test } from "node:test";
import { chooseGreetingVariant } from "../apps/web/src/modules/home/greeting.ts";

test("chooses morning, daytime and evening greetings by local hour", () => {
  assert.equal(chooseGreetingVariant(5, false), "morning");
  assert.equal(chooseGreetingVariant(11, false), "morning");
  assert.equal(chooseGreetingVariant(12, false), "day");
  assert.equal(chooseGreetingVariant(17, false), "day");
  assert.equal(chooseGreetingVariant(18, false), "evening");
  assert.equal(chooseGreetingVariant(4, false), "evening");
});

test("a returning visit takes priority over the time of day", () => {
  assert.equal(chooseGreetingVariant(7, true), "returning");
  assert.equal(chooseGreetingVariant(21, true), "returning");
});

test("rejects invalid hours and return flags", () => {
  assert.throws(() => chooseGreetingVariant(-1, false), RangeError);
  assert.throws(() => chooseGreetingVariant(24, false), RangeError);
  assert.throws(() => chooseGreetingVariant(3.5, false), RangeError);
  assert.throws(() => chooseGreetingVariant(12, "yes"), TypeError);
});
