"use client";

import { useState } from "react";
import type { SpeakingPack } from "@jiayou/content-schema/speaking";
import { initReflex, markAttempted, applyLifeline, nextCue, visibleHint } from "@jiayou/speaking-gym/reflex";
import copy from "@/i18n/vi.json";

const text = copy.speaking;

type Props = { pack: SpeakingPack };

export function ReflexPage({ pack }: Props) {
  const [state, setState] = useState(() => initReflex(pack.reflex.length));
  const cue = pack.reflex[state.cueIndex];
  const hint = visibleHint(state, cue);

  function speak(item: { hanzi: string }) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(item.hanzi);
    utterance.lang = "zh-CN";
    const voice = window.speechSynthesis.getVoices().find((v) => /^zh/i.test(v.lang));
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  }

  return <section className="card">
    <h1>{text.reflex}</h1>
    <p><span className="status-chip">{text.experimental}</span> · {text.deviceVoice}</p>
    <p>{text.reflexIntro}</p>

    {state.completed ? (
      <p role="status">{text.done}</p>
    ) : (
      <>
        <h2 lang="zh-Hans">{cue.hanzi}</h2>
        <p>{cue.pinyin} · {cue.vietnamese}</p>

        <div className="button-row">
          <button type="button" className="secondary" onClick={() => speak(cue)}>{text.playRef}</button>
          <button type="button" className="primary" onClick={() => setState((current) => markAttempted(current))}>{text.attempted}</button>
        </div>

        {!state.attempted && (
          <button type="button" className="secondary" onClick={() => setState((current) => applyLifeline(current))}>
            {text.lifeline}
          </button>
        )}

        {hint && <p role="status"><strong>{text.hint}:</strong> {hint}</p>}
        {state.lifelineUsed && <p role="status">{text.hint}: {cue.hint}</p>}

        <button type="button" className="primary" onClick={() => setState((current) => nextCue(current, pack.reflex.length))}>
          {text.next}
        </button>
      </>
    )}
    <p><small>{text.source}</small></p>
  </section>;
}