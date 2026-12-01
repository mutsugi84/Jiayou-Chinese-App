"use client";
import { useState } from "react";
import { AnswerOption, HanziBlock } from "@jiayou/ui/experience";
import { Mascot } from "@jiayou/ui/mascot";
import { playTick } from "@/ui/tick";

export function FirstLook({ prompt, options, answer }: { prompt: string; options: string[]; answer: string }) {
  const [picked, setPicked] = useState<string>();
  const [skip, setSkip] = useState(false);
  return <div className="first-look" data-reduce-motion={skip || undefined}>
    <div className="first-look-art"><HanziBlock draw>人</HanziBlock><Mascot state={picked ? picked === answer ? "happy" : "oops" : "wave"}/></div>
    <button type="button" className="skip-motion" hidden={skip} aria-label="Bỏ qua hoạt ảnh" onClick={() => setSkip(true)}>×</button>
    <p className="demo-prompt">{prompt}</p>
    <div className="demo-options">{options.map((option) =>
      <AnswerOption key={option} state={picked === option ? option === answer ? "correct" : "retry" : "ready"} onClick={() => { setPicked(option); playTick(); }}>{option}</AnswerOption>)}</div>
    <p className="demo-feedback" aria-live="polite">{picked && (picked === answer ? "Đúng rồi, cậu nhận ra nghĩa!" : "Gợi ý: xin chào là một lời chào.")}</p>
  </div>;
}
