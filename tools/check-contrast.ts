import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../packages/ui/tokens/phase1.css", import.meta.url), "utf8");
const spec = readFileSync(new URL("../Jiayou-Chinese-Master-Prompt.md", import.meta.url), "utf8");
const section = spec.split("### 11.2 ")[1]?.split("### 11.3 ")[0];
assert.ok(section, "Missing §11.2");
const [light, dark] = css.split('[data-theme="dark"]');
assert.ok(light && dark, "Both theme blocks are required");
const hexes = (block: string) => new Map([...block.matchAll(/--([\w-]+):\s*#([\da-f]{6})/gi)]
  .map((match) => [match[1], match[2].toUpperCase()]));
const themes = { light: hexes(light), dark: hexes(dark) };
const [lightSpec, darkSpec] = section.split("**Chế độ tối**");
assert.ok(darkSpec, "Missing dark theme in the specification");

for (const [block, tokens] of [[lightSpec, themes.light], [darkSpec, themes.dark]] as const) {
  const expected = [...block.matchAll(/\| `--([\w-]+)` \| `#([\da-f]{6})`/gi)];
  assert.ok(expected.length > 0, "Missing the declared color table");
  for (const [, name, value] of expected) assert.equal(tokens.get(name), value.toUpperCase(), name);
}

function luminance(hex: string) {
  const [r, g, b] = [0, 2, 4].map((index) => {
    const value = Number.parseInt(hex.slice(index, index + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const checks = [
  ["light", "ink-900", "bg", 4.5], ["light", "ink-600", "bg", 4.5],
  ["light", "ink-500", "surface", 4.5], ["light", "jade-700", "surface", 4.5],
  ["light", "jade-800", "surface", 4.5], ["light", "gold-600", "surface", 4.5],
  ["light", "jade-600", "surface", 3], ["light", "ink-900", "gold-500", 4.5],
  ["light", "danger", "surface", 4.5], ["light", "info", "surface", 4.5],
  ["light", "border-strong", "bg", 3],
  ["dark", "ink-100", "bg", 4.5], ["dark", "ink-400", "bg", 4.5],
  ["dark", "jade-300", "bg", 4.5], ["dark", "danger", "bg", 4.5],
  ["dark", "border-strong", "bg", 3],
  ...["tone-1", "tone-2", "tone-3", "tone-4", "tone-neutral"].map((name) =>
    ["light", name, "surface", 4.5] as const),
] as const;

for (const [theme, first, second, minimum] of checks) {
  const foreground = themes[theme].get(first);
  const background = themes[theme].get(second);
  assert.ok(foreground && background, `${theme}: missing token ${first} or ${second}`);
  const a = luminance(foreground);
  const b = luminance(background);
  const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  console.log(`${theme} ${first}/${second}: ${ratio.toFixed(2)} (min ${minimum})`);
  assert.ok(ratio >= minimum, `${theme}: ${first}/${second} fails contrast`);
}
