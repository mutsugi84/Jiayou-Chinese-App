import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../packages/ui/tokens/phase1.css", import.meta.url), "utf8");
// Nguồn token thật là phase1.css (Master Prompt Final §11.1); không đọc bảng trong tài liệu.
const colors = (block: string) => new Map([...block.matchAll(/--([\w-]+):\s*#([\da-f]{6})/gi)].map(([, name, hex]) => [name, hex]));
const [light, dark] = css.split('[data-theme="dark"]');

function luminance(hex: string) {
  const [r, g, b] = [0, 2, 4].map((index) => {
    const channel = parseInt(hex.slice(index, index + 2), 16) / 255;
    return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
  });
  return .2126 * r + .7152 * g + .0722 * b;
}

for (const [theme, tokens] of [["light", colors(light)], ["dark", colors(dark)]] as const) {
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
  for (const background of ["bg", "surface", "surface-2"]) {
    for (const foreground of ["ink", "muted", "primary", "success"]) check(foreground, background, 4.5);
    for (const foreground of ["border-strong", "focus"]) check(foreground, background, 3);
  }
  check("on-primary", "primary", 4.5);
}
