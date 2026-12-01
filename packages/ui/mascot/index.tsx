import type { ReactNode } from "react";

export type MascotState = "idle" | "happy" | "cheer" | "think" | "oops" | "sleep" | "wave" | "focus";
const expressions: Record<MascotState, ReactNode> = {
  idle: <path d="M93 64q9 9 18 0"/>,
  happy: <path d="M89 61q12 23 25 0Z" fill="var(--dragon-mouth)"/>,
  cheer: <><path d="M90 60q12 25 24 0Z" fill="var(--dragon-mouth)"/><path d="M146 19v16m-8-8h16"/></>,
  think: <><circle cx="105" cy="66" r="3"/><path d="M132 68l20-26"/></>,
  oops: <path d="M94 68q9-7 16 0"/>,
  sleep: <><path d="M95 67h10m30-41h12l-12 12h12"/></>,
  wave: <path d="M93 64q9 9 18 0"/>,
  focus: <path d="M98 68h11m11 24 32-33m-1-2 7-5-4 8"/>,
};

export function Mascot({ state = "idle" }: { state?: MascotState }) {
  return <svg className="mascot" data-state={state} viewBox="0 0 166 143" width="166" height="143" aria-hidden="true">
    <path className="mascot-tail" d="M65 112Q17 141 15 104Q34 119 56 92Z" fill="var(--dragon-shadow)"/>
    <ellipse cx="88" cy="98" rx="37" ry="36" fill="var(--dragon)"/>
    <ellipse cx="91" cy="108" rx="22" ry="20" fill="var(--dragon-belly)"/>
    <path d="M46 50Q39 28 52 16l13 20m40-2 12-21q12 11 4 26" fill="var(--dragon-belly)"/>
    <path d="M40 54l-12-8 23-9m69 5 20 1-14 12" fill="var(--dragon-shadow)"/>
    <rect x="43" y="33" width="87" height="53" rx="24" fill="var(--dragon)"/>
    <path d="M91 52q24-9 41 3q11 19-24 23-23-1-17-26" fill="var(--dragon-belly)"/>
    <g stroke="var(--dragon-mouth)" strokeWidth="3" strokeLinecap="round" fill="none">
      {state === "sleep" || state === "happy" || state === "cheer"
        ? <path d="M63 53q6-8 12 0m29-3q5-7 10 0"/>
        : <g className="mascot-eyes" fill="var(--dragon-mouth)"><ellipse cx="69" cy="50" rx="4" ry="5"/><ellipse cx="111" cy="47" rx="3" ry="4"/></g>}
      {expressions[state]}
    </g>
    <path className="mascot-arm" d="M61 101Q36 104 40 85q10-11 25 9Z" fill="var(--dragon-shadow)"/>
    <ellipse cx="66" cy="128" rx="14" ry="7" fill="var(--dragon-shadow)"/>
    <ellipse cx="109" cy="129" rx="14" ry="7" fill="var(--dragon-shadow)"/>
  </svg>;
}
