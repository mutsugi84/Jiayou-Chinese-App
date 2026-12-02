"use client";
import { useState } from "react";
import { buildQuiz, type QuizRadical } from "./quiz";

export function RadicalQuiz({ radical, options }: { radical: QuizRadical; options: QuizRadical[] }) {
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  return <div>
    <button type="button" className="secondary" onClick={() => { setStarted(!started); setAnswers({}); }}>
      {started ? "Đóng luyện nhận diện" : "Luyện nhận diện"}
    </button>
    {started && buildQuiz(radical, options).map((question) => <fieldset key={question.char}>
      <legend>Chữ <span lang="zh-Hans">{question.char}</span> có bộ nào?</legend>
      {question.options.map((option) => <button key={option.id} type="button" aria-pressed={answers[question.char] === option.id}
        className="secondary" onClick={() => setAnswers({ ...answers, [question.char]: option.id })}>{option.glyph} · {option.nameVi}</button>)}
      {answers[question.char] && <p role="status">{answers[question.char] === question.answerId ? "Đúng rồi." : "Thử lại nhé."}</p>}
    </fieldset>)}
  </div>;
}
