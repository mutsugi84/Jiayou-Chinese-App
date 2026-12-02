import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import test from "node:test";
import { gzipSync } from "node:zlib";
import ts from "typescript";

const requireWeb = createRequire(new URL("../apps/web/package.json", import.meta.url));
const { createElement } = requireWeb("react");
const { renderToStaticMarkup: render } = requireWeb("react-dom/server");

function load(path, dependencies = {}) {
  const source = readFileSync(new URL(path, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS },
  });
  const exports = {};
  runInNewContext(outputText, { exports, require: (name) => dependencies[name] ?? requireWeb(name) });
  return exports;
}

const mascot = load("../packages/ui/mascot/index.tsx");
const button = load("../packages/ui/src/button.tsx");
const ui = load("../packages/ui/src/experience.tsx", { "../mascot/index": mascot, "./button": button });
const markup = (component, props, children) => render(createElement(component, props, children));

test("mascot covers eight states under the asset budget", () => {
  const states = ["idle", "happy", "cheer", "think", "oops", "sleep", "wave", "focus"];
  const art = states.map((state) => {
    const svg = markup(mascot.Mascot, { state });
    assert.match(svg, new RegExp('data-state="' + state + '"'));
    assert.match(svg, /aria-hidden="true"/);
    return svg;
  });
  const size = gzipSync(art.join("")).length;
  assert.ok(size <= 40_000);
  console.log("Mascot, 8 rendered states: " + size + " bytes gzip.");
});

test("exercise and map components expose the corresponding state", () => {
  for (const state of ["ready", "selected", "correct", "retry"]) {
    assert.match(markup(ui.AnswerOption, { state }, "Chọn"), new RegExp('data-state="' + state + '"'));
  }
  for (const status of ["locked", "active", "done", "gold", "ready"]) {
    const node = markup(ui.LessonNode, { status }, "Bài");
    assert.match(node, new RegExp('data-status="' + status + '"'));
    assert.equal(node.includes("disabled"), status === "locked");
  }
  assert.match(markup(ui.Button, { disabled: true }, "Tiếp"), /disabled/);
  assert.match(markup(ui.QuestionCard, {}, "Câu hỏi"), /question-card/);
  assert.match(markup(ui.ProgressBar, { value: 2, max: 8, label: "Tiến độ" }), /value="2"/);
  assert.match(markup(ui.FeedbackSheet, { correct: false }, "Thử lại"), /data-state="oops"/);
  assert.match(markup(ui.FeedbackSheet, { correct: true }, "Đúng"), /data-state="happy"/);
  assert.match(markup(ui.HanziBlock, { draw: true }, "人"), /hanzi-strokes/);
});

test("status and navigation components render their content and accessible roles", () => {
  assert.match(markup(ui.Card, {}, "Thẻ"), /ui-card/);
  assert.match(markup(ui.Chip, {}, "Mới"), /Mới/);
  assert.match(markup(ui.XpBadge, { value: 20 }), /20 XP/);
  assert.match(markup(ui.StreakBadge, { days: 2 }), /2 ngày/);
  assert.match(markup(ui.LevelChip, { level: "HSK 1" }), /HSK 1/);
  assert.match(markup(ui.EmptyState, {}, "Chưa có thẻ"), /data-state="sleep"/);
  assert.match(markup(ui.CelebrationOverlay), /aria-hidden="true"/);
  assert.match(markup(ui.Toast, {}, "Đã lưu"), /role="status"/);
  assert.match(markup(ui.NavShell, {}, "Học"), /aria-label="Điều hướng chính"/);
  for (const name of ["home", "learn", "review", "explore", "account"]) {
    assert.match(markup(ui.NavIcon, { name }), /<path d="M/);
  }
});
