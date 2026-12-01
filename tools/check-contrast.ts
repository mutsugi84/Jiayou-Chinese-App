import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../packages/ui/tokens/phase1.css", import.meta.url), "utf8");
const spec = readFileSync(new URL("../Jiayou-Chinese-Master-Prompt.md", import.meta.url), "utf8");
const section = spec.split("### 11.2 ")[1]?.split("### 11.3 ")[0];
assert.ok(section);
const colors = (block: string) => new Map([...block.matchAll(/--([\w-]+):\s*#([\da-f]{6})/gi)].map(([, name, hex]) => [name, hex]));
const [light, dark] = css.split('[data-theme="dark"]');
const [lightSpec, darkSpec] = section.split("**Chế độ tối**");

function luminance(hex: string) {
  const [r, g, b] = [0, 2, 4].map((index) => {
    const channel = parseInt(hex.slice(index, index + 2), 16) / 255;
    return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
  });
  return .2126 * r + .7152 * g + .0722 * b;
}

for (const [theme, tokens, table] of [["light", colors(light), lightSpec], ["dark", colors(dark), darkSpec]] as const) {
  function check(first: string, second: string, minimum: number) {
    const foreground = tokens.get(first);
    const background = tokens.get(second);
    assert.ok(foreground && background, `${theme}: missing ${first}/${second}`);
    const a = luminance(foreground);
    const b = luminance(background);
    const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    console.log(`${theme} ${first}/${second}: ${ratio.toFixed(2)} (min ${minimum})`);
    assert.ok(ratio >= minimum);
    return ratio.toFixed(2);
  }
  for (const [, name, value, pairing, ratio] of table.matchAll(/\| `--([\w-]+)` \| `#([\da-f]{6})` \| (?:(Trên bề mặt thẻ|Trên nút chính) (\d+\.\d+):1|—) \|/gi)) {
    assert.equal(tokens.get(name), value);
    if (pairing) assert.equal(check(name, name === "on-primary" ? "primary" : "surface", ["focus","border-strong"].includes(name) ? 3 : 4.5), ratio);
  }
  for (const background of ["bg", "surface", "surface-2"]) {
    for (const foreground of ["ink", "muted", "primary", "success"]) check(foreground, background, 4.5);
    for (const foreground of ["border-strong", "focus"]) check(foreground, background, 3);
  }
  check("on-primary", "primary", 4.5);
}
