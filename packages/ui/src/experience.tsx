import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Mascot } from "../mascot/index";
import { Button } from "./button";

export { Button };
export function Card({ children }: { children: ReactNode }) { return <section className="card ui-card">{children}</section>; }
export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  return <progress className="ui-progress" value={value} max={max} aria-label={label}/>;
}
export function Chip({ children }: { children: ReactNode }) { return <span className="ui-chip">{children}</span>; }
export function LessonNode({ status, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { status: "locked" | "active" | "done" | "gold" | "ready" }) {
  return <button className="lesson-node" type="button" data-status={status} {...props} disabled={status === "locked" || props.disabled}/>;
}
export function QuestionCard({ children }: { children: ReactNode }) { return <section className="question-card">{children}</section>; }
export function AnswerOption({ state, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { state: "ready" | "selected" | "correct" | "retry" }) {
  return <button type="button" className="answer-option" data-state={state} {...props}/>;
}
export function FeedbackSheet({ correct, children }: { correct: boolean; children: ReactNode }) {
  return <aside className="feedback-sheet" data-correct={correct}><Mascot state={correct ? "happy" : "oops"}/><div>{children}</div></aside>;
}
export function XpBadge({ value }: { value: number }) { return <span className="ui-chip xp">{value} XP</span>; }
export function StreakBadge({ days }: { days: number }) { return <Chip>{days} ngày học liên tiếp</Chip>; }
export function LevelChip({ level }: { level: string }) { return <Chip>{level}</Chip>; }
export function CelebrationOverlay() { return <div aria-hidden="true" className="celebration">{[0,1,2,3,4,5].map((index) => <i key={index}/>)}</div>; }
export function HanziBlock({ children, draw = false }: { children: ReactNode; draw?: boolean }) {
  return <span className="hanzi-block" lang="zh-Hans">
    {draw && children === "人" ? <svg className="hanzi-strokes" viewBox="0 0 80 80" width="72" height="72" role="img" aria-label="人">
      <path pathLength="1" d="M42 10Q42 52 12 68"/>
      <path pathLength="1" d="M39 33Q50 55 68 69"/>
    </svg> : children}
  </span>;
}
export function EmptyState({ children }: { children: ReactNode }) { return <div className="empty-state"><Mascot state="sleep"/><p>{children}</p></div>; }
export function Toast({ children }: { children: ReactNode }) { return <p className="ui-toast" role="status">{children}</p>; }

const icons = {
  home: "M3 10 12 3l9 7v10H3Zm6 10v-6h6v6",
  learn: "M4 4h7q1 0 1 2v14q0-2-2-2H4Zm16 0h-7q-1 0-1 2v14q0-2 2-2h6Z",
  review: "M4 10a8 8 0 1 1 1 7m-2-3v-5h5",
  explore: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm3 6-1 5-5 1 1-5Z",
  account: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21a8 6 0 0 1 16 0",
};
export function NavIcon({ name }: { name: keyof typeof icons }) {
  return <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]}/></svg>;
}
export function NavShell({ children }: { children: ReactNode }) {
  return <nav className="nav-shell" aria-label="Điều hướng chính">{children}</nav>;
}
