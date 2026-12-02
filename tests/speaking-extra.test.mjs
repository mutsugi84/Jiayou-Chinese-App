import assert from "node:assert/strict";
import test from "node:test";
import {
  initRetell,
  recordSpoken,
  toggleRubric,
  rubricProgress,
  DEFAULT_RETELL_RUBRIC,
} from "../packages/speaking-gym/src/retell.ts";
import {
  initBranch,
  currentNode,
  chooseBranch,
  branchSummary,
} from "../packages/speaking-gym/src/branch.ts";
import {
  createEntry,
  addEntry,
  removeEntry,
  entriesThisWeek,
  formatDuration,
  JOURNAL_CRITERIA,
} from "../packages/speaking-gym/src/journal.ts";

test("retell: record 3 spoken completes", () => {
  let state = initRetell(3);
  assert.equal(state.completed, false);
  state = recordSpoken(state, 3);
  state = recordSpoken(state, 3);
  assert.equal(state.completed, false);
  state = recordSpoken(state, 3);
  assert.equal(state.completed, true);
  assert.equal(state.spokenCount, 3);
});

test("retell: rubric toggle and progress", () => {
  let state = initRetell(3);
  assert.equal(rubricProgress(state, DEFAULT_RETELL_RUBRIC), 0);
  state = toggleRubric(state, "main-idea");
  assert.ok(rubricProgress(state, DEFAULT_RETELL_RUBRIC) > 0);
  state = toggleRubric(state, "main-idea");
  assert.equal(rubricProgress(state, DEFAULT_RETELL_RUBRIC), 0);
});

const scenario = {
  id: "cafe",
  title: "Gọi cà phê",
  goal: "Gọi một ly cà phê sữa.",
  role: "Khách hàng",
  startNodeId: "start",
  nodes: [
    {
      id: "start",
      prompt: "Nhân viên: 你要什么?",
      choices: [
        { id: "a", text: "我要一杯咖啡。", next: "end" },
        { id: "b", text: "我不知道。", next: "help" },
      ],
    },
    {
      id: "help",
      prompt: "Nhân viên: 我们有咖啡和茶。",
      choices: [{ id: "c", text: "我要咖啡。", next: "end" }],
    },
  ],
};

test("branch: choose path reaches END", () => {
  let state = initBranch(scenario);
  assert.equal(currentNode(scenario, state)?.id, "start");
  state = chooseBranch(scenario, state, "b");
  assert.equal(state.currentNodeId, "help");
  state = chooseBranch(scenario, state, "c");
  assert.equal(state.finished, true);
  assert.equal(branchSummary(state), "b → c");
});

test("branch: invalid choice is ignored", () => {
  const state = initBranch(scenario);
  const next = chooseBranch(scenario, state, "zzz");
  assert.equal(next, state);
});

test("journal: add, remove, this-week filter", () => {
  const now = 1_000_000_000_000;
  const e1 = createEntry("1", 5000, JOURNAL_CRITERIA[0], "", now);
  const e2 = createEntry("2", 3000, JOURNAL_CRITERIA[1], "", now - 8 * 86400000);
  let entries = addEntry([], e1);
  entries = addEntry(entries, e2);
  assert.equal(entries.length, 2);
  const week = entriesThisWeek(entries, now);
  assert.equal(week.length, 1);
  entries = removeEntry(entries, "1");
  assert.equal(entries.length, 1);
});

test("journal: formatDuration", () => {
  assert.equal(formatDuration(65000), "1:05");
  assert.equal(formatDuration(0), "0:00");
});