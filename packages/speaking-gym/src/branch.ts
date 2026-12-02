/**
 * Kịch bản nhánh (Branching scenario) — §6.10
 *
 * Mục tiêu + vai + lựa chọn có hệ quả → nói/gõ/chọn → tổng kết.
 * KHÔNG AI. Nhánh do nội dung định nghĩa sẵn.
 */

export type BranchChoice = {
  id: string;
  text: string;
  /** id nút tiếp theo; "END" = kết thúc */
  next: string;
};

export type BranchNode = {
  id: string;
  /** lời thoại/tình huống */
  prompt: string;
  choices: BranchChoice[];
};

export type BranchScenario = {
  id: string;
  title: string;
  goal: string;
  role: string;
  startNodeId: string;
  nodes: BranchNode[];
};

export type BranchState = {
  scenarioId: string;
  currentNodeId: string;
  /** đường đi đã chọn (id nút) */
  path: string[];
  finished: boolean;
};

export function initBranch(scenario: BranchScenario): BranchState {
  return { scenarioId: scenario.id, currentNodeId: scenario.startNodeId, path: [], finished: false };
}

export function currentNode(scenario: BranchScenario, state: BranchState): BranchNode | null {
  return scenario.nodes.find((node) => node.id === state.currentNodeId) ?? null;
}

export function chooseBranch(
  scenario: BranchScenario,
  state: BranchState,
  choiceId: string,
): BranchState {
  const node = currentNode(scenario, state);
  if (!node || state.finished) return state;
  const choice = node.choices.find((c) => c.id === choiceId);
  if (!choice) return state;
  if (choice.next.toUpperCase() === "END") {
    return { ...state, path: [...state.path, choice.id], finished: true };
  }
  return { ...state, currentNodeId: choice.next, path: [...state.path, choice.id] };
}

export function branchSummary(state: BranchState): string {
  return state.path.length > 0 ? state.path.join(" → ") : "(chưa chọn)";
}