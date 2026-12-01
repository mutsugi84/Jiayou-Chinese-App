import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";
import { learnerProfileSchema } from "../packages/content-schema/src/study.ts";

const defaults = { address_style: "to_cau", goal: null, level: "zero", minutes_per_session: 10 };

test("profile preserves supported name scripts and stores the declared address style", () => {
  const copy = JSON.parse(readFileSync(new URL("../apps/web/src/i18n/vi.json", import.meta.url), "utf8"));
  for (const address_style of Object.keys(copy.account.addressStyles)) {
    assert.equal(learnerProfileSchema.parse({
      ...defaults, address_style, display_name: "  Minh-明  ",
    }).display_name, "Minh-明");
    assert.ok(copy.home.namedGreetings[address_style]);
  }
  assert.equal(
    copy.home.namedGreetings.to_cau.replace("{name}", "Mutsugi"),
    "Chào Mutsugi! Tớ chúc cậu thuận buồm xuôi gió. Good luck with your studies, Jiayou! 加油!",
  );
});

test("profile rejects a forged style and unusable display names", () => {
  for (const display_name of ["", "   ", "\u0001", "<b>Name</b>", "a".repeat(25)]) {
    assert.equal(learnerProfileSchema.safeParse({ ...defaults, display_name }).success, false);
  }
  assert.equal(learnerProfileSchema.safeParse({
    ...defaults, display_name: "Mutsugi", address_style: "unknown",
  }).success, false);
});
