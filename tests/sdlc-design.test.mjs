import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { once } from "node:events";

function luminance(hex) {
  const rgb = hex.match(/\w\w/g).map((part) => parseInt(part, 16) / 255);
  const linear = rgb.map((part) => part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4);
  return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722;
}

function contrast(a, b) {
  const values = [luminance(a), luminance(b)].sort((one, two) => two - one);
  return (values[0] + .05) / (values[1] + .05);
}

test("three SDLC palettes pass contrast in light and dark", async () => {
  const css = await readFile(new URL("../packages/ui/tokens/palettes.css", import.meta.url), "utf8");
  const blocks = Array.from(css.matchAll(/\{([^}]+)\}/g),
    ([, body]) => Object.fromEntries(Array.from(body.matchAll(/--([\w-]+):\s*(#[\da-f]{6})/gi),
      ([, key, color]) => [key, color.slice(1)])));
  assert.equal(blocks.length, 6);
  for (const palette of blocks) {
    for (const surface of ["background", "surface", "accent"]) {
      assert.ok(contrast(palette.ink, palette[surface]) >= 4.5);
      assert.ok(contrast(palette.focus, palette[surface]) >= 3);
    }
    assert.ok(contrast(palette.primary, palette["on-primary"]) >= 4.5);
  }
  const darkTheme = css.match(/\[data-theme="dark"\]\s*\{([^}]+)\}/)?.[1];
  assert.match(darkTheme ?? "", /--muted:\s*var\(--ink\)/);
});

test("SDLC prototype has four flows and loads design assets", { timeout: 6000 }, async (t) => {
  const processHandle = spawn(process.execPath, ["scripts/serve.mjs"], {
    env: { ...process.env, JIAYOU_PREVIEW_PORT: "0" },
  });
  t.after(() => processHandle.kill());
  const [ready] = await once(processHandle.stdout, "data");
  const url = ready.toString().trim().split(" ").at(-1);
  const page = await fetch(url + "/sdlc/");
  assert.equal(page.status, 200);
  const html = await page.text();
  for (const key of ["lesson", "lookup", "exam", "rewrite"]) assert.ok(html.includes('data-flow="' + key + '"'));
  for (const file of ["palettes.css", "design.css", "design.js"]) assert.equal((await fetch(url + "/sdlc/" + file)).status, 200);
});
