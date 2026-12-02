"use client";

import { useState } from "react";
import { initBranch, currentNode, chooseBranch, branchSummary, type BranchScenario } from "@jiayou/speaking-gym/branch";
import copy from "@/i18n/vi.json";

const text = copy.branch;

type Props = { scenario: BranchScenario };

export function BranchPage({ scenario }: Props) {
  const [state, setState] = useState(() => initBranch(scenario));
  const node = currentNode(scenario, state);

  function speak(item: string) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(item);
    u.lang = "zh-CN";
    const v = window.speechSynthesis.getVoices().find((x) => /^zh/i.test(x.lang));
    if (v) u.voice = v;
    window.speechSynthesis.speak(u);
  }

  return <section className="card">
    <h1>{text.title}</h1>
    <p><span className="status-chip">{text.experimental}</span> · {text.intro}</p>
    <p><strong>{text.goal}:</strong> {scenario.goal} · <strong>{text.role}:</strong> {scenario.role}</p>

    {state.finished ? (
      <>
        <p role="status">{text.summary}: {branchSummary(state)}</p>
        <button type="button" className="primary" onClick={() => setState(initBranch(scenario))}>{text.restart}</button>
      </>
    ) : node ? (
      <>
        <h2 lang="zh-Hans">{node.prompt}</h2>
        <button type="button" className="secondary" onClick={() => speak(node.prompt)}>{text.choose} 🔊</button>
        <div className="button-row">
          {node.choices.map((choice) => (
            <button type="button" className="secondary" key={choice.id} onClick={() => setState((s) => chooseBranch(scenario, s, choice.id))}>
              {choice.text}
            </button>
          ))}
        </div>
        {state.path.length > 0 && <p><small>{text.summary}: {branchSummary(state)}</small></p>}
      </>
    ) : null}
    <p><small>{text.source}</small></p>
  </section>;
}